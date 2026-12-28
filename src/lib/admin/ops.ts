/** Admin operations: health check and curriculum draft/scrape. */

export type HealthCheck = {
  id: string
  label: string
  ok: boolean
  detail: string
}

export type HealthReport = {
  ok: boolean
  checkedAt: string
  durationMs: number
  checks: HealthCheck[]
}

export type CurriculumDraftRow = {
  id: string
  class_id: string
  subject: string
  title: string
  status: string
  source_url?: string | null
  created_at: string
  updated_at: string
}

async function call<T>(path: string, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(path, {
      credentials: 'same-origin',
      headers: init?.body ? { 'content-type': 'application/json' } : undefined,
      ...init,
    })
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
    if (!res.ok || data.ok === false) {
      return { ok: false, error: typeof data.error === 'string' ? data.error : `Request failed (${res.status})` }
    }
    return { ok: true, data: data as T }
  } catch {
    return { ok: false, error: 'Could not reach the server.' }
  }
}

export async function fetchHealth(): Promise<{ ok: true; report: HealthReport } | { ok: false; error: string }> {
  // A failed check answers 200 with ok:false and a list of checks: that is a report, not a request error.
  try {
    const res = await fetch('/api/admin/health', { credentials: 'same-origin' })
    const data = (await res.json().catch(() => ({}))) as Partial<HealthReport> & { error?: string }
    if (res.ok && Array.isArray(data.checks)) return { ok: true, report: data as HealthReport }
    return { ok: false, error: data.error ?? `Request failed (${res.status})` }
  } catch {
    return { ok: false, error: 'Could not reach the server.' }
  }
}

export async function listCurriculumDrafts() {
  return call<{ drafts: CurriculumDraftRow[] }>('/api/admin/curriculum')
}

export async function curriculumAction(body: Record<string, unknown>) {
  return call<Record<string, unknown>>('/api/admin/curriculum', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}
