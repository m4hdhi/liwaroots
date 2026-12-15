import type { Context } from 'hono'
import { z } from 'zod'

export class ApiError extends Error {
  constructor(readonly status: 400 | 401 | 403 | 404 | 409 | 422 | 429 | 500, readonly code: string, message: string) {
    super(message)
  }
}

export const badRequest = (message: string, code = 'bad_request') => new ApiError(400, code, message)
export const unauthorized = (message = 'Sign in to continue.') => new ApiError(401, 'unauthorized', message)
export const forbidden = (message = 'You do not have access to this record.') => new ApiError(403, 'forbidden', message)
export const notFound = (message = 'Record not found.') => new ApiError(404, 'not_found', message)
export const conflict = (message: string, code = 'conflict') => new ApiError(409, code, message)

/** Parses a JSON body with a zod schema and turns validation failures into a 400 response. */
export async function body<T extends z.ZodType>(c: Context, schema: T): Promise<z.infer<T>> {
  let raw: unknown
  try {
    raw = await c.req.json()
  } catch {
    throw badRequest('Send a JSON request body.', 'invalid_json')
  }
  const result = schema.safeParse(raw)
  if (!result.success) {
    const issue = result.error.issues[0]
    const path = issue?.path.length ? `${issue.path.join('.')}: ` : ''
    throw badRequest(`${path}${issue?.message ?? 'Invalid request.'}`, 'validation_failed')
  }
  return result.data
}

export function errorResponse(c: Context, error: unknown) {
  if (error instanceof ApiError) return c.json({ error: { code: error.code, message: error.message } }, error.status)
  console.error(error)
  return c.json({ error: { code: 'internal_error', message: 'Something went wrong on the server.' } }, 500)
}
