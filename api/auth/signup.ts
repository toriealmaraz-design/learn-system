import { checkOrigin, error } from '../../server/http'

export const config = { runtime: 'edge' }

/**
 * Public signup is disabled. The sole admin is created via a server-only CLI script
 * (scripts/create-admin.mjs). No browser request may create accounts or assign roles.
 */
export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)
  return error('Public sign-up is disabled. Ask the administrator for access.', 403)
}
