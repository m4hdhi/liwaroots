import { EventEmitter } from 'node:events'
import type { DB } from './db.js'

export type ChangeEvent = { workspace: string; type: string; at: string }

/** In-process fan-out of workspace changes to Server-Sent Event subscribers. */
export class Events {
  private emitter = new EventEmitter()
  constructor() { this.emitter.setMaxListeners(0) }
  publish(event: ChangeEvent) { this.emitter.emit(event.workspace, event) }
  subscribe(workspace: string, listener: (event: ChangeEvent) => void) {
    this.emitter.on(workspace, listener)
    return () => { this.emitter.off(workspace, listener) }
  }
}

/** Records an activity event, bumps durable counters and notifies live subscribers. */
export function record(db: DB, events: Events, workspace: string, type: string, actorId: number | null, payload: Record<string, unknown> = {}) {
  db.prepare('INSERT INTO activity_events (workspace_id, type, actor_id, payload) VALUES (?, ?, ?, ?)').run(workspace, type, actorId, JSON.stringify(payload))
  const kind = workspace === 'live' ? 'live' : 'demo'
  db.prepare('INSERT INTO counters (name, value) VALUES (?, 1) ON CONFLICT(name) DO UPDATE SET value = value + 1').run(`${kind}.${type}`)
  const grams = typeof payload.givingGrams === 'number' ? payload.givingGrams : undefined
  if (grams) db.prepare('INSERT INTO counters (name, value) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET value = value + excluded.value').run(`${kind}.${type}.givingGrams`, grams)
  events.publish({ workspace, type, at: new Date().toISOString() })
}
