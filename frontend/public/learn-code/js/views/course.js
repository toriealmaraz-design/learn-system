import { site, repoLink } from '../config.js'
import { loadCourse } from '../content.js'
import { isDone, courseProgress, resetCourse } from '../progress.js'
import { escapeHtml, lessonCount, courseHours } from '../text.js'
import { progressBar, percentDone } from './ui.js'

function flattenLessons(course) {
  return course.modules.flatMap(module =>
    module.lessons.map(lesson => ({ ...lesson, moduleId: module.id, moduleTitle: module.title }))
  )
}

export async function courseView({ id }) {
  const course = await loadCourse(id)
  const open = course.status === 'course'
  const { done, total } = courseProgress(course)
  const flat = flattenLessons(course)
  const next = open ? flat.find(lesson => !isDone(id, lesson.moduleId, lesson.id)) : null

  const action = open
    ? next
      ? `<a class="btn" href="#/lang/${id}/${next.moduleId}/${next.id}">${done ? `Continue — ${escapeHtml(next.title)}` : 'Start the course'}</a>`
      : `<a class="btn" href="#/lang/${id}/${flat[0].moduleId}/${flat[0].id}">Course complete — read it again</a>`
    : `<a class="btn" href="${repoLink('CONTRIBUTING.md')}" rel="noopener">Write this course</a>`

  const progress = done
    ? `<div class="course-progress">${progressBar(done, total)}<span>${done} of ${total} lessons · ${percentDone(done, total)}%</span><button type="button" class="link-quiet" data-reset>reset</button></div>`
    : ''

  const outlineNote = open
    ? ''
    : `
<div class="outline-note">
  <p class="callout-label">Outline</p>
  <p>This curriculum is mapped, but its lessons aren't written yet. It's waiting for an author — possibly you. The three open courses show the quality bar, and the <a href="${repoLink('CONTRIBUTING.md')}" rel="noopener">contributing guide</a> walks through the rest.</p>
</div>`

  const modules = course.modules.map((module, moduleIndex) => {
    const items = module.lessons.map(lesson => {
      const finished = open && isDone(id, module.id, lesson.id)
      const isNext = open && next && next.moduleId === module.id && next.id === lesson.id
      const minutes = `<span class="lesson-min">${lesson.minutes} min</span>`
      if (!open) {
        return `<li class="lesson-item is-dead"><span class="lesson-title">${escapeHtml(lesson.title)}</span>${minutes}</li>`
      }
      return `
<li class="lesson-item${finished ? ' is-done' : ''}${isNext ? ' is-next' : ''}">
  <a href="#/lang/${id}/${module.id}/${lesson.id}">
    <span class="lesson-state" aria-hidden="true">${finished ? '✓' : ''}</span>
    <span class="lesson-title">${escapeHtml(lesson.title)}</span>
    ${isNext ? '<span class="chip chip-next">up next</span>' : ''}
    ${minutes}
  </a>
</li>`
    }).join('')
    return `
<li class="module">
  <div class="module-head">
    <span class="module-no">${String(moduleIndex + 1).padStart(2, '0')}</span>
    <div>
      <h2>${escapeHtml(module.title)}</h2>
      <p>${escapeHtml(module.summary)}</p>
    </div>
  </div>
  <ol class="lessons">${items}</ol>
</li>`
  }).join('')

  const html = `
<header class="page-head course-head">
  <p class="eyebrow"><a href="#/languages">catalog</a> / ${escapeHtml(course.name.toLowerCase())}</p>
  <h1>${escapeHtml(course.name)}</h1>
  <p class="page-lede">${escapeHtml(course.tagline)}</p>
  <p class="course-blurb">${escapeHtml(course.blurb)}</p>
  <p class="course-meta">${escapeHtml(course.level)} · ${course.modules.length} modules · ${lessonCount(course)} lessons · ≈ ${courseHours(course)} hours</p>
  <p class="hero-actions">${action}</p>
  ${progress}
</header>
${outlineNote}
<ol class="modules">${modules}</ol>`

  return {
    title: `${course.name} · ${site.name}`,
    html,
    mount(root) {
      const reset = root.querySelector('[data-reset]')
      if (reset) {
        reset.addEventListener('click', () => {
          if (confirm(`Clear your ${course.name} progress on this browser?`)) {
            resetCourse(id)
            location.reload()
          }
        })
      }
    }
  }
}
