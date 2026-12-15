import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import type { Context } from 'hono'
import type { DB } from './db.js'
import { forbidden, unauthorized } from './errors.js'

const scrypt = promisify(scryptCallback) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>
const SESSION_DAYS = 30

export type User = {
  id: number
  workspace_id: string
  workspace_kind: 'demo' | 'live'
  role: 'member' | 'farmer'
  name: string
  email: string | null
  farm_id: number | null
  is_demo: number
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const key = await scrypt(password, salt, 64)
  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`
}

export async function verifyPassword(password: string, stored: string | null) {
  const [scheme, saltText, keyText] = (stored ?? '').split('$')
  // Hash a dummy password when the account has none, so timing does not reveal which emails exist.
  const salt = scheme === 'scrypt' && saltText ? Buffer.from(saltText, 'base64url') : randomBytes(16)
  const expected = scheme === 'scrypt' && keyText ? Buffer.from(keyText, 'base64url') : randomBytes(64)
  const actual = await scrypt(password, salt, 64)
  return scheme === 'scrypt' && actual.length === expected.length && timingSafeEqual(actual, expected)
}

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')
export const randomToken = (bytes = 32) => randomBytes(bytes).toString('base64url')

export function createSession(db: DB, userId: number) {
  const token = randomToken()
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString()
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(hashToken(token), userId, expires)
  return token
}

export function userForToken(db: DB, token: string | undefined): User | undefined {
  if (!token) return undefined
  return db.prepare(`SELECT u.id, u.workspace_id, w.kind AS workspace_kind, u.role, u.name, u.email, u.farm_id, u.is_demo
    FROM sessions s JOIN users u ON u.id = s.user_id JOIN workspaces w ON w.id = u.workspace_id
    WHERE s.token_hash = ? AND s.expires_at > ?`).get(hashToken(token), new Date().toISOString()) as User | undefined
}

export function bearer(c: Context) {
  const header = c.req.header('authorization')
  return header?.startsWith('Bearer ') ? header.slice(7).trim() : undefined
}

export function optionalUser(c: Context, db: DB) {
  return userForToken(db, bearer(c))
}

export function requireUser(c: Context, db: DB, role?: User['role']) {
  const user = optionalUser(c, db)
  if (!user) throw unauthorized()
  if (role && user.role !== role) throw forbidden(`This action needs a ${role} account.`)
  return user
}

export function publicUser(user: User) {
  return { id: user.id, role: user.role, name: user.name, email: user.email, workspace: { id: user.workspace_id, kind: user.workspace_kind }, isDemo: Boolean(user.is_demo) }
}
