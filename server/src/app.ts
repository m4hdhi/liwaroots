import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { version, type Config } from './config.js'
import type { DB } from './db.js'
import { ApiError, errorResponse } from './errors.js'
import { Events } from './events.js'
import { docsPage, openApiDocument } from './openapi.js'
import { RateLimiter } from './rate-limit.js'
import { apiRoutes } from './routes/api.js'
import { authRoutes } from './routes/auth.js'
import { publicRoutes } from './routes/public.js'
import { ensureLiveWorkspace } from './seed.js'
import type { Deps } from './deps.js'

const startedAt = Date.now()

export function createApp(db: DB, config: Config, options: { log?: boolean } = {}) {
  ensureLiveWorkspace(db)
  const deps: Deps = { db, config, events: new Events(), limiter: new RateLimiter(config.trustProxy) }
  const app = new Hono()

  if (options.log !== false) {
    // One line per request. The path excludes the query string, so SSE tokens never reach the logs.
    app.use(async (c, next) => {
      const start = performance.now()
      await next()
      console.log(`${c.req.method} ${c.req.path} ${c.res.status} ${Math.round(performance.now() - start)}ms`)
    })
  }
  app.use(secureHeaders({ crossOriginResourcePolicy: 'cross-origin' }))
  app.use('/api/*', cors({
    origin: origin => config.corsOrigins.includes(origin.replace(/\/$/, '')) ? origin : null,
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Authorization', 'Content-Type'],
    maxAge: 86_400,
  }))
  app.use('/api/*', bodyLimit({ maxSize: 64 * 1024, onError: c => c.json({ error: { code: 'too_large', message: 'Request body is too large.' } }, 413) }))

  app.get('/', c => c.json({ name: 'Liwa Roots API', version, docs: '/docs', health: '/health' }))
  app.get('/health', c => {
    db.prepare('SELECT 1').get()
    return c.json({ ok: true, version, uptime: Math.round((Date.now() - startedAt) / 1000) })
  })
  app.get('/openapi.json', c => c.json(openApiDocument(new URL(c.req.url).origin)))
  app.get('/docs', c => c.html(docsPage))

  authRoutes(app, deps)
  apiRoutes(app, deps)
  publicRoutes(app, deps)

  app.notFound(c => c.json({ error: { code: 'not_found', message: 'No such endpoint.' } }, 404))
  app.onError((error, c) => errorResponse(c, error))
  return { app, deps }
}

export { ApiError }
