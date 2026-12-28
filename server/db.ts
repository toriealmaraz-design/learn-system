import { neon } from '@neondatabase/serverless'
import { getDatabaseUrl } from './env'

/** Neon HTTP query function, typed for row arrays (the default `fullResults: false` mode). */
export interface Sql {
  (strings: TemplateStringsArray, ...values: unknown[]): Promise<Record<string, unknown>[]>
  transaction(queries: Promise<unknown>[], options?: unknown): Promise<unknown>
}

export function getSql(): Sql | null {
  const url = getDatabaseUrl()
  if (!url) return null
  return neon(url) as unknown as Sql
}

export function databaseMissing(): Response {
  return new Response(
    JSON.stringify({
      ok: false,
      error: 'Cloud database is not configured. Set DATABASE_URL in Vercel.',
    }),
    { status: 503, headers: { 'content-type': 'application/json; charset=utf-8' } },
  )
}
