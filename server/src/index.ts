import { serve } from '@hono/node-server'
import { createApp } from './app.js'
import { loadConfig, version } from './config.js'
import { openDatabase } from './db.js'
import { cleanupExpired } from './seed.js'

const config = loadConfig()
const db = openDatabase(config.databasePath)
const { app, deps } = createApp(db, config)

const removed = cleanupExpired(db)
if (removed) console.log(`Removed ${removed} expired demo sandboxes`)
const cleanup = setInterval(() => {
  const count = cleanupExpired(db)
  deps.limiter.sweep()
  if (count) console.log(`Removed ${count} expired demo sandboxes`)
}, 3_600_000)
cleanup.unref()

if (!config.farmerInviteCode) console.warn('FARMER_INVITE_CODE is not set: farmer sign-up on the live network is closed.')

const server = serve({ fetch: app.fetch, port: config.port, hostname: '0.0.0.0' }, info => {
  console.log(`Liwa Roots API ${version} listening on :${info.port}`)
})

function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`)
  server.close()
  db.close()
  process.exit(0)
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
