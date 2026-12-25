import { validateLesson, type Lesson } from '../../content/schema'
import { extractPdfText } from './pdf-text'

export type MaterialFormat = 'text' | 'markdown' | 'html' | 'pdf' | 'pasted'

export type MaterialReadResult =
  | {
      ok: true
      kind: 'text'
      text: string
      format: MaterialFormat
      fileName: string
      titleSuggestion: string
      warnings: string[]
    }
  | { ok: true; kind: 'lesson'; lesson: Lesson; titleSuggestion: string }
  | { ok: false; error: string }

export const MAX_MATERIAL_CHARS = 120_000
const MAX_FILE_BYTES = 25 * 1024 * 1024

/** "chapter_3-plants.pdf" -> "Chapter 3 Plants" */
export function titleFromFileName(name: string): string {
  const base = name
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!base) return ''
  return base
    .split(' ')
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(' ')
    .slice(0, 80)
}

/** Keeps headings, list items and paragraphs from a saved web page, and drops the rest. */
export function extractTextFromHtml(html: string): string {
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  }
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script, style, noscript, template, nav, header, footer').forEach((element) => element.remove())

  const lines: string[] = []
  const blockTags = new Set([
    'p',
    'div',
    'section',
    'article',
    'main',
    'blockquote',
    'tr',
    'table',
    'ul',
    'ol',
    'pre',
    'figure',
    'aside',
  ])

  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim()
      if (text) lines.push(text)
      return
    }
    if (node.nodeType !== 1) return
    const element = node as Element
    const tag = element.tagName.toLowerCase()
    if (/^h[1-6]$/.test(tag)) {
      const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim()
      if (text) lines.push(`# ${text}`)
      return
    }
    if (tag === 'li') {
      const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim()
      if (text) lines.push(`• ${text}`)
      return
    }
    if (tag === 'br') {
      lines.push('')
      return
    }
    for (const child of Array.from(element.childNodes)) walk(child)
    if (blockTags.has(tag)) lines.push('')
  }
  walk(doc.body)

  return lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function limitText(text: string): { text: string; warnings: string[] } {
  const clean = text
    .replaceAll('\u0000', '')
    .replace(/\r\n?/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim()
  if (clean.length <= MAX_MATERIAL_CHARS) return { text: clean, warnings: [] }
  const cut = clean.slice(0, MAX_MATERIAL_CHARS)
  const lastBreak = Math.max(cut.lastIndexOf('\n'), cut.lastIndexOf('. '))
  const text2 = (lastBreak > MAX_MATERIAL_CHARS * 0.7 ? cut.slice(0, lastBreak + 1) : cut).trim()
  return {
    text: text2,
    warnings: [
      'This material is very long, so only the first part was kept (up to 120,000 characters). Draft a lesson from this part, or split the file and upload the next part.',
    ],
  }
}

/** Reads an uploaded material file on this device. Nothing is sent anywhere. */
export async function readMaterialFile(file: File): Promise<MaterialReadResult> {
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: 'That file is over 25 MB. Upload a smaller section, or paste the text instead.' }
  }
  const name = file.name || 'material'
  const extension = (name.split('.').pop() ?? '').toLowerCase()
  const mime = (file.type || '').toLowerCase()
  const titleSuggestion = titleFromFileName(name)

  if (extension === 'pdf' || mime === 'application/pdf') {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const extracted = await extractPdfText(bytes)
    if (!extracted.ok) return { ok: false, error: extracted.error }
    const limited = limitText(extracted.text)
    if (!limited.text) return { ok: false, error: 'No readable text was found in that PDF. Paste the text into the box instead.' }
    return {
      ok: true,
      kind: 'text',
      text: limited.text,
      format: 'pdf',
      fileName: name,
      titleSuggestion,
      warnings: limited.warnings,
    }
  }

  if (extension === 'json' || mime === 'application/json') {
    const raw = await file.text()
    let value: unknown
    try {
      value = JSON.parse(raw)
    } catch {
      return { ok: false, error: 'That JSON file is not valid. It should be a saved lesson file.' }
    }
    const lesson = validateLesson(value)
    if (lesson.ok) {
      return { ok: true, kind: 'lesson', lesson: lesson.lesson, titleSuggestion: lesson.lesson.title }
    }
    const first = lesson.issues[0]
    return {
      ok: false,
      error: `That JSON file is not a lesson${first ? ` (${first.path}: ${first.message})` : ''}. To restore a backup, use Settings & backup instead.`,
    }
  }

  if (extension === 'html' || extension === 'htm' || mime === 'text/html') {
    const html = await file.text()
    const limited = limitText(extractTextFromHtml(html))
    if (!limited.text) return { ok: false, error: 'No text was found in that web page file.' }
    return {
      ok: true,
      kind: 'text',
      text: limited.text,
      format: 'html',
      fileName: name,
      titleSuggestion,
      warnings: limited.warnings,
    }
  }

  const isMarkdown = extension === 'md' || extension === 'markdown' || mime === 'text/markdown'
  const isText =
    isMarkdown || extension === 'txt' || extension === 'text' || mime.startsWith('text/')
  if (isText) {
    const limited = limitText(await file.text())
    if (!limited.text) return { ok: false, error: 'That file is empty.' }
    return {
      ok: true,
      kind: 'text',
      text: limited.text,
      format: isMarkdown ? 'markdown' : 'text',
      fileName: name,
      titleSuggestion,
      warnings: limited.warnings,
    }
  }

  return {
    ok: false,
    error:
      'That file type is not supported. Upload a PDF, plain text, Markdown, HTML or a saved lesson (.json) file, or paste the text into the box.',
  }
}
