import { db } from '../db'

export type AiProvider = 'OLLAMA' | 'OPENAI' | 'GEMINI' | 'CLAUDE'

export interface AiConfig {
  provider: AiProvider
  baseUrl: string
  model: string
  apiKey: string
  systemPrompt: string
  enabled: boolean
}

export const DEFAULT_SYSTEM_PROMPT =
  'You are a friendly study helper for school learners. Never share personal data. Keep answers short, clear and encouraging.'

export const DEFAULT_AI_CONFIG: AiConfig = {
  provider: 'OPENAI',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
  apiKey: '',
  systemPrompt: DEFAULT_SYSTEM_PROMPT,
  enabled: true,
}

export const AI_CONFIG_KEY = 'ai-config'

export async function getAiConfig(): Promise<AiConfig> {
  const record = await db.settings.get(AI_CONFIG_KEY)
  const value = record?.value
  if (!value || typeof value !== 'object') return { ...DEFAULT_AI_CONFIG }
  const v = value as Partial<AiConfig>
  return {
    provider: (['OLLAMA', 'OPENAI', 'GEMINI', 'CLAUDE'].includes(v.provider as string)
      ? (v.provider as AiProvider)
      : DEFAULT_AI_CONFIG.provider),
    baseUrl: typeof v.baseUrl === 'string' && v.baseUrl ? v.baseUrl : DEFAULT_AI_CONFIG.baseUrl,
    model: typeof v.model === 'string' && v.model ? v.model : DEFAULT_AI_CONFIG.model,
    apiKey: typeof v.apiKey === 'string' ? v.apiKey : '',
    systemPrompt:
      typeof v.systemPrompt === 'string' && v.systemPrompt ? v.systemPrompt : DEFAULT_AI_CONFIG.systemPrompt,
    enabled: v.enabled !== false,
  }
}

export async function saveAiConfig(patch: Partial<AiConfig>): Promise<AiConfig> {
  const next = { ...(await getAiConfig()), ...patch }
  await db.settings.put({ key: AI_CONFIG_KEY, value: next })
  return next
}