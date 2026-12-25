/**
 * Reads the text out of a PDF in the browser, without a PDF library.
 *
 * It understands plain and Flate-compressed content streams, literal and hex strings, and
 * embedded fonts that carry a ToUnicode map (the usual case for PDFs exported from Word or
 * Google Docs). Scanned pages and some unusual fonts cannot be read; callers get a clear
 * message telling the parent to paste the text instead. Nothing leaves the device.
 */

const MAX_FILE_BYTES = 25 * 1024 * 1024
const MAX_STREAM_BYTES = 24 * 1024 * 1024

const UNREADABLE_MESSAGE =
  'We could not read text from this PDF. It may be a scanned picture or use a font we cannot open. Open the PDF, copy the text, and paste it into the box instead.'

const LOCKED_MESSAGE =
  'This PDF is locked with a password. Unlock it in another app, or copy the text and paste it into the box instead.'

export type PdfTextResult =
  | { ok: true; text: string; pages: number }
  | { ok: false; error: string }

interface PdfStreamObject {
  number: number
  dict: string
  streamStart: number | null
  streamEnd: number | null
}

interface CMap {
  map: Map<number, string>
  codeBytes: number
}

interface FontInfo {
  cmap: CMap | null
  twoByte: boolean
}

function latin1(bytes: Uint8Array): string {
  let out = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    out += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return out
}

function sliceToBytes(raw: string, start: number, end: number): Uint8Array {
  const bytes = new Uint8Array(Math.max(0, end - start))
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = raw.charCodeAt(start + i) & 0xff
  }
  return bytes
}

async function inflate(input: Uint8Array, format: 'deflate' | 'deflate-raw'): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === 'undefined') return null
  try {
    const stream = new DecompressionStream(format)
    const writer = stream.writable.getWriter()
    const writeDone = writer
      .write(input as unknown as Uint8Array<ArrayBuffer>)
      .then(() => writer.close())
      .catch(() => undefined)
    const reader = stream.readable.getReader()
    const chunks: Uint8Array[] = []
    let total = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (!value) continue
      total += value.length
      if (total > MAX_STREAM_BYTES) {
        await reader.cancel()
        await writeDone
        return null
      }
      chunks.push(value)
    }
    await writeDone
    const out = new Uint8Array(total)
    let offset = 0
    for (const chunk of chunks) {
      out.set(chunk, offset)
      offset += chunk.length
    }
    return out
  } catch {
    return null
  }
}

function parseObjects(raw: string): Map<number, PdfStreamObject> {
  const objects = new Map<number, PdfStreamObject>()
  const header = /(\d+)\s+(\d+)\s+obj\b/g
  let match: RegExpExecArray | null
  while ((match = header.exec(raw))) {
    if (match.index > 0 && /\d/.test(raw[match.index - 1])) continue
    const number = Number(match[1])
    const bodyStart = match.index + match[0].length
    const endobjPos = raw.indexOf('endobj', bodyStart)
    const streamPos = raw.indexOf('stream', bodyStart)

    const recordDictOnly = () => {
      const dict = endobjPos === -1 ? raw.slice(bodyStart, bodyStart + 4000) : raw.slice(bodyStart, endobjPos)
      objects.set(number, { number, dict: dict.trim(), streamStart: null, streamEnd: null })
      if (endobjPos !== -1) header.lastIndex = endobjPos + 6
    }

    if (streamPos === -1 || (endobjPos !== -1 && streamPos > endobjPos)) {
      recordDictOnly()
      continue
    }
    const charAfterStream = raw.charCodeAt(streamPos + 6)
    if (charAfterStream !== 10 && charAfterStream !== 13) {
      recordDictOnly()
      continue
    }

    const dict = raw.slice(bodyStart, streamPos).trim()
    let dataStart = streamPos + 6
    if (raw.charCodeAt(dataStart) === 13) dataStart += 1
    if (raw.charCodeAt(dataStart) === 10) dataStart += 1

    let dataEnd = -1
    const lengthMatch = dict.match(/\/Length\s+(\d+)(?!\s*\d+\s+R)/)
    if (lengthMatch) {
      const length = Number(lengthMatch[1])
      const candidateEnd = dataStart + length
      if (length > 0 && candidateEnd <= raw.length) {
        const endstreamAfter = raw.indexOf('endstream', candidateEnd - 1)
        if (endstreamAfter !== -1 && endstreamAfter - candidateEnd < 12) dataEnd = candidateEnd
      }
    }
    if (dataEnd === -1) {
      const endstreamPos = raw.indexOf('endstream', dataStart)
      if (endstreamPos === -1) {
        dataEnd = raw.length
      } else {
        dataEnd = endstreamPos
        if (raw.charCodeAt(dataEnd - 1) === 10) dataEnd -= 1
        if (raw.charCodeAt(dataEnd - 1) === 13) dataEnd -= 1
      }
    }

    objects.set(number, { number, dict, streamStart: dataStart, streamEnd: dataEnd })
    const endstreamPos = raw.indexOf('endstream', dataEnd)
    header.lastIndex = endstreamPos === -1 ? dataEnd : endstreamPos + 9
  }
  return objects
}

function sliceBalancedDict(text: string): string {
  let depth = 0
  let i = 0
  while (i < text.length) {
    if (text[i] === '<' && text[i + 1] === '<') {
      depth += 1
      i += 2
      continue
    }
    if (text[i] === '>' && text[i + 1] === '>') {
      depth -= 1
      i += 2
      if (depth === 0) return text.slice(0, i)
      continue
    }
    i += 1
  }
  return text
}

function sliceBracketed(text: string): string {
  let depth = 0
  let i = 0
  let inString = false
  while (i < text.length) {
    const ch = text[i]
    if (inString) {
      if (ch === '\\') i += 2
      else {
        if (ch === '(') depth += 1
        else if (ch === ')') depth -= 1
        if (depth <= 0) inString = false
        i += 1
      }
      continue
    }
    if (ch === '(') {
      inString = true
      depth = 1
      i += 1
      continue
    }
    if (ch === '[') depth += 1
    if (ch === ']') {
      depth -= 1
      if (depth === 0) return text.slice(0, i + 1)
    }
    i += 1
  }
  return text
}

/** Reads the raw value that follows a /Key inside a PDF dictionary. */
function readDictValue(dict: string, key: string): string | null {
  const re = new RegExp(`/${key}(?![A-Za-z0-9])`)
  const match = re.exec(dict)
  if (!match) return null
  const after = dict.slice(match.index + key.length + 1).replace(/^\s+/, '')
  if (after.startsWith('<<')) return sliceBalancedDict(after)
  if (after.startsWith('[')) return sliceBracketed(after)
  const ref = after.match(/^(\d+)\s+(\d+)\s+R\b/)
  if (ref) return `${ref[1]} 0 R`
  const name = after.match(/^\/[A-Za-z0-9#._-]+/)
  if (name) return name[0]
  const num = after.match(/^[+-]?\d+(?:\.\d+)?/)
  if (num) return num[0]
  return null
}

function resolveDict(value: string | null, objects: Map<number, PdfStreamObject>): string | null {
  if (!value) return null
  const ref = value.match(/^(\d+)\s+0\s+R$/)
  if (ref) return objects.get(Number(ref[1]))?.dict ?? null
  if (value.startsWith('<<')) return value
  return null
}

async function decodeStream(
  obj: PdfStreamObject,
  raw: string,
  cache: Map<number, string | null>,
): Promise<string | null> {
  if (obj.streamStart === null || obj.streamEnd === null) return null
  const cached = cache.get(obj.number)
  if (cached !== undefined) return cached

  const store = (value: string | null) => {
    cache.set(obj.number, value)
    return value
  }

  if (/\/Subtype\s*\/Image\b/.test(obj.dict) || /\/Length1\b/.test(obj.dict)) return store(null)
  let bytes = sliceToBytes(raw, obj.streamStart, obj.streamEnd)
  const filter = /\/Filter\s*(\[[^\]]*\]|\/[A-Za-z0-9]+)/.exec(obj.dict)?.[1] ?? ''
  if (/FlateDecode/.test(filter)) {
    const inflated = (await inflate(bytes, 'deflate')) ?? (await inflate(bytes, 'deflate-raw'))
    if (!inflated) return store(null)
    bytes = inflated
  } else if (filter && !/ASCIIHexDecode|ASCII85Decode/.test(filter)) {
    return store(null)
  }
  return store(latin1(bytes))
}

function collectPages(objects: Map<number, PdfStreamObject>, raw: string): number[] {
  const pages: number[] = []
  const visited = new Set<number>()

  const visit = (number: number, depth: number) => {
    if (visited.has(number) || depth > 10) return
    visited.add(number)
    const obj = objects.get(number)
    if (!obj) return
    if (/\/Type\s*\/Pages\b/.test(obj.dict)) {
      const kids = readDictValue(obj.dict, 'Kids') ?? ''
      for (const ref of kids.matchAll(/(\d+)\s+0\s+R/g)) {
        visit(Number(ref[1]), depth + 1)
      }
      return
    }
    if (/\/Type\s*\/Page\b/.test(obj.dict)) pages.push(number)
  }

  const rootRef = raw.match(/\/Root\s+(\d+)\s+0\s+R/)
  if (rootRef) {
    const catalog = objects.get(Number(rootRef[1]))?.dict ?? ''
    const pagesRef = catalog.match(/\/Pages\s+(\d+)\s+0\s+R/)
    if (pagesRef) visit(Number(pagesRef[1]), 0)
  }

  if (pages.length === 0) {
    for (const obj of objects.values()) {
      if (/\/Type\s*\/Page\b/.test(obj.dict)) pages.push(obj.number)
    }
  }
  return pages
}

function pageResources(pageDict: string, objects: Map<number, PdfStreamObject>): string | null {
  let dict = pageDict
  for (let depth = 0; depth < 8; depth += 1) {
    const value = readDictValue(dict, 'Resources')
    const resolved = resolveDict(value, objects)
    if (resolved) return resolved
    const parentRef = dict.match(/\/Parent\s+(\d+)\s+0\s+R/)
    if (!parentRef) break
    const parent = objects.get(Number(parentRef[1]))
    if (!parent) break
    dict = parent.dict
  }
  return null
}

function hexToken(token: string | undefined): number | null {
  if (!token || !token.startsWith('<') || !token.endsWith('>')) return null
  const clean = token.slice(1, -1).replace(/\s+/g, '')
  if (!clean || !/^[0-9A-Fa-f]+$/.test(clean)) return null
  return parseInt(clean, 16)
}

function utf16be(hex: string): string {
  let clean = hex.replace(/\s+/g, '')
  if (clean.length % 4 !== 0) clean = clean.padStart(Math.ceil(clean.length / 4) * 4, '0')
  let out = ''
  for (let i = 0; i < clean.length; i += 4) {
    const code = parseInt(clean.slice(i, i + 4), 16)
    if (Number.isFinite(code) && code > 0) out += String.fromCharCode(code)
  }
  return out
}

function incrementHex(hex: string, delta: number): string {
  const value = parseInt(hex, 16)
  if (!Number.isFinite(value)) return hex
  return (value + delta).toString(16).padStart(hex.length, '0')
}

function parseCMap(text: string): CMap {
  const map = new Map<number, string>()
  let codeBytes = 1

  const space = /begincodespacerange([\s\S]*?)endcodespacerange/.exec(text)
  if (space) {
    const hex = space[1].match(/<([0-9A-Fa-f]+)>/)
    if (hex && hex[1].length >= 4) codeBytes = 2
  }

  const charBlocks = text.match(/beginbfchar([\s\S]*?)endbfchar/g) ?? []
  for (const block of charBlocks) {
    const pairs = block.match(/<[0-9A-Fa-f\s]+>\s*<[0-9A-Fa-f\s]+>/g) ?? []
    for (const pair of pairs) {
      const parts = pair.match(/<([0-9A-Fa-f\s]+)>\s*<([0-9A-Fa-f\s]+)>/)
      if (!parts) continue
      const source = parseInt(parts[1].replace(/\s+/g, ''), 16)
      if (Number.isFinite(source)) map.set(source, utf16be(parts[2]))
    }
  }

  const rangeBlocks = text.match(/beginbfrange([\s\S]*?)endbfrange/g) ?? []
  for (const block of rangeBlocks) {
    const body = block.replace(/^beginbfrange/, '').replace(/endbfrange$/, '')
    const tokens = body.match(/<[0-9A-Fa-f\s]+>|\[|\]/g) ?? []
    let i = 0
    while (i < tokens.length) {
      const low = hexToken(tokens[i])
      const high = hexToken(tokens[i + 1])
      if (low === null || high === null) {
        i += 1
        continue
      }
      const third = tokens[i + 2]
      if (third === '[') {
        let j = i + 3
        let code = low
        while (j < tokens.length && tokens[j] !== ']') {
          const token = tokens[j]
          if (hexToken(token) !== null) {
            map.set(code, utf16be(token.slice(1, -1)))
            code += 1
          }
          j += 1
        }
        i = j + 1
        continue
      }
      if (!third || !third.startsWith('<')) {
        i += 2
        continue
      }
      const startHex = third.slice(1, -1).replace(/\s+/g, '')
      const span = Math.min(high - low, 512)
      for (let k = 0; k <= span; k += 1) {
        map.set(low + k, utf16be(incrementHex(startHex, k)))
      }
      i += 3
    }
  }

  let largestSource = 0
  for (const code of map.keys()) if (code > largestSource) largestSource = code
  if (largestSource > 0xff) codeBytes = 2
  return { map, codeBytes }
}

async function fontsForPage(
  resources: string | null,
  objects: Map<number, PdfStreamObject>,
  raw: string,
  cache: Map<number, string | null>,
): Promise<Map<string, FontInfo>> {
  const fonts = new Map<string, FontInfo>()
  if (!resources) return fonts
  const fontDict = resolveDict(readDictValue(resources, 'Font'), objects)
  if (!fontDict) return fonts
  for (const entry of fontDict.matchAll(/\/([A-Za-z0-9#._-]+)\s+(\d+)\s+0\s+R/g)) {
    const name = entry[1]
    const fontObj = objects.get(Number(entry[2]))
    const info: FontInfo = { cmap: null, twoByte: false }
    if (fontObj) {
      const encoding = readDictValue(fontObj.dict, 'Encoding')
      if (encoding && /Identity-[HV]/.test(encoding)) info.twoByte = true
      const toUnicode = fontObj.dict.match(/\/ToUnicode\s+(\d+)\s+0\s+R/)
      if (toUnicode) {
        const cmapObj = objects.get(Number(toUnicode[1]))
        if (cmapObj) {
          const cmapText = await decodeStream(cmapObj, raw, cache)
          if (cmapText) info.cmap = parseCMap(cmapText)
        }
      }
    }
    fonts.set(name, info)
  }
  return fonts
}

const CP1252_EXTRA: Record<number, string> = {
  0x80: '€',
  0x82: '‚',
  0x83: 'ƒ',
  0x84: '„',
  0x85: '…',
  0x86: '†',
  0x87: '‡',
  0x88: 'ˆ',
  0x89: '‰',
  0x8a: 'Š',
  0x8b: '‹',
  0x8c: 'Œ',
  0x8e: 'Ž',
  0x91: '‘',
  0x92: '’',
  0x93: '“',
  0x94: '”',
  0x95: '•',
  0x96: '–',
  0x97: '—',
  0x98: '˜',
  0x99: '™',
  0x9a: 'š',
  0x9b: '›',
  0x9c: 'œ',
  0x9e: 'ž',
  0x9f: 'Ÿ',
}

function decodeBytes(bytes: Uint8Array, font: FontInfo | undefined): string {
  const cmap = font?.cmap ?? null
  const size = cmap ? cmap.codeBytes : font?.twoByte ? 2 : 1
  let out = ''
  for (let i = 0; i + size <= bytes.length; i += size) {
    let code = 0
    for (let j = 0; j < size; j += 1) code = (code << 8) | bytes[i + j]
    if (cmap) {
      const mapped = cmap.map.get(code)
      if (mapped !== undefined) out += mapped
      else if (code === 32) out += ' '
    } else if (size === 1) {
      if (code === 9 || code === 10 || code === 13) out += ' '
      else if (code >= 32 && code !== 127) out += CP1252_EXTRA[code] ?? String.fromCharCode(code)
    } else if (code >= 32) {
      out += String.fromCharCode(code)
    }
  }
  return out
}

type Operand =
  | { kind: 'bytes'; value: Uint8Array }
  | { kind: 'number'; value: number }
  | { kind: 'name'; value: string }
  | { kind: 'array'; items: Operand[] }

function readLiteralString(content: string, start: number): { bytes: Uint8Array; next: number } {
  const bytes: number[] = []
  let i = start + 1
  let depth = 1
  while (i < content.length) {
    const ch = content[i]
    if (ch === '\\') {
      const next = content[i + 1]
      i += 2
      if (next === undefined) break
      if (next === 'n') bytes.push(10)
      else if (next === 'r') bytes.push(13)
      else if (next === 't') bytes.push(9)
      else if (next === 'b') bytes.push(8)
      else if (next === 'f') bytes.push(12)
      else if (next === '\r') {
        if (content[i] === '\n') i += 1
      } else if (next === '\n') {
        // line continuation
      } else if (next >= '0' && next <= '7') {
        let oct = next
        while (oct.length < 3 && content[i] >= '0' && content[i] <= '7') {
          oct += content[i]
          i += 1
        }
        bytes.push(parseInt(oct, 8) & 0xff)
      } else {
        bytes.push(next.charCodeAt(0) & 0xff)
      }
      continue
    }
    if (ch === '(') {
      depth += 1
      bytes.push(40)
      i += 1
      continue
    }
    if (ch === ')') {
      depth -= 1
      i += 1
      if (depth === 0) break
      bytes.push(41)
      continue
    }
    bytes.push(content.charCodeAt(i) & 0xff)
    i += 1
  }
  return { bytes: Uint8Array.from(bytes), next: i }
}

function readHexString(content: string, start: number): { bytes: Uint8Array; next: number } {
  let i = start + 1
  let hex = ''
  while (i < content.length && content[i] !== '>') {
    const ch = content[i]
    if (/[0-9A-Fa-f]/.test(ch)) hex += ch
    i += 1
  }
  if (hex.length % 2 === 1) hex += '0'
  const bytes = new Uint8Array(hex.length / 2)
  for (let k = 0; k < bytes.length; k += 1) {
    bytes[k] = parseInt(hex.slice(k * 2, k * 2 + 2), 16)
  }
  return { bytes, next: i + 1 }
}

const isDelimiter = (ch: string) => /[\s()<>[\]{}/%]/.test(ch)

function extractTextFromContent(content: string, fonts: Map<string, FontInfo>): string {
  const out: string[] = []
  let currentFont: FontInfo | undefined
  let operands: Operand[] = []
  let i = 0
  const length = content.length

  const emit = (text: string) => {
    if (text) out.push(text)
  }
  const newline = () => {
    if (out.length > 0 && !out[out.length - 1].endsWith('\n')) out.push('\n')
  }

  while (i < length) {
    const ch = content[i]
    if (ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t' || ch === '\f' || ch === '\0') {
      i += 1
      continue
    }
    if (ch === '%') {
      while (i < length && content[i] !== '\n' && content[i] !== '\r') i += 1
      continue
    }
    if (ch === '(') {
      const parsed = readLiteralString(content, i)
      operands.push({ kind: 'bytes', value: parsed.bytes })
      i = parsed.next
      continue
    }
    if (ch === '<') {
      if (content[i + 1] === '<') {
        let depth = 0
        while (i < length) {
          if (content[i] === '<' && content[i + 1] === '<') {
            depth += 1
            i += 2
            continue
          }
          if (content[i] === '>' && content[i + 1] === '>') {
            depth -= 1
            i += 2
            if (depth <= 0) break
            continue
          }
          i += 1
        }
        continue
      }
      const parsed = readHexString(content, i)
      operands.push({ kind: 'bytes', value: parsed.bytes })
      i = parsed.next
      continue
    }
    if (ch === '[') {
      operands.push({ kind: 'array', items: [] })
      i += 1
      continue
    }
    if (ch === ']') {
      const items: Operand[] = []
      while (operands.length > 0) {
        const item = operands.pop()
        if (!item) break
        if (item.kind === 'array') {
          operands.push({ kind: 'array', items })
          break
        }
        items.unshift(item)
      }
      i += 1
      continue
    }
    if (ch === '/') {
      let j = i + 1
      while (j < length && !isDelimiter(content[j])) j += 1
      operands.push({ kind: 'name', value: content.slice(i + 1, j) })
      i = j
      continue
    }

    let j = i
    while (j < length && !isDelimiter(content[j])) j += 1
    const token = content.slice(i, j)
    if (!token) {
      i += 1
      continue
    }
    i = j

    if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(token)) {
      operands.push({ kind: 'number', value: Number(token) })
      continue
    }

    switch (token) {
      case 'Tf': {
        const nameOperand = [...operands].reverse().find((operand) => operand.kind === 'name')
        if (nameOperand && nameOperand.kind === 'name') currentFont = fonts.get(nameOperand.value)
        break
      }
      case 'Tj': {
        const last = operands[operands.length - 1]
        if (last && last.kind === 'bytes') emit(decodeBytes(last.value, currentFont))
        break
      }
      case 'TJ': {
        const last = operands[operands.length - 1]
        if (last && last.kind === 'array') {
          for (const item of last.items) {
            if (item.kind === 'bytes') emit(decodeBytes(item.value, currentFont))
            else if (item.kind === 'number' && item.value <= -150) emit(' ')
          }
        }
        break
      }
      case "'":
      case '"': {
        newline()
        const last = operands[operands.length - 1]
        if (last && last.kind === 'bytes') emit(decodeBytes(last.value, currentFont))
        break
      }
      case 'Td':
      case 'TD':
      case 'T*':
      case 'Tm':
      case 'BT':
      case 'ET':
        newline()
        break
      case 'BI': {
        const end = content.indexOf('EI', i)
        i = end === -1 ? length : end + 2
        break
      }
      default:
        break
    }
    operands = []
  }

  return out.join('')
}

function cleanPageText(value: string): string {
  let withoutControls = ''
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0
    withoutControls += code < 32 && code !== 9 && code !== 10 && code !== 13 ? ' ' : ch
  }
  return withoutControls
    .split('\n')
    .map((line) => line.replace(/[ \t\u00a0]+/g, ' ').trim())
    .filter((line) => line.length > 0)
    .join('\n')
}

function looksLikeReadableText(text: string): boolean {
  if (text.includes('(cid:')) return false
  const characters = text.replace(/\s+/g, '')
  if (characters.length < 6) return false
  let asciiLetters = 0
  let weird = 0
  for (const ch of characters) {
    const code = ch.codePointAt(0) ?? 0
    if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122)) asciiLetters += 1
    else if ((code >= 0xe000 && code <= 0xf8ff) || code === 0xfffd) weird += 1
  }
  if (weird > characters.length * 0.1) return false
  if (asciiLetters < 6) return false
  return asciiLetters >= characters.length * 0.3
}

/** Extracts plain text from PDF bytes, one line at a time and in page order. */
export async function extractPdfText(bytes: Uint8Array): Promise<PdfTextResult> {
  if (bytes.length === 0) return { ok: false, error: 'That PDF file is empty.' }
  if (bytes.length > MAX_FILE_BYTES) {
    return { ok: false, error: 'That PDF is over 25 MB. Upload a smaller section, or paste the text instead.' }
  }
  if (typeof DecompressionStream === 'undefined') {
    return {
      ok: false,
      error: 'This browser cannot unpack PDF text. Open the PDF, copy the text, and paste it into the box instead.',
    }
  }

  try {
    const raw = latin1(bytes)
    if (!raw.includes('%PDF-')) return { ok: false, error: 'That file does not look like a PDF.' }
    if (/\/Encrypt\s+(?:\d+\s+\d+\s+R|<<)/.test(raw)) return { ok: false, error: LOCKED_MESSAGE }

    const objects = parseObjects(raw)
    const streamCache = new Map<number, string | null>()
    const pages = collectPages(objects, raw)
    if (pages.length === 0) return { ok: false, error: UNREADABLE_MESSAGE }

    const pageTexts: string[] = []
    for (const pageNumber of pages) {
      const page = objects.get(pageNumber)
      if (!page) continue
      const resources = pageResources(page.dict, objects)
      const fonts = await fontsForPage(resources, objects, raw, streamCache)
      const contents = readDictValue(page.dict, 'Contents') ?? ''
      const contentRefs: number[] = []
      if (contents.startsWith('[')) {
        for (const ref of contents.matchAll(/(\d+)\s+0\s+R/g)) contentRefs.push(Number(ref[1]))
      } else {
        const ref = contents.match(/^(\d+)\s+0\s+R$/)
        if (ref) contentRefs.push(Number(ref[1]))
      }
      let content = ''
      for (const ref of contentRefs) {
        const stream = objects.get(ref)
        if (!stream) continue
        const decoded = await decodeStream(stream, raw, streamCache)
        if (decoded) content += `${decoded}\n`
      }
      if (!content) continue
      const cleaned = cleanPageText(extractTextFromContent(content, fonts))
      if (cleaned) pageTexts.push(cleaned)
    }

    const text = pageTexts.join('\n\n').trim()
    if (!looksLikeReadableText(text)) return { ok: false, error: UNREADABLE_MESSAGE }
    return { ok: true, text, pages: pageTexts.length }
  } catch {
    return { ok: false, error: UNREADABLE_MESSAGE }
  }
}
