import { useSyncExternalStore } from 'react'
import { splitSentences } from './text'

/**
 * Read-aloud controller built on the Web Speech API.
 * - reads sentence by sentence and reports which sentence is being spoken
 * - pause cancels speech and remembers the sentence, so resume carries on from that sentence
 * - one shared controller, so starting new speech always replaces the old speech
 */

export interface TtsVoiceInfo {
  uri: string
  name: string
  lang: string
}

export interface TtsSnapshot {
  supported: boolean
  speaking: boolean
  paused: boolean
  activeSentence: number
  totalSentences: number
  /** Identifies which text is being read so only the right panel highlights it. */
  key: string | null
  voices: TtsVoiceInfo[]
}

export interface PlayOptions {
  rate?: number
  voiceURI?: string | null
  key?: string | null
}

export function detectSpeechSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  )
}

function mapVoices(voices: SpeechSynthesisVoice[]): TtsVoiceInfo[] {
  return voices.map((voice) => ({ uri: voice.voiceURI, name: voice.name, lang: voice.lang }))
}

const EMPTY_SNAPSHOT: TtsSnapshot = {
  supported: false,
  speaking: false,
  paused: false,
  activeSentence: -1,
  totalSentences: 0,
  key: null,
  voices: [],
}

class ReadAloudController {
  private listeners = new Set<() => void>()
  private snapshot: TtsSnapshot = { ...EMPTY_SNAPSHOT, supported: detectSpeechSupport() }
  private sentences: string[] = []
  private index = 0
  private rate = 1
  private voiceURI: string | null = null
  private session = 0

  constructor() {
    if (this.snapshot.supported) {
      const synth = window.speechSynthesis
      this.refreshVoices()
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', () => this.refreshVoices())
      }
    }
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getSnapshot = (): TtsSnapshot => this.snapshot

  private update(patch: Partial<TtsSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch }
    for (const listener of this.listeners) listener()
  }

  private refreshVoices() {
    if (!this.snapshot.supported) return
    const voices = mapVoices(window.speechSynthesis.getVoices())
    if (voices.length !== this.snapshot.voices.length) this.update({ voices })
  }

  private pickVoice(): SpeechSynthesisVoice | null {
    const voices = window.speechSynthesis.getVoices()
    if (voices.length === 0) return null
    if (this.voiceURI) {
      const chosen = voices.find((voice) => voice.voiceURI === this.voiceURI)
      if (chosen) return chosen
    }
    return (
      voices.find((voice) => voice.lang.toLowerCase().startsWith('en-gb')) ??
      voices.find((voice) => voice.lang.toLowerCase().startsWith('en')) ??
      null
    )
  }

  play(sentences: string[], options: PlayOptions = {}): void {
    if (!this.snapshot.supported) return
    const clean = sentences.map((sentence) => sentence.trim()).filter((sentence) => sentence.length > 0)
    if (clean.length === 0) return
    if (options.rate !== undefined) this.rate = options.rate
    if (options.voiceURI !== undefined) this.voiceURI = options.voiceURI

    this.sentences = clean
    this.index = 0
    this.update({
      speaking: true,
      paused: false,
      activeSentence: 0,
      totalSentences: clean.length,
      key: options.key ?? null,
    })
    this.startSession()
  }

  speakText(text: string, options: PlayOptions = {}): void {
    this.play(splitSentences(text), options)
  }

  private startSession(): number {
    this.session += 1
    window.speechSynthesis.cancel()
    this.speakCurrent(this.session)
    return this.session
  }

  private speakCurrent(session: number): void {
    if (session !== this.session) return
    const text = this.sentences[this.index]
    if (text === undefined) {
      this.finish()
      return
    }
    const utterance = new SpeechSynthesisUtterance(text)
    const voice = this.pickVoice()
    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang
    }
    utterance.rate = this.rate
    utterance.onstart = () => {
      if (session === this.session) this.update({ activeSentence: this.index })
    }
    utterance.onend = () => {
      if (session !== this.session) return
      this.index += 1
      if (this.index >= this.sentences.length) {
        this.finish()
        return
      }
      this.update({ activeSentence: this.index })
      this.speakCurrent(session)
    }
    utterance.onerror = () => {
      if (session !== this.session) return
      this.finish()
    }
    window.speechSynthesis.speak(utterance)
  }

  /** Cancels speech and remembers where we stopped. */
  pause(): void {
    if (!this.snapshot.supported || !this.snapshot.speaking) return
    this.session += 1
    window.speechSynthesis.cancel()
    this.update({ speaking: false, paused: true })
  }

  /** Continues from the sentence remembered by pause(). */
  resume(): void {
    if (!this.snapshot.supported || !this.snapshot.paused) return
    if (this.sentences.length === 0) return
    this.update({ speaking: true, paused: false })
    this.startSession()
  }

  stop(): void {
    if (!this.snapshot.supported) return
    this.session += 1
    window.speechSynthesis.cancel()
    this.sentences = []
    this.index = 0
    this.update({
      speaking: false,
      paused: false,
      activeSentence: -1,
      totalSentences: 0,
      key: null,
    })
  }

  private finish(): void {
    this.update({
      speaking: false,
      paused: false,
      activeSentence: -1,
      totalSentences: 0,
    })
  }
}

export const readAloud = new ReadAloudController()

export function useReadAloud(): {
  state: TtsSnapshot
  playText: (text: string, options?: PlayOptions) => void
  playSentences: (sentences: string[], options?: PlayOptions) => void
  pause: () => void
  resume: () => void
  stop: () => void
} {
  const state = useSyncExternalStore(readAloud.subscribe, readAloud.getSnapshot, readAloud.getSnapshot)
  return {
    state,
    playText: (text, options) => readAloud.speakText(text, options),
    playSentences: (sentences, options) => readAloud.play(sentences, options),
    pause: () => readAloud.pause(),
    resume: () => readAloud.resume(),
    stop: () => readAloud.stop(),
  }
}

export function sentenceIndexAt(sentences: string[], index: number): number {
  return index >= 0 && index < sentences.length ? index : -1
}
