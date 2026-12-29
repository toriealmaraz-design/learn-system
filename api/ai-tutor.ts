import { z } from 'zod'
import { checkOrigin, error, json, readJson } from '../server/http'

declare const process: { env: Record<string, string | undefined> }

export const config = { runtime: 'edge' }

function systemPromptFor(mode: string, context?: string): string {
  const base = 'You are a friendly study helper for school learners. Never share personal data.'
  const grounded = context ? `\n\nUse this course material to answer when relevant. If the answer is not in the material, say so and answer from general knowledge.\n\nCOURSE MATERIAL:\n${context}` : ''
  if (mode === 'deep') return base + ' Slow down and reason carefully, step by step. Show every step. Use analogies. End with a checkpoint question.' + grounded
  if (mode === 'task') return base + ' End every explanation with a "Your Turn" challenge and do not move on until the learner attempts it. If they are stuck, give a hint only.' + grounded
  if (mode === 'homework') return base + ' Start with the answer first, fast, no lesson and no small talk. Keep it short.' + grounded
  return base + ' Keep answers short, clear and encouraging.' + grounded
}

export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request)
  if (origin) return origin
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const parsed = z.object({
    question: z.string().trim().min(1).max(2000),
    mode: z.enum(['default', 'deep', 'task', 'homework']).optional(),
    context: z.string().trim().max(8000).optional(),
  }).safeParse(await readJson(request))
  if (!parsed.success) return error('Question required')

  const apiKey = process.env.OPENAI_API_KEY || process.env.AI_API_KEY
  if (!apiKey) {
    return json({
      ok: true,
      answer:
        'I am not connected to an AI service yet. Ask your teacher, or try the lesson reader and review cards to learn more.',
    })
  }

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPromptFor(parsed.data.mode ?? 'default', parsed.data.context) },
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