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
  const [vote, setVote] = useState('')
  const [notice, setNotice] = useState('')
  return { memberships, setMemberships, updates, setUpdates, harvests, setHarvests, allocations, setAllocations,
    orders, setOrders, cart, setCart, bookings, setBookings, vote, setVote, notice, setNotice }
}

export type Demo = ReturnType<typeof useDemo>
