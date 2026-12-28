export function json(body: unknown, status = 200, headers?: HeadersInit): Response {
  const merged = new Headers(headers)
  merged.set('content-type', 'application/json; charset=utf-8')
  merged.set('cache-control', 'no-store')
  merged.set('x-content-type-options', 'nosniff')
  return new Response(JSON.stringify(body), { status, headers: merged })
}

export function error(message: string, status = 400): Response {
  return json({ ok: false, error: message }, status)
}

/** Reject cross-origin state-changing requests (CSRF defence alongside SameSite cookies). */
export function checkOrigin(request: Request): Response | null {
  if (request.method === 'GET' || request.method === 'HEAD' || request.method === 'OPTIONS') return null
  const origin = request.headers.get('origin')
  if (!origin) return null
  let requestOrigin: string
  try {
    requestOrigin = new URL(request.url).origin
  } catch {
    return error('Bad request', 400)
  }
  if (origin !== requestOrigin) return error('Cross-origin request blocked', 403)
  return null
}

export async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json()
  } catch {
    return null
  }
}

export function getClientIpKey(request: Request): string {
  const raw = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  return raw.slice(0, 64)
}

export function sessionCookie(token: string, request: Request, maxAgeSeconds: number): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `sp_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`
}

export function clearSessionCookie(request: Request): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `sp_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
}

export function readSessionToken(request: Request): string | null {
  const cookie = request.headers.get('cookie') || ''
  for (const part of cookie.split(';')) {
    const [name, ...rest] = part.trim().split('=')
    if (name === 'sp_session') {
      const value = rest.join('=')
      return value && /^[A-Za-z0-9_-]{32,128}$/.test(value) ? value : null
    }
  }
  return null
}
