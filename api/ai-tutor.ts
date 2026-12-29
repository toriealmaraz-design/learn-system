import { z } from 'zod'
import { checkOrigin, error, json, readJson } from '../server/http'

declare const process: { env: Record<string, string | undefined> }

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request)
  if (origin) return origin
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const parsed = z.object({ question: z.string().trim().min(1).max(2000) }).safeParse(await readJson(request))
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
          { role: 'system', content: 'You are a friendly study helper for school learners. Keep answers short, clear and encouraging. Never share personal data.' },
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