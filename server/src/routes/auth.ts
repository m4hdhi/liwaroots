import { z } from 'zod'
import { bearer, createSession, hashPassword, hashToken, publicUser, randomToken, requireUser, userForToken, verifyPassword, type User } from '../auth.js'
import { body, conflict, forbidden, notFound, unauthorized } from '../errors.js'
import { record } from '../events.js'
import { createDemoWorkspace } from '../seed.js'
import type { App, Deps } from '../deps.js'

const role = z.enum(['member', 'farmer'])
const email = z.string().trim().toLowerCase().email().max(120)

function loadUser(deps: Deps, id: number) {
  return deps.db.prepare(`SELECT u.id, u.workspace_id, w.kind AS workspace_kind, u.role, u.name, u.email, u.farm_id, u.is_demo
    FROM users u JOIN workspaces w ON w.id = u.workspace_id WHERE u.id = ?`).get(id) as User
}

function counterpartOf(deps: Deps, user: User) {
  return deps.db.prepare("SELECT id FROM users WHERE workspace_id = ? AND role != ? AND is_demo = 1 ORDER BY id LIMIT 1").pluck()
    .get(user.workspace_id, user.role) as number | undefined
}

export function authRoutes(app: App, deps: Deps) {
  const { db, config, limiter, events } = deps

  app.post('/api/auth/demo', async c => {
    limiter.check(c, 'demo', 40, 3_600_000)
    const input = await body(c, z.object({ role: role.default('member') }))
    const sandbox = createDemoWorkspace(db, config.demoTtlDays)
    const primaryId = input.role === 'member' ? sandbox.memberId : sandbox.farmerId
    const counterpartId = input.role === 'member' ? sandbox.farmerId : sandbox.memberId
    record(db, events, sandbox.workspace, 'sandbox.created', primaryId, { role: input.role })
    const user = loadUser(deps, primaryId)
    const counterpart = loadUser(deps, counterpartId)
    return c.json({
      token: createSession(db, primaryId), user: publicUser(user),
      counterpartToken: createSession(db, counterpartId), counterpart: publicUser(counterpart),
      workspace: { id: sandbox.workspace, kind: 'demo', expiresAt: sandbox.expires },
    }, 201)
  })

  // A one-time code another device can use to join this sandbox, by default in the other role.
  app.post('/api/auth/demo/share', async c => {
    const user = requireUser(c, db)
    if (user.workspace_kind !== 'demo') throw forbidden('Sharing is available for demo sandboxes only.')
    const input = await body(c, z.object({ role: role.optional() }))
    const target = input.role === undefined || input.role !== user.role ? counterpartOf(deps, user) : user.id
    if (!target) throw notFound('No account is available to share in this sandbox.')
    const code = randomToken(9)
    const expires = new Date(Date.now() + 24 * 3_600_000).toISOString()
    db.prepare('INSERT INTO join_codes (code, user_id, expires_at) VALUES (?, ?, ?)').run(code, target, expires)
    const shared = loadUser(deps, target)
    return c.json({ code, role: shared.role, url: `${config.publicAppUrl}/#/join/${code}`, expiresAt: expires }, 201)
  })

  app.post('/api/auth/join', async c => {
    limiter.check(c, 'join', 60, 3_600_000)
    const input = await body(c, z.object({ code: z.string().min(6).max(64) }))
    const nowIso = new Date().toISOString()
    const claimed = db.transaction(() => {
      const row = db.prepare('SELECT user_id FROM join_codes WHERE code = ? AND used_at IS NULL AND expires_at > ?').get(input.code, nowIso) as { user_id: number } | undefined
      if (!row) return undefined
      db.prepare('UPDATE join_codes SET used_at = ? WHERE code = ?').run(nowIso, input.code)
      return row.user_id
    })()
    if (!claimed) throw notFound('This join link has expired or was already used. Create a new one from the other device.')
    const user = loadUser(deps, claimed)
    const counterpartId = counterpartOf(deps, user)
    return c.json({
      token: createSession(db, user.id), user: publicUser(user),
      ...(counterpartId ? { counterpartToken: createSession(db, counterpartId), counterpart: publicUser(loadUser(deps, counterpartId)) } : {}),
      workspace: { id: user.workspace_id, kind: user.workspace_kind },
    })
  })

  app.post('/api/auth/signup', async c => {
    limiter.check(c, 'signup', 12, 3_600_000)
    const input = await body(c, z.object({
      role, name: z.string().trim().min(1).max(60), email, password: z.string().min(8, 'Use at least 8 characters.').max(200),
      farmName: z.string().trim().min(2).max(60).optional(), inviteCode: z.string().trim().max(100).optional(),
    }))
    if (input.role === 'farmer') {
      if (!config.farmerInviteCode) throw forbidden('Farmer sign-up is not open on this server yet.')
      if (input.inviteCode !== config.farmerInviteCode) throw forbidden('That farmer invite code is not valid.')
      if (!input.farmName) throw conflict('Enter the name of your farm.', 'farm_name_required')
    }
    if (db.prepare("SELECT 1 FROM users WHERE workspace_id = 'live' AND email = ?").get(input.email)) throw conflict('An account with this email already exists. Sign in instead.', 'email_taken')
    if (input.farmName && db.prepare("SELECT 1 FROM farms WHERE workspace_id = 'live' AND name = ?").get(input.farmName)) throw conflict('A farm with this name is already on the network.', 'farm_taken')
    const passwordHash = await hashPassword(input.password)
    const userId = db.transaction(() => {
      const farmId = input.role === 'farmer'
        ? Number(db.prepare("INSERT INTO farms (workspace_id, name, description, fictional) VALUES ('live', ?, ?, 0)")
          .run(input.farmName, `${input.farmName} is a Liwa farm on the Liwa Roots network.`).lastInsertRowid)
        : null
      return Number(db.prepare("INSERT INTO users (workspace_id, role, name, email, password_hash, farm_id) VALUES ('live', ?, ?, ?, ?, ?)")
        .run(input.role, input.name, input.email, passwordHash, farmId).lastInsertRowid)
    })()
    record(db, events, 'live', 'user.signup', userId, { role: input.role })
    return c.json({ token: createSession(db, userId), user: publicUser(loadUser(deps, userId)) }, 201)
  })

  app.post('/api/auth/login', async c => {
    limiter.check(c, 'login', 20, 900_000)
    const input = await body(c, z.object({ email, password: z.string().min(1).max(200) }))
    const row = db.prepare("SELECT id, password_hash FROM users WHERE workspace_id = 'live' AND email = ?").get(input.email) as { id: number; password_hash: string | null } | undefined
    const valid = await verifyPassword(input.password, row?.password_hash ?? null)
    if (!row || !valid) throw unauthorized('Email or password is incorrect.')
    return c.json({ token: createSession(db, row.id), user: publicUser(loadUser(deps, row.id)) })
  })

  app.post('/api/auth/logout', c => {
    const token = bearer(c)
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
    return c.json({ ok: true })
  })

  app.get('/api/me', c => {
    const user = userForToken(db, bearer(c))
    if (!user) throw unauthorized()
    return c.json({ user: publicUser(user) })
  })
}
