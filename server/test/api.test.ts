import { beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { loadConfig } from '../src/config.js'
import { openDatabase, type DB } from '../src/db.js'
import { batchStatusAfterDonation, batchWeightError, nextBatchId, participationFor, splitHarvest } from '../src/rules.js'
import { cleanupExpired } from '../src/seed.js'

type Json = Record<string, any>
let db: DB
let app: ReturnType<typeof createApp>['app']

beforeEach(() => {
  db = openDatabase(':memory:')
  app = createApp(db, loadConfig({ FARMER_INVITE_CODE: 'grow-liwa', CORS_ORIGINS: 'http://localhost:5173' }), { log: false }).app
})

async function call(method: string, path: string, options: { token?: string; body?: unknown } = {}) {
  const response = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', ...(options.token ? { authorization: `Bearer ${options.token}` } : {}) },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })
  return { status: response.status, json: await response.json() as Json }
}

async function sandbox(role: 'member' | 'farmer' = 'member') {
  const { json } = await call('POST', '/api/auth/demo', { body: { role } })
  return { member: role === 'member' ? json.token : json.counterpartToken, farmer: role === 'farmer' ? json.token : json.counterpartToken, workspace: json.workspace.id as string }
}

const batchOf = (state: Json, id: string) => state.harvests.find((batch: Json) => batch.id === id)

describe('business rules', () => {
  it('splits harvest weight with rounding', () => {
    expect(splitHarvest(12000, 50)).toEqual({ givingGrams: 6000, familyGrams: 6000 })
    expect(splitHarvest(750, 33)).toEqual({ givingGrams: 248, familyGrams: 502 })
    expect(splitHarvest(2000, 0)).toEqual({ givingGrams: 0, familyGrams: 2000 })
  })
  it('limits shared participation to shared projects', () => {
    expect(participationFor({ shared: false })).not.toContain('Shared plant')
    expect(participationFor({ shared: true })).toContain('Shared plant')
  })
  it('validates batch weights and numbering', () => {
    expect(batchWeightError(0, 'Ready to collect')).toBeTruthy()
    expect(batchWeightError(500_001, 'Growing')).toBeTruthy()
    expect(batchWeightError(1000, 'Growing')).toBeUndefined()
    expect(nextBatchId('DD-017', ['DD-017-01'])).toBe('DD-017-02')
  })
  it('lets a donation-only batch follow the donation status', () => {
    expect(batchStatusAfterDonation({ status: 'Allocated', family_grams: 0 }, 'Processing')).toBe('Processing')
    expect(batchStatusAfterDonation({ status: 'Allocated', family_grams: 10 }, 'Processing')).toBe('Allocated')
  })
})

describe('demo sandbox walkthrough', () => {
  it('seeds the frontend fixtures', async () => {
    const { member } = await sandbox()
    const { json } = await call('GET', '/api/state', { token: member })
    expect(json.state.memberships.map((item: Json) => item.name)).toEqual(['Sunrise', 'Golden Hive', 'Oasis Garden'])
    expect(json.state.catalogue).toHaveLength(13)
    expect(batchOf(json.state, 'DD-017-01')).toMatchObject({ grams: 12000, status: 'Ready to collect' })
    expect(json.state.orders[0]).toMatchObject({ total: 70, farm: 'Dune & Date Farm' })
  })

  it('runs allocation, fulfilment and distribution across roles', async () => {
    const { member, farmer } = await sandbox()
    const allocated = await call('POST', '/api/harvests/DD-017-01/allocate', { token: member, body: { percent: 50, fulfilment: 'Home delivery', address: 'Villa 12, Madinat Zayed', contact: '+971500000001' } })
    expect(allocated.status).toBe(200)
    expect(batchOf(allocated.json.state, 'DD-017-01').allocation).toMatchObject({ familyGrams: 6000, givingGrams: 6000, fulfilment: 'Home delivery' })

    const again = await call('POST', '/api/harvests/DD-017-01/allocate', { token: member, body: { percent: 10 } })
    expect(again.status).toBe(409)

    await call('POST', '/api/harvests/DD-017-01/fulfilment/advance', { token: farmer, body: { from: 'Allocated' } })
    const stale = await call('POST', '/api/harvests/DD-017-01/fulfilment/advance', { token: farmer, body: { from: 'Allocated' } })
    expect(stale.status).toBe(409)
    await call('POST', '/api/harvests/DD-017-01/fulfilment/advance', { token: farmer, body: { from: 'Processing' } })
    await call('PATCH', '/api/harvests/DD-017-01/donation', { token: farmer, body: { salePercent: 25 } })
    await call('POST', '/api/harvests/DD-017-01/donation/advance', { token: farmer, body: { from: 'Allocated' } })
    const done = await call('POST', '/api/harvests/DD-017-01/donation/advance', { token: farmer, body: { from: 'Processing' } })
    expect(batchOf(done.json.state, 'DD-017-01')).toMatchObject({ status: 'Completed', allocation: { donation: { status: 'Completed', supportGrams: 4500, saleGrams: 1500 } } })

    const memberView = await call('GET', '/api/state', { token: member })
    expect(batchOf(memberView.json.state, 'DD-017-01').status).toBe('Completed')
    const impact = await call('GET', '/api/public/impact')
    expect(impact.json.demo).toMatchObject({ allocations: 1, givingGrams: 6000, distributedGrams: 6000 })
  })

  it('rejects allocation of batches outside the member projects or not ready', async () => {
    const { member } = await sandbox()
    expect((await call('POST', '/api/harvests/DD-026-01/allocate', { token: member, body: { percent: 0 } })).status).toBe(403)
    expect((await call('POST', '/api/harvests/AS-011-01/allocate', { token: member, body: { percent: 0 } })).status).toBe(409)
    expect((await call('POST', '/api/harvests/AS-H01-01/allocate', { token: member, body: { percent: 101 } })).status).toBe(400)
  })

  it('needs an address and contact to deliver a harvest share, and shows both to the farm', async () => {
    const { member, farmer } = await sandbox()
    const path = '/api/harvests/DD-017-01/allocate'
    const address = 'Villa 12, Madinat Zayed', contact = '+971500000001'
    const refused = async (body: Json) => {
      const { status, json } = await call('POST', path, { token: member, body: { percent: 50, fulfilment: 'Home delivery', ...body } })
      expect(status).toBe(400)
      return json.error.code
    }
    expect(await refused({ contact })).toBe('delivery_address_required')
    expect(await refused({ address: '          ', contact })).toBe('delivery_address_required')
    expect(await refused({ address })).toBe('delivery_contact_required')
    expect(batchOf((await call('GET', '/api/state', { token: member })).json.state, 'DD-017-01').status).toBe('Ready to collect')

    const saved = await call('POST', path, { token: member, body: { percent: 50, fulfilment: 'Home delivery', address, contact } })
    expect(saved.status).toBe(200)
    expect(batchOf(saved.json.state, 'DD-017-01').allocation).toMatchObject({ fulfilment: 'Home delivery', address })
    const farm = await call('GET', '/api/state', { token: farmer })
    expect(batchOf(farm.json.state, 'DD-017-01').allocation).toMatchObject({ fulfilment: 'Home delivery', address, contact, member: 'Noor' })
  })

  it('stores no address for a harvest share that is collected or fully donated', async () => {
    const details = { address: 'Villa 12, Madinat Zayed', contact: '+971500000001' }
    for (const body of [{ percent: 0, fulfilment: 'Farm collection', ...details }, { percent: 100, fulfilment: 'Home delivery', ...details }, { percent: 100, fulfilment: 'Home delivery' }]) {
      const { member, farmer } = await sandbox()
      expect((await call('POST', '/api/harvests/DD-017-01/allocate', { token: member, body })).status).toBe(200)
      const { allocation } = batchOf((await call('GET', '/api/state', { token: farmer })).json.state, 'DD-017-01')
      for (const key of ['address', 'contact', 'member']) expect(allocation).not.toHaveProperty(key)
    }
  })

  it('keeps sandboxes isolated', async () => {
    const first = await sandbox()
    const second = await sandbox()
    await call('POST', '/api/harvests/DD-017-01/allocate', { token: first.member, body: { percent: 100 } })
    const other = await call('GET', '/api/state', { token: second.member })
    expect(batchOf(other.json.state, 'DD-017-01').status).toBe('Ready to collect')
  })

  it('shares a sandbox with another device through a one-time code', async () => {
    const { member, workspace } = await sandbox()
    const share = await call('POST', '/api/auth/demo/share', { token: member, body: {} })
    expect(share.json.role).toBe('farmer')
    const joined = await call('POST', '/api/auth/join', { body: { code: share.json.code } })
    expect(joined.json.user).toMatchObject({ role: 'farmer', workspace: { id: workspace } })
    expect((await call('POST', '/api/auth/join', { body: { code: share.json.code } })).status).toBe(404)
  })

  it('removes expired sandboxes', async () => {
    const { workspace } = await sandbox()
    db.prepare("UPDATE workspaces SET expires_at = '2000-01-01T00:00:00.000Z' WHERE id = ?").run(workspace)
    expect(cleanupExpired(db)).toBe(1)
    expect(db.prepare('SELECT COUNT(*) FROM projects WHERE workspace_id = ?').pluck().get(workspace)).toBe(0)
  })
})

describe('marketplace, bookings and memberships', () => {
  it('prices orders on the server and splits them by farm', async () => {
    const { member } = await sandbox()
    const { json } = await call('POST', '/api/orders', { token: member, body: { items: [{ listingId: 'dates', quantity: 2 }, { listingId: 'honey', quantity: 1 }] } })
    expect(json.orderIds).toHaveLength(2)
    expect(json.state.orders.slice(0, 2).map((order: Json) => order.total).sort()).toEqual([65, 70])
  })

  it('refuses unavailable listings and requires guest contact on the live network', async () => {
    const { farmer, member } = await sandbox('farmer')
    await call('PATCH', '/api/listings/figs', { token: farmer, body: { name: 'Orchard fig box', category: 'Fresh produce', price: 32, available: false } })
    expect((await call('POST', '/api/orders', { token: member, body: { items: [{ listingId: 'figs', quantity: 1 }] } })).status).toBe(409)
    expect((await call('POST', '/api/public/orders', { body: { items: [{ listingId: 'dates', quantity: 1 }] } })).status).toBe(400)
    expect((await call('POST', '/api/public/orders', { body: { items: [{ listingId: 'dates', quantity: 1 }], name: 'Aisha', contact: '+971500000000' } })).status).toBe(201)
  })

  it('records collection or delivery and shows the farm who to contact', async () => {
    const { member, farmer, workspace } = await sandbox()
    const placed = await call('POST', '/api/orders', { token: member, body: { items: [{ listingId: 'dates', quantity: 1 }], fulfilment: 'Home delivery', address: 'Villa 12, Madinat Zayed', contact: '+971500000001' } })
    expect(placed.json.state.orders.find((order: Json) => order.id === placed.json.orderIds[0])).toMatchObject({ fulfilment: 'Home delivery', address: 'Villa 12, Madinat Zayed' })
    expect((await call('POST', '/api/orders', { token: member, body: { items: [{ listingId: 'dates', quantity: 1 }], fulfilment: 'Drone drop' } })).status).toBe(400)
    const guest = await call('POST', '/api/public/orders', { body: { workspace, items: [{ listingId: 'dates', quantity: 1 }], name: 'Aisha', contact: '+971500000000' } })
    const { json } = await call('GET', '/api/state', { token: farmer })
    expect(json.state.orders.find((order: Json) => order.id === guest.json.orderIds[0]))
      .toMatchObject({ fulfilment: 'Farm collection', customer: 'Aisha', contact: '+971500000000' })
    expect(json.state.orders.find((order: Json) => order.id === placed.json.orderIds[0]))
      .toMatchObject({ fulfilment: 'Home delivery', customer: 'Noor', address: 'Villa 12, Madinat Zayed', contact: '+971500000001' })
  })

  it('refuses a home delivery without an address or contact, for members and guests', async () => {
    const { member, workspace } = await sandbox()
    const order = { items: [{ listingId: 'dates', quantity: 1 }], fulfilment: 'Home delivery' }
    const address = 'Villa 12, Madinat Zayed', contact = '+971500000001'
    const code = async (path: string, body: Json, token?: string) => {
      const { status, json } = await call('POST', path, { token, body })
      return status === 400 ? json.error.code : status
    }
    expect(await code('/api/orders', { ...order, contact }, member)).toBe('delivery_address_required')
    expect(await code('/api/orders', { ...order, address: '        ', contact }, member)).toBe('delivery_address_required')
    expect(await code('/api/orders', { ...order, address }, member)).toBe('delivery_contact_required')
    expect(await code('/api/public/orders', { ...order, workspace, name: 'Aisha', contact }, undefined)).toBe('delivery_address_required')
    expect(await code('/api/public/orders', { ...order, workspace, name: 'Aisha', contact, address })).toBe(201)
  })

  it('does not store an address for collection at the farm', async () => {
    const { member } = await sandbox()
    const { json } = await call('POST', '/api/orders', { token: member, body: { items: [{ listingId: 'dates', quantity: 1 }], address: 'Villa 12, Madinat Zayed' } })
    expect(json.state.orders.find((order: Json) => order.id === json.orderIds[0])).not.toHaveProperty('address')
  })

  it('enforces visit capacity and farmer confirmation', async () => {
    const { member, farmer } = await sandbox()
    expect((await call('PUT', '/api/bookings/grove', { token: member, body: { seats: 5 } })).status).toBe(400)
    const booked = await call('PUT', '/api/bookings/grove', { token: member, body: { seats: 3 } })
    expect(booked.json.state.bookings.grove).toBe(3)
    const confirmed = await call('POST', '/api/experiences/grove/advance', { token: farmer, body: { from: 'Requested' } })
    expect(confirmed.json.state.visitStatuses.grove).toBe('Confirmed')
  })

  it('validates membership plans against project rules', async () => {
    const { member } = await sandbox()
    expect((await call('POST', '/api/memberships', { token: member, body: { programme: 'Family', plan: 'Shared plant', projectIds: ['DD-V01'] } })).status).toBe(400)
    const created = await call('POST', '/api/memberships', { token: member, body: { programme: 'Family', plan: 'Multiple plants', projectIds: ['DD-026', 'SO-008'], projectNames: { 'DD-026': 'Caramel' } } })
    expect(created.status).toBe(201)
    expect(created.json.state.memberships.at(-1)).toMatchObject({ plants: ['DD-026', 'SO-008'], projectNames: { 'DD-026': 'Caramel' } })
    const education = await call('POST', '/api/memberships', { token: member, body: { programme: 'Education', educationFarm: 'Al Safa Growers' } })
    expect(education.json.state.memberships.at(-1)).toMatchObject({ programme: 'Education', plan: 'Education activities', plants: [] })
  })
})

describe('live accounts', () => {
  it('signs members up freely and farmers only with the invite code', async () => {
    const member = await call('POST', '/api/auth/signup', { body: { role: 'member', name: 'Aisha', email: 'aisha@example.com', password: 'longenough' } })
    expect(member.status).toBe(201)
    expect((await call('POST', '/api/auth/signup', { body: { role: 'member', name: 'Aisha', email: 'AISHA@example.com', password: 'longenough' } })).status).toBe(409)
    expect((await call('POST', '/api/auth/signup', { body: { role: 'farmer', name: 'Salem', email: 's@example.com', password: 'longenough', farmName: 'Palm Rows', inviteCode: 'nope' } })).status).toBe(403)
    const farmer = await call('POST', '/api/auth/signup', { body: { role: 'farmer', name: 'Salem', email: 's@example.com', password: 'longenough', farmName: 'Palm Rows', inviteCode: 'grow-liwa' } })
    expect(farmer.status).toBe(201)
    const state = await call('GET', '/api/state', { token: farmer.json.token })
    expect(state.json.state.farms.filter((farm: Json) => farm.manageable).map((farm: Json) => farm.name)).toEqual(['Palm Rows'])
    // A live farmer cannot edit someone else's farm.
    expect((await call('PATCH', '/api/farm/settings', { token: farmer.json.token, body: { farm: 'Dune & Date Farm', description: 'x' } })).status).toBe(403)
  })

  it('logs in with the right password only', async () => {
    await call('POST', '/api/auth/signup', { body: { role: 'member', name: 'Aisha', email: 'aisha@example.com', password: 'longenough' } })
    expect((await call('POST', '/api/auth/login', { body: { email: 'aisha@example.com', password: 'wrong-one' } })).status).toBe(401)
    const ok = await call('POST', '/api/auth/login', { body: { email: 'Aisha@Example.com', password: 'longenough' } })
    expect(ok.status).toBe(200)
    expect((await call('GET', '/api/me', { token: ok.json.token })).json.user.name).toBe('Aisha')
  })

  it('requires a session for private endpoints', async () => {
    expect((await call('GET', '/api/state')).status).toBe(401)
    expect((await call('GET', '/api/public/marketplace')).json.listings).toHaveLength(4)
  })
})
