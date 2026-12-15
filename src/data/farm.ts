import { farms } from './demo'
import { canAllocate, isAllocated, weight } from './harvest'
import type { Demo } from './useDemo'

export const farmProfiles: Record<string, { description: string; photo: string; alt: string }> = {
  [farms[0]]: { description: 'A fictional Liwa grove growing date varieties and greenhouse crops along the dune edge.', photo: 'mission-farmer.webp', alt: 'A grower tending a date palm grove' },
  [farms[1]]: { description: 'An illustrative orchard and apiary linking seasonal fruit, beekeeping and guided activities.', photo: 'beehive.webp', alt: 'A beekeeper inspecting a honeycomb frame' },
  [farms[2]]: { description: 'A fictional orchard and garden growing figs, citrus and herbs in sandy beds.', photo: 'orchard.webp', alt: 'Fruit trees in a Liwa-inspired orchard' },
}

/** Profile photo and description for a farm: the fictional fixtures or a real farm from the server. */
export function farmProfile(demo: Demo, farm: string) {
  const info = demo.farms.find(item => item.name === farm)
  const fallback = farmProfiles[farm] ?? { description: 'A Liwa farm on the Liwa Roots network.', photo: 'mission-farmer.webp', alt: 'A grower tending a date palm grove' }
  return { description: info?.description || fallback.description, photo: info?.photo || fallback.photo, alt: info?.alt || fallback.alt }
}

export function farmData(demo: Demo, farm: string) {
  const projects = demo.catalogue.filter(project => project.farm === farm)
  const ids = new Set(projects.map(project => project.id))
  const batches = demo.harvests.filter(batch => ids.has(batch.projectId))
  const family = demo.memberships.filter(item => !item.gift && item.programme !== 'Education' &&
    (item.planting?.farm === farm || item.plants.some(id => ids.has(id))))
  const education = demo.memberships.filter(item => item.programme === 'Education' && item.educationFarm === farm)
  const orders = demo.orders.filter(order => order.farm === farm)
  const visits = demo.experiences.filter(item => item.farm === farm && demo.bookings[item.id])
  const donations = batches.filter(isAllocated).flatMap(batch => batch.allocation.donation ? [{
    batch, donation: batch.allocation.donation,
    project: projects.find(project => project.id === batch.projectId)!,
  }] : [])
  const donationGrams = (status: 'Allocated' | 'Processing' | 'Completed') =>
    donations.filter(item => item.donation.status === status).reduce((sum, item) => sum + item.batch.allocation.givingGrams, 0)
  const pending = batches.filter(isAllocated).filter(batch => batch.status !== 'Completed')
  const upcoming = visits.filter(item => demo.visitStatuses[item.id] !== 'Completed')
  const revenue = {
    memberships: family.reduce((sum, item) => sum + (item.cycle === 'Monthly' ? 60 : 600), education.length * 350),
    sales: orders.filter(item => item.status === 'Completed').reduce((sum, item) => sum + item.total, 0),
    experiences: visits.filter(item => demo.visitStatuses[item.id] === 'Completed' && ['tasting', 'apiary'].includes(item.id))
      .reduce((sum, item) => sum + demo.bookings[item.id] * 25, 0),
  }
  return { projects, batches, family, education, orders, visits, donations, donationGrams, pending, upcoming, revenue,
    available: weight(batches.filter(canAllocate).reduce((sum, batch) => sum + batch.grams, 0)) }
}
