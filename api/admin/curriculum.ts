import { requireAdmin } from '../../server/auth'
import { getSql } from '../../server/db'
import { checkOrigin, error, json, readJson } from '../../server/http'
import { classIdSchema } from '../../server/validation'
import { z } from 'zod'

export const config = { runtime: 'edge' }

const draftSchema = z.object({
  action: z.enum(['list', 'draft', 'fetch', 'save', 'publish_outline', 'delete']),
  id: z.string().min(1).max(80).optional(),
  classId: classIdSchema.optional(),
  subject: z.string().trim().min(1).max(80).optional(),
  title: z.string().trim().min(1).max(200).optional(),
  sourceUrl: z.string().url().max(2000).optional(),
  sourceText: z.string().trim().max(100_000).optional(),
  notes: z.string().trim().max(5000).optional(),
})

/** Very small HTML → text extractor for public educational pages. */
function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/(p|div|h[1-6]|li|tr|br|section|article)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
    .slice(0, 80_000)
}

/** Draft a rough lesson outline from plain text (automated, admin reviews before publish). */
function draftOutline(title: string, text: string, classId: string, subject: string) {
  const paragraphs = text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 40)
    .slice(0, 12)

  const readingParts = paragraphs.slice(0, 6).map((body, i) => ({
    id: `part_${i + 1}`,
    title: i === 0 ? title : `Part ${i + 1}`,
    body: body.slice(0, 1200),
  }))

  if (readingParts.length === 0) {
    readingParts.push({
      id: 'part_1',
      title,
      body: `Draft lesson for ${subject} (${classId}). Add reading text from a trusted curriculum source, then refine questions.`,
    })
  }

  // Simple question drafts from sentences
  const sentences = text
    .split(/[.!?]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30 && s.length < 180)
    .slice(0, 8)

  const questions = sentences.slice(0, 5).map((prompt, i) => ({
    id: `q_${i + 1}`,
    type: 'multiple_choice' as const,
    prompt: `According to the material: ${prompt.slice(0, 120)}… Which is most accurate?`,
    options: [
      'This matches the main idea of the passage',
      'This is unrelated to the passage',
      'This contradicts the passage',
      'This is only a minor detail',
    ],
    answer: 0,
    explanation: 'Review and rewrite this auto-drafted question before marking the lesson checked.',
  }))

  if (questions.length === 0) {
    questions.push({
      id: 'q_1',
      type: 'multiple_choice',
      prompt: `What is the main focus of this ${subject} lesson?`,
      options: [title, 'Unrelated topic', 'Only vocabulary', 'Only a game'],
      answer: 0,
      explanation: 'Replace with a real curriculum-aligned question.',
    })
  }

  return {
    status: 'draft',
    classId,
    subject,
    title,
    readingParts,
    questions,
    meta: {
      generatedAt: new Date().toISOString(),
      sourceChars: text.length,
      automated: true,
      note: 'Auto-draft only. An admin must review, correct and mark checked before learners see it.',
    },
  }
}

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'GET' && request.method !== 'POST') return error('Method not allowed', 405)

  const sql = getSql()
  if (!sql) return error('Database not configured. Set DATABASE_URL for curriculum tools.', 503)

  const session = await requireAdmin(sql, request)
  if (session instanceof Response) return session

  if (request.method === 'GET') {
    const rows = await sql`
      select id, class_id, subject, title, status, source_url, created_at, updated_at
      from curriculum_drafts
      order by updated_at desc
      limit 100
    `
    return json({ ok: true, drafts: rows })
  }

  const parsed = draftSchema.safeParse(await readJson(request))
  if (!parsed.success) return error(parsed.error.issues[0]?.message ?? 'Invalid request')

  const body = parsed.data

  if (body.action === 'list') {
    const rows = await sql`
      select id, class_id, subject, title, status, source_url, created_at, updated_at
      from curriculum_drafts
      order by updated_at desc
      limit 100
    `
    return json({ ok: true, drafts: rows })
  }

  if (body.action === 'fetch') {
    if (!body.sourceUrl) return error('Provide a sourceUrl to fetch')
    let url: URL
    try {
      url = new URL(body.sourceUrl)
    } catch {
      return error('Invalid URL')
    }
    if (!['http:', 'https:'].includes(url.protocol)) return error('Only http(s) URLs are allowed')

    try {
      const res = await fetch(url.toString(), {
        headers: {
          'user-agent': 'StudyPortalCurriculumBot/1.0 (admin curriculum import; educational use)',
          accept: 'text/html,application/xhtml+xml,text/plain',
        },
        redirect: 'follow',
      })
      if (!res.ok) return error(`Could not fetch source (${res.status})`, 502)
      const contentType = res.headers.get('content-type') || ''
      const raw = await res.text()
      const text = contentType.includes('html') ? htmlToText(raw) : raw.slice(0, 80_000)
      if (text.length < 80) return error('Fetched page had too little readable text. Paste text instead.')

      // Store source snapshot
      const sourceId = `src_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`
      await sql`
        insert into course_sources (id, url, title, text_excerpt, fetched_by, fetched_at)
        values (${sourceId}, ${url.toString()}, ${body.title ?? url.hostname}, ${text.slice(0, 8000)}, ${session.parent.id}, now())
      `

      return json({
        ok: true,
        sourceId,
        textPreview: text.slice(0, 4000),
        textLength: text.length,
        host: url.hostname,
      })
    } catch (err) {
      return error(err instanceof Error ? `Fetch failed: ${err.message}` : 'Fetch failed', 502)
    }
  }

  if (body.action === 'draft') {
    const classId = body.classId
    const subject = body.subject
    const title = body.title
    if (!classId || !subject || !title) return error('classId, subject and title are required to draft')

    let text = body.sourceText?.trim() || ''
    if (!text && body.sourceUrl) {
      // fetch then draft in one step
      try {
        const res = await fetch(body.sourceUrl, {
          headers: { 'user-agent': 'StudyPortalCurriculumBot/1.0', accept: 'text/html,text/plain' },
        })
        if (!res.ok) return error(`Could not fetch source (${res.status})`, 502)
        const raw = await res.text()
        const ct = res.headers.get('content-type') || ''
        text = ct.includes('html') ? htmlToText(raw) : raw.slice(0, 80_000)
      } catch (err) {
        return error(err instanceof Error ? err.message : 'Fetch failed', 502)
      }
    }
    if (!text || text.length < 40) {
      text = `Outline for ${title}. Subject: ${subject}. Class: ${classId}. ${body.notes || ''}`.trim()
    }

    const outline = draftOutline(title, text, classId, subject)
    const id = `draft_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`
    await sql`
      insert into curriculum_drafts
        (id, class_id, subject, title, status, source_url, source_text, outline_json, created_by, created_at, updated_at)
      values
        (${id}, ${classId}, ${subject}, ${title}, 'draft', ${body.sourceUrl ?? null}, ${text.slice(0, 20000)}, ${JSON.stringify(outline)}, ${session.parent.id}, now(), now())
    `
    return json({ ok: true, id, outline })
  }

  if (body.action === 'save') {
    if (!body.id) return error('id required')
    const outline = body.sourceText
      ? draftOutline(body.title || 'Updated draft', body.sourceText, body.classId || 'B4', body.subject || 'General')
      : null
    if (outline) {
      await sql`
        update curriculum_drafts
        set title = coalesce(${body.title ?? null}, title),
            subject = coalesce(${body.subject ?? null}, subject),
            class_id = coalesce(${body.classId ?? null}, class_id),
            source_text = ${body.sourceText ?? null},
            outline_json = ${JSON.stringify(outline)},
            updated_at = now()
        where id = ${body.id}
      `
    } else {
      await sql`
        update curriculum_drafts
        set title = coalesce(${body.title ?? null}, title),
            notes = coalesce(${body.notes ?? null}, notes),
            updated_at = now()
        where id = ${body.id}
      `
    }
    return json({ ok: true, id: body.id })
  }

  if (body.action === 'delete') {
    if (!body.id) return error('id required')
    await sql`delete from curriculum_drafts where id = ${body.id}`
    return json({ ok: true })
  }

  if (body.action === 'publish_outline') {
    if (!body.id) return error('id required')
    await sql`
      update curriculum_drafts
      set status = 'ready_for_review', updated_at = now()
      where id = ${body.id}
    `
    return json({
      ok: true,
      message: 'Marked ready for review. Export the outline and add it under Parent → Lessons or src/content/lessons, then mark checked.',
    })
  }

  return error('Unknown action')
}
