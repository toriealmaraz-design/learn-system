// @vitest-environment node
import { deflateSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { extractPdfText } from './pdf-text'

type PdfObject =
  | { id: number; body: string }
  | { id: number; dict: string; stream: Uint8Array }

const encoder = new TextEncoder()

function bytes(text: string): Uint8Array {
  return encoder.encode(text)
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0)
  const out = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

function buildPdf(objects: PdfObject[], extraTrailer = ''): Uint8Array {
  const parts: Uint8Array[] = [bytes('%PDF-1.7\n')]
  for (const obj of objects) {
    parts.push(bytes(`${obj.id} 0 obj\n`))
    if ('body' in obj) {
      parts.push(bytes(`${obj.body}\nendobj\n`))
    } else {
      parts.push(bytes(`<< ${obj.dict} /Length ${obj.stream.length} >>\nstream\n`))
      parts.push(obj.stream)
      parts.push(bytes('\nendstream\nendobj\n'))
    }
  }
  parts.push(bytes(`trailer\n<< /Root 1 0 R ${extraTrailer}>>\n%%EOF\n`))
  return concat(parts)
}

const CATALOG: PdfObject = { id: 1, body: '<< /Type /Catalog /Pages 2 0 R >>' }

function simplePdf(content: Uint8Array | string, options: { compressed?: boolean } = {}): Uint8Array {
  const raw = typeof content === 'string' ? bytes(content) : content
  const stream = options.compressed ? new Uint8Array(deflateSync(raw)) : raw
  return buildPdf([
    CATALOG,
    { id: 2, body: '<< /Type /Pages /Kids [3 0 R] /Count 1 /Resources << /Font << /F1 5 0 R >> >> >>' },
    { id: 3, body: '<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>' },
    {
      id: 4,
      dict: options.compressed ? '/Filter /FlateDecode' : '',
      stream,
    },
    { id: 5, body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>' },
  ])
}

describe('extractPdfText', () => {
  it('reads plain text from an uncompressed page in page order', async () => {
    const result = await extractPdfText(
      simplePdf('BT /F1 12 Tf 72 720 Td (Plants need water and sunlight.) Tj ET'),
    )
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.text).toBe('Plants need water and sunlight.')
    expect(result.pages).toBe(1)
  })

  it('reads Flate-compressed streams, TJ arrays and hex strings', async () => {
    const content = [
      'BT /F1 12 Tf 72 720 Td',
      '[(Water) -220 (moves) -220 (up the stem.)] TJ',
      '0 -20 Td <48656C6C6F> Tj',
      'ET',
    ].join(' ')
    const result = await extractPdfText(simplePdf(content, { compressed: true }))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.text).toContain('Water moves up the stem.')
    expect(result.text).toContain('Hello')
  })

  it('decodes text that uses an Identity-H font with a ToUnicode map', async () => {
    const cmap = [
      '/CIDInit /ProcSet findresource begin',
      '12 dict begin',
      'begincmap',
      '1 begincodespacerange',
      '<0000> <FFFF>',
      'endcodespacerange',
      '5 beginbfchar',
      '<0001> <0050>',
      '<0002> <006C>',
      '<0003> <0061>',
      '<0004> <006E>',
      '<0005> <0074>',
      'endbfchar',
      '1 beginbfrange',
      '<0010> <0011> <0073>',
      'endbfrange',
      'endcmap',
      'end',
      'end',
    ].join('\n')

    const pdf = buildPdf([
      CATALOG,
      { id: 2, body: '<< /Type /Pages /Kids [3 0 R] /Count 1 >>' },
      {
        id: 3,
        body: '<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
      },
      {
        id: 4,
        dict: '/Filter /FlateDecode',
        stream: new Uint8Array(
          deflateSync(
            bytes('BT /F1 12 Tf 72 720 Td <00010002000300040005> Tj 0 -20 Td <00100011> Tj ET'),
          ),
        ),
      },
      { id: 5, body: '<< /Type /Font /Subtype /Type0 /BaseFont /Test /Encoding /Identity-H /ToUnicode 6 0 R >>' },
      { id: 6, dict: '/Filter /FlateDecode', stream: new Uint8Array(deflateSync(bytes(cmap))) },
    ])

    const result = await extractPdfText(pdf)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.text).toContain('Plant')
    expect(result.text).toContain('st')
  })

  it('refuses password-protected PDFs with a clear message', async () => {
    const result = await extractPdfText(simplePdf('BT (Hello world) Tj ET', {}))
    expect(result.ok).toBe(true)

    const locked = buildPdf(
      [
        CATALOG,
        { id: 2, body: '<< /Type /Pages /Kids [3 0 R] /Count 1 >>' },
        { id: 3, body: '<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>' },
        { id: 4, dict: '', stream: bytes('BT (Hello world) Tj ET') },
        { id: 9, body: '<< /Filter /Standard /V 2 /R 3 >>' },
      ],
      '/Encrypt 9 0 R ',
    )
    const refused = await extractPdfText(locked)
    expect(refused.ok).toBe(false)
    if (!refused.ok) expect(refused.error).toContain('locked')
  })

  it('explains when a PDF has no readable text', async () => {
    const imageOnly = buildPdf([
      CATALOG,
      { id: 2, body: '<< /Type /Pages /Kids [3 0 R] /Count 1 >>' },
      { id: 3, body: '<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>' },
      { id: 4, dict: '', stream: bytes('q 100 0 0 100 0 0 cm /Im1 Do Q') },
    ])
    const result = await extractPdfText(imageOnly)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('paste it into the box')
  })

  it('rejects files that are not PDFs', async () => {
    const result = await extractPdfText(bytes('just some notes, not a pdf'))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('does not look like a PDF')
  })
})
