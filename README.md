# Study Portal

A calm, offline-first study portal for two Ghanaian classes: **Basic 4** and **JHS 1 (Basic 7)**.
It has short reading-and-practice lessons for English, Mathematics, Science and Computing, a
spaced-review queue, a typing trainer, a coding playground and a data lab. Everything is stored in
the browser (IndexedDB): there is no backend, no account, no advert and no tracker.

The look follows the StudyNotion reference: deep navy surfaces, a bright yellow primary action and
pill-shaped navigation, with large type (17px base, 19.5px optional) and 44px touch targets for
children using phones.

## Run it

```bash
npm install        # also copies the Pyodide runtime into public/pyodide
npm run dev        # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (runs the content check first) |
| `npm run build` | Type-check, validate lessons, build to `dist/` and generate the service worker |
| `npm run preview` | Serve the production build locally (used by the browser tests) |
| `npm test` | Unit tests with Vitest (marking, XP, streaks, Leitner review, block engine, charts, storage…) |
| `npm run test:e2e` | Playwright browser tests on a laptop window and a 360px phone window |
| `npm run lint` | ESLint (flat config, TypeScript + React hooks rules) |
| `npm run check:content` | Validate every lesson JSON file and regenerate `src/content/lessons/manifest.json` |

Playwright uses Chrome at `/usr/bin/google-chrome` by default; set `CHROME_PATH` to use another
binary.

## How the app is put together

```
src/
  content/          lesson library, schemas and the tech-track challenge data
    lessons/*.json  one JSON file per lesson (Class → Subject → Unit → Lesson)
    schema.ts       Zod schema + readable validation errors
    catalog.ts      lazy loader: one lesson file is fetched only when it is opened
  lib/
    db.ts           Dexie (IndexedDB) tables: profiles, progress, attempts, review, activity, badges…
    storage/        all reads and writes, one module per concern, plus backup/restore
    learning/       pure rules: marking, mastery & XP, streaks, Leitner boxes, path unlocking
    coding/         block-puzzle engine, HTML/CSS checks, JS worker runner, Python (Pyodide) worker
    datalab/        chart geometry, mean/mode/range and text descriptions for charts
    tts.ts          read-aloud controller (Web Speech API)
  features/         screens: profiles, dashboard, lesson path, lesson player, review, tech track, parent area
  components/       design-system pieces: Button, Card, ProgressBar, Modal, Tabs, Toast, Icon, AppShell
  styles/           tokens.css (colours, type, spacing, light/dark themes), base.css and forms.css
                    (shared field and input styles used on every screen)
```

### Learning rules worth knowing

- **Completion** — a lesson is completed when every question has been attempted.
- **Mastery** — 80% or more of the lesson's questions right on the **first try**. Best score is kept.
- **XP** — +20 for finishing a lesson, +10 for mastering it, +5 for a clear improvement (10 points or
  more) on a retry. A mastered lesson never pays XP again; review questions earn 2 XP each but only
  when they are due.
- **Streaks** — count local days with activity; one missed day in any 7 is forgiven.
- **Review (Leitner)** — a missed question enters box 1 (tomorrow), a correct answer moves it up
  (boxes: 1, 3, 7, 14 days), a wrong answer sends it back to box 1. At most 10 mixed questions per
  session.
- No lives, no leaderboards, no timers. Badges celebrate effort and mastery only.

### Read-aloud

Reading parts and questions can be read aloud with the device's own voice (Web Speech API). Play,
pause (cancels speech and remembers the sentence), stop, speed and voice are per learner. A section
with an `audioUrl` plays the recording instead. When a device has no voice, the buttons are hidden
and the text stays fully usable.

### Reading the code

- `src/content/lessons/manifest.json` is generated — do not edit it by hand.
- Built-in lesson files are validated by `npm run check:content` (which also runs before `dev` and
  `build`); parent-added lessons and imports are validated again in the browser before saving.
- Data stays out of components: every lesson, drill, challenge and data set lives in `src/content/`.

## Adding lessons

Three ways, no code required:

1. **Parent area → Lessons → New lesson** — a form for reading parts and all five question types
   (multiple choice, true or false, fill the blank, match pairs, put in order), with validation
   messages, save, export/import JSON and preview.
2. **Import a lesson JSON file** from the editor. Invalid files are rejected with the exact field
   that needs fixing.
3. **Add a file to `src/content/lessons/`** (for developers) — copy the shape of an existing file,
   then run `npm run check:content`. Errors name the file and field.

Lessons are **draft** until a parent marks them **checked**; learners only see checked lessons.
Two lessons ship as drafts on purpose, ready for a parent to check:
`b4-science-living-and-non-living` and `b7-computing-input-output`. `curriculumRef` is left empty
rather than guessing an official code.

## Backing up

Parent area → **Settings & backup** → *Export backup* writes one JSON file with every child's
progress, review queue, badges, parent-added lessons and settings. *Restore from backup* replaces
what is on the device after validating the file. The backup includes the parent PIN hash, so keep
it somewhere safe.

The parent PIN is a casual lock: it keeps children out of the settings by accident, nothing more.
The parent area says so on the PIN screen and in its facts list.

## Offline and installable

The production build registers a service worker (`vite-plugin-pwa`) that pre-caches the app shell,
every lesson file and the fonts. After the first visit the app works with no connection, including
lessons opened later. A waiting update shows a small notice with an **Update now** button and never
reloads in the middle of a lesson.

The Python playground loads Pyodide from `/pyodide/` (copied from `node_modules` at install time,
never pre-cached) only when a learner opens a Python challenge. That first run needs internet once.

## Deploying

The build is a static site in `dist/`. `vercel.json` adds the SPA rewrite (so `/lesson/…` deep
links work) and baseline security headers (including a report-only CSP starter). No environment
variables are needed.

```bash
npm run build
npx vercel deploy --prebuilt   # or connect the repo and let Vercel build with `npm run build`
```

## Testing

- **Unit (Vitest, 135 tests)** — marking for all five question types, mastery and XP rules
  (including that mastered lessons cannot be farmed), streaks across month ends and leap days,
  Leitner scheduling with fixed dates, path unlocking, content validation, block-puzzle solutions
  for every puzzle, HTML/CSS checks, JS test evaluation, Python script building, chart geometry,
  and the full storage flow against a fake IndexedDB (lessons, review, profiles, reset, backup).
- **Browser (Playwright)** — first-run profile creation, finishing a lesson with hint → retry →
  worked answer, mastering on a second try, review session, parent PIN gate, draft approval,
  unlock-all, block puzzle, typing stage and a data-lab activity; each test runs on both a 1280×800
  laptop window and a 360×740 touch phone window.

```bash
npm test            # unit
npm run test:e2e    # builds, previews on :4173, runs both viewports
```

## Bundle size

From `npm run build` (gzip in brackets):

| Chunk | Size |
| --- | --- |
| `index` (React, router, Dexie, app shell) | 393 kB (124 kB) |
| `parent-area` (includes Zod, loaded only for parents) | 124 kB (34 kB) |
| `coding-playground` + `coding` + workers | ~34 kB (10 kB) |
| `lesson-player` + `exercise-pane` | ~30 kB (10 kB) |
| `data-lab` | 18 kB (5 kB) |
| each lesson JSON, loaded on demand | ~3 kB (1.3 kB) |
| font (Latin subset only) | 27 kB |
| CSS (all screens) | 66 kB (12 kB) |

Route-level code splitting and moving the Zod validator out of the initial path cut the entry chunk
from 645 kB (193 kB gzip) to 393 kB (124 kB gzip). The service worker pre-caches about 1 MB for
offline use; the 14 MB Pyodide runtime is excluded and fetched only for Python.

## Accessibility notes

- Landmarks (`header`, `nav`, `main`), a skip link, visible focus rings and semantic headings.
- All controls are real buttons, links, radios, checkboxes, selects or labelled inputs; options are
  chosen by tapping, never by dragging.
- Feedback is announced with `role="status"`, errors with `role="alert"`.
- Charts are SVG with role `img` and full text descriptions, and each one is paired with its data
  table so the two can be compared.
- Tally marks are deliberately hidden from screen readers' labels so the counting task is not
  given away.
- Enter does not submit while an input method editor is composing (checked before submitting).
- `prefers-reduced-motion` turns off transitions and animations; themes keep text contrast high.

## Known limits

- The B4 block puzzles use a small tap-based block editor built for this app (nested repeat and
  if-blocked blocks with a bounded interpreter) instead of Blockly, which keeps the download small,
  works offline and is easier to operate with a keyboard or screen reader.
- Python runs in a web worker with a 5-second time limit; a program that never ends is stopped by
  terminating the worker, so the next run reloads the Python engine.
- The parent PIN protects against casual access only.
