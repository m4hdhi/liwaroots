// Typed client for the Liwa Roots API. The session lives in localStorage so a reload or a
// second tab keeps the same account; demo sandboxes also keep the counterpart role's token.

import type { Membership, Order, OrderFulfilment, Product, VisitStatus } from '../data/demo'
import type { Fulfilment, Harvest } from '../data/harvest'
import type { Project } from '../data/projects'

const configured = (import.meta.env.VITE_API_URL as string | undefined)?.trim()
export const API_URL = (configured || (import.meta.env.DEV ? 'http://localhost:8787' : 'https://roots-api.13-61-38-98.sslip.io')).replace(/\/$/, '')

export type Role = 'member' | 'farmer'
export type Workspace = { id: string; kind: 'demo' | 'live'; expiresAt?: string | null }
export type ApiUser = { id: number; role: Role; name: string; email: string | null; workspace: Workspace; isDemo: boolean }
export type Session = { token: string; user: ApiUser; counterpartToken?: string; counterpart?: ApiUser; workspace: Workspace }

export type FarmInfo = { name: string; description: string; contact: string; photo: string; alt: string; fictional: boolean; manageable: boolean }
export type ExperienceInfo = { id: string; name: string; date: string; detail: string; farm: string; capacity: number; booked: number }
export type ServerOrder = Order & { createdAt?: string; customer?: string }
export type Snapshot = {
  user: ApiUser
  workspace: Workspace
  farms: FarmInfo[]
  farmSettings: Record<string, { description: string; contact: string }>
  catalogue: Project[]
  memberships: Membership[]
  harvests: Harvest[]
  listings: Product[]
  orders: ServerOrder[]
  experiences: ExperienceInfo[]
  bookings: Record<string, number>
  visitStatuses: Record<string, VisitStatus>
  votes: Record<'crop' | 'product', string>
  tallies: Record<'crop' | 'product', Record<string, number>>
  updates: { id: number; farm: string; title: string; message: string; createdAt: string }[]
  displayName: string
}
export type Impact = {
  live: { members: number; farmers: number; realFarms: number; memberships: number; orders: number; bookings: number; givingGrams: number; distributedGrams: number }
  demo: { sandboxes: number; allocations: number; givingGrams: number; distributedGrams: number; orders: number; bookings: number }
  feedback: { count: number; averageRating: number | null }
  updatedAt: string
}

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) { super(message) }
}

const SESSION_KEY = 'liwa-roots-session'

/**
 * Each tab keeps its own session (sessionStorage survives reloads), so two tabs can act as the
 * member and the farmer of one sandbox. localStorage remembers the latest session for new tabs.
 */
export function loadSession(): Session | undefined {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) as Session : undefined
  } catch {
    return undefined
  }
}

export function saveSession(session: Session | undefined) {
  try {
    if (session) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
      localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    } else {
      sessionStorage.removeItem(SESSION_KEY)
      localStorage.removeItem(SESSION_KEY)
    }
  } catch { /* storage unavailable: the session lasts for this page only */ }
}

/** Swaps the active and counterpart roles of a demo sandbox. */
export function swapRole(session: Session): Session | undefined {
  if (!session.counterpartToken || !session.counterpart) return undefined
  return { ...session, token: session.counterpartToken, user: session.counterpart, counterpartToken: session.token, counterpart: session.user }
}

export async function request<T>(method: string, path: string, body?: unknown, token = loadSession()?.token): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'offline', 'We could not reach the Liwa Roots server. Check your connection and try again.')
  }
  const data = await response.json().catch(() => undefined) as { error?: { code: string; message: string } } | undefined
  if (!response.ok) throw new ApiError(response.status, data?.error?.code ?? 'error', data?.error?.message ?? `Request failed (${response.status}).`)
  return data as T
}

type AuthResult = { token: string; user: ApiUser; counterpartToken?: string; counterpart?: ApiUser; workspace?: Workspace }
const toSession = (result: AuthResult): Session => ({ ...result, workspace: result.workspace ?? result.user.workspace })

export const api = {
  startDemo: async (role: Role) => toSession(await request<AuthResult>('POST', '/api/auth/demo', { role }, '')),
  join: async (code: string) => toSession(await request<AuthResult>('POST', '/api/auth/join', { code }, '')),
  signup: async (input: { role: Role; name: string; email: string; password: string; farmName?: string; inviteCode?: string }) =>
    toSession(await request<AuthResult>('POST', '/api/auth/signup', input, '')),
  login: async (email: string, password: string) => toSession(await request<AuthResult>('POST', '/api/auth/login', { email, password }, '')),
  logout: () => request<{ ok: true }>('POST', '/api/auth/logout'),
  share: (role?: Role) => request<{ code: string; role: Role; url: string; expiresAt: string }>('POST', '/api/auth/demo/share', role ? { role } : {}),
  state: () => request<{ state: Snapshot }>('GET', '/api/state'),
  marketplace: (workspace = 'live') => request<{ workspace: Workspace; listings: Product[]; farms: { name: string; fictional: boolean }[] }>('GET', `/api/public/marketplace?workspace=${encodeURIComponent(workspace)}`, undefined, ''),
  guestOrder: (input: { workspace?: string; items: { listingId: string; quantity: number }[]; name?: string; contact?: string; fulfilment?: OrderFulfilment }) =>
    request<{ orderIds: number[] }>('POST', '/api/public/orders', input),
  impact: () => request<Impact>('GET', '/api/public/impact', undefined, ''),
  feedback: (input: { rating: number; message: string; page: string }) => request<{ ok: true; message: string }>('POST', '/api/feedback', input),

  // Mutations return the caller's fresh workspace snapshot.
  rename: (name: string) => request<{ state: Snapshot }>('PATCH', '/api/me', { name }),
  createMembership: (input: Record<string, unknown>) => request<{ state: Snapshot }>('POST', '/api/memberships', input),
  allocate: (id: string, percent: number, fulfilment: Fulfilment) => request<{ state: Snapshot }>('POST', `/api/harvests/${encodeURIComponent(id)}/allocate`, { percent, fulfilment }),
  order: (items: { listingId: string; quantity: number }[], fulfilment?: OrderFulfilment) =>
    request<{ state: Snapshot; orderIds: number[] }>('POST', '/api/orders', { items, fulfilment }),
  book: (experienceId: string, seats: number) => request<{ state: Snapshot }>('PUT', `/api/bookings/${encodeURIComponent(experienceId)}`, { seats }),
  cancelBooking: (experienceId: string) => request<{ state: Snapshot }>('DELETE', `/api/bookings/${encodeURIComponent(experienceId)}`),
  vote: (topic: 'crop' | 'product', choice: string) => request<{ state: Snapshot }>('PUT', `/api/votes/${topic}`, { choice }),
  farmSettings: (farm: string, description: string, contact: string) => request<{ state: Snapshot }>('PATCH', '/api/farm/settings', { farm, description, contact }),
  publishUpdate: (farm: string, title: string, message: string) => request<{ state: Snapshot }>('POST', '/api/farm/updates', { farm, title, message }),
  createProject: (input: Record<string, unknown>) => request<{ state: Snapshot }>('POST', '/api/projects', input),
  editProject: (id: string, input: Record<string, unknown>) => request<{ state: Snapshot }>('PATCH', `/api/projects/${encodeURIComponent(id)}`, input),
  createBatch: (projectId: string, grams: number, status: string) => request<{ state: Snapshot }>('POST', '/api/harvests', { projectId, grams, status }),
  editBatch: (id: string, grams: number, status: string) => request<{ state: Snapshot }>('PATCH', `/api/harvests/${encodeURIComponent(id)}`, { grams, status }),
  advanceFulfilment: (id: string, from: 'Allocated' | 'Processing') => request<{ state: Snapshot }>('POST', `/api/harvests/${encodeURIComponent(id)}/fulfilment/advance`, { from }),
  planDonation: (id: string, salePercent: number) => request<{ state: Snapshot }>('PATCH', `/api/harvests/${encodeURIComponent(id)}/donation`, { salePercent }),
  advanceDonation: (id: string, from: 'Allocated' | 'Processing') => request<{ state: Snapshot }>('POST', `/api/harvests/${encodeURIComponent(id)}/donation/advance`, { from }),
  createListing: (input: Record<string, unknown>) => request<{ state: Snapshot }>('POST', '/api/listings', input),
  editListing: (id: string, input: Record<string, unknown>) => request<{ state: Snapshot }>('PATCH', `/api/listings/${encodeURIComponent(id)}`, input),
  advanceOrder: (id: number, from: 'Pending' | 'Processing') => request<{ state: Snapshot }>('POST', `/api/orders/${id}/advance`, { from }),
  advanceVisit: (id: string, from: 'Requested' | 'Confirmed') => request<{ state: Snapshot }>('POST', `/api/experiences/${encodeURIComponent(id)}/advance`, { from }),
}

/** Opens the live change stream for the session's workspace. Returns a function that closes it. */
export function subscribe(token: string, onChange: () => void) {
  const source = new EventSource(`${API_URL}/api/events?token=${encodeURIComponent(token)}`)
  source.addEventListener('change', onChange)
  return () => source.close()
}
