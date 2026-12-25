import type { ClassId } from '../../content/classes'
import {
  validateLesson,
  type Exercise,
  type Lesson,
  type LessonSection,
} from '../../content/schema'
import { pluralise, splitSentences } from '../text'

/**
 * Turns uploaded notes, textbook pages or pasted text into a lesson draft.
 *
 * The engine is deterministic and runs fully in the browser: it splits the material into
 * reading parts, then writes questions whose answers can be checked against the material itself
 * (fill the blank, match pairs, multiple choice from definitions, put steps in order).
 * Every draft is validated with the same schema as built-in lessons, and a parent edits and
 * checks it before learners see anything.
 */

export interface MaterialPair {
  left: string
  right: string
}

export interface MaterialPart {
  heading: string
  /** Reading text, paragraphs separated by a blank line. */
  text: string
  /** Full sentences found in the part, used to build fill-in-the-blank questions. */
  sentences: string[]
  /** Numbered steps in the order the material gives them. */
  steps: string[]
  pairs: MaterialPair[]
  wordCount: number
}

export interface MaterialAnalysis {
  title: string
  parts: MaterialPart[]
  wordCount: number
  pairCount: number
  stepCount: number
}

export interface DraftLessonOptions {
  classId: ClassId
  subjectId: string
  title?: string
  unitTitle?: string
  objective?: string
  /** Position of the lesson in its class + subject path. */
  order: number
  /** 1-based part to begin at when the material is longer than one lesson. */
  startPart?: number
  /** Reading parts per lesson (default 4, max 6). */
  maxSections?: number
  existingIds?: string[]
}

export interface DraftLessonSuccess {
  ok: true
  lesson: Lesson
  partRange: { from: number; to: number }
  totalParts: number
  message: string
}

export type DraftLessonResult = DraftLessonSuccess | { ok: false; error: string }

const BLANK = '______'
const DEFAULT_MAX_SECTIONS = 4
const MAX_PARTS_PER_LESSON = 6
const MAX_WORDS_PER_SECTION = 140
const MAX_EXERCISES_PER_SECTION = 4
const MIN_WORDS_FOR_LESSON = 20

const STOP_WORDS = new Set(
  `a about above after again against all also am an and another any are as at be because been
  before being below between both but by came can cannot come could did do does doing down during
  each even every few first for from further get gets got had has have having he her here hers
  herself him himself his how i if in into is it its itself just like make makes many may me might
  more most much must my myself no nor not now of off on once one only or other others our ours
  ourselves out over own same say says see she should so some such take than that the their theirs
  them themselves then there these they thing things this those through to too under until up upon
  us use used using very was way we well were what when where which while who whom why will with
  within without would you your yours yourself yourselves`.split(/\s+/),
)

function cleanSpace(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function countWords(value: string): number {
  const trimmed = value.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

function slug(value: string, fallback: string): string {
  const cleaned = value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return cleaned || fallback
}

function endsSentence(value: string): boolean {
  return /[.!?]["'”’)]?$/.test(value.trim())
}

function ensureSentence(value: string): string {
  const trimmed = cleanSpace(value)
  if (!trimmed) return ''
  const capitalised = trimmed[0].toUpperCase() + trimmed.slice(1)
  return endsSentence(capitalised) ? capitalised : `${capitalised}.`
}

function stripEndPunctuation(value: string): string {
  return cleanSpace(value).replace(/[.!?;:,]+$/, '')
}

function joinNatural(items: string[]): string {
  const clean = items.map((item) => stripEndPunctuation(item)).filter(Boolean)
  if (clean.length === 0) return ''
  if (clean.length === 1) return clean[0]
  if (clean.length === 2) return `${clean[0]} and ${clean[1]}`
  return `${clean.slice(0, -1).join(', ')} and ${clean[clean.length - 1]}`
}

function stripInlineMarkdown(value: string): string {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1$2')
    .replace(/(^|[\s(])_([^_\n]+)_/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
}

function replaceControlChars(value: string, replacement = ' '): string {
  let out = ''
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0
    out += code < 32 && code !== 9 && code !== 10 && code !== 13 ? replacement : ch
  }
  return out
}

/** Cleans raw material into trimmed lines and marks the Markdown syntax we can use. */
function prepareLines(raw: string): string[] {
  const normalised = replaceControlChars(
    raw
      .replace(/^\uFEFF/, '')
      .replace(/\r\n?/g, '\n')
      .replace(/[\u00a0\u2007\u202f]/g, ' ')
      .replace(/[\u200b-\u200d\u2060]/g, ''),
  )
  const out: string[] = []
  for (const rawLine of normalised.split('\n')) {
    let line = rawLine.replace(/\t/g, ' ').replace(/ {2,}/g, ' ').trim()
    if (!line) {
      out.push('')
      continue
    }
    const heading = line.match(/^#{1,6}\s+(.*)$/)
    if (heading) {
      line = `# ${cleanSpace(stripInlineMarkdown(heading[1]))}`
    } else {
      const bullet = line.match(/^[-*+•·‣▪]\s+(.*)$/)
      if (bullet) {
        line = `• ${cleanSpace(stripInlineMarkdown(bullet[1]))}`
      } else {
        const ordered = line.match(/^\(?(\d{1,2})[.)]\s+(.*)$/)
        if (ordered) {
          line = `${ordered[1]}. ${cleanSpace(stripInlineMarkdown(ordered[2]))}`
        } else {
          line = cleanSpace(stripInlineMarkdown(line))
        }
      }
    }
    if (!line) continue
    if (/^[-–—]\s*\d{1,3}\s*[-–—]$/.test(line)) continue
    if (/^(?:page\s*)?\d{1,3}(?:\s*(?:of|\/)\s*\d{1,3})?$/i.test(line)) continue
    if (!/[A-Za-z0-9]/.test(line)) continue
    out.push(line)
  }
  return out
}

function parseDefinitionLine(line: string): MaterialPair | null {
  const match = line.match(/^([^:]{1,48}):\s+(.{2,160})$/)
  if (!match) return null
  const left = cleanSpace(match[1]).replace(/[.]+$/, '')
  const right = cleanSpace(match[2])
  const leftWords = left.split(' ').filter(Boolean)
  if (leftWords.length === 0 || leftWords.length > 5) return null
  if (!/^[A-Za-z][A-Za-z\s'/-]*$/.test(left)) return null
  if (endsSentence(left)) return null
  if (STOP_WORDS.has(leftWords[0].toLowerCase()) && leftWords.length === 1) return null
  const rightWords = right.split(' ').filter(Boolean)
  if (rightWords.length < 2) return null
  if (/^(and|or|but|so|because|which|that|who)\b/i.test(right)) return null
  return { left, right }
}

function isAllCapsHeading(line: string): boolean {
  if (line.length > 70 || line.startsWith('# ') || line.startsWith('• ')) return false
  const letters = line.replace(/[^A-Za-z]/g, '')
  if (letters.length < 4) return false
  if (letters !== letters.toUpperCase()) return false
  return !endsSentence(line)
}

function isShortColonHeading(line: string): boolean {
  if (!line.endsWith(':')) return false
  const words = line.slice(0, -1).trim().split(/\s+/).filter(Boolean)
  return words.length > 0 && words.length <= 8 && line.length <= 70
}

function looksLikeTitleHeading(lines: string[], index: number): boolean {
  const line = lines[index]
  if (line.length < 3 || line.length > 64) return false
  if (/^(?:# |• |\d+\. )/.test(line)) return false
  if (/[.!?,;:]$/.test(line)) return false
  const words = line.split(/\s+/).filter(Boolean)
  if (words.length > 8) return false
  if (!/^[A-Za-z0-9"“'(]/.test(line)) return false
  if (line !== stripEndPunctuation(line)) return false
  // A wrapped prose line is common in PDFs, so only accept a title when a real sentence follows.
  let next = index + 1
  while (next < lines.length && !lines[next]) next += 1
  if (next >= lines.length) return false
  const following = lines[next]
  if (following.startsWith('# ') || following.startsWith('• ') || following.startsWith('•')) return false
  if (isAllCapsHeading(following) || isShortColonHeading(following)) return false
  return following.split(/\s+/).length >= 6 && following.length >= 35
}

type LineKind = 'blank' | 'heading' | 'bullet' | 'number' | 'definition' | 'text'

function classifyLine(lines: string[], index: number): LineKind {
  const line = lines[index]
  if (!line) return 'blank'
  if (line.startsWith('# ')) return 'heading'
  if (line.startsWith('• ')) return 'bullet'
  if (/^\d{1,2}\. \S/.test(line)) return 'number'
  if (isShortColonHeading(line)) return 'heading'
  if (parseDefinitionLine(line)) return 'definition'
  if (isAllCapsHeading(line)) return 'heading'
  if (looksLikeTitleHeading(lines, index)) return 'heading'
  return 'text'
}

type Piece =
  | { kind: 'prose'; text: string }
  | { kind: 'bullets'; texts: string[] }
  | { kind: 'steps'; texts: string[] }
  | { kind: 'pairs'; pairs: MaterialPair[] }

interface BuiltPart {
  heading: string
  pieces: Piece[]
}

function appendToLastPiece(pieces: Piece[], next: Piece): void {
  const last = pieces[pieces.length - 1]
  if (!last) {
    pieces.push(next)
    return
  }
  if (last.kind === 'prose' && next.kind === 'prose') {
    last.text = `${last.text} ${next.text}`.trim()
    return
  }
  if (last.kind === 'steps' && next.kind === 'steps') {
    last.texts = [...last.texts, ...next.texts]
    return
  }
  if (last.kind === 'bullets' && next.kind === 'bullets') {
    last.texts = [...last.texts, ...next.texts]
    return
  }
  if (last.kind === 'pairs' && next.kind === 'pairs') {
    last.pairs = [...last.pairs, ...next.pairs]
    return
  }
  pieces.push(next)
}

function mergeContinuationLines(lines: string[], kinds: LineKind[]): void {
  for (let index = 0; index < lines.length; index += 1) {
    const kind = kinds[index]
    if (!lines[index] || kind === 'blank' || kind === 'heading') continue
    let next = index + 1
    while (next < lines.length && kinds[next] === 'text' && lines[next]) {
      const line = lines[index]
      const following = lines[next]
      const isList = kind === 'bullet' || kind === 'number'
      const continues =
        !endsSentence(line) && !line.endsWith(':') && (kind === 'text' || isList || kind === 'definition')
      if (!continues) break
      lines[index] =
        /[A-Za-z]-$/.test(line) && /^[a-z]/.test(following)
          ? `${line.slice(0, -1)}${following}`
          : `${line} ${following}`
      lines[next] = ''
      kinds[next] = 'blank'
      next += 1
    }
  }
}

function buildParts(raw: string): { built: BuiltPart[]; totalWords: number } {
  const lines = prepareLines(raw)
  const kinds = lines.map((_, index) => classifyLine(lines, index))
  mergeContinuationLines(lines, kinds)

  const built: BuiltPart[] = []
  let current: BuiltPart = { heading: '', pieces: [] }
  let currentHasContent = false

  function startPart(heading: string) {
    if (currentHasContent || current.heading) {
      built.push(current)
    }
    current = { heading, pieces: [] }
    currentHasContent = false
    current.heading = heading
  }

  let index = 0
  while (index < lines.length) {
    const line = lines[index]
    const kind = kinds[index]
    if (!line || kind === 'blank') {
      index += 1
      continue
    }

    if (kind === 'heading') {
      const heading = stripEndPunctuation(line.replace(/^#\s+/, ''))
      startPart(heading)
      index += 1
      continue
    }

    if (kind === 'definition') {
      const pairs: MaterialPair[] = []
      while (index < lines.length && kinds[index] === 'definition' && lines[index]) {
        const pair = parseDefinitionLine(lines[index])
        if (pair) pairs.push(pair)
        index += 1
      }
      if (pairs.length > 0) {
        appendToLastPiece(current.pieces, { kind: 'pairs', pairs })
        currentHasContent = true
      }
      continue
    }

    if (kind === 'bullet') {
      const texts: string[] = []
      const pairs: MaterialPair[] = []
      while (index < lines.length && kinds[index] === 'bullet' && lines[index]) {
        const item = lines[index].replace(/^•\s*/, '').trim()
        if (item) {
          texts.push(item)
          const pair = parseDefinitionLine(item)
          if (pair) pairs.push(pair)
        }
        index += 1
      }
      if (texts.length > 0) {
        appendToLastPiece(current.pieces, { kind: 'bullets', texts })
        if (pairs.length > 0) appendToLastPiece(current.pieces, { kind: 'pairs', pairs })
        currentHasContent = true
      }
      continue
    }

    if (kind === 'number') {
      const texts: string[] = []
      const startIndex = index
      while (index < lines.length && kinds[index] === 'number' && lines[index]) {
        texts.push(lines[index].replace(/^\d{1,2}\.\s*/, '').trim())
        index += 1
      }
      if (texts.length === 1) {
        const only = lines[startIndex]
        if (only.length <= 64 && !endsSentence(only) && texts[0]) {
          startPart(stripEndPunctuation(texts[0]))
        } else {
          appendToLastPiece(current.pieces, { kind: 'prose', text: texts[0] })
          currentHasContent = true
        }
        continue
      }
      appendToLastPiece(current.pieces, { kind: 'steps', texts })
      currentHasContent = true
      continue
    }

    // Plain text: gather consecutive text lines into one paragraph.
    const paragraph: string[] = []
    while (index < lines.length && kinds[index] === 'text' && lines[index]) {
      paragraph.push(lines[index])
      index += 1
    }
    const text = joinParagraphLines(paragraph)
    if (text) {
      appendToLastPiece(current.pieces, { kind: 'prose', text })
      currentHasContent = true
    }
  }

  if (currentHasContent || current.heading) built.push(current)

  // Keep only parts that actually hold reading material, merging heading-only parts forward.
  const cleaned: BuiltPart[] = []
  let pendingHeading = ''
  for (const part of built) {
    const heading = part.heading || pendingHeading
    if (part.pieces.length === 0) {
      if (heading) pendingHeading = heading
      continue
    }
    cleaned.push({ heading, pieces: part.pieces })
    pendingHeading = ''
  }

  const totalWords = cleaned.reduce((sum, part) => sum + countWords(piecesToText(part.pieces)), 0)
  return { built: cleaned, totalWords }
}

function joinParagraphLines(lines: string[]): string {
  let result = ''
  for (const raw of lines) {
    const line = cleanSpace(raw)
    if (!line) continue
    if (!result) {
      result = line
    } else if (/[A-Za-z]-$/.test(result) && /^[a-z]/.test(line)) {
      result = `${result.slice(0, -1)}${line}`
    } else {
      result = `${result} ${line}`
    }
  }
  return result
}

function isFragmentList(items: string[]): boolean {
  if (items.length === 0) return false
  return items.every((item) => item.split(/\s+/).length <= 3 && !endsSentence(item))
}

function pieceToText(piece: Piece): string {
  switch (piece.kind) {
    case 'prose':
      return piece.text
    case 'steps':
      return piece.texts.map((step, index) => `${index + 1}. ${ensureSentence(step)}`).join(' ')
    case 'bullets':
      if (isFragmentList(piece.texts)) {
        return `The list includes ${joinNatural(piece.texts)}.`
      }
      return piece.texts.map(ensureSentence).join(' ')
    case 'pairs':
      return piece.pairs.map((pair) => `${pair.left}: ${ensureSentence(pair.right)}`).join(' ')
  }
}

function piecesToText(pieces: Piece[]): string {
  return pieces
    .map(pieceToText)
    .map(cleanSpace)
    .filter(Boolean)
    .join('\n\n')
}

function collectPairs(pieces: Piece[]): MaterialPair[] {
  const seenLeft = new Set<string>()
  const seenRight = new Set<string>()
  const pairs: MaterialPair[] = []
  for (const piece of pieces) {
    if (piece.kind !== 'pairs') continue
    for (const pair of piece.pairs) {
      const left = stripEndPunctuation(pair.left)
      const right = stripEndPunctuation(pair.right)
      if (!left || !right) continue
      const leftKey = left.toLowerCase()
      const rightKey = right.toLowerCase()
      if (seenLeft.has(leftKey) || seenRight.has(rightKey)) continue
      seenLeft.add(leftKey)
      seenRight.add(rightKey)
      pairs.push({ left, right: ensureSentence(right) })
    }
  }
  return pairs
}

function collectSteps(pieces: Piece[]): string[] {
  const steps: string[] = []
  for (const piece of pieces) {
    if (piece.kind === 'steps') {
      for (const step of piece.texts) {
        const clean = stripEndPunctuation(step)
        if (clean) steps.push(clean)
      }
    }
  }
  return steps
}

function collectSentences(pieces: Piece[]): string[] {
  const sentences: string[] = []
  for (const piece of pieces) {
    if (piece.kind === 'prose') {
      sentences.push(...splitSentences(piece.text))
    } else if (piece.kind === 'steps') {
      for (const step of piece.texts) sentences.push(ensureSentence(step))
    } else if (piece.kind === 'bullets' && !isFragmentList(piece.texts)) {
      for (const item of piece.texts) sentences.push(ensureSentence(item))
    }
  }
  return sentences
}

function partFromPieces(heading: string, pieces: Piece[]): MaterialPart {
  const text = piecesToText(pieces)
  return {
    heading: cleanSpace(heading),
    text,
    sentences: collectSentences(pieces),
    steps: collectSteps(pieces),
    pairs: collectPairs(pieces),
    wordCount: countWords(text),
  }
}

function splitOversizedPart(heading: string, pieces: Piece[]): BuiltPart[] {
  const text = piecesToText(pieces)
  if (countWords(text) <= MAX_WORDS_PER_SECTION) {
    return [{ heading, pieces }]
  }

  const chunks: Piece[][] = []
  let current: Piece[] = []
  let currentWords = 0

  function flush() {
    if (current.length > 0) {
      chunks.push(current)
      current = []
      currentWords = 0
    }
  }

  for (const piece of pieces) {
    if (piece.kind !== 'prose') {
      // Lists, steps and definitions stay together and follow the prose they belong with.
      if (currentWords > 0 && currentWords + countWords(pieceToText(piece)) > MAX_WORDS_PER_SECTION) {
        flush()
      }
      current.push(piece)
      currentWords += countWords(pieceToText(piece))
      continue
    }
    const sentences = splitSentences(piece.text)
    let buffer: string[] = []
    let bufferWords = 0
    const pushBuffer = () => {
      if (buffer.length === 0) return
      current.push({ kind: 'prose', text: buffer.join(' ') })
      currentWords += bufferWords
      flush()
      buffer = []
      bufferWords = 0
    }
    for (const sentence of sentences) {
      const words = countWords(sentence)
      if (bufferWords > 0 && currentWords + bufferWords + words > MAX_WORDS_PER_SECTION) {
        pushBuffer()
      }
      buffer.push(sentence)
      bufferWords += words
    }
    if (buffer.length > 0) {
      current.push({ kind: 'prose', text: buffer.join(' ') })
      currentWords += bufferWords
    }
    if (currentWords >= MAX_WORDS_PER_SECTION) flush()
  }
  flush()

  if (chunks.length <= 1) return [{ heading, pieces }]
  return chunks.map((chunkPieces, index) => ({
    heading: index === 0 ? heading : `${heading || 'Part'} (continued)`,
    pieces: chunkPieces,
  }))
}

function deriveHeadingFromText(text: string): string {
  const firstSentence = splitSentences(text)[0] ?? text
  const words = firstSentence
    .replace(/[^A-Za-z0-9'\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 7)
  while (words.length > 2 && STOP_WORDS.has(words[words.length - 1].toLowerCase())) words.pop()
  const heading = words.join(' ')
  return heading ? heading[0].toUpperCase() + heading.slice(1) : 'Introduction'
}

function mergeTwoParts(first: MaterialPart, second: MaterialPart): MaterialPart {
  return {
    heading: first.heading || second.heading,
    text: [first.text, second.text].filter(Boolean).join('\n\n'),
    sentences: [...first.sentences, ...second.sentences],
    steps: [...first.steps, ...second.steps],
    pairs: [...first.pairs, ...second.pairs],
    wordCount: first.wordCount + second.wordCount,
  }
}

/** Reads the material into the reading parts a lesson can be built from. */
export function analyzeMaterial(raw: string): MaterialAnalysis {
  const { built, totalWords } = buildParts(raw)

  const splitBuilt: BuiltPart[] = built.flatMap((part) => splitOversizedPart(part.heading, part.pieces))
  let parts = splitBuilt.map((part) => partFromPieces(part.heading, part.pieces))

  // A part with almost nothing to read is folded into its neighbour so no empty pane is created.
  parts = parts.filter((part) => part.wordCount > 0)
  const merged: MaterialPart[] = []
  for (const part of parts) {
    const previous = merged[merged.length - 1]
    const tooSmall = part.wordCount < 8 && part.pairs.length < 2 && part.steps.length < 3
    if (tooSmall && previous) {
      merged[merged.length - 1] = mergeTwoParts(previous, part)
    } else {
      merged.push(part)
    }
  }
  if (merged.length > 1 && merged[0].wordCount < 12 && merged[0].pairs.length < 2) {
    // A short preamble without its own heading joins the first real part.
    const [first, second, ...rest] = merged
    merged.splice(0, 2, mergeTwoParts({ ...first, heading: first.heading || second.heading }, second), ...rest)
  }

  const firstHeading = merged.find((part) => part.heading)?.heading ?? ''
  const firstText = merged[0]?.text ?? ''
  const title = cleanSpace(firstHeading || deriveHeadingFromText(firstText) || 'Material')

  parts = merged.map((part) => {
    if (part.heading) return part
    return { ...part, heading: part === merged[0] ? title : deriveHeadingFromText(part.text) }
  })

  return {
    title: stripEndPunctuation(title).slice(0, 80),
    parts,
    wordCount: totalWords,
    pairCount: parts.reduce((sum, part) => sum + part.pairs.length, 0),
    stepCount: parts.reduce((sum, part) => sum + part.steps.length, 0),
  }
}

function candidateWord(sentence: string, minLength: number): { word: string; index: number } | null {
  const matches = [...sentence.matchAll(/[A-Za-z][A-Za-z'-]*/g)]
  let best: { word: string; index: number } | null = null
  for (const match of matches) {
    const word = match[0].replace(/^['-]+|['-]+$/g, '')
    const index = match.index ?? 0
    if (index === 0) continue
    if (word.length < minLength) continue
    if (STOP_WORDS.has(word.toLowerCase())) continue
    if (!best || word.length > best.word.length) {
      best = { word, index }
    }
  }
  return best
}

function clozeFromSentence(
  sentence: string,
  minLength: number,
  usedAnswers: Set<string>,
): { prompt: string; answer: string; explanation: string; hint: string } | null {
  const clean = cleanSpace(sentence)
  if (clean.includes(BLANK)) return null
  const words = clean.split(/\s+/).filter(Boolean)
  if (words.length < 5 || words.length > 26) return null
  const candidate = candidateWord(clean, minLength)
  if (!candidate) return null
  const answerKey = candidate.word.toLowerCase()
  if (usedAnswers.has(answerKey)) return null
  const prompt = `${clean.slice(0, candidate.index)}${BLANK}${clean.slice(candidate.index + candidate.word.length)}`
  return {
    prompt,
    answer: candidate.word,
    explanation: ensureSentence(clean),
    hint: `The missing word begins with “${candidate.word[0]}”.`,
  }
}

type DraftQuestion = Exercise

function buildQuestionsForPart(
  part: MaterialPart,
  usedAnswers: Set<string>,
  usedSentences: Set<string>,
): DraftQuestion[] {
  const questions: DraftQuestion[] = []
  const pairs = part.pairs.slice(0, 5)

  if (pairs.length >= 2) {
    questions.push({
      id: '',
      sectionId: '',
      type: 'match_pairs',
      prompt: 'Match each word to what it means in the reading.',
      explanation: `Each word matches its meaning from the reading: ${pairs
        .map((pair) => `${pair.left} — ${pair.right}`)
        .join('; ')}`,
      hint: 'Read each word on the left, then look for its meaning among the choices on the right.',
      pairs: pairs.map((pair) => ({ left: pair.left, right: pair.right })),
    })
  }

  if (pairs.length >= 3) {
    const target = pairs[0]
    const options: string[] = [target.right]
    for (const pair of pairs.slice(1)) {
      if (options.length >= 4) break
      if (!options.some((option) => option.toLowerCase() === pair.right.toLowerCase())) {
        options.push(pair.right)
      }
    }
    if (options.length >= 3) {
      questions.push({
        id: '',
        sectionId: '',
        type: 'multiple_choice',
        prompt: `What does “${target.left}” mean?`,
        options,
        answer: target.right,
        explanation: `${target.left}: ${ensureSentence(target.right)}`,
        hint: 'Find the word in the reading and read what follows the colon.',
      })
    }
  }

  const steps = part.steps.slice(0, 6)
  if (steps.length >= 3) {
    const letters = 'abcdef'
    questions.push({
      id: '',
      sectionId: '',
      type: 'put_in_order',
      prompt: 'Put these steps in the right order.',
      explanation: `The reading gives the steps in this order: ${steps
        .map((step, index) => `${index + 1}. ${ensureSentence(step)}`)
        .join(' ')}`,
      hint: 'Look back at the numbered list in the reading.',
      items: steps.map((step, index) => ({
        id: letters[index] ?? `s${index + 1}`,
        text: ensureSentence(step).replace(/\.$/, ''),
      })),
    })
  }

  const room = MAX_EXERCISES_PER_SECTION - questions.length
  if (room > 0) {
    const wanted = questions.length === 0 ? 2 : 1
    let added = 0
    for (const minLength of [5, 4]) {
      for (const sentence of part.sentences) {
        if (added >= wanted || added >= room) break
        const sentenceKey = sentence.toLowerCase().replace(/\s+/g, ' ').trim()
        if (usedSentences.has(sentenceKey)) continue
        const cloze = clozeFromSentence(sentence, minLength, usedAnswers)
        if (!cloze) continue
        usedSentences.add(sentenceKey)
        usedAnswers.add(cloze.answer.toLowerCase())
        questions.push({
          id: '',
          sectionId: '',
          type: 'fill_in_blank',
          prompt: cloze.prompt,
          answers: [cloze.answer],
          explanation: cloze.explanation,
          hint: cloze.hint,
        })
        added += 1
      }
      if (added > 0) break
    }
  }

  if (questions.length === 0) {
    const fallback = part.sentences[0] ?? part.text
    const statement = ensureSentence(fallback).slice(0, 180)
    if (statement) {
      questions.push({
        id: '',
        sectionId: '',
        type: 'true_false',
        prompt: `True or false: ${statement}`,
        answer: true,
        explanation: `The reading says: ${statement}`,
        hint: 'The answer is in the reading for this part.',
      })
    }
  }

  return questions.slice(0, MAX_EXERCISES_PER_SECTION)
}

function uniqueLessonId(base: string, existingIds: Set<string>): string {
  if (!existingIds.has(base)) return base
  for (let suffix = 2; suffix < 100; suffix += 1) {
    const candidate = `${base}-${suffix}`
    if (!existingIds.has(candidate)) return candidate
  }
  return `${base}-${Date.now().toString(36)}`
}

/** Drafts one lesson from a range of the material's reading parts. */
export function draftLessonFromMaterial(raw: string, options: DraftLessonOptions): DraftLessonResult {
  const analysis = analyzeMaterial(raw)
  if (analysis.parts.length === 0 || analysis.wordCount < MIN_WORDS_FOR_LESSON) {
    return {
      ok: false,
      error:
        'There is not enough text to draft a lesson yet. Add a few full sentences of material, then try again.',
    }
  }

  const maxSections = Math.min(MAX_PARTS_PER_LESSON, Math.max(1, options.maxSections ?? DEFAULT_MAX_SECTIONS))
  const startIndex = Math.min(Math.max(0, (options.startPart ?? 1) - 1), analysis.parts.length - 1)
  const chosen = analysis.parts.slice(startIndex, startIndex + maxSections)

  const title = cleanSpace(options.title ?? '') || analysis.title
  const unitTitle = cleanSpace(options.unitTitle ?? '') || title
  const usedIds = new Set(options.existingIds ?? [])
  const baseId =
    `${options.classId.toLowerCase()}-${options.subjectId}-${slug(title, 'lesson')}`.slice(0, 60).replace(/-+$/g, '') ||
    'lesson'
  const lessonId = uniqueLessonId(baseId, usedIds)

  const sections: LessonSection[] = []
  const exercises: Exercise[] = []
  const usedAnswers = new Set<string>()
  const usedSentences = new Set<string>()
  let questionNumber = 1

  chosen.forEach((part, index) => {
    const sectionId = `s${index + 1}`
    const heading =
      cleanSpace(part.heading) || (index === 0 ? title : `${title} (part ${index + 1})`)
    sections.push({ id: sectionId, heading, text: part.text })
    const questions = buildQuestionsForPart(part, usedAnswers, usedSentences)
    for (const question of questions) {
      exercises.push({ ...question, id: `q${questionNumber}`, sectionId })
      questionNumber += 1
    }
  })

  const totalWords = sections.reduce((sum, section) => sum + countWords(section.text), 0)
  const estimatedMinutes = Math.min(
    30,
    Math.max(2, Math.round(totalWords / 120) + Math.ceil(exercises.length / 2) + 1),
  )

  const draft: Lesson = {
    id: lessonId,
    classId: options.classId,
    area: 'school',
    subjectId: options.subjectId,
    unit: { id: slug(unitTitle, 'unit'), title: unitTitle },
    order: Math.max(1, Math.round(options.order)),
    title,
    objective:
      cleanSpace(options.objective ?? '') ||
      `Read about ${title} and show what you understood by answering the questions.`,
    curriculumRef: '',
    status: 'draft',
    estimatedMinutes,
    sections,
    exercises,
  }

  const validated = validateLesson(draft)
  if (!validated.ok) {
    const first = validated.issues[0]
    return {
      ok: false,
      error: `The draft could not be finished${first ? ` (${first.path}: ${first.message})` : ''}. Try a different part of the material or add more sentences.`,
    }
  }

  const lesson = validated.lesson
  const from = startIndex + 1
  const to = startIndex + chosen.length
  const remaining = analysis.parts.length - to
  const message =
    `Drafted ${pluralise(lesson.sections.length, 'reading part')} and ` +
    `${pluralise(lesson.exercises.length, 'question')} from the material. ` +
    `Check every answer and edit anything you like, then save it.` +
    (remaining > 0
      ? ` ${pluralise(remaining, 'more part')} can become the next lesson.`
      : '')

  return {
    ok: true,
    lesson,
    partRange: { from, to },
    totalParts: analysis.parts.length,
    message,
  }
}
