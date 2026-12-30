import { z } from 'zod'
import { checkOrigin, error, json, readJson } from '../server/http'

declare const process: { env: Record<string, string | undefined> }

export const config = { runtime: 'edge' }

function systemPromptFor(mode: string, context?: string, extra?: string): string {
  const base = 'You are a friendly study helper for school learners. Never share personal data.'
  const grounded = context ? `\n\nUse this course material to answer when relevant. If the answer is not in the material, say so and answer from general knowledge.\n\nCOURSE MATERIAL:\n${context}` : ''
  const ctx = extra ? `\n\nADDITIONAL CONTEXT:\n${extra}` : ''
  if (mode === 'deep') return base + ' Slow down and reason carefully, step by step. Show every step. Use analogies. End with a checkpoint question.' + grounded + ctx
  if (mode === 'task') return base + ' End every explanation with a "Your Turn" challenge and do not move on until the learner attempts it. If they are stuck, give a hint only.' + grounded + ctx
  if (mode === 'homework') return base + ' Start with the answer first, fast, no lesson and no small talk. Keep it short.' + grounded + ctx
  return base + ' Keep answers short, clear and encouraging.' + grounded + ctx
}

export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request)
  if (origin) return origin
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const parsed = z.object({
    question: z.string().trim().min(1).max(2000),
    mode: z.enum(['default', 'deep', 'task', 'homework']).optional(),
    context: z.string().trim().max(8000).optional(),
    courseId: z.string().trim().max(120).optional(),
    lessonId: z.string().trim().max(120).optional(),
    courseTitle: z.string().trim().max(200).optional(),
    lessonTitle: z.string().trim().max(200).optional(),
    progress: z.string().trim().max(500).optional(),
    apiKey: z.string().trim().max(500).optional(),
    model: z.string().trim().max(120).optional(),
    baseUrl: z.string().trim().max(500).optional(),
    systemPrompt: z.string().trim().max(4000).optional(),
    enabled: z.boolean().optional(),
  }).safeParse(await readJson(request))
  if (!parsed.success) return error('Question required')

  if (parsed.data.enabled === false) {
    return json({ ok: true, answer: 'Nexus AI is disabled in settings.' })
  }

  const resolvedKey = (parsed.data.apiKey && parsed.data.apiKey.trim()) || process.env.OPENAI_API_KEY || process.env.AI_API_KEY
  if (!resolvedKey) {
    return json({
      ok: true,
      answer:
        'I am not connected to an AI service yet. Ask your teacher, or try the lesson reader and review cards to learn more.',
    })
  }

  const extraParts: string[] = []
  if (parsed.data.courseTitle) extraParts.push(`Course: ${parsed.data.courseTitle}`)
  if (parsed.data.lessonTitle) extraParts.push(`Lesson: ${parsed.data.lessonTitle}`)
  if (parsed.data.courseId) extraParts.push(`Course ID: ${parsed.data.courseId}`)
  if (parsed.data.lessonId) extraParts.push(`Lesson ID: ${parsed.data.lessonId}`)
  if (parsed.data.progress) extraParts.push(`Progress: ${parsed.data.progress}`)
  const extra = extraParts.length ? extraParts.join('\n') : undefined

  const baseUrl = ((parsed.data.baseUrl && parsed.data.baseUrl.trim()) || 'https://api.openai.com/v1').replace(/\/$/, '')
  const model = (parsed.data.model && parsed.data.model.trim()) || process.env.AI_MODEL || 'gpt-4o-mini'

  let finalSystem: string
  if (parsed.data.systemPrompt && parsed.data.systemPrompt.trim()) {
    const base = 'You are a friendly study helper for school learners. Never share personal data.'
    const grounded = parsed.data.context ? `\n\nUse this course material to answer when relevant. If the answer is not in the material, say so and answer from general knowledge.\n\nCOURSE MATERIAL:\n${parsed.data.context}` : ''
    const ctx = extra ? `\n\nADDITIONAL CONTEXT:\n${extra}` : ''
    finalSystem = `${base}\n\n${parsed.data.systemPrompt.trim()}${grounded}${ctx}`
  } else {
    finalSystem = systemPromptFor(parsed.data.mode ?? 'default', parsed.data.context, extra)
  }

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${resolvedKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: finalSystem },
          { role: 'user', content: parsed.data.question },
        ],
        max_tokens: 200,
      }),
    })
    const data = await res.json().catch(() => ({}))
    const answer = data?.choices?.[0]?.message?.content
    if (!answer) return error('No answer returned', 502)
    return json({ ok: true, answer })
  } catch {
    return error('Could not reach the AI service.', 502)
  }
}