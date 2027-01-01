import { site } from '../config.js'
import { loadCourse, loadLesson, ContentError } from '../content.js'
import { splitFrontmatter, renderMarkdown } from '../markdown.js'
import { activateBlocks } from '../blocks.js'
import { isDone, markDone, courseProgress, rememberVisit } from '../progress.js'
import { escapeHtml } from '../text.js'
import { navigate } from '../router.js'
import { progressBar } from './ui.js'

export async function lessonView({ id, moduleId, lessonId }) {
  const course = await loadCourse(id)
  const moduleIndex = course.modules.findIndex(module => module.id === moduleId)
  const module = course.modules[moduleIndex]
  const lesson = module?.lessons.find(entry => entry.id === lessonId)
  if (!module || !lesson) throw new ContentError('no such lesson', 'missing')

  const raw = await loadLesson(id, moduleId, lessonId)
  const { meta, body } = splitFrontmatter(raw)
  const rendered = renderMarkdown(body, {
    runner: course.runner,
    repl: course.repl,
    baseUrl: `content/${id}/lessons/${moduleId}/`
  })

  const flat = course.modules.flatMap(entry =>
    entry.lessons.map(item => ({ ...item, moduleId: entry.id }))
  )
  const position = flat.findIndex(item => item.moduleId === moduleId && item.id === lessonId)
  const prev = flat[position - 1]
  const next = flat[position + 1]
  const finished = isDone(id, moduleId, lessonId)
  const { done, total } = courseProgress(course)

  const outline = course.modules.map((entry, entryIndex) => {
    const items = entry.lessons.map(item => {
      const current = entry.id === moduleId && item.id === lessonId
      const state = isDone(id, entry.id, item.id) ? '<span class="side-done" aria-hidden="true">✓</span>' : ''
      return `<li${current ? ' class="is-current"' : ''}><a href="#/lang/${id}/${entry.id}/${item.id}"${current ? ' aria-current="page"' : ''}>${escapeHtml(item.title)}${state}</a></li>`
    }).join('')
    return `
<details${entryIndex === moduleIndex ? ' open' : ''}>
  <summary>${entryIndex + 1}. ${escapeHtml(entry.title)}</summary>
  <ol>${items}</ol>
</details>`
  }).join('')

  const completeLabel = next ? 'Mark done — next lesson' : 'Mark done — finish the course'
  const doneLabel = next ? 'Next lesson' : 'Back to the syllabus'

  const html = `
<div class="lesson-layout">
  <aside class="lesson-side">
    <p class="side-course"><a href="#/lang/${id}">${escapeHtml(course.name)}</a></p>
    <p class="side-progress">${done} of ${total} done</p>
    ${progressBar(done, total)}
    <nav class="side-outline" aria-label="Course outline">${outline}</nav>
  </aside>
  <article class="lesson-body prose">
    <header class="lesson-head">
      <p class="eyebrow"><a href="#/lang/${id}">${escapeHtml(course.name)}</a> · module ${moduleIndex + 1} — ${escapeHtml(module.title)}</p>
      <h1>${escapeHtml(meta.title ?? lesson.title)}</h1>
      <p class="lesson-meta">about ${lesson.minutes} min${finished ? ' · done ✓' : ''}</p>
    </header>
    ${rendered}
    <footer class="lesson-nav">
      ${prev ? `<a class="lesson-step" href="#/lang/${id}/${prev.moduleId}/${prev.id}"><span>previous</span>${escapeHtml(prev.title)}</a>` : '<span class="lesson-step is-empty"></span>'}
      <button type="button" class="btn" data-complete>${finished ? doneLabel : completeLabel}</button>
      ${next ? `<a class="lesson-step is-forward" href="#/lang/${id}/${next.moduleId}/${next.id}"><span>next</span>${escapeHtml(next.title)}</a>` : '<span class="lesson-step is-empty"></span>'}
    </footer>
  </article>
</div>`

  return {
    title: `${lesson.title} · ${course.name} · ${site.name}`,
    html,
    mount(root) {
      activateBlocks(root.querySelector('.lesson-body'))
      rememberVisit({
        course: id,
        module: moduleId,
        lesson: lessonId,
        courseName: course.name,
        lessonTitle: lesson.title
      })
      root.querySelector('[data-complete]').addEventListener('click', () => {
        markDone(id, moduleId, lessonId)
        navigate(next ? `lang/${id}/${next.moduleId}/${next.id}` : `lang/${id}`)
      })
      document.onkeydown = event => {
        if (event.target.closest('input, textarea')) return
        if (event.key === 'ArrowLeft' && prev) navigate(`lang/${id}/${prev.moduleId}/${prev.id}`)
        if (event.key === 'ArrowRight' && next) navigate(`lang/${id}/${next.moduleId}/${next.id}`)
      }
    }
  }
}
