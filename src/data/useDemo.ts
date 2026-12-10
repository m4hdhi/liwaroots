import { useState } from 'react'
import { initialMemberships, initialOrders, initialUpdates, products, type VisitStatus } from './demo'
import { memberProjects, projects } from './projects'
import { canAllocate, harvestForMember, initialHarvests, splitHarvest, type Fulfilment } from './harvest'

export function useDemo() {
  const [memberships, setMemberships] = useState(initialMemberships)
  const [updates, setUpdates] = useState(initialUpdates)
  const [savedProjects, setProjects] = useState(projects)
  const [listings, setListings] = useState(products)
  const [farmSettings, setFarmSettings] = useState<Record<string, { description: string; contact: string }>>({})
  const [harvests, setHarvests] = useState(initialHarvests)
  const [orders, setOrders] = useState(initialOrders)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [bookings, setBookings] = useState<Record<string, number>>({})
  const [visitStatuses, setVisitStatuses] = useState<Record<string, VisitStatus>>({})
  const [votes, setVotes] = useState<Record<'crop' | 'product', string>>({ crop: '', product: '' })
  const [displayName, setDisplayName] = useState('Noor')
  const [notice, setNotice] = useState('')
  const catalogue = [...savedProjects, ...memberProjects(memberships, savedProjects).flatMap(({ project }) =>
    savedProjects.some(item => item.id === project.id) ? [] : [project])]
  function allocateHarvest(id: string, percent: number, fulfilment: Fulfilment) {
    if (!Number.isInteger(percent) || percent < 0 || percent > 100) return
    setHarvests(previous => {
      const eligible = harvestForMember(previous, memberships, catalogue).some(({ batch }) => batch.id === id && canAllocate(batch))
      if (!eligible) return previous
      return previous.map(batch => {
        if (batch.id !== id) return batch
        const split = splitHarvest(batch.grams, percent)
        return { ...batch, status: 'Allocated', allocation: {
          ...split,
          donation: split.givingGrams ? { supportGrams: split.givingGrams, saleGrams: 0, status: 'Allocated' } : undefined,
          fulfilment: split.familyGrams > 0 ? fulfilment : undefined,
        } }
      })
    })
  }
  return { catalogue, setProjects, listings, setListings, farmSettings, setFarmSettings, visitStatuses, setVisitStatuses, memberships, setMemberships, updates, setUpdates, harvests, setHarvests, allocateHarvest,
    orders, setOrders, cart, setCart, bookings, setBookings, votes, setVotes, displayName, setDisplayName, notice, setNotice }
}

export type Demo = ReturnType<typeof useDemo>
