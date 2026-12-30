import { useEffect, useState } from 'react'
import { PageHeader } from '../../components/page-header'
import { Card } from '../../components/card'
import { Button } from '../../components/button'
import { ButtonLink } from '../../components/button'
import { getAiConfig, saveAiConfig, type AiConfig, type AiProvider, DEFAULT_SYSTEM_PROMPT } from '../../lib/storage/ai-config'

const PROVIDERS: AiProvider[] = ['OLLAMA', 'OPENAI', 'GEMINI', 'CLAUDE']
const MODEL_MAP: Record<AiProvider, string> = {
  OLLAMA: 'llama3.2',
  OPENAI: 'gpt-4o-mini',
  GEMINI: 'gemini-1.5-flash',
  CLAUDE: 'claude-3-5-haiku',
}

export function AiSettings() {
  const [config, setConfig] = useState<AiConfig | null>(null)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    void getAiConfig().then(setConfig)
  }, [])

  function showToast(message: string, type: 'success' | 'error') {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 3500)
  }

  if (!config) {
    return (
      <main id="main" className="page">
        <PageHeader eyebrow="Admin" title="AI settings" subtitle="Loading..." />
      </main>
    )
  }

  function update(patch: Partial<AiConfig>) {
    setConfig((c) => (c ? { ...c, ...patch } : c))
  }

  async function handleSave() {
    if (!config) return
    if (!config.baseUrl || !config.model || !config.systemPrompt) {
      showToast('Base URL, model, and system prompt are required.', 'error')
      return
    }
    setSaving(true)
    try {
      await saveAiConfig(config)
      showToast('Configuration saved.', 'success')
    } catch {
      showToast('Failed to save.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleTest() {
    if (!config) return
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          question: 'Say hello in one sentence.',
          apiKey: config.apiKey,
          model: config.model,
          baseUrl: config.baseUrl,
          systemPrompt: config.systemPrompt,
          enabled: config.enabled,
        }),
        credentials: 'same-origin',
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; answer?: string; error?: string }
      if (data.ok && data.answer) {
        setTestResult({ ok: true, message: data.answer })
        showToast('Test message sent.', 'success')
      } else {
        setTestResult({ ok: false, message: data.error ?? 'Connection failed.' })
        showToast(data.error ?? 'Connection failed.', 'error')
      }
    } catch {
      setTestResult({ ok: false, message: 'Could not reach the tutor.' })
      showToast('Could not reach the tutor.', 'error')
    } finally {
      setTesting(false)
    }
  }

  const BASE_URL_MAP: Record<AiProvider, string> = {
    OLLAMA: 'http://localhost:11434/v1',
    OPENAI: 'https://api.openai.com/v1',
    GEMINI: 'https://generativelanguage.googleapis.com/v1beta/openai',
    CLAUDE: 'https://api.anthropic.com/v1',
  }

  function handleProviderChange(provider: AiProvider) {
    update({ provider, model: MODEL_MAP[provider], baseUrl: BASE_URL_MAP[provider] })
  }

  return (
    <main id="main" className="page stack">
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-xl ${toast.type === 'success' ? 'bg-emerald-500/90 text-black' : 'bg-red-500/90 text-white'}`}
        >
          {toast.message}
        </div>
      )}
      <PageHeader
        eyebrow="Admin"
        title="AI settings"
        subtitle="Configure the Nexus AI provider, model, API key, and system prompt. Stored locally on this device."
        actions={<ButtonLink to="/home" variant="ghost">Home</ButtonLink>}
      />

      <Card className="stack">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">🧠</span>
            <h2 className="text-base font-semibold">Nexus AI</h2>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Enabled</span>
            <button
              type="button"
              onClick={() => update({ enabled: !config.enabled })}
              className={`relative w-11 h-6 rounded-full transition-colors ${config.enabled ? 'bg-emerald-500' : 'bg-[var(--border)]'}`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${config.enabled ? 'left-[22px]' : 'left-0.5'}`}
              />
            </button>
          </label>
        </div>
      </Card>

      <Card className="stack">
        <h2 className="text-base font-semibold">Provider</h2>
        <div className="grid grid-cols-2 gap-2">
          {PROVIDERS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleProviderChange(p)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${
                config.provider === p
                  ? 'bg-[var(--brand)] border-[var(--brand)] text-white'
                  : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </Card>

      <Card className="stack">
        <h2 className="text-base font-semibold">Endpoint configuration</h2>
        <label className="field">
          <span className="field__label">Base URL</span>
          <input
            className="input"
            value={config.baseUrl}
            onChange={(e) => update({ baseUrl: e.target.value })}
            placeholder="https://api.openai.com/v1"
          />
        </label>
        <label className="field">
          <span className="field__label">Model</span>
          <input
            className="input"
            value={config.model}
            onChange={(e) => update({ model: e.target.value })}
            placeholder="gpt-4o-mini"
          />
        </label>
        <label className="field">
          <span className="field__label">API key (not needed for local Ollama)</span>
          <input
            className="input"
            type="password"
            value={config.apiKey}
            onChange={(e) => update({ apiKey: e.target.value })}
            placeholder="sk-..."
          />
        </label>
      </Card>

      <Card className="stack">
        <h2 className="text-base font-semibold">System prompt</h2>
        <textarea
          className="input"
          rows={7}
          value={config.systemPrompt}
          onChange={(e) => update({ systemPrompt: e.target.value })}
          placeholder="You are Nexus AI..."
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn--sm btn--secondary"
            onClick={() => update({ systemPrompt: DEFAULT_SYSTEM_PROMPT })}
          >
            Reset default
          </button>
        </div>
      </Card>

      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleSave()} disabled={saving}>
          {saving ? 'Saving...' : 'Save configuration'}
        </Button>
        <Button variant="secondary" onClick={() => void handleTest()} disabled={testing}>
          {testing ? 'Testing...' : 'Test connection'}
        </Button>
      </div>

      {testResult && (
        <Card>
          <p className={`text-sm font-medium ${testResult.ok ? 'text-emerald-500' : 'text-red-500'}`}>
            {testResult.ok ? 'Connection successful' : 'Connection failed'}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">{testResult.message}</p>
        </Card>
      )}
    </main>
  )
}