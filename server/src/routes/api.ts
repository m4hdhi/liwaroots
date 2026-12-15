import { z } from 'zod'
import { requireUser, type User } from '../auth.js'
import { badRequest, body, conflict, forbidden, notFound } from '../errors.js'
import { record } from '../events.js'
import { ballots, categories, plantingCrops, projects as projectFixtures, projectTemplates } from '../fixtures.js'
import { handoverFields, orderFields, placeOrders, requireDeliveryDetails } from '../orders.js'
import {
  batchStatusAfterDonation, batchWeightError, canAllocate, harvestStages, maxSeats, nextBatchId, nextLifecycle,
  nextOrderStatus, nextVisitStatus, participationFor, plans, splitHarvest, toFils,
} from '../rules.js'
import { manageableFarmIds, stateFor, type BatchRow } from '../state.js'
import type { App, Deps } from '../deps.js'

const text = (max: number) => z.string().trim().min(1).max(max)
const optionalText = (max: number) => z.string().trim().max(max).optional()
const lifecycleFrom = z.object({ from: z.enum(['Allocated', 'Processing']) })
const monthLabel = () => new Date().toLocaleString('en', { month: 'short', timeZone: 'Asia/Dubai' })

export function apiRoutes(app: App, deps: Deps) {
  const { db, events } = deps
  const respond = (user: User) => ({ state: stateFor(db, user) })
  const touch = (user: User, type: string, payload: Record<string, unknown> = {}) => record(db, events, user.workspace_id, type, user.id, payload)

  function farmId(user: User, name: string) {
    const id = db.prepare('SELECT id FROM farms WHERE workspace_id = ? AND name = ?').pluck().get(user.workspace_id, name) as number | undefined
    if (!id) throw notFound(`Farm "${name}" was not found.`)
    return id
  }
  function farmerOf(user: User, id: number) {
    if (!manageableFarmIds(db, user).includes(id)) throw forbidden('You can only manage your own farm.')
  }
  function project(user: User, id: string) {
    const row = db.prepare('SELECT id, farm_id, name, shared FROM projects WHERE workspace_id = ? AND id = ?').get(user.workspace_id, id) as
      { id: string; farm_id: number; name: string; shared: number } | undefined
    if (!row) throw notFound(`Project ${id} was not found.`)
    return row
  }
  function batch(user: User, id: string) {
    const row = db.prepare('SELECT * FROM harvest_batches WHERE workspace_id = ? AND id = ?').get(user.workspace_id, id) as BatchRow | undefined
    if (!row) throw notFound(`Harvest batch ${id} was not found.`)
    return row
  }
  function farmerBatch(user: User, id: string) {
    const row = batch(user, id)
    farmerOf(user, project(user, row.project_id).farm_id)
    return row
  }

  app.get('/api/state', c => c.json(respond(requireUser(c, db))))

  app.patch('/api/me', async c => {
    const user = requireUser(c, db)
    const input = await body(c, z.object({ name: text(32) }))
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(input.name, user.id)
    touch(user, 'profile.updated')
    return c.json(respond({ ...user, name: input.name }))
  })

  // ---------- Member ----------

  app.post('/api/memberships', async c => {
    const user = requireUser(c, db, 'member')
    const input = await body(c, z.object({
      programme: z.enum(['Family', 'Education']),
      plan: z.enum(plans).optional(),
      cycle: z.enum(['Monthly', 'Annual']).default('Monthly'),
      gift: z.boolean().default(false),
      name: optionalText(45),
      projectIds: z.array(z.string().max(40)).max(20).default([]),
      projectNames: z.record(z.string(), z.string().trim().max(45)).optional(),
      educationFarm: z.string().max(60).optional(),
      planting: z.object({ farm: z.string().max(60), crop: z.string().max(40) }).optional(),
    }))
    let name = input.name
    let plan: string, cycle = input.cycle, gift = input.gift
    let educationFarmId: number | null = null, plantingFarmId: number | null = null, plantingCrop: string | null = null
    let links: { id: string; customName: string | null }[] = []
    if (input.programme === 'Education') {
      if (!input.educationFarm) throw badRequest('Choose the farm for the education programme.')
      educationFarmId = farmId(user, input.educationFarm)
      plan = 'Education activities'; cycle = 'Annual'; gift = false
      name ||= 'Education Membership'
    } else {
      if (!input.plan) throw badRequest('Choose how you want to take part.')
      plan = input.plan
      if (plan === 'New planting') {
        if (!input.planting) throw badRequest('Choose a farm and crop for the new planting.')
        if (!plantingCrops.includes(input.planting.crop)) throw badRequest('Choose one of the listed crops.')
        plantingFarmId = farmId(user, input.planting.farm)
        plantingCrop = input.planting.crop
        name ||= plantingCrop
      } else {
        const ids = [...new Set(input.projectIds)]
        const chosen = ids.map(id => project(user, id))
        const multiple = plan === 'Multiple plants'
        if (multiple ? chosen.length < 2 : chosen.length !== 1) throw badRequest(multiple ? 'Choose at least two projects.' : 'Choose one project.')
        for (const item of chosen) {
          if (!participationFor({ shared: Boolean(item.shared) }).includes(input.plan)) throw badRequest(`${item.name} does not offer ${plan.toLowerCase()} participation.`)
        }
        links = chosen.map(item => ({ id: item.id, customName: multiple ? input.projectNames?.[item.id]?.trim() || null : null }))
        name ||= chosen[0].name
      }
    }
    db.transaction(() => {
      const id = Number(db.prepare(`INSERT INTO memberships (workspace_id, user_id, name, programme, plan, cycle, gift, education_farm_id, planting_farm_id, planting_crop)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(user.workspace_id, user.id, name, input.programme, plan, cycle, gift ? 1 : 0,
        educationFarmId, plantingFarmId, plantingCrop).lastInsertRowid)
      links.forEach((link, position) => db.prepare('INSERT INTO membership_projects (membership_id, project_id, custom_name, position) VALUES (?, ?, ?, ?)')
        .run(id, link.id, link.customName, position))
    })()
    touch(user, 'membership.created', { programme: input.programme, plan })
    return c.json(respond(user), 201)
  })

  app.post('/api/harvests/:id/allocate', async c => {
    const user = requireUser(c, db, 'member')
    const input = await body(c, z.object({ percent: z.number().int().min(0).max(100), ...handoverFields }))
    const id = c.req.param('id')
    const row = batch(user, id)
    const owns = db.prepare(`SELECT 1 FROM memberships m JOIN membership_projects mp ON mp.membership_id = m.id
      WHERE m.workspace_id = ? AND m.user_id = ? AND m.gift = 0 AND m.programme = 'Family' AND mp.project_id = ?`).get(user.workspace_id, user.id, row.project_id)
    if (!owns) throw forbidden('This batch is not part of your Family membership projects.')
    if (!canAllocate(row) || row.family_grams !== null) throw conflict('This batch is not ready to collect or was already allocated.', 'not_allocatable')
    const split = splitHarvest(row.grams, input.percent)
    // A fully donated batch has no family share to hand over, so it needs no delivery details.
    if (split.familyGrams > 0) requireDeliveryDetails(input)
    const delivery = split.familyGrams > 0 && input.fulfilment === 'Home delivery'
    const changes = db.prepare(`UPDATE harvest_batches SET status = 'Allocated', family_grams = ?, giving_grams = ?, fulfilment = ?, delivery_address = ?, delivery_contact = ?,
      donation_support_grams = ?, donation_sale_grams = ?, donation_status = ?, allocated_by = ?, allocated_at = ?, updated_at = ?
      WHERE workspace_id = ? AND id = ? AND status = 'Ready to collect' AND family_grams IS NULL`).run(
      split.familyGrams, split.givingGrams, split.familyGrams > 0 ? input.fulfilment : null, delivery ? input.address : null, delivery ? input.contact : null,
      split.givingGrams ? split.givingGrams : null, split.givingGrams ? 0 : null, split.givingGrams ? 'Allocated' : null,
      user.id, new Date().toISOString(), new Date().toISOString(), user.workspace_id, id).changes
    if (changes !== 1) throw conflict('This batch was allocated a moment ago.', 'not_allocatable')
    touch(user, 'harvest.allocated', { batch: id, familyGrams: split.familyGrams, givingGrams: split.givingGrams })
    return c.json(respond(user))
  })

  app.post('/api/orders', async c => {
    const user = requireUser(c, db, 'member')
    const input = await body(c, z.object(orderFields))
    const ids = placeOrders(db, user.workspace_id, input.items, { userId: user.id }, input)
    touch(user, 'order.placed', { orders: ids.length })
    return c.json({ ...respond(user), orderIds: ids }, 201)
  })

  app.put('/api/bookings/:experienceId', async c => {
    const user = requireUser(c, db, 'member')
    const input = await body(c, z.object({ seats: z.number().int().min(1).max(100) }))
    const experienceId = c.req.param('experienceId')
    db.transaction(() => {
      const experience = db.prepare('SELECT id, capacity, name FROM experiences WHERE workspace_id = ? AND id = ?').get(user.workspace_id, experienceId) as
        { id: string; capacity: number; name: string } | undefined
      if (!experience) throw notFound('This activity was not found.')
      if (input.seats > maxSeats(experience.id, experience.capacity)) throw badRequest(`You can book up to ${maxSeats(experience.id, experience.capacity)} places for this activity.`)
      const existing = db.prepare('SELECT status FROM bookings WHERE workspace_id = ? AND experience_id = ? AND user_id = ?').get(user.workspace_id, experienceId, user.id) as { status: string } | undefined
      if (existing?.status === 'Completed') throw conflict('This visit is already completed.')
      const taken = db.prepare('SELECT COALESCE(SUM(seats), 0) FROM bookings WHERE workspace_id = ? AND experience_id = ? AND user_id != ?').pluck()
        .get(user.workspace_id, experienceId, user.id) as number
      if (taken + input.seats > experience.capacity) {
        const left = Math.max(0, experience.capacity - taken)
        throw conflict(left ? `Only ${left} ${left === 1 ? 'place is' : 'places are'} left for ${experience.name}.` : `${experience.name} is fully booked.`, 'capacity')
      }
      db.prepare(`INSERT INTO bookings (workspace_id, experience_id, user_id, seats, status) VALUES (?, ?, ?, ?, 'Requested')
        ON CONFLICT (workspace_id, experience_id, user_id) DO UPDATE SET seats = excluded.seats, status = 'Requested', updated_at = excluded.updated_at`)
        .run(user.workspace_id, experienceId, user.id, input.seats)
    })()
    touch(user, 'booking.saved', { experience: experienceId, seats: input.seats })
    return c.json(respond(user))
  })

  app.delete('/api/bookings/:experienceId', c => {
    const user = requireUser(c, db, 'member')
    const changes = db.prepare("DELETE FROM bookings WHERE workspace_id = ? AND experience_id = ? AND user_id = ? AND status != 'Completed'")
      .run(user.workspace_id, c.req.param('experienceId'), user.id).changes
    if (!changes) throw notFound('There is no open booking to cancel.')
    touch(user, 'booking.cancelled', { experience: c.req.param('experienceId') })
    return c.json(respond(user))
  })

  app.put('/api/votes/:topic', async c => {
    const user = requireUser(c, db)
    const parsed = z.enum(['crop', 'product']).safeParse(c.req.param('topic'))
    if (!parsed.success) throw notFound('Unknown ballot.')
    const topic = parsed.data
    const input = await body(c, z.object({ choice: z.string().max(60) }))
    if (!(ballots[topic] as readonly string[]).includes(input.choice)) throw badRequest('Choose one of the ballot options.')
    db.prepare(`INSERT INTO votes (workspace_id, user_id, topic, choice) VALUES (?, ?, ?, ?)
      ON CONFLICT (workspace_id, user_id, topic) DO UPDATE SET choice = excluded.choice, updated_at = excluded.updated_at`).run(user.workspace_id, user.id, topic, input.choice)
    touch(user, 'vote.cast', { topic })
    return c.json(respond(user))
  })

  // ---------- Farmer ----------

  app.patch('/api/farm/settings', async c => {
    const user = requireUser(c, db, 'farmer')
    const input = await body(c, z.object({ farm: z.string().max(60), description: z.string().trim().max(230), contact: z.string().trim().max(140).default('') }))
    const id = farmId(user, input.farm)
    farmerOf(user, id)
    db.prepare('UPDATE farms SET description = ?, contact = ? WHERE id = ?').run(input.description, input.contact, id)
    touch(user, 'farm.updated')
    return c.json(respond(user))
  })

  app.post('/api/farm/updates', async c => {
    const user = requireUser(c, db, 'farmer')
    const input = await body(c, z.object({ farm: z.string().max(60), title: text(70), message: text(260) }))
    const id = farmId(user, input.farm)
    farmerOf(user, id)
    db.prepare('INSERT INTO farm_updates (workspace_id, farm_id, title, message) VALUES (?, ?, ?, ?)').run(user.workspace_id, id, input.title, input.message)
    touch(user, 'update.published')
    return c.json(respond(user), 201)
  })

  const projectFields = { name: text(45), variety: text(40), location: text(45), status: text(30), description: optionalText(180), care: optionalText(180) }

  app.post('/api/projects', async c => {
    const user = requireUser(c, db, 'farmer')
    const input = await body(c, z.object({ farm: z.string().max(60), category: z.enum(categories), ...projectFields }))
    const farm = farmId(user, input.farm)
    farmerOf(user, farm)
    const template = projectFixtures.find(item => item.id === projectTemplates[input.category])!
    const planting = input.category === 'New planting'
    const existing = db.prepare("SELECT id FROM projects WHERE workspace_id = ? AND id LIKE 'FP-%'").pluck().all(user.workspace_id) as string[]
    let sequence = existing.length + 1
    while (existing.includes(`FP-${String(sequence).padStart(3, '0')}`)) sequence++
    const id = `FP-${String(sequence).padStart(3, '0')}`
    const position = (db.prepare('SELECT COALESCE(MAX(position), 0) + 1 FROM projects WHERE workspace_id = ?').pluck().get(user.workspace_id) as number)
    db.transaction(() => {
      db.prepare(`INSERT INTO projects (workspace_id, id, farm_id, name, category, variety, location, description, photo, alt, status, stage,
        care_label, season, expected, shared, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
        user.workspace_id, id, farm, input.name, input.category, input.variety, input.location, input.description || `${input.variety} · ${input.location}`,
        planting ? 'seedling.webp' : template.photo, planting ? 'A young palm being planted' : template.alt, input.status, planting ? 1 : template.stage,
        planting ? 'Establishment notes' : template.careLabel, planting ? 'Site preparation → planting → establishment.' : template.season,
        planting ? 'Once the crop is established.' : template.expected, planting ? 0 : template.shared ? 1 : 0, position)
      if (input.care) db.prepare('INSERT INTO care_notes (workspace_id, project_id, date_label, note) VALUES (?, ?, ?, ?)').run(user.workspace_id, id, monthLabel(), input.care)
    })()
    touch(user, 'project.saved', { project: id })
    return c.json({ ...respond(user), projectId: id }, 201)
  })

  app.patch('/api/projects/:id', async c => {
    const user = requireUser(c, db, 'farmer')
    const input = await body(c, z.object(projectFields))
    const row = project(user, c.req.param('id'))
    farmerOf(user, row.farm_id)
    db.transaction(() => {
      db.prepare(`UPDATE projects SET name = ?, variety = ?, location = ?, status = ?, description = COALESCE(NULLIF(?, ''), description)
        WHERE workspace_id = ? AND id = ?`).run(input.name, input.variety, input.location, input.status, input.description ?? '', user.workspace_id, row.id)
      if (input.care) db.prepare('INSERT INTO care_notes (workspace_id, project_id, date_label, note) VALUES (?, ?, ?, ?)').run(user.workspace_id, row.id, monthLabel(), input.care)
    })()
    touch(user, 'project.saved', { project: row.id })
    return c.json(respond(user))
  })

  const batchInput = z.object({ grams: z.number().int(), status: z.enum(harvestStages) })

  app.post('/api/harvests', async c => {
    const user = requireUser(c, db, 'farmer')
    const input = await body(c, batchInput.extend({ projectId: z.string().max(40) }))
    const row = project(user, input.projectId)
    farmerOf(user, row.farm_id)
    const error = batchWeightError(input.grams, input.status)
    if (error) throw badRequest(error)
    const id = nextBatchId(row.id, db.prepare('SELECT id FROM harvest_batches WHERE workspace_id = ?').pluck().all(user.workspace_id) as string[])
    const position = db.prepare('SELECT COALESCE(MAX(position), 0) + 1 FROM harvest_batches WHERE workspace_id = ?').pluck().get(user.workspace_id) as number
    db.prepare('INSERT INTO harvest_batches (workspace_id, id, project_id, grams, status, position) VALUES (?, ?, ?, ?, ?, ?)')
      .run(user.workspace_id, id, row.id, input.grams, input.status, position)
    touch(user, 'batch.saved', { batch: id })
    return c.json({ ...respond(user), batchId: id }, 201)
  })

  app.patch('/api/harvests/:id', async c => {
    const user = requireUser(c, db, 'farmer')
    const input = await body(c, batchInput)
    const row = farmerBatch(user, c.req.param('id'))
    if (row.family_grams !== null) throw conflict('An allocated batch can no longer be edited.')
    const error = batchWeightError(input.grams, input.status)
    if (error) throw badRequest(error)
    const changes = db.prepare("UPDATE harvest_batches SET grams = ?, status = ?, updated_at = ? WHERE workspace_id = ? AND id = ? AND family_grams IS NULL")
      .run(input.grams, input.status, new Date().toISOString(), user.workspace_id, row.id).changes
    if (!changes) throw conflict('This batch was allocated a moment ago.')
    touch(user, 'batch.saved', { batch: row.id })
    return c.json(respond(user))
  })

  app.post('/api/harvests/:id/fulfilment/advance', async c => {
    const user = requireUser(c, db, 'farmer')
    const { from } = await body(c, lifecycleFrom)
    const row = farmerBatch(user, c.req.param('id'))
    if ((row.family_grams ?? 0) <= 0) throw conflict('This batch has no family share to fulfil.')
    const changes = db.prepare('UPDATE harvest_batches SET status = ?, updated_at = ? WHERE workspace_id = ? AND id = ? AND status = ?')
      .run(nextLifecycle(from), new Date().toISOString(), user.workspace_id, row.id, from).changes
    if (!changes) throw conflict('This fulfilment was already updated.', 'stale_status')
    touch(user, 'harvest.fulfilment.advanced', { batch: row.id, status: nextLifecycle(from) })
    return c.json(respond(user))
  })

  app.patch('/api/harvests/:id/donation', async c => {
    const user = requireUser(c, db, 'farmer')
    const { salePercent } = await body(c, z.object({ salePercent: z.number().int().min(0).max(100) }))
    const row = farmerBatch(user, c.req.param('id'))
    if (row.donation_status !== 'Allocated' || !row.giving_grams) throw conflict('Only a donation awaiting processing can be re-planned.')
    const split = splitHarvest(row.giving_grams, salePercent)
    db.prepare('UPDATE harvest_batches SET donation_support_grams = ?, donation_sale_grams = ?, updated_at = ? WHERE workspace_id = ? AND id = ?')
      .run(split.familyGrams, split.givingGrams, new Date().toISOString(), user.workspace_id, row.id)
    touch(user, 'donation.planned', { batch: row.id })
    return c.json(respond(user))
  })

  app.post('/api/harvests/:id/donation/advance', async c => {
    const user = requireUser(c, db, 'farmer')
    const { from } = await body(c, lifecycleFrom)
    const row = farmerBatch(user, c.req.param('id'))
    if (row.donation_status !== from) throw conflict('This donation was already updated.', 'stale_status')
    const next = nextLifecycle(from)
    db.prepare('UPDATE harvest_batches SET donation_status = ?, status = ?, updated_at = ? WHERE workspace_id = ? AND id = ?')
      .run(next, batchStatusAfterDonation(row, next), new Date().toISOString(), user.workspace_id, row.id)
    touch(user, next === 'Completed' ? 'donation.completed' : 'donation.started', { batch: row.id, ...(next === 'Completed' ? { givingGrams: row.giving_grams } : {}) })
    return c.json(respond(user))
  })

  const listingFields = {
    name: text(45), category: text(25), detail: z.string().trim().max(75).default(''),
    price: z.number().min(0.01).max(10_000), available: z.boolean().default(true),
  }

  app.post('/api/listings', async c => {
    const user = requireUser(c, db, 'farmer')
    const input = await body(c, z.object({ farm: z.string().max(60), ...listingFields }))
    const farm = farmId(user, input.farm)
    farmerOf(user, farm)
    const count = db.prepare("SELECT COUNT(*) FROM listings WHERE workspace_id = ?").pluck().get(user.workspace_id) as number
    let sequence = count + 1
    while (db.prepare('SELECT 1 FROM listings WHERE workspace_id = ? AND id = ?').get(user.workspace_id, `listing-${sequence}`)) sequence++
    const position = db.prepare('SELECT COALESCE(MAX(position), 0) + 1 FROM listings WHERE workspace_id = ?').pluck().get(user.workspace_id) as number
    db.prepare('INSERT INTO listings (workspace_id, id, farm_id, name, detail, category, price_fils, icon, available, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(user.workspace_id, `listing-${sequence}`, farm, input.name, input.detail, input.category, toFils(input.price), 'basket', input.available ? 1 : 0, position)
    touch(user, 'listing.saved')
    return c.json(respond(user), 201)
  })

  app.patch('/api/listings/:id', async c => {
    const user = requireUser(c, db, 'farmer')
    const input = await body(c, z.object(listingFields))
    const row = db.prepare('SELECT farm_id FROM listings WHERE workspace_id = ? AND id = ?').get(user.workspace_id, c.req.param('id')) as { farm_id: number } | undefined
    if (!row) throw notFound('Listing not found.')
    farmerOf(user, row.farm_id)
    db.prepare('UPDATE listings SET name = ?, detail = ?, category = ?, price_fils = ?, available = ? WHERE workspace_id = ? AND id = ?')
      .run(input.name, input.detail, input.category, toFils(input.price), input.available ? 1 : 0, user.workspace_id, c.req.param('id'))
    touch(user, 'listing.saved')
    return c.json(respond(user))
  })

  app.post('/api/orders/:id/advance', async c => {
    const user = requireUser(c, db, 'farmer')
    const { from } = await body(c, z.object({ from: z.enum(['Pending', 'Processing']) }))
    const order = db.prepare('SELECT id, farm_id FROM orders WHERE workspace_id = ? AND id = ?').get(user.workspace_id, Number(c.req.param('id'))) as { id: number; farm_id: number } | undefined
    if (!order) throw notFound('Order not found.')
    farmerOf(user, order.farm_id)
    const changes = db.prepare('UPDATE orders SET status = ? WHERE id = ? AND status = ?').run(nextOrderStatus(from), order.id, from).changes
    if (!changes) throw conflict('This order was already updated.', 'stale_status')
    touch(user, 'order.advanced', { order: order.id, status: nextOrderStatus(from) })
    return c.json(respond(user))
  })

  app.post('/api/experiences/:id/advance', async c => {
    const user = requireUser(c, db, 'farmer')
    const { from } = await body(c, z.object({ from: z.enum(['Requested', 'Confirmed']) }))
    const experience = db.prepare('SELECT id, farm_id FROM experiences WHERE workspace_id = ? AND id = ?').get(user.workspace_id, c.req.param('id')) as { id: string; farm_id: number } | undefined
    if (!experience) throw notFound('Activity not found.')
    farmerOf(user, experience.farm_id)
    const changes = db.prepare("UPDATE bookings SET status = ?, updated_at = ? WHERE workspace_id = ? AND experience_id = ? AND status = ?")
      .run(nextVisitStatus(from), new Date().toISOString(), user.workspace_id, experience.id, from).changes
    if (!changes) throw conflict('These bookings were already updated.', 'stale_status')
    touch(user, 'booking.advanced', { experience: experience.id, status: nextVisitStatus(from), bookings: changes })
    return c.json(respond(user))
  })
}
