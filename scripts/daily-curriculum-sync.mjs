#!/usr/bin/env node
/**
 * Safe daily curriculum discovery.
 * Fetches a small set of public education reference pages and stores a review feed.
 * It DOES NOT auto-publish content to children. Parents/admins review the feed.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const SOURCES = [
  { id: 'nacca-curriculum', name: 'NaCCA Curriculum (Ghana)', url: 'https://nacca.gov.gh/curriculum/' },
  { id: 'ges', name: 'Ghana Education Service', url: 'https://ges.gov.gh/' },
  { id: 'moe', name: 'Ministry of Education Ghana', url: 'https://moe.gov.gh/' },
]

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractHighlights(text) {
  const keywords = ['curriculum','basic','jhs','primary','literacy','numeracy','science','computing','term','week','assessment','teacher','learner','ghana']
  const sentences = text.split(/(?<=[.!?])\s+/).slice(0, 400)
  const scored = sentences.map((s) => {
    const lower = s.toLowerCase()
    const score = keywords.reduce((n,k)=> n + (lower.includes(k)?1:0), 0)
    return { s: s.trim(), score }
  }).filter(x => x.s.length > 40 && x.s.length < 280)
  scored.sort((a,b)=>b.score-a.score)
  const seen = new Set()
  const out = []
  for (const item of scored) {
    const key = item.s.toLowerCase().slice(0,60)
    if (seen.has(key) || item.score === 0) continue
    seen.add(key)
    out.push(item.s)
    if (out.length >= 6) break
  }
  return out
}

async function fetchSource(source) {
  try {
    const res = await fetch(source.url, { headers: { 'user-agent': 'StudyPortalCurriculumBot/1.0 (+offline-first learning app; parent review only)' } })
    if (!res.ok) return { ...source, ok: false, status: res.status, highlights: [], fetchedAt: new Date().toISOString() }
    const html = await res.text()
    const text = stripHtml(html)
    return { ...source, ok: true, status: res.status, highlights: extractHighlights(text), fetchedAt: new Date().toISOString() }
  } catch (error) {
    return { ...source, ok: false, status: 0, error: String(error), highlights: [], fetchedAt: new Date().toISOString() }
  }
}

const results = []
for (const source of SOURCES) {
  // Sequential to be polite.
  results.push(await fetchSource(source))
}

const totalHighlights = results.reduce((n, s) => n + (s.highlights?.length || 0), 0)
const okSources = results.filter((s) => s.ok).length
const feed = {
  generatedAt: new Date().toISOString(),
  note: 'Auto-discovered public references for parent/admin review. Not auto-published to learners.',
  analysis: {
    sourcesChecked: results.length,
    sourcesReachable: okSources,
    highlightsExtracted: totalHighlights,
    recommendation: okSources === 0
      ? 'No sources reachable today. Keep using the local 3-month curriculum plan and retry next scheduled run.'
      : 'Review extracted highlights and map them to draft lessons for the relevant class/week.',
  },
  sources: results,
  suggestedActions: [
    'Review highlights and map relevant topics to class/term/week.',
    'Create or update draft lessons from approved curriculum topics.',
    'Keep child-facing content ad-free and free of external links.',
  ],
}

const out = resolve('src/content/discovery/feed.json')
mkdirSync(resolve('src/content/discovery'), { recursive: true })
writeFileSync(out, JSON.stringify(feed, null, 2) + '\n')
console.log('wrote', out)
