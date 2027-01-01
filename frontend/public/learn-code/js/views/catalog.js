import { site } from '../config.js'
import { loadCatalog } from '../content.js'
import { doneCount } from '../progress.js'
import { escapeHtml } from '../text.js'
import { percentDone } from './ui.js'

function langRow(lang) {
  const done = doneCount(lang.id)
  const meta = lang.status === 'course'
    ? `<span class="chip chip-open">open</span><span>${lang.lessons} lessons</span>${done ? `<span class="lang-done">${percentDone(done, lang.lessons)}% done</span>` : ''}`
    : `<span class="chip">outline</span><span>${lang.lessons} lessons planned</span>`
  const haystack = [lang.name, lang.tagline, lang.category, ...(lang.tags ?? [])].join(' ').toLowerCase()
  return `
<li class="lang-row" data-search="${escapeHtml(haystack)}">
  <a class="lang-row-link" href="#/lang/${lang.id}">
    <span class="lang-name">${escapeHtml(lang.name)}</span>
    <span class="lang-tagline">${escapeHtml(lang.tagline)}</span>
    <span class="lang-meta">${meta}</span>
  </a>
</li>`
}

export async function catalogView() {
  const { categories, languages } = await loadCatalog()
  const groups = categories.map(category => {
    const members = languages.filter(lang => lang.category === category.id)
    return `
<section class="lang-group" data-group>
  <h2>${escapeHtml(category.name)}</h2>
  <ul class="lang-rows">${members.map(langRow).join('')}</ul>
</section>`
  }).join('')

  const html = `
<header class="page-head">
  <p class="eyebrow">the catalog</p>
  <h1>${languages.length} languages</h1>
  <p class="page-lede">Every course follows the same shape — short lessons in modules, basics first, advanced last. Open courses are fully written; outlines show you the roadmap and wait for an author.</p>
  <p class="catalog-search">
    <input type="search" placeholder="Filter — try “functional”, “systems”, or a name" aria-label="Filter languages" data-filter>
    <span class="catalog-count" data-count>showing all ${languages.length}</span>
  </p>
</header>
<div class="lang-groups">${groups}</div>
<p class="catalog-empty" data-empty hidden>Nothing matches. The catalog takes requests — open an issue and make the case for your language.</p>`

  return {
    title: `Languages · ${site.name}`,
    html,
    mount(root) {
      const input = root.querySelector('[data-filter]')
      const count = root.querySelector('[data-count]')
      const empty = root.querySelector('[data-empty]')
      const rows = [...root.querySelectorAll('.lang-row')]
      const groups = [...root.querySelectorAll('[data-group]')]
      input.addEventListener('input', () => {
        const term = input.value.trim().toLowerCase()
        let visible = 0
        for (const row of rows) {
          const hit = !term || row.dataset.search.includes(term)
          row.hidden = !hit
          if (hit) visible += 1
        }
        for (const group of groups) {
          group.hidden = ![...group.querySelectorAll('.lang-row')].some(row => !row.hidden)
        }
        count.textContent = term ? `showing ${visible} of ${rows.length}` : `showing all ${rows.length}`
        empty.hidden = visible > 0
      })
    }
  }
}
