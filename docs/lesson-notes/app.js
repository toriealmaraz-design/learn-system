(function () {
  'use strict';
  const DATA = window.LESSON_DATA || {};
  const courses = DATA.courses || [];
  let current = null; // {courseIndex, lessonIndex}
  let progress = JSON.parse(localStorage.getItem('nl_notes_progress') || '{}');

  const $ = (s) => document.querySelector(s);
  const courseList = $('#course-list');
  const titleEl = $('#lesson-title');
  const instrEl = $('#instructions');
  const editor = $('#editor');
  const preview = $('#preview');
  const consoleEl = $('#console');
  const runBtn = $('#run-btn');
  const resetBtn = $('#reset-btn');
  const prevBtn = $('#prev-btn');
  const nextBtn = $('#next-btn');
  const readBtn = $('#read-btn');

  function saveProgress() {
    localStorage.setItem('nl_notes_progress', JSON.stringify(progress));
  }

  function renderSidebar() {
    courseList.innerHTML = '';
    courses.forEach((c, ci) => {
      const div = document.createElement('div');
      div.className = 'course';
      const t = document.createElement('div');
      t.className = 'course-title';
      t.textContent = c.title;
      div.appendChild(t);
      c.lessons.forEach((l, li) => {
        const b = document.createElement('button');
        b.className = 'lesson-btn';
        b.textContent = l.title;
        const key = ci + ':' + li;
        if (progress[key]) b.classList.add('done');
        if (current && current.ci === ci && current.li === li) b.classList.add('active');
        b.addEventListener('click', () => loadLesson(ci, li));
        div.appendChild(b);
      });
      courseList.appendChild(div);
    });
  }

  function log(msg, cls) {
    const line = document.createElement('div');
    line.className = cls || '';
    line.textContent = msg;
    consoleEl.appendChild(line);
    consoleEl.scrollTop = consoleEl.scrollHeight;
  }

  function clearConsole() { consoleEl.innerHTML = ''; }

  function runCode() {
    clearConsole();
    const code = editor.value;
    // Save draft
    if (current) {
      localStorage.setItem('nl_draft_' + current.ci + '_' + current.li, code);
    }
    // Build preview document
    const doc = code;
    preview.srcdoc = doc;
    // Run tests after preview loads
    preview.onload = function () {
      runTests();
    };
    // Fallback if onload doesn't fire
    setTimeout(runTests, 300);
  }

  function runTests() {
    if (!current) return;
    const lesson = courses[current.ci].lessons[current.li];
    const tests = lesson.tests || [];
    const ul = instrEl.querySelector('#test-list');
    if (ul) ul.innerHTML = '';
    let allPass = true;
    const iframe = preview.contentWindow;
    tests.forEach((t, i) => {
      let pass = false;
      let err = '';
      try {
        if (t.type === 'dom') {
          const doc = preview.contentDocument;
          pass = !!doc.querySelector(t.selector);
          if (t.text) {
            const el = doc.querySelector(t.selector);
            pass = pass && el && el.textContent.trim().toLowerCase().includes(t.text.toLowerCase());
          }
        } else if (t.type === 'js') {
          // evaluate in iframe global scope via a script injection
          pass = t.fn(iframe);
        } else if (t.type === 'contains') {
          pass = editor.value.toLowerCase().includes(t.text.toLowerCase());
        }
      } catch (e) {
        err = e.message;
        pass = false;
      }
      if (ul) {
        const li = document.createElement('li');
        li.className = pass ? 'pass' : 'fail';
        li.textContent = (pass ? '✓ ' : '✗ ') + t.desc + (err ? ' — ' + err : '');
        ul.appendChild(li);
      }
      if (!pass) allPass = false;
    });
    if (tests.length === 0) {
      log('No automated tests for this lesson.', 'ok');
    } else if (allPass) {
      log('All tests passed! Great work.', 'ok');
      const key = current.ci + ':' + current.li;
      progress[key] = true;
      saveProgress();
      renderSidebar();
    } else {
      log('Some tests failed. Keep trying.', 'err');
    }
  }

  function loadLesson(ci, li) {
    current = { ci, li };
    const c = courses[ci];
    const l = c.lessons[li];
    titleEl.textContent = c.title + ' — ' + l.title;
    // Instructions
    let html = '<h3>' + escapeHtml(l.title) + '</h3>';
    html += '<p>' + l.instructions + '</p>';
    if (l.hints && l.hints.length) {
      l.hints.forEach((h) => { html += '<div class="hint">' + escapeHtml(h) + '</div>'; });
    }
    if (l.examples) {
      html += '<h4>Examples</h4>';
      l.examples.forEach((e) => {
        html += '<pre><code>' + escapeHtml(e) + '</code></pre>';
      });
    }
    if (l.tests && l.tests.length) {
      html += '<h4>Tests</h4><ul class="test-list" id="test-list"></ul>';
    }
    instrEl.innerHTML = html;
    // Editor
    const draft = localStorage.getItem('nl_draft_' + ci + '_' + li);
    editor.value = draft !== null ? draft : (l.starter || '');
    // Reset console
    clearConsole();
    log('Lesson loaded. Edit the code and click Run.', '');
    renderSidebar();
    runCode();
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function stripHtml(s) {
    return String(s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function readAloud() {
    if (!current || !('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      readBtn.textContent = 'Read Aloud';
      return;
    }
    const c = courses[current.ci];
    const l = c.lessons[current.li];
    const text = c.title + '. ' + l.title + '. ' + stripHtml(l.instructions || '') + (l.hints && l.hints.length ? ' Hints: ' + l.hints.join('. ') : '');
    const u = new SpeechSynthesisUtterance(text);
    u.onend = function () { readBtn.textContent = 'Read Aloud'; };
    u.onerror = function () { readBtn.textContent = 'Read Aloud'; };
    readBtn.textContent = 'Stop';
    window.speechSynthesis.speak(u);
  }

  function navigate(delta) {
    if (!current) return;
    const c = courses[current.ci];
    let ni = current.li + delta;
    let nci = current.ci;
    if (ni < 0) {
      nci = Math.max(0, current.ci - 1);
      ni = nci === current.ci ? 0 : courses[nci].lessons.length - 1;
    }
    if (ni >= c.lessons.length) {
      nci = Math.min(courses.length - 1, current.ci + 1);
      ni = nci === current.ci ? c.lessons.length - 1 : 0;
    }
    if (nci !== current.ci || ni !== current.li) loadLesson(nci, ni);
  }

  // Wire buttons
  runBtn.addEventListener('click', runCode);
  resetBtn.addEventListener('click', function () {
    if (!current) return;
    const l = courses[current.ci].lessons[current.li];
    editor.value = l.starter || '';
    localStorage.removeItem('nl_draft_' + current.ci + '_' + current.li);
    runCode();
  });
  prevBtn.addEventListener('click', () => navigate(-1));
  nextBtn.addEventListener('click', () => navigate(1));
  if (readBtn) readBtn.addEventListener('click', readAloud);
  editor.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = editor.selectionStart, en = editor.selectionEnd;
      editor.value = editor.value.substring(0, s) + '  ' + editor.value.substring(en);
      editor.selectionStart = editor.selectionEnd = s + 2;
    }
  });

  renderSidebar();
  if (courses.length && courses[0].lessons.length) loadLesson(0, 0);
})();
