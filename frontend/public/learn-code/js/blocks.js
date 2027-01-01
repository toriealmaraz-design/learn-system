import { highlight } from './highlight.js'
import { escapeHtml } from './text.js'
import { getRunner } from './runners.js'

const custom = new Map()

export function defineBlockType(name, render) {
  custom.set(name, render)
}

export function renderBlock(info, code, ctx) {
  const [name, ...flags] = info.split(/\s+/).filter(Boolean)
  if (name && custom.has(name)) return custom.get(name)(code, ctx, flags)
  return codeBlock(name ?? 'text', code, flags, ctx)
}

function codeBlock(lang, code, flags, ctx) {
  const runnable = flags.includes('run')
  const runner = runnable ? getRunner(lang) : null
  const repl = runnable && !runner ? ctx.repl : null
  const actions = ['<button type="button" class="code-act" data-act="copy">Copy</button>']
  if (runner) {
    actions.push('<button type="button" class="code-act" data-act="edit">Edit</button>')
    actions.push(`<button type="button" class="code-act code-act-run" data-act="run">${runner.label}</button>`)
  } else if (repl) {
    actions.push(`<a class="code-act" href="${escapeHtml(repl)}" target="_blank" rel="noopener">Run at ${escapeHtml(replHost(repl))}</a>`)
  }
  return `
<figure class="code${runner ? ' code-live' : ''}" data-lang="${escapeHtml(lang)}">
<figcaption><span class="code-lang">${escapeHtml(lang)}</span><span class="code-acts">${actions.join('')}</span></figcaption>
<pre><code>${highlight(code, lang)}</code></pre>
<textarea class="code-src" spellcheck="false" hidden aria-label="Editable source">${escapeHtml(code)}</textarea>
${runner ? '<div class="code-out" hidden></div>' : ''}
</figure>`
}

function replHost(url) {
  try {
    return new URL(url).hostname
  } catch {
    return 'an online runner'
  }
}

function quizText(value) {
  return escapeHtml(value).replace(/`([^`]+)`/g, '<code>$1</code>')
}

defineBlockType('quiz', code => {
  let quiz
  try {
    quiz = JSON.parse(code)
  } catch {
    return '<div class="quiz quiz-broken"><p class="quiz-label">Checkpoint</p><p>This checkpoint could not be loaded — its JSON is invalid.</p></div>'
  }
  const options = quiz.options
    .map((option, idx) => `<li><button type="button" class="quiz-opt" data-idx="${idx}">${quizText(option)}</button></li>`)
    .join('')
  return `
<div class="quiz" data-answer="${Number(quiz.answer)}">
<p class="quiz-label">Checkpoint</p>
<p class="quiz-q">${quizText(quiz.question)}</p>
<ol class="quiz-opts">${options}</ol>
<p class="quiz-result" hidden></p>
${quiz.explain ? `<p class="quiz-explain" hidden>${quizText(quiz.explain)}</p>` : ''}
</div>`
})

defineBlockType('output', code => `
<figure class="code code-output">
<figcaption><span class="code-lang">output</span></figcaption>
<pre><code>${escapeHtml(code)}</code></pre>
</figure>`)

export function activateBlocks(root) {
  root.addEventListener('click', event => {
    const quizOption = event.target.closest('.quiz-opt')
    if (quizOption) return answerQuiz(quizOption)
    const button = event.target.closest('[data-act]')
    if (!button) return
    const figure = button.closest('.code')
    if (button.dataset.act === 'copy') copyCode(figure, button)
    if (button.dataset.act === 'edit') toggleEdit(figure, button)
    if (button.dataset.act === 'run') runCode(figure)
  })
}

async function copyCode(figure, button) {
  const source = figure.querySelector('.code-src')?.value ?? figure.querySelector('code').textContent
  try {
    await navigator.clipboard.writeText(source)
    flashLabel(button, 'Copied')
  } catch {
    flashLabel(button, 'Copy failed')
  }
}

function flashLabel(button, label) {
  const original = button.textContent
  button.textContent = label
  setTimeout(() => {
    button.textContent = original
  }, 1400)
}

function toggleEdit(figure, button) {
  const editing = figure.classList.toggle('is-editing')
  const textarea = figure.querySelector('.code-src')
  const pre = figure.querySelector('pre')
  if (editing) {
    textarea.rows = Math.max(3, textarea.value.split('\n').length)
    textarea.hidden = false
    pre.hidden = true
    button.textContent = 'Done'
    textarea.focus()
  } else {
    pre.querySelector('code').innerHTML = highlight(textarea.value, figure.dataset.lang)
    textarea.hidden = true
    pre.hidden = false
    button.textContent = 'Edit'
  }
}

function runCode(figure) {
  const runner = getRunner(figure.dataset.lang)
  if (!runner) return
  const output = figure.querySelector('.code-out')
  const runButton = figure.querySelector('[data-act="run"]')
  output.hidden = false
  output.innerHTML = ''
  runButton.disabled = true
  runner.run(figure.querySelector('.code-src').value, {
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
}

function answerQuiz(button) {
  const quiz = button.closest('.quiz')
  if (quiz.classList.contains('is-solved')) return
  const result = quiz.querySelector('.quiz-result')
  result.hidden = false
  if (Number(button.dataset.idx) === Number(quiz.dataset.answer)) {
    quiz.classList.add('is-solved')
    button.classList.add('is-right')
    for (const option of quiz.querySelectorAll('.quiz-opt')) option.disabled = true
    result.textContent = 'Right.'
    const explain = quiz.querySelector('.quiz-explain')
    if (explain) explain.hidden = false
  } else {
    button.classList.add('is-wrong')
    button.disabled = true
    result.textContent = 'Not that one — try again.'
  }
}
