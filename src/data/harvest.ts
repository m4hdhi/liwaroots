import { memberProjects } from './projects'
import type { Membership } from './demo'

export const harvestStages = ['Growing', 'Harvesting', 'Ready to collect'] as const
export type HarvestStage = typeof harvestStages[number]
export const fulfilments = ['Home delivery', 'Farm collection'] as const
export type Fulfilment = typeof fulfilments[number]

type Batch = { id: string; projectId: string; grams: number }
type Allocation = {
  familyGrams: number
  givingGrams: number
  fulfilment?: Fulfilment
}

export type PlannedHarvest = Batch & { status: HarvestStage; allocation?: never }
export type AllocatedHarvest = Batch & { status: 'Allocated' | 'Processing' | 'Completed'; allocation: Allocation }
export type Harvest = PlannedHarvest | AllocatedHarvest

export const initialHarvests: Harvest[] = [
  { id: 'DD-017-01', projectId: 'DD-017', grams: 12000, status: 'Ready to collect' },
  { id: 'AS-H01-01', projectId: 'AS-H01', grams: 2000, status: 'Ready to collect' },
  { id: 'DD-026-01', projectId: 'DD-026', grams: 9000, status: 'Harvesting' },
  { id: 'AS-011-01', projectId: 'AS-011', grams: 6000, status: 'Growing' },
  { id: 'DD-V01-01', projectId: 'DD-V01', grams: 4500, status: 'Growing' },
  { id: 'SO-G01-01', projectId: 'SO-G01', grams: 750, status: 'Growing' },
]

export const weight = (grams: number) => `${grams / 1000} kg`
export const canAllocate = (batch: Harvest) => batch.status === 'Ready to collect' && batch.grams > 0
export const isUpcoming = (batch: Harvest) => batch.status === 'Growing' || batch.status === 'Harvesting'
export const isAllocated = (batch: Harvest): batch is AllocatedHarvest => batch.allocation !== undefined

export function splitHarvest(grams: number, communityPercent: number) {
  const givingGrams = Math.round(grams * communityPercent / 100)
  return { givingGrams, familyGrams: grams - givingGrams }
}

export function harvestForMember(harvests: Harvest[], memberships: Membership[]) {
  const owned = memberProjects(memberships)
  return harvests.flatMap(batch => {
    const association = owned.find(({ project }) => project.id === batch.projectId)
    return association ? [{ batch, ...association }] : []
  })
}

export type MemberHarvest = ReturnType<typeof harvestForMember>[number]

export function harvestTotals(batches: Harvest[]) {
  return batches.reduce((totals, batch) => {
    if (canAllocate(batch)) totals.available += batch.grams
    if (isUpcoming(batch)) totals.upcoming += batch.grams
    if (isAllocated(batch)) {
      totals.allocated += batch.grams
      totals.giving += batch.allocation.givingGrams
      if (batch.status === 'Completed') {
        totals.received += batch.allocation.familyGrams
        totals.distributed += batch.allocation.givingGrams
      }
    }
    return totals
  }, { available: 0, upcoming: 0, allocated: 0, giving: 0, received: 0, distributed: 0 })
}
