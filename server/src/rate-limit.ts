import type { Context } from 'hono'
import { getConnInfo } from '@hono/node-server/conninfo'
import { ApiError } from './errors.js'

type Window = { count: number; reset: number }

/** Fixed-window, in-memory rate limiter keyed by client IP and bucket. */
export class RateLimiter {
  private windows = new Map<string, Window>()
  constructor(private trustProxy: boolean) {}

  clientIp(c: Context) {
    if (this.trustProxy) {
      const forwarded = c.req.header('x-forwarded-for')?.split(',')[0]?.trim()
      if (forwarded) return forwarded
    }
    try {
      return getConnInfo(c).remote.address ?? 'unknown'
    } catch {
      return 'unknown'
    }
  }

  check(c: Context, bucket: string, limit: number, windowMs: number) {
    const key = `${bucket}:${this.clientIp(c)}`
    const time = Date.now()
    const current = this.windows.get(key)
    if (!current || current.reset <= time) {
      this.windows.set(key, { count: 1, reset: time + windowMs })
      return
    }
    current.count++
    if (current.count > limit) {
      c.header('Retry-After', String(Math.ceil((current.reset - time) / 1000)))
      throw new ApiError(429, 'rate_limited', 'Too many attempts. Please wait a moment and try again.')
    }
  }

  sweep() {
    const time = Date.now()
    for (const [key, window] of this.windows) if (window.reset <= time) this.windows.delete(key)
  }
}
