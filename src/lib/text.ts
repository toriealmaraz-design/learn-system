/** Answer normalisation and read-aloud sentence splitting. */

export function normaliseAnswer(value: string): string {
  return value
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[.,;:!?]+/, '')
    .replace(/[.!?;:,]+$/, '')
    .trim()
}

/** Splits a passage into sentences for read-aloud highlighting. */
export function splitSentences(text: string): string[] {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return []
  const matches = clean.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g)
  if (!matches) return [clean]
  return matches.map((sentence) => sentence.trim()).filter((sentence) => sentence.length > 0)
}

export function pluralise(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text
  return `${text.slice(0, max - 1).trimEnd()}…`
}
