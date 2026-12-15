import type { User } from './auth.js'
import { publicUser } from './auth.js'
import type { DB } from './db.js'
import { ballots } from './fixtures.js'
import { toAed, type BatchStatus } from './rules.js'

type FarmRow = { id: number; name: string; description: string; contact: string; photo: string; alt: string; fictional: number }
type ProjectRow = {
  id: string; farm_id: number; name: string; category: string; variety: string; location: string; description: string
  photo: string; alt: string; status: string; stage: number; care_label: string; season: string; expected: string; shared: number
}
export type BatchRow = {
  id: string; project_id: string; grams: number; status: BatchStatus; family_grams: number | null; giving_grams: number | null
  fulfilment: string | null; donation_support_grams: number | null; donation_sale_grams: number | null
  donation_status: 'Allocated' | 'Processing' | 'Completed' | null; allocated_by: number | null
  delivery_address: string | null; delivery_contact: string | null
}

/** Farms this farmer can operate. A demo farmer (farm_id NULL) runs every farm in the sandbox. */
export function manageableFarmIds(db: DB, user: User): number[] {
  if (user.role !== 'farmer') return []
  if (user.farm_id) return [user.farm_id]
  if (!user.is_demo) return []
  return db.prepare('SELECT id FROM farms WHERE workspace_id = ? ORDER BY id').pluck().all(user.workspace_id) as number[]
}

export function farms(db: DB, workspace: string) {
  return db.prepare('SELECT id, name, description, contact, photo, alt, fictional FROM farms WHERE workspace_id = ? ORDER BY id').all(workspace) as FarmRow[]
}

export function projectsFor(db: DB, workspace: string, farmNames: Map<number, string>) {
  const rows = db.prepare('SELECT * FROM projects WHERE workspace_id = ? ORDER BY position, rowid').all(workspace) as ProjectRow[]
  const care = db.prepare('SELECT project_id, date_label, note FROM care_notes WHERE workspace_id = ? ORDER BY id').all(workspace) as { project_id: string; date_label: string; note: string }[]
  return rows.map(row => ({
    id: row.id, name: row.name, category: row.category, variety: row.variety, farm: farmNames.get(row.farm_id) ?? '', location: row.location,
    description: row.description, photo: row.photo, alt: row.alt, status: row.status, stage: row.stage, careLabel: row.care_label,
    care: care.filter(note => note.project_id === row.id).map(note => ({ date: note.date_label, note: note.note })),
    season: row.season, expected: row.expected, shared: Boolean(row.shared),
  }))
}

/** `memberName` is passed for the farm only: it sees who a delivery is for and how to reach them. */
export function harvestView(row: BatchRow, memberName?: string) {
  const base = { id: row.id, projectId: row.project_id, grams: row.grams, status: row.status }
  if (row.family_grams === null || row.giving_grams === null) return base
  return {
    ...base,
    allocation: {
      familyGrams: row.family_grams,
      givingGrams: row.giving_grams,
      ...(row.donation_status ? { donation: { supportGrams: row.donation_support_grams ?? 0, saleGrams: row.donation_sale_grams ?? 0, status: row.donation_status } } : {}),
      ...(row.fulfilment ? { fulfilment: row.fulfilment } : {}),
      ...(row.delivery_address ? { address: row.delivery_address } : {}),
      ...(row.delivery_address && memberName ? { member: memberName, contact: row.delivery_contact ?? undefined } : {}),
    },
  }
}

export function listingsFor(db: DB, workspace: string, farmNames: Map<number, string>) {
  const rows = db.prepare('SELECT * FROM listings WHERE workspace_id = ? ORDER BY position, rowid').all(workspace) as
    { id: string; farm_id: number; name: string; detail: string; category: string; price_fils: number; icon: string; available: number }[]
  return rows.map(row => ({ id: row.id, name: row.name, detail: row.detail, category: row.category, farm: farmNames.get(row.farm_id) ?? '',
    price: toAed(row.price_fils), icon: row.icon, available: Boolean(row.available) }))
}

function ordersFor(db: DB, where: string, params: unknown[], farmNames: Map<number, string>, includeCustomer: boolean) {
  const rows = db.prepare(`SELECT o.id, o.farm_id, o.status, o.total_fils, o.created_at, o.fulfilment, o.delivery_address, o.guest_name, o.guest_contact, u.name AS user_name
    FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE ${where} ORDER BY o.id DESC`).all(...params) as
    { id: number; farm_id: number; status: string; total_fils: number; created_at: string; fulfilment: string; delivery_address: string | null; guest_name: string | null; guest_contact: string | null; user_name: string | null }[]
  const items = db.prepare('SELECT name, quantity FROM order_items WHERE order_id = ? ORDER BY rowid')
  return rows.map(row => ({
    id: row.id, farm: farmNames.get(row.farm_id) ?? '', status: row.status, total: toAed(row.total_fils), createdAt: row.created_at, fulfilment: row.fulfilment,
    items: items.all(row.id) as { name: string; quantity: number }[],
    ...(row.delivery_address ? { address: row.delivery_address } : {}),
    // The farm sees who ordered and the contact they gave for arranging collection or delivery.
    ...(includeCustomer ? { customer: row.user_name ?? row.guest_name ?? 'Guest', ...(row.guest_contact ? { contact: row.guest_contact } : {}) } : {}),
  }))
}

type MembershipRow = {
  id: number; name: string; programme: 'Family' | 'Education'; plan: string; cycle: string; gift: number; education_farm_id: number | null
  planting_farm_id: number | null; planting_crop: string | null; user_id: number
}

export function membershipView(db: DB, row: MembershipRow, farmNames: Map<number, string>) {
  const links = db.prepare('SELECT project_id, custom_name FROM membership_projects WHERE membership_id = ? ORDER BY position').all(row.id) as { project_id: string; custom_name: string | null }[]
  const named = links.filter(link => link.custom_name)
  return {
    id: row.id, name: row.name, programme: row.programme, plan: row.plan, cycle: row.cycle, gift: Boolean(row.gift),
    plants: links.map(link => link.project_id),
    ...(named.length ? { projectNames: Object.fromEntries(named.map(link => [link.project_id, link.custom_name])) } : {}),
    ...(row.education_farm_id ? { educationFarm: farmNames.get(row.education_farm_id) } : {}),
    ...(row.planting_farm_id && row.planting_crop ? { planting: { farm: farmNames.get(row.planting_farm_id), crop: row.planting_crop } } : {}),
  }
}

const statusRank = { Requested: 0, Confirmed: 1, Completed: 2 } as const

/** Snapshot of the caller's workspace, shaped like the frontend's former in-memory demo state. */
export function stateFor(db: DB, user: User) {
  const ws = user.workspace_id
  const farmRows = farms(db, ws)
  const farmNames = new Map(farmRows.map(farm => [farm.id, farm.name]))
  const manageable = manageableFarmIds(db, user)
  const manageableSet = new Set(manageable)
  const catalogue = projectsFor(db, ws, farmNames)
  const projectFarm = new Map((db.prepare('SELECT id, farm_id FROM projects WHERE workspace_id = ?').all(ws) as { id: string; farm_id: number }[]).map(p => [p.id, p.farm_id]))
  const workspace = db.prepare('SELECT id, kind, expires_at FROM workspaces WHERE id = ?').get(ws) as { id: string; kind: string; expires_at: string | null }

  const allMemberships = db.prepare('SELECT * FROM memberships WHERE workspace_id = ? ORDER BY id').all(ws) as MembershipRow[]
  let memberships
  let harvests: ReturnType<typeof harvestView>[]
  let orders
  if (user.role === 'member') {
    memberships = allMemberships.filter(row => row.user_id === user.id).map(row => membershipView(db, row, farmNames))
    harvests = (db.prepare('SELECT * FROM harvest_batches WHERE workspace_id = ? AND (allocated_by IS NULL OR allocated_by = ?) ORDER BY position, rowid').all(ws, user.id) as BatchRow[])
      .map(row => harvestView(row))
    orders = ordersFor(db, 'o.workspace_id = ? AND o.user_id = ?', [ws, user.id], farmNames, false)
  } else {
    memberships = allMemberships.map(row => membershipView(db, row, farmNames)).filter(item => {
      const row = allMemberships.find(candidate => candidate.id === item.id)!
      return (row.education_farm_id && manageableSet.has(row.education_farm_id)) || (row.planting_farm_id && manageableSet.has(row.planting_farm_id)) ||
        item.plants.some(id => manageableSet.has(projectFarm.get(id) ?? -1))
    })
    const nameOf = db.prepare('SELECT name FROM users WHERE id = ?').pluck()
    harvests = (db.prepare('SELECT * FROM harvest_batches WHERE workspace_id = ? ORDER BY position, rowid').all(ws) as BatchRow[])
      .filter(batch => manageableSet.has(projectFarm.get(batch.project_id) ?? -1))
      .map(row => harvestView(row, row.delivery_address ? nameOf.get(row.allocated_by) as string | undefined : undefined))
    orders = manageable.length
      ? ordersFor(db, `o.workspace_id = ? AND o.farm_id IN (${manageable.map(() => '?').join(',')})`, [ws, ...manageable], farmNames, true)
      : []
  }

  const experienceRows = db.prepare('SELECT * FROM experiences WHERE workspace_id = ? ORDER BY position').all(ws) as
    { id: string; farm_id: number; name: string; date_label: string; detail: string; capacity: number }[]
  const bookingRows = db.prepare('SELECT b.experience_id, b.user_id, b.seats, b.status, u.name FROM bookings b JOIN users u ON u.id = b.user_id WHERE b.workspace_id = ? ORDER BY b.id').all(ws) as
    { experience_id: string; user_id: number; seats: number; status: keyof typeof statusRank; name: string }[]
  const bookings: Record<string, number> = {}
  const visitStatuses: Record<string, string> = {}
  for (const booking of bookingRows) {
    const experienceFarm = experienceRows.find(item => item.id === booking.experience_id)?.farm_id ?? -1
    const visible = user.role === 'member' ? booking.user_id === user.id : manageableSet.has(experienceFarm)
    if (!visible) continue
    bookings[booking.experience_id] = (bookings[booking.experience_id] ?? 0) + booking.seats
    const current = visitStatuses[booking.experience_id] as keyof typeof statusRank | undefined
    // A farmer sees the least advanced status, so outstanding requests are never hidden.
    if (!current || statusRank[booking.status] < statusRank[current]) visitStatuses[booking.experience_id] = booking.status
  }
  const experiences = experienceRows.map(item => ({
    id: item.id, name: item.name, date: item.date_label, detail: item.detail, farm: farmNames.get(item.farm_id) ?? '', capacity: item.capacity,
    booked: bookingRows.filter(booking => booking.experience_id === item.id).reduce((sum, booking) => sum + booking.seats, 0),
  }))

  const myVotes = db.prepare('SELECT topic, choice FROM votes WHERE workspace_id = ? AND user_id = ?').all(ws, user.id) as { topic: 'crop' | 'product'; choice: string }[]
  const votes = { crop: myVotes.find(vote => vote.topic === 'crop')?.choice ?? '', product: myVotes.find(vote => vote.topic === 'product')?.choice ?? '' }
  const tallyRows = db.prepare('SELECT topic, choice, COUNT(*) AS count FROM votes WHERE workspace_id = ? GROUP BY topic, choice').all(ws) as { topic: 'crop' | 'product'; choice: string; count: number }[]
  const tallies = Object.fromEntries((['crop', 'product'] as const).map(topic => [topic,
    Object.fromEntries(ballots[topic].map(choice => [choice, tallyRows.find(row => row.topic === topic && row.choice === choice)?.count ?? 0]))]))

  const updates = (db.prepare('SELECT id, farm_id, title, message, created_at FROM farm_updates WHERE workspace_id = ? ORDER BY id DESC').all(ws) as
    { id: number; farm_id: number; title: string; message: string; created_at: string }[])
    .map(row => ({ id: row.id, farm: farmNames.get(row.farm_id) ?? '', title: row.title, message: row.message, createdAt: row.created_at }))

  return {
    user: publicUser(user),
    workspace: { id: workspace.id, kind: workspace.kind, expiresAt: workspace.expires_at },
    farms: farmRows.map(farm => ({ name: farm.name, description: farm.description, contact: farm.contact, photo: farm.photo, alt: farm.alt,
      fictional: Boolean(farm.fictional), manageable: manageableSet.has(farm.id) })),
    farmSettings: Object.fromEntries(farmRows.map(farm => [farm.name, { description: farm.description, contact: farm.contact }])),
    catalogue,
    memberships,
    harvests,
    listings: listingsFor(db, ws, farmNames),
    orders,
    experiences,
    bookings,
    visitStatuses,
    votes,
    tallies,
    updates,
    displayName: user.name,
  }
}

export type StateSnapshot = ReturnType<typeof stateFor>
