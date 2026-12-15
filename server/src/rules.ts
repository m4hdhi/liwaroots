// Pure business rules shared by the routes and the tests. Ported from the frontend so the
// server is the single source of truth for what a member or farmer may do.

export const harvestStages = ['Growing', 'Harvesting', 'Ready to collect'] as const
export type HarvestStage = typeof harvestStages[number]
export const fulfilments = ['Home delivery', 'Farm collection'] as const
export type Fulfilment = typeof fulfilments[number]
export type LifecycleStatus = 'Allocated' | 'Processing' | 'Completed'
export type BatchStatus = HarvestStage | LifecycleStatus

export const plans = ['Full plant', 'Shared plant', 'Multiple plants', 'New planting'] as const
export type Plan = typeof plans[number]

export const MAX_BATCH_GRAMS = 500_000

/** Splits a batch between family use and community giving; giving is rounded to the nearest gram. */
export function splitHarvest(grams: number, communityPercent: number) {
  const givingGrams = Math.round(grams * communityPercent / 100)
  return { givingGrams, familyGrams: grams - givingGrams }
}

export const canAllocate = (batch: { status: string; grams: number }) => batch.status === 'Ready to collect' && batch.grams > 0

/** Plans a member may choose for a project (participationFor in the frontend). */
export function participationFor(project: { shared: boolean }): Plan[] {
  return project.shared ? ['Full plant', 'Shared plant', 'Multiple plants'] : ['Full plant', 'Multiple plants']
}

export const nextLifecycle = (status: 'Allocated' | 'Processing'): LifecycleStatus => status === 'Allocated' ? 'Processing' : 'Completed'

/**
 * When a donation moves forward, a batch with no family share follows the donation status
 * (the rule in components/farmer/Donations.tsx); otherwise the family lifecycle owns the status.
 */
export function batchStatusAfterDonation(batch: { status: BatchStatus; family_grams: number | null }, donationStatus: LifecycleStatus): BatchStatus {
  return (batch.family_grams ?? 0) > 0 ? batch.status : donationStatus
}

/** Validates a farmer's batch weight for the given stage. Returns an error message or undefined. */
export function batchWeightError(grams: number, status: HarvestStage) {
  if (!Number.isInteger(grams) || grams < 0) return 'Weight must be a whole number of grams, zero or more.'
  if (grams > MAX_BATCH_GRAMS) return 'A batch cannot exceed 500 kg.'
  if (status === 'Ready to collect' && grams === 0) return 'A batch that is ready to collect needs a weight above zero.'
  return undefined
}

/** Next sequential batch ID for a project, e.g. DD-017-02. */
export function nextBatchId(projectId: string, existing: Iterable<string>) {
  const taken = new Set(existing)
  let sequence = 1
  while (taken.has(`${projectId}-${String(sequence).padStart(2, '0')}`)) sequence++
  return `${projectId}-${String(sequence).padStart(2, '0')}`
}

export const nextOrderStatus = (status: 'Pending' | 'Processing') => status === 'Pending' ? 'Processing' as const : 'Completed' as const
export const nextVisitStatus = (status: 'Requested' | 'Confirmed') => status === 'Requested' ? 'Confirmed' as const : 'Completed' as const

/** Maximum seats one member may book (education groups book a whole class). */
export const maxSeats = (experienceId: string, capacity: number) => experienceId === 'education' ? capacity : Math.min(4, capacity)

export const toFils = (aed: number) => Math.round(aed * 100)
export const toAed = (fils: number) => fils / 100
