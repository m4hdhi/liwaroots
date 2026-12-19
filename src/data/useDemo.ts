import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, api, loadSession, saveSession, subscribe, swapRole, type Role, type Session, type Snapshot } from '../api/client'
import type { Checkout, Product } from './demo'
import type { Handover } from './harvest'
import { memberProjects, type Project } from './projects'

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error' | 'expired'
type Result = { state: Snapshot }
type MarketFarm = { name: string; fictional: boolean }

const CART_KEY = 'liwa-roots-cart'

function readCart(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}

const empty: Omit<Snapshot, 'user' | 'workspace'> = {
  farms: [], farmSettings: {}, catalogue: [], memberships: [], harvests: [], listings: [], orders: [], experiences: [],
  bookings: {}, visitStatuses: {}, votes: { crop: '', product: '' }, tallies: { crop: {}, product: {} }, updates: [], displayName: '',
}

const messageOf = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.'

/**
 * Server-backed store for both portals and the public marketplace. Components read the same
 * fields as the former in-memory demo and change data only through the intent actions in `act`.
 */
export function useDemo() {
  const [session, setSession] = useState<Session | undefined>(loadSession)
  const [snapshot, setSnapshot] = useState<Snapshot>()
  const [status, setStatus] = useState<LoadStatus>(session ? 'loading' : 'idle')
  const [error, setError] = useState('')
  const [publicMarket, setPublicMarket] = useState<{ listings: Product[]; farms: MarketFarm[]; loaded: boolean }>({ listings: [], farms: [], loaded: false })
  const [cart, setCartState] = useState<Record<string, number>>(readCart)
  const [notice, setNotice] = useState('')
  const token = session?.token
  const tokenRef = useRef(token)
  tokenRef.current = token

  const setCart = useCallback((update: Record<string, number> | ((previous: Record<string, number>) => Record<string, number>)) => {
    setCartState(previous => {
      const next = typeof update === 'function' ? update(previous) : update
      try { localStorage.setItem(CART_KEY, JSON.stringify(next)) } catch { /* ignore */ }
      return next
    })
  }, [])

  const applySession = useCallback((next: Session | undefined) => {
    saveSession(next)
    setSession(next)
    setSnapshot(undefined)
    setStatus(next ? 'loading' : 'idle')
    setError('')
  }, [])

  const refresh = useCallback(async () => {
    const current = tokenRef.current
    if (!current) return
    try {
      const { state } = await api.state()
      if (tokenRef.current !== current) return
      setSnapshot(state)
      setStatus('ready')
      setError('')
    } catch (failure) {
      if (tokenRef.current !== current) return
      if (failure instanceof ApiError && failure.status === 401) {
        saveSession(undefined)
        setSession(undefined)
        setSnapshot(undefined)
        setStatus('expired')
        return
      }
      setError(messageOf(failure))
      setStatus(previous => previous === 'ready' ? 'ready' : 'error')
    }
  }, [])

  useEffect(() => {
    if (!token) return
    void refresh()
    let timer: ReturnType<typeof setTimeout> | undefined
    const close = subscribe(token, () => {
      clearTimeout(timer)
      timer = setTimeout(() => void refresh(), 120)
    })
    return () => { clearTimeout(timer); close() }
  }, [token, refresh])

  // Visitors without a session browse the live network's public marketplace.
  useEffect(() => {
    if (token) return
    api.marketplace('live').then(result => setPublicMarket({ listings: result.listings ?? [], farms: result.farms ?? [], loaded: true }))
      .catch(() => setPublicMarket({ listings: [], farms: [], loaded: true }))
  }, [token])

  async function run(task: () => Promise<Result>, success?: string) {
    try {
      const result = await task()
      setSnapshot(result.state)
      setStatus('ready')
      if (success) setNotice(success)
      return true
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) {
        applySession(undefined)
        setStatus('expired')
      }
      setNotice(messageOf(failure))
      return false
    }
  }

  async function authenticate(task: () => Promise<Session>): Promise<Session | undefined> {
    try {
      const next = await task()
      applySession(next)
      return next
    } catch (failure) {
      setError(messageOf(failure))
      setStatus('error')
      return undefined
    }
  }

  const data = snapshot ?? empty
  const catalogue: Project[] = useMemo(() => [...data.catalogue, ...memberProjects(data.memberships, data.catalogue).flatMap(({ project }) =>
    data.catalogue.some(item => item.id === project.id) ? [] : [project])], [data.catalogue, data.memberships])

  const isDemo = session?.workspace.kind === 'demo'
  const act = {
    rename: (name: string) => run(() => api.rename(name), 'Display name saved.'),
    createMembership: (input: Record<string, unknown>, success: string) => run(() => api.createMembership(input), success),
    allocate: (id: string, percent: number, handover: Handover) => run(() => api.allocate(id, percent, handover), `Batch ${id} allocated. Follow its progress in My Orders.`),
    book: (id: string, seats: number) => run(() => api.book(id, seats), 'Booking request sent to the farm.'),
    cancelBooking: (id: string) => run(() => api.cancelBooking(id), 'Booking cancelled.'),
    vote: (topic: 'crop' | 'product', choice: string) => run(() => api.vote(topic, choice), `Vote saved for ${choice}.`),
    saveFarmSettings: (farm: string, description: string, contact: string) => run(() => api.farmSettings(farm, description, contact), 'Farm profile saved.'),
    publishUpdate: (farm: string, title: string, message: string) => run(() => api.publishUpdate(farm, title, message), 'Farm update published to members.'),
    saveProject: (id: string | undefined, input: Record<string, unknown>) =>
      run(() => id ? api.editProject(id, input) : api.createProject(input), 'Project saved.'),
    saveBatch: (input: { id?: string; projectId: string; grams: number; status: string }) =>
      run(() => input.id ? api.editBatch(input.id, input.grams, input.status) : api.createBatch(input.projectId, input.grams, input.status), 'Harvest batch saved.'),
    advanceFulfilment: (id: string, from: 'Allocated' | 'Processing') =>
      run(() => api.advanceFulfilment(id, from), from === 'Allocated' ? 'Family fulfilment started.' : 'Family fulfilment completed.'),
    planDonation: (id: string, salePercent: number) => run(() => api.planDonation(id, salePercent), 'Distribution plan saved.'),
    advanceDonation: (id: string, from: 'Allocated' | 'Processing') =>
      run(() => api.advanceDonation(id, from), from === 'Allocated' ? 'Distribution started.' : isDemo ? 'Simulated distribution confirmed.' : 'Distribution confirmed.'),
    saveListing: (id: string | undefined, input: Record<string, unknown>) =>
      run(() => id ? api.editListing(id, input) : api.createListing(input), 'Marketplace listing saved.'),
    advanceOrder: (id: number, from: 'Pending' | 'Processing') => run(() => api.advanceOrder(id, from), from === 'Pending' ? 'Order in progress.' : 'Order completed.'),
    advanceVisit: (id: string, from: 'Requested' | 'Confirmed') => run(() => api.advanceVisit(id, from), from === 'Requested' ? 'Booking confirmed.' : 'Visit completed.'),
    /**
     * Checks out the cart: as the signed-in member, or as a guest of the current or live workspace.
     * Resolves to the new order numbers (one per farm), or undefined when the order failed.
     */
    checkout: async ({ name, ...handover }: Checkout): Promise<number[] | undefined> => {
      const listed = new Set((snapshot ? data.listings : publicMarket.listings).map(item => item.id))
      const items = Object.entries(cart).filter(([id, quantity]) => quantity > 0 && listed.has(id)).map(([listingId, quantity]) => ({ listingId, quantity }))
      if (session?.user.role === 'member') {
        let orderIds: number[] = []
        const ok = await run(async () => {
          const result = await api.order({ items, ...handover })
          orderIds = result.orderIds
          return result
        })
        return ok ? orderIds : undefined
      }
      try {
        const { orderIds } = await api.guestOrder({ workspace: session?.workspace.id ?? 'live', items, name, ...handover })
        if (token) void refresh()
        return orderIds
      } catch (failure) {
        setNotice(messageOf(failure))
        return undefined
      }
    },
  }

  return {
    session, status, error, isDemo, refresh,
    startDemo: (role: Role) => authenticate(() => api.startDemo(role)),
    join: (code: string) => authenticate(() => api.join(code)),
    signIn: (next: Session) => applySession(next),
    signOut: async () => {
      if (session && !isDemo) await api.logout().catch(() => undefined)
      applySession(undefined)
    },
    /** In a demo sandbox, switch to the other role without losing data. */
    switchRole: () => {
      const swapped = session && swapRole(session)
      if (!swapped) return undefined
      applySession(swapped)
      return swapped.user.role
    },
    farms: data.farms,
    experiences: data.experiences,
    tallies: data.tallies,
    catalogue,
    listings: snapshot ? data.listings : publicMarket.listings,
    /** Farms behind the listings, with their fictional flag, for signed-in and guest visitors alike. */
    marketFarms: (snapshot ? data.farms : publicMarket.farms) as MarketFarm[],
    /** True until the listings for this visitor have loaded once. */
    marketLoading: snapshot ? false : session ? status === 'loading' : !publicMarket.loaded,
    farmSettings: data.farmSettings,
    visitStatuses: data.visitStatuses,
    memberships: data.memberships,
    updates: data.updates,
    harvests: data.harvests,
    orders: data.orders,
    bookings: data.bookings,
    votes: data.votes,
    displayName: data.displayName,
    cart, setCart, notice, setNotice,
    act,
  }
}

export type Demo = ReturnType<typeof useDemo>
