import { streamSSE } from 'hono/streaming'
import { z } from 'zod'
import { optionalUser, userForToken } from '../auth.js'
import { badRequest, body, notFound, unauthorized } from '../errors.js'
import { record } from '../events.js'
import { placeOrders } from '../orders.js'
import { fulfilments } from '../rules.js'
import { farms, listingsFor } from '../state.js'
import type { App, Deps } from '../deps.js'

export function publicRoutes(app: App, deps: Deps) {
  const { db, events, limiter } = deps

  function workspaceFor(id: string | undefined) {
    const workspace = id || 'live'
    const row = db.prepare('SELECT id, kind FROM workspaces WHERE id = ?').get(workspace) as { id: string; kind: 'demo' | 'live' } | undefined
    if (!row) throw notFound('This marketplace is no longer available. Demo sandboxes expire after seven days.')
    return row
  }

  app.get('/api/public/marketplace', c => {
    const workspace = workspaceFor(c.req.query('workspace'))
    const farmRows = farms(db, workspace.id)
    const names = new Map(farmRows.map(farm => [farm.id, farm.name]))
    return c.json({
      workspace,
      farms: farmRows.map(farm => ({ name: farm.name, description: farm.description, fictional: Boolean(farm.fictional) })),
      listings: listingsFor(db, workspace.id, names),
    })
  })

  // Guest checkout. A signed-in member's order is attached to their account and workspace.
  app.post('/api/public/orders', async c => {
    limiter.check(c, 'guest-order', 30, 3_600_000)
    const input = await body(c, z.object({
      workspace: z.string().max(60).optional(),
      items: z.array(z.object({ listingId: z.string().max(60), quantity: z.number().int().min(1).max(50) })).min(1).max(30),
      name: z.string().trim().max(60).optional(),
      contact: z.string().trim().max(120).optional(),
      fulfilment: z.enum(fulfilments).default('Farm collection'),
    }))
    const user = optionalUser(c, db)
    const workspace = user ? { id: user.workspace_id, kind: user.workspace_kind } : workspaceFor(input.workspace)
    const asMember = user?.role === 'member'
    if (!asMember && workspace.kind === 'live' && (!input.name || !input.contact || input.contact.length < 5)) {
      throw badRequest('Add your name and a phone number or email so the farm can arrange collection or delivery.')
    }
    const ids = placeOrders(db, workspace.id, input.items, asMember
      ? { userId: user!.id }
      : { userId: null, guestName: input.name || 'Guest', guestContact: input.contact }, input.fulfilment)
    record(db, events, workspace.id, 'order.placed', user?.id ?? null, { orders: ids.length, guest: !asMember })
    return c.json({ orderIds: ids, workspace }, 201)
  })

  app.post('/api/feedback', async c => {
    limiter.check(c, 'feedback', 20, 3_600_000)
    const input = await body(c, z.object({ rating: z.number().int().min(1).max(5), message: z.string().trim().max(1000).default(''), page: z.string().max(120).default('') }))
    const user = optionalUser(c, db)
    db.prepare('INSERT INTO feedback (workspace_id, workspace_kind, user_id, role, rating, message, page) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(user?.workspace_id ?? null, user?.workspace_kind ?? null, user?.id ?? null, user?.role ?? null, input.rating, input.message, input.page)
    if (user) record(db, events, user.workspace_id, 'feedback.received', user.id, { rating: input.rating })
    return c.json({ ok: true, message: 'Thank you. Your feedback helps us shape Liwa Roots.' }, 201)
  })

  /** Real activity figures: the live network plus durable counters from demo sandboxes. */
  app.get('/api/public/impact', c => {
    const one = (sql: string, ...params: unknown[]) => Number(db.prepare(sql).pluck().get(...params) ?? 0)
    const counter = (name: string) => one('SELECT value FROM counters WHERE name = ?', name)
    const feedback = db.prepare('SELECT COUNT(*) AS count, AVG(rating) AS average FROM feedback').get() as { count: number; average: number | null }
    c.header('Cache-Control', 'public, max-age=30')
    return c.json({
      live: {
        members: one("SELECT COUNT(*) FROM users WHERE workspace_id = 'live' AND role = 'member'"),
        farmers: one("SELECT COUNT(*) FROM users WHERE workspace_id = 'live' AND role = 'farmer'"),
        realFarms: one("SELECT COUNT(*) FROM farms WHERE workspace_id = 'live' AND fictional = 0"),
        memberships: one("SELECT COUNT(*) FROM memberships WHERE workspace_id = 'live'"),
        orders: one("SELECT COUNT(*) FROM orders WHERE workspace_id = 'live'"),
        bookings: one("SELECT COUNT(*) FROM bookings WHERE workspace_id = 'live'"),
        givingGrams: one("SELECT COALESCE(SUM(giving_grams), 0) FROM harvest_batches WHERE workspace_id = 'live'"),
        distributedGrams: one("SELECT COALESCE(SUM(giving_grams), 0) FROM harvest_batches WHERE workspace_id = 'live' AND donation_status = 'Completed'"),
      },
      demo: {
        sandboxes: counter('demo.sandbox.created'),
        allocations: counter('demo.harvest.allocated'),
        givingGrams: counter('demo.harvest.allocated.givingGrams'),
        distributedGrams: counter('demo.donation.completed.givingGrams'),
        orders: counter('demo.order.placed'),
        bookings: counter('demo.booking.saved'),
      },
      feedback: { count: feedback.count, averageRating: feedback.average === null ? null : Math.round(feedback.average * 10) / 10 },
      updatedAt: new Date().toISOString(),
    })
  })

  // Server-Sent Events: EventSource cannot send headers, so the session token travels as ?token=.
  app.get('/api/events', c => {
    const user = userForToken(db, c.req.query('token'))
    if (!user) throw unauthorized()
    c.header('X-Accel-Buffering', 'no')
    return streamSSE(c, async stream => {
      const unsubscribe = events.subscribe(user.workspace_id, event => {
        void stream.writeSSE({ event: 'change', data: JSON.stringify(event) }).catch(() => undefined)
      })
      stream.onAbort(unsubscribe)
      await stream.writeSSE({ event: 'ready', data: JSON.stringify({ workspace: user.workspace_id }) })
      while (!stream.aborted && !stream.closed) {
        await stream.sleep(25_000)
        if (stream.aborted) break
        await stream.writeSSE({ event: 'ping', data: String(Date.now()) }).catch(() => undefined)
      }
      unsubscribe()
    })
  })
}
