import type { Hono } from 'hono'
import type { Config } from './config.js'
import type { DB } from './db.js'
import type { Events } from './events.js'
import type { RateLimiter } from './rate-limit.js'

export type Deps = { db: DB; events: Events; config: Config; limiter: RateLimiter }
export type App = Hono
