import { useState } from 'react'
import { initialHarvests, initialMemberships, initialOrders, initialUpdates } from './demo'

export function useDemo() {
  const [memberships, setMemberships] = useState(initialMemberships)
  const [updates, setUpdates] = useState(initialUpdates)
  const [harvests, setHarvests] = useState(initialHarvests)
  const [allocations, setAllocations] = useState<Record<string, number>>({})
  const [orders, setOrders] = useState(initialOrders)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [bookings, setBookings] = useState<Record<string, number>>({})
  const [votes, setVotes] = useState<Record<'crop' | 'product', string>>({ crop: '', product: '' })
  const [displayName, setDisplayName] = useState('Noor')
  const [fulfilment, setFulfilment] = useState<Record<string, 'Home delivery' | 'Farm collection'>>({})
  const [notice, setNotice] = useState('')
  return { memberships, setMemberships, updates, setUpdates, harvests, setHarvests, allocations, setAllocations,
    orders, setOrders, cart, setCart, bookings, setBookings, votes, setVotes, displayName, setDisplayName, fulfilment, setFulfilment, notice, setNotice }
}

export type Demo = ReturnType<typeof useDemo>
