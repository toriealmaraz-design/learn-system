import { escapeHtml } from './text.js'
import { renderBlock } from './blocks.js'

const CALLOUTS = { note: 'Note', tip: 'Tip', warn: 'Careful', deep: 'Under the hood' }

export function splitFrontmatter(text) {
  const normalized = text.replace(/\r\n/g, '\n')
  const found = normalized.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!found) return { meta: {}, body: normalized }
  const meta = {}
  for (const line of found[1].split('\n')) {
    const colon = line.indexOf(':')
    if (colon > 0) meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim()
  }
  return { meta, body: normalized.slice(found[0].length) }
}

export function renderMarkdown(source, ctx = {}) {
  return renderLines(source.replace(/\r\n/g, '\n').split('\n'), ctx)
}

function renderLines(lines, ctx) {
  const out = []
  let paragraph = []
  let i = 0
  const flush = () => {
    if (paragraph.length) {
      out.push(`<p>${inline(paragraph.join(' '), ctx)}</p>`)
      paragraph = []
    }
  }
  while (i < lines.length) {
    const line = lines[i]
    const fence = line.match(/^```(.*)$/)
    if (fence) {
      flush()
      const body = []
      i += 1
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        body.push(lines[i])
        i += 1
      }
      i += 1
      out.push(renderBlock(fence[1].trim(), body.join('\n'), ctx))
      continue
    }
    const container = line.match(/^:::\s*([a-z]+)(?:\s+(.+))?$/)
    if (container) {
      flush()
      const body = []
      i += 1
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) {
        body.push(lines[i])
        i += 1
      }
      i += 1
      out.push(renderCallout(container[1], container[2], renderLines(body, ctx)))
      continue
    }
    if (!line.trim()) {
      flush()
      i += 1
      continue
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    if (heading) {
      flush()
      const level = heading[1].length
      out.push(`<h${level}>${inline(heading[2], ctx)}</h${level}>`)
      i += 1
      continue
    }
    if (/^(?:---+|\*\*\*+)\s*$/.test(line)) {
      flush()
      out.push('<hr>')
      i += 1
      continue
    }
    if (/^>\s?/.test(line)) {
      flush()
      const body = []
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        body.push(lines[i].replace(/^>\s?/, ''))
        i += 1
      }
      out.push(`<blockquote>${renderLines(body, ctx)}</blockquote>`)
      continue
    }
    const listStart = line.match(/^([-*]|\d+\.)\s+/)
    if (listStart) {
      flush()
      out.push(renderListFrom(lines, i, ctx, index => { i = index }))
      continue
    }
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      flush()
      const header = splitRow(line)
      i += 2
      const rows = []
      while (i < lines.length && lines[i].includes('|')) {
        rows.push(splitRow(lines[i]))
        i += 1
      }
      out.push(renderTable(header, rows, ctx))
      continue
    }
    paragraph.push(line.trim())
    i += 1
  }
  flush()
  return out.join('\n')
}

function renderListFrom(lines, start, ctx, advance) {
  const ordered = /^\d+\./.test(lines[start])
  const itemRe = ordered ? /^\d+\.\s+(.*)$/ : /^[-*]\s+(.*)$/
  const subRe = /^\s{2,}([-*]|\d+\.)\s+(.*)$/
  const contRe = /^\s{2,}(\S.*)$/
  const items = []
  let i = start
  while (i < lines.length) {
    const item = lines[i].match(itemRe)
    if (item) {
      items.push({ text: [item[1]], subs: [] })
      i += 1
      continue
    }
    const current = items[items.length - 1]
    if (!current) break
    const sub = lines[i].match(subRe)
    if (sub) {
      current.subs.push(sub[2])
      i += 1
      continue
    }
    const cont = lines[i].match(contRe)
    if (cont) {
      current.text.push(cont[1])
      i += 1
      continue
    }
    break
  }
  advance(i)
  const tag = ordered ? 'ol' : 'ul'
  const body = items.map(item => {
    const subs = item.subs.length
      ? `<ul>${item.subs.map(sub => `<li>${inline(sub, ctx)}</li>`).join('')}</ul>`
      : ''
    return `<li>${inline(item.text.join(' '), ctx)}${subs}</li>`
  }).join('')
  return `<${tag}>${body}</${tag}>`
}

function splitRow(line) {
  return line
    .replace(/^\s*\|/, '')
    .replace(/\|\s*$/, '')
    .split('|')
    .map(cell => cell.trim())
}

function renderTable(header, rows, ctx) {
  const head = header.map(cell => `<th>${inline(cell, ctx)}</th>`).join('')
  const body = rows
    .map(row => `<tr>${row.map(cell => `<td>${inline(cell, ctx)}</td>`).join('')}</tr>`)
    .join('')
  return `<div class="table-scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`
}

function renderCallout(kind, title, body) {
  const known = Object.hasOwn(CALLOUTS, kind)
  const label = title ?? (known ? CALLOUTS[kind] : kind)
  return `<aside class="callout callout-${known ? kind : 'note'}"><p class="callout-label">${escapeHtml(label)}</p>${body}</aside>`
}

export function inline(text, ctx = {}) {
  return text
    .split('`')
    .map((part, idx) => (idx % 2 ? `<code>${escapeHtml(part)}</code>` : inlineText(part, ctx)))
    .join('')
}

function inlineText(raw, ctx) {
  let s = escapeHtml(raw)
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img src="${resolveUrl(src, ctx)}" alt="${alt}" loading="lazy">`)
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => renderLink(label, href))
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/\*([^*\s][^*]*?)\*/g, '<em>$1</em>')
  return s
}

function renderLink(label, href) {
  if (/^https?:/.test(href)) {
    return `<a href="${href}" target="_blank" rel="noopener">${label}</a>`
  }
  return `<a href="${href}">${label}</a>`
}

function resolveUrl(src, ctx) {
  if (/^(?:https?:|#|\/)/.test(src)) return src
  return ctx.baseUrl ? ctx.baseUrl + src : src
}
