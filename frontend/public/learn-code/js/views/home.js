import { site, repoLink } from '../config.js'
import { loadCatalog, loadCourse } from '../content.js'
import { doneCount, lastVisit } from '../progress.js'
import { lessonCount, courseHours, escapeHtml } from '../text.js'
import { getRunner } from '../runners.js'
import { progressBar, percentDone } from './ui.js'

const starterSnippet = [
  'const languages = 50',
  'const price = 0',
  'console.log("learn " + languages + " languages for $" + price)'
].join('\n')

export async function homeView() {
  const catalog = await loadCatalog()
  const open = catalog.languages.filter(lang => lang.status === 'course')
  const courses = await Promise.all(open.map(lang => loadCourse(lang.id)))
  const plannedLessons = catalog.languages.reduce((sum, lang) => sum + (lang.lessons ?? 0), 0)
  const visit = lastVisit()

  const resume = visit
    ? `
<a class="resume" href="#/lang/${visit.course}/${visit.module}/${visit.lesson}">
  <span class="resume-label">Pick up where you left off</span>
  <span class="resume-title">${escapeHtml(visit.courseName)} — ${escapeHtml(visit.lessonTitle)}</span>
</a>`
    : ''

  const courseRows = courses.map(course => {
    const total = lessonCount(course)
    const done = doneCount(course.id)
    const progress = done
      ? `<span class="course-row-progress">${progressBar(done, total)}<span>${percentDone(done, total)}%</span></span>`
      : ''
    return `
<li>
  <a class="course-row" href="#/lang/${course.id}">
    <span class="course-row-name">${escapeHtml(course.name)}</span>
    <span class="course-row-tag">${escapeHtml(course.tagline)}</span>
    <span class="course-row-meta">${course.modules.length} modules · ${total} lessons · ≈ ${courseHours(course)} hrs</span>
    ${progress}
  </a>
</li>`
  }).join('')

  const categoryIndex = catalog.categories.map(category => {
    const members = catalog.languages.filter(lang => lang.category === category.id)
    const openCount = members.filter(lang => lang.status === 'course').length
    const note = openCount ? `${members.length} languages · ${openCount} open` : `${members.length} languages`
    return `<li><a href="#/languages"><span>${escapeHtml(category.name)}</span><span class="cat-count">${note}</span></a></li>`
  }).join('')

  const html = `
<section class="hero">
  <div class="hero-copy">
    <p class="eyebrow">free · open source · no account</p>
    <h1>A code school built like open&nbsp;source.</h1>
    <p class="hero-lede">Courses for ${catalog.languages.length} programming languages, from your first line to the deep end. Every lesson is a Markdown file in a public repo — read it, run the code, make it better.</p>
    <p class="hero-actions">
      <a class="btn" href="#/lang/${site.defaultCourse}">Start with Python</a>
      <a class="btn btn-ghost" href="#/languages">Browse the catalog</a>
    </p>
  </div>
  <div class="term">
    <div class="term-bar"><span>hello.js</span><span class="term-hint">runs in your tab, nowhere else</span></div>
    <textarea class="term-src" rows="4" spellcheck="false" aria-label="JavaScript to run">${escapeHtml(starterSnippet)}</textarea>
    <div class="term-foot">
      <button type="button" class="btn btn-run" data-term-run>Run</button>
      <span class="term-note">edit it first if you like — that's rather the point</span>
    </div>
    <pre class="term-out" hidden aria-live="polite"></pre>
  </div>
</section>
${resume}
<section class="strip">
  <div class="strip-head">
    <h2>Open courses</h2>
    <p>Written end to end, basics through advanced. These set the bar for everything else in the catalog.</p>
  </div>
  <ol class="course-rows">${courseRows}</ol>
</section>
<section class="strip">
  <div class="strip-head">
    <h2>The catalog</h2>
    <p>${catalog.languages.length} languages, ${plannedLessons.toLocaleString('en')} lessons written or planned. Curricula without lessons are marked as outlines — each one is waiting for an author.</p>
  </div>
  <ul class="cat-index">${categoryIndex}</ul>
</section>
<section class="strip">
  <div class="strip-head">
    <h2>How this works</h2>
    <p>The whole school is a static site reading Markdown from one folder. That's a feature, not a budget cut.</p>
  </div>
  <ol class="steps">
    <li><h3>Pick a language</h3><p>Three courses are fully written. Forty-seven more are outlined, module by module, so you can see exactly what's coming.</p></li>
    <li><h3>Read, run, answer</h3><p>Short lessons, real code you can execute as you go, and checkpoint quizzes that keep you honest. Progress stays in your browser.</p></li>
    <li><h3>Leave it better</h3><p>Hit a confusing paragraph? It's one Markdown file away from being fixed. Send a pull request and the next learner gets your version.</p></li>
  </ol>
</section>
<section class="contribute">
  <div class="contribute-inner">
    <h2>Teach one lesson.</h2>
    <p>You don't need to write a whole course. Improve a sentence, add a quiz, claim an outlined module in a language you know. The schema is four block types and a folder.</p>
    <p class="hero-actions">
      <a class="btn btn-chalk" href="${repoLink('CONTRIBUTING.md')}" rel="noopener">Read the contributing guide</a>
      <a class="btn btn-ghost-chalk" href="${repoLink('')}" rel="noopener">Open the repo</a>
    </p>
  </div>
</section>`

  return {
    title: `${site.name} — a free, open-source code school`,
    html,
    mount(root) {
      const runButton = root.querySelector('[data-term-run]')
      const source = root.querySelector('.term-src')
      const output = root.querySelector('.term-out')
      const runner = getRunner('javascript')
      runButton.addEventListener('click', () => {
        output.hidden = false
        output.textContent = ''
        runButton.disabled = true
        runner.run(source.value, {
          onLine(kind, text) {
            const line = document.createElement('div')
            line.className = `out-line out-${kind}`
            line.textContent = text
            output.append(line)
          },
          onDone() {
            runButton.disabled = false
            if (!output.children.length) {
              const line = document.createElement('div')
              line.className = 'out-line out-quiet'
              line.textContent = 'ran with no output'
              output.append(line)
            }
          }
        })
      })
    }
  }
}
