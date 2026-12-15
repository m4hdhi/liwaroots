import { version } from './config.js'

type Op = { summary: string; tag: string; auth?: 'member' | 'farmer' | 'any'; body?: Record<string, unknown>; params?: string[] }

const obj = (properties: Record<string, unknown>, required: string[] = Object.keys(properties)) => ({ type: 'object', properties, required })
const str = { type: 'string' }, int = { type: 'integer' }, num = { type: 'number' }, bool = { type: 'boolean' }
const handover = { fulfilment: { type: 'string', enum: ['Home delivery', 'Farm collection'] }, address: { ...str, description: 'Required for home delivery' }, contact: { ...str, description: 'Phone or email. Required for home delivery' } }
const from = (values: string[]) => obj({ from: { type: 'string', enum: values } })

const operations: Record<string, Record<string, Op>> = {
  '/health': { get: { summary: 'Service health and version', tag: 'System' } },
  '/api/auth/demo': { post: { summary: 'Create an isolated demo sandbox and sign in as member or farmer', tag: 'Auth', body: obj({ role: { type: 'string', enum: ['member', 'farmer'] } }) } },
  '/api/auth/demo/share': { post: { summary: 'Create a one-time link that opens this sandbox on another device', tag: 'Auth', auth: 'any', body: obj({ role: { type: 'string', enum: ['member', 'farmer'] } }, []) } },
  '/api/auth/join': { post: { summary: 'Redeem a share code', tag: 'Auth', body: obj({ code: str }) } },
  '/api/auth/signup': { post: { summary: 'Create a live-network account (farmers need the invite code)', tag: 'Auth', body: obj({ role: { type: 'string', enum: ['member', 'farmer'] }, name: str, email: str, password: str, farmName: str, inviteCode: str }, ['role', 'name', 'email', 'password']) } },
  '/api/auth/login': { post: { summary: 'Sign in to the live network', tag: 'Auth', body: obj({ email: str, password: str }) } },
  '/api/auth/logout': { post: { summary: 'End the current session', tag: 'Auth', auth: 'any' } },
  '/api/me': { get: { summary: 'Current user', tag: 'Auth', auth: 'any' }, patch: { summary: 'Change display name', tag: 'Auth', auth: 'any', body: obj({ name: str }) } },
  '/api/state': { get: { summary: 'Workspace snapshot for the current role', tag: 'State', auth: 'any' } },
  '/api/events': { get: { summary: 'Server-Sent Events stream of workspace changes (?token=)', tag: 'State' } },
  '/api/memberships': { post: { summary: 'Join a Family or Education programme', tag: 'Member', auth: 'member', body: obj({ programme: { type: 'string', enum: ['Family', 'Education'] }, plan: str, cycle: str, gift: bool, name: str, projectIds: { type: 'array', items: str }, educationFarm: str, planting: obj({ farm: str, crop: str }) }, ['programme']) } },
  '/api/harvests/{id}/allocate': { post: { summary: 'Split a ready batch between family use and community giving', tag: 'Member', auth: 'member', params: ['id'], body: obj({ percent: int, ...handover }, ['percent']) } },
  '/api/orders': { post: { summary: 'Member checkout (one order per farm, server-priced)', tag: 'Member', auth: 'member', body: obj({ items: { type: 'array', items: obj({ listingId: str, quantity: int }) }, ...handover }, ['items']) } },
  '/api/bookings/{experienceId}': {
    put: { summary: 'Book or change a farm visit (capacity enforced)', tag: 'Member', auth: 'member', params: ['experienceId'], body: obj({ seats: int }) },
    delete: { summary: 'Cancel an open booking', tag: 'Member', auth: 'member', params: ['experienceId'] },
  },
  '/api/votes/{topic}': { put: { summary: 'Cast or change a community vote', tag: 'Member', auth: 'any', params: ['topic'], body: obj({ choice: str }) } },
  '/api/farm/settings': { patch: { summary: 'Update farm profile', tag: 'Farmer', auth: 'farmer', body: obj({ farm: str, description: str, contact: str }) } },
  '/api/farm/updates': { post: { summary: 'Publish a farm update to members', tag: 'Farmer', auth: 'farmer', body: obj({ farm: str, title: str, message: str }) } },
  '/api/projects': { post: { summary: 'Create a farm project', tag: 'Farmer', auth: 'farmer', body: obj({ farm: str, category: str, name: str, variety: str, location: str, status: str, description: str, care: str }, ['farm', 'category', 'name', 'variety', 'location', 'status']) } },
  '/api/projects/{id}': { patch: { summary: 'Edit a project and add a care note', tag: 'Farmer', auth: 'farmer', params: ['id'], body: obj({ name: str, variety: str, location: str, status: str, description: str, care: str }, ['name', 'variety', 'location', 'status']) } },
  '/api/harvests': { post: { summary: 'Add a harvest batch', tag: 'Farmer', auth: 'farmer', body: obj({ projectId: str, grams: int, status: str }) } },
  '/api/harvests/{id}': { patch: { summary: 'Edit an unallocated batch', tag: 'Farmer', auth: 'farmer', params: ['id'], body: obj({ grams: int, status: str }) } },
  '/api/harvests/{id}/fulfilment/advance': { post: { summary: 'Advance family fulfilment', tag: 'Farmer', auth: 'farmer', params: ['id'], body: from(['Allocated', 'Processing']) } },
  '/api/harvests/{id}/donation': { patch: { summary: 'Plan donated produce between food support and marketplace sale', tag: 'Farmer', auth: 'farmer', params: ['id'], body: obj({ salePercent: int }) } },
  '/api/harvests/{id}/donation/advance': { post: { summary: 'Start or confirm distribution of donated produce', tag: 'Farmer', auth: 'farmer', params: ['id'], body: from(['Allocated', 'Processing']) } },
  '/api/listings': { post: { summary: 'Add a marketplace listing', tag: 'Farmer', auth: 'farmer', body: obj({ farm: str, name: str, category: str, detail: str, price: num, available: bool }, ['farm', 'name', 'category', 'price']) } },
  '/api/listings/{id}': { patch: { summary: 'Edit price, details or availability', tag: 'Farmer', auth: 'farmer', params: ['id'], body: obj({ name: str, category: str, detail: str, price: num, available: bool }, ['name', 'category', 'price']) } },
  '/api/orders/{id}/advance': { post: { summary: 'Advance an order', tag: 'Farmer', auth: 'farmer', params: ['id'], body: from(['Pending', 'Processing']) } },
  '/api/experiences/{id}/advance': { post: { summary: 'Confirm or complete bookings for an activity', tag: 'Farmer', auth: 'farmer', params: ['id'], body: from(['Requested', 'Confirmed']) } },
  '/api/public/marketplace': { get: { summary: 'Public catalogue (?workspace=live or a demo sandbox id)', tag: 'Public' } },
  '/api/public/orders': { post: { summary: 'Guest checkout', tag: 'Public', body: obj({ workspace: str, items: { type: 'array', items: obj({ listingId: str, quantity: int }) }, name: str, ...handover }, ['items']) } },
  '/api/public/impact': { get: { summary: 'Real activity figures for the live network and demo sandboxes', tag: 'Public' } },
  '/api/feedback': { post: { summary: 'Send tester feedback (rating 1–5)', tag: 'Public', body: obj({ rating: int, message: str, page: str }, ['rating']) } },
}

export function openApiDocument(serverUrl?: string) {
  const paths: Record<string, Record<string, unknown>> = {}
  for (const [path, methods] of Object.entries(operations)) {
    paths[path] = Object.fromEntries(Object.entries(methods).map(([method, op]) => [method, {
      summary: op.summary,
      tags: [op.tag],
      ...(op.auth ? { security: [{ bearer: [] }], description: op.auth === 'any' ? 'Requires a session.' : `Requires a ${op.auth} session.` } : {}),
      ...(op.params ? { parameters: op.params.map(name => ({ name, in: 'path', required: true, schema: str })) } : {}),
      ...(op.body ? { requestBody: { required: true, content: { 'application/json': { schema: op.body } } } } : {}),
      responses: { 200: { description: 'OK' }, 400: { description: 'Validation error' }, 401: { description: 'Not signed in' }, 403: { description: 'Not allowed' }, 409: { description: 'State conflict' } },
    }]))
  }
  return {
    openapi: '3.1.0',
    info: { title: 'Liwa Roots API', version, description: 'Farm memberships, harvest sharing, community giving, marketplace and farm visits for Liwa Oasis. Errors use { error: { code, message } }.' },
    ...(serverUrl ? { servers: [{ url: serverUrl }] } : {}),
    components: { securitySchemes: { bearer: { type: 'http', scheme: 'bearer' } } },
    paths,
  }
}

export const docsPage = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Liwa Roots API</title></head>
<body><script id="api-reference" data-url="./openapi.json"></script>
<script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script></body></html>`
