import { z } from 'zod'
import type { DB } from './db.js'
import { badRequest, conflict } from './errors.js'
import { fulfilments, type Fulfilment } from './rules.js'

/** How produce reaches someone: a marketplace order or a member's harvest share. */
export const handoverFields = {
  fulfilment: z.enum(fulfilments).default('Farm collection'),
  address: z.string().trim().max(300).optional(),
  contact: z.string().trim().max(120).optional(),
}

/** The part of a checkout that members and guests share. */
export const orderFields = {
  items: z.array(z.object({ listingId: z.string().max(60), quantity: z.number().int().min(1).max(50) })).min(1).max(30),
  ...handoverFields,
}

export type OrderLine = { listingId: string; quantity: number }
export type Buyer = { userId: number | null; guestName?: string }
export type Handover = { fulfilment: Fulfilment; address?: string; contact?: string }

/** A home delivery needs an address and a contact, or the farm cannot bring it. */
export function requireDeliveryDetails({ fulfilment, address, contact }: Handover) {
  if (fulfilment !== 'Home delivery') return
  if ((address?.length ?? 0) < 8) throw badRequest('Add the full delivery address so the farm can find you.', 'delivery_address_required')
  if ((contact?.length ?? 0) < 5) throw badRequest('Add a phone number or email so the farm can arrange the delivery.', 'delivery_contact_required')
}

/**
 * Creates one order per farm from a cart. Prices come from the current listings, never from the
 * client, and the whole checkout fails if any listing is missing or unavailable. For collection
 * at the farm an address is not stored.
 */
export function placeOrders(db: DB, workspace: string, lines: OrderLine[], buyer: Buyer, handover: Handover) {
  requireDeliveryDetails(handover)
  const { fulfilment, address, contact } = handover
  const merged = new Map<string, number>()
  for (const line of lines) merged.set(line.listingId, (merged.get(line.listingId) ?? 0) + line.quantity)
  if (!merged.size) throw badRequest('Your cart is empty.', 'empty_cart')
  return db.transaction(() => {
    const listings = [...merged].map(([id, quantity]) => {
      const listing = db.prepare('SELECT id, farm_id, name, price_fils, available FROM listings WHERE workspace_id = ? AND id = ?').get(workspace, id) as
        { id: string; farm_id: number; name: string; price_fils: number; available: number } | undefined
      if (!listing) throw badRequest(`Product ${id} is no longer listed.`, 'unknown_listing')
      if (!listing.available) throw conflict(`${listing.name} is currently unavailable. Remove it from your cart to continue.`, 'unavailable')
      return { ...listing, quantity }
    })
    const byFarm = new Map<number, typeof listings>()
    for (const listing of listings) byFarm.set(listing.farm_id, [...(byFarm.get(listing.farm_id) ?? []), listing])
    const ids: number[] = []
    for (const [farmId, items] of byFarm) {
      const total = items.reduce((sum, item) => sum + item.price_fils * item.quantity, 0)
      const id = Number(db.prepare('INSERT INTO orders (workspace_id, farm_id, user_id, guest_name, guest_contact, total_fils, fulfilment, delivery_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .run(workspace, farmId, buyer.userId, buyer.guestName ?? null, contact || null, total, fulfilment, fulfilment === 'Home delivery' ? address : null).lastInsertRowid)
      for (const item of items) db.prepare('INSERT INTO order_items (order_id, listing_id, name, quantity, unit_fils) VALUES (?, ?, ?, ?, ?)')
        .run(id, item.id, item.name, item.quantity, item.price_fils)
      ids.push(id)
    }
    return ids
  })()
}
