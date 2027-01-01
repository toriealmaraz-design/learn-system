import { route, startRouter } from './router.js'
import { site, repoLink } from './config.js'
import { ContentError } from './content.js'
import { homeView } from './views/home.js'
import { catalogView } from './views/catalog.js'
import { courseView } from './views/course.js'
import { lessonView } from './views/lesson.js'

const view = document.getElementById('view')

route('/', homeView)
route('/languages', catalogView)
route('/lang/:id', courseView)
route('/lang/:id/:moduleId/:lessonId', lessonView)

for (const link of document.querySelectorAll('[data-repo]')) {
  link.href = repoLink(link.dataset.repo)
}

function renderMessage(heading, body) {
  document.title = `${heading} · ${site.name}`
  view.innerHTML = `
<div class="page-head">
  <h1>${heading}</h1>
  <p class="page-lede">${body}</p>
</div>`
}

function highlightNav() {
  const section = location.hash.startsWith('#/lang') || location.hash.startsWith('#/languages') ? 'languages' : 'home'
  for (const link of document.querySelectorAll('.site-nav a[data-nav]')) {
    if (link.dataset.nav === section) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
}

startRouter(async matched => {
  document.onkeydown = null
  if (!matched) {
    renderMessage('Lost?', 'That address does not point at anything. <a href="#/">Head home</a> or <a href="#/languages">browse the catalog</a>.')
    return
  }
  try {
    const page = await matched.handler(matched.params)
    document.title = page.title
    view.innerHTML = page.html
    page.mount?.(view)
    highlightNav()
    scrollTo(0, 0)
    view.focus({ preventScroll: true })
  } catch (error) {
    if (error instanceof ContentError && error.kind === 'offline') {
      renderMessage('Nothing loaded', 'The site could not fetch its course content. If you opened <code>index.html</code> straight from disk, the browser blocks those requests — serve the folder instead: <code>python -m http.server</code>, then open <code>http://localhost:8000</code>.')
    } else if (error instanceof ContentError) {
      renderMessage('Not found', 'No course lives at this address. <a href="#/languages">The catalog</a> has everything we do have.')
    } else {
      console.error(error)
      renderMessage('Something broke', `That page failed to render. If it keeps happening, <a href="${site.repoUrl}/issues" rel="noopener">open an issue</a> so we can fix it for everyone.`)
    }
  }
})
