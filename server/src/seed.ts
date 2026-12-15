import { randomBytes } from 'node:crypto'
import type { DB } from './db.js'
import * as fixtures from './fixtures.js'
import { toFils } from './rules.js'

/** Inserts the fictional farms, catalogue, harvest batches, listings, visits and updates. */
export function seedCatalogue(db: DB, workspace: string) {
  const farmIds = new Map<string, number>()
  const insertFarm = db.prepare('INSERT INTO farms (workspace_id, name, description, photo, alt, fictional) VALUES (?, ?, ?, ?, ?, 1)')
  for (const name of fixtures.farmNames) {
    const profile = fixtures.farmProfiles[name]
    farmIds.set(name, Number(insertFarm.run(workspace, name, profile.description, profile.photo, profile.alt).lastInsertRowid))
  }
  const farm = (name: string) => farmIds.get(name)!

  const insertProject = db.prepare(`INSERT INTO projects (workspace_id, id, farm_id, name, category, variety, location, description, photo, alt,
    status, stage, care_label, season, expected, shared, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const insertCare = db.prepare('INSERT INTO care_notes (workspace_id, project_id, date_label, note) VALUES (?, ?, ?, ?)')
  fixtures.projects.forEach((project, position) => {
    insertProject.run(workspace, project.id, farm(project.farm), project.name, project.category, project.variety, project.location,
      project.description, project.photo, project.alt, project.status, project.stage, project.careLabel, project.season, project.expected,
      project.shared ? 1 : 0, position)
    for (const care of project.care) insertCare.run(workspace, project.id, care.date, care.note)
  })

  const insertBatch = db.prepare('INSERT INTO harvest_batches (workspace_id, id, project_id, grams, status, position) VALUES (?, ?, ?, ?, ?, ?)')
  fixtures.harvests.forEach((batch, position) => insertBatch.run(workspace, batch.id, batch.projectId, batch.grams, batch.status, position))

  const insertListing = db.prepare('INSERT INTO listings (workspace_id, id, farm_id, name, detail, category, price_fils, icon, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
  fixtures.products.forEach((item, position) => insertListing.run(workspace, item.id, farm(item.farm), item.name, item.detail, item.category, toFils(item.price), item.icon, position))

  const insertExperience = db.prepare('INSERT INTO experiences (workspace_id, id, farm_id, name, date_label, detail, capacity, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
  fixtures.experiences.forEach((item, position) => insertExperience.run(workspace, item.id, farm(item.farm), item.name, item.date, item.detail, item.capacity, position))

  // Updates are listed newest first, so insert the fixture list in reverse.
  const insertUpdate = db.prepare('INSERT INTO farm_updates (workspace_id, farm_id, title, message) VALUES (?, ?, ?, ?)')
  for (const update of [...fixtures.updates].reverse()) insertUpdate.run(workspace, farm(update.farm), update.title, update.message)

  return farmIds
}

/** The permanent live network. Seeded once with the fictional farms so the marketplace is never empty. */
export function ensureLiveWorkspace(db: DB) {
  const exists = db.prepare("SELECT 1 FROM workspaces WHERE id = 'live'").get()
  if (exists) return
  db.transaction(() => {
    db.prepare("INSERT INTO workspaces (id, kind) VALUES ('live', 'live')").run()
    seedCatalogue(db, 'live')
  })()
}

/** Creates an isolated demo sandbox with a member (Noor) and a farmer who manages every demo farm. */
export function createDemoWorkspace(db: DB, ttlDays: number) {
  const workspace = `demo_${randomBytes(9).toString('base64url')}`
  const expires = new Date(Date.now() + ttlDays * 86_400_000).toISOString()
  return db.transaction(() => {
    db.prepare("INSERT INTO workspaces (id, kind, expires_at) VALUES (?, 'demo', ?)").run(workspace, expires)
    const farmIds = seedCatalogue(db, workspace)
    const insertUser = db.prepare('INSERT INTO users (workspace_id, role, name, farm_id, is_demo) VALUES (?, ?, ?, ?, 1)')
    const memberId = Number(insertUser.run(workspace, 'member', 'Noor', null).lastInsertRowid)
    // farm_id NULL on a demo farmer means "manages every farm in this sandbox".
    const farmerId = Number(insertUser.run(workspace, 'farmer', 'Demo grower', null).lastInsertRowid)

    const insertMembership = db.prepare(`INSERT INTO memberships (workspace_id, user_id, name, programme, plan, cycle, gift, legacy)
      VALUES (?, ?, ?, 'Family', ?, ?, 0, 1)`)
    const insertLink = db.prepare('INSERT INTO membership_projects (membership_id, project_id, custom_name, position) VALUES (?, ?, ?, ?)')
    for (const membership of fixtures.memberships) {
      const id = Number(insertMembership.run(workspace, memberId, membership.name, membership.plan, membership.cycle).lastInsertRowid)
      const names = 'projectNames' in membership ? membership.projectNames : {}
      membership.plants.forEach((projectId, position) => insertLink.run(id, projectId, names[projectId] ?? null, position))
    }

    for (const order of fixtures.orders) {
      const id = Number(db.prepare('INSERT INTO orders (workspace_id, farm_id, user_id, total_fils) VALUES (?, ?, ?, ?)')
        .run(workspace, farmIds.get(order.farm), memberId, toFils(order.total)).lastInsertRowid)
      for (const item of order.items) db.prepare('INSERT INTO order_items (order_id, listing_id, name, quantity, unit_fils) VALUES (?, ?, ?, ?, ?)')
        .run(id, item.listingId, item.name, item.quantity, toFils(order.total / item.quantity))
    }
    return { workspace, memberId, farmerId, expires }
  })()
}

/** Removes expired demo sandboxes. Feedback rows are kept because they are evidence from testers. */
export function cleanupExpired(db: DB) {
  const expired = db.prepare("SELECT id FROM workspaces WHERE kind = 'demo' AND expires_at < ?").pluck().all(new Date().toISOString()) as string[]
  const remove = db.transaction((id: string) => {
    db.prepare('DELETE FROM activity_events WHERE workspace_id = ?').run(id)
    db.prepare('DELETE FROM workspaces WHERE id = ?').run(id)
  })
  for (const id of expired) remove(id)
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(new Date().toISOString())
  db.prepare('DELETE FROM join_codes WHERE expires_at < ?').run(new Date().toISOString())
  return expired.length
}
