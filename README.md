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
    learning/       pure rules: marking, mastery & XP, streaks, Leitner boxes, path unlocking,
                    and material-lesson.ts (turns uploaded text into a lesson draft)
    material/       read-material.ts (PDF, text, Markdown, HTML, lesson JSON intake) and
                    pdf-text.ts (on-device PDF text reader)
    coding/         block-puzzle engine, HTML/CSS checks, JS worker runner, Python (Pyodide) worker
    datalab/        chart geometry, mean/mode/range and text descriptions for charts
    tts.ts          read-aloud controller (Web Speech API)
  features/         screens: profiles, dashboard, lesson path, lesson player, review, tech track,
                    parent area (lesson editor, lesson preview, material studio)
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

Four ways, no code required for the first three:

1. **Parent area → Material → upload or paste material** — upload a PDF, text, Markdown, HTML or
   saved lesson (.json) file, or paste notes into the box. The system reads the material on this
   device, splits it into reading parts and drafts questions from it, then opens the lesson editor
   so a parent can refine and save the draft. See the next section.
2. **Parent area → Lessons → New lesson** — a form for reading parts and all five question types
   (multiple choice, true or false, fill the blank, match pairs, put in order), with validation
   messages, save, export/import JSON and preview.
3. **Import a lesson JSON file** from the editor (or from the Material tab). Invalid files are
   rejected with the exact field that needs fixing.
4. **Add a file to `src/content/lessons/`** (for developers) — copy the shape of an existing file,
   then run `npm run check:content`. Errors name the file and field.

Lessons are **draft** until a parent marks them **checked**; learners only see checked lessons.
Two lessons ship as drafts on purpose, ready for a parent to check:
`b4-science-living-and-non-living` and `b7-computing-input-output`. `curriculumRef` is left empty
rather than guessing an official code.

## Uploading material (Material tab)

Parent area → **Material** turns notes or a textbook page into a lesson draft, fully offline and
on the device:

- **What it reads:** `.pdf`, `.txt`, `.md`, `.markdown`, `.html` / `.htm`, `.json` (a saved lesson
  opens in the editor), and pasted text. PDFs are read with a small built-in reader (Flate streams,
  literal and hex strings, and fonts with a ToUnicode map — the usual Word/Google Docs export).
  Scanned image-only or password-locked PDFs show a clear message asking for the text to be pasted
  instead. Files over 25 MB are refused and material is capped at 120,000 characters.
- **How it plans:** Markdown headings, ALL-CAPS or short title lines split the material into
  reading parts. Consecutive numbered lines become an ordered list; bullet lists, lines like
  `Roots: hold the plant in the soil` become key words to match. Very long parts are split at
  sentence boundaries (about 140 words per part). One lesson uses up to four parts; when the
  material has more, choose **Start from reading part** to draft the next lesson from the rest.
- **Questions it drafts:** matching pairs from `Term: meaning` lines (2–5 pairs), multiple choice
  from those definitions (when there are at least three), put-the-steps-in-order from numbered
  lists (3–6 steps), and fill-in-the-blank from sentences (never the first word, never a common
  stop word). If a part has too little text for any of those, it falls back to a "true or false"
  statement quoted from the reading. Every draft is validated with the same schema as built-in
  lessons before it reaches the editor.
- **What a parent does next:** the draft opens in the lesson editor with a note explaining where it
  came from. Check every answer, edit anything, **Save lesson**, then **Mark checked** in the
  Lessons tab. The material itself is kept in **Saved material** on this device so more lessons can
  be made from it later, and it can be removed there at any time.

Material and lesson drafts stay in IndexedDB; nothing is uploaded to the internet and no AI service
is called.

## Backing up

Parent area → **Settings & backup** → *Export backup* writes one JSON file with every child's
progress, review queue, badges, parent-added lessons, uploaded material and settings. *Restore from
backup* replaces what is on the device after validating the file; backups made before material
existed still restore (the materials list starts empty). The backup includes the parent PIN hash,
so keep it somewhere safe.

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
variables are needed. Reading uploaded PDFs and drafting lessons from material run offline too;
the PDF reader uses the browser's built-in `DecompressionStream`, so no extra library is bundled.

```bash
npm run build
npx vercel deploy --prebuilt   # or connect the repo and let Vercel build with `npm run build`
```

## Testing

- **Unit (Vitest, 184 tests)** — marking for all five question types, mastery and XP rules
  (including that mastered lessons cannot be farmed), streaks across month ends and leap days,
  Leitner scheduling with fixed dates, path unlocking, content validation, block-puzzle solutions
  for every puzzle, HTML/CSS checks, JS test evaluation, Python script building, chart geometry,
  PDF text reading (plain, Flate, ToUnicode, locked, image-only), material intake and the
  material-to-lesson drafting rules, the full storage flow against a fake IndexedDB (lessons,
  review, profiles, reset, backup with materials), and the API handlers for pupil self-registration, admin approval
  and consent checks.
- **Browser (Playwright)** — first-run profile creation, finishing a lesson with hint → retry →
  worked answer, mastering on a second try, review session, parent PIN gate, draft approval,
  unlock-all, uploading a PDF and text notes to draft, check and play a lesson, block puzzle,
  typing stage and a data-lab activity; each test runs on both a 1280×800 laptop window and a
  360×740 touch phone window.

```bash
npm test            # unit
npm run test:e2e    # builds, previews on :4173, runs both viewports
```

## Bundle size

From `npm run build` (gzip in brackets):

| Chunk | Size |
| --- | --- |
| `index` (React, router, Dexie, app shell) | 384 kB (120 kB) |
| `parent-area` (includes Zod, the PDF reader and lesson drafting, loaded only for parents) | 158 kB (45 kB) |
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
- The PDF reader handles text-based PDFs, not scans. If a PDF uses an unusual font encoding and the
  text comes out garbled, the app says so and asks for the text to be pasted instead.
- Drafted questions are generated by rules from the material, not by an AI model: matching,
  multiple choice, ordering and fill-in-the-blank appear when the material has the right shape, and
  a parent reviews every draft before learners can see it. Material is drafted four reading parts
  at a time; longer material is split into several lessons from the Material tab.

## Neon database (accounts + cloud sync)

The app is local-first: IndexedDB on the device is the source of truth and works offline.
When `DATABASE_URL` is configured, the app also supports parent accounts and cloud backup.

### What the database stores
- **Parent accounts** (`parent_accounts`): email, `password_hash` (PBKDF2-HMAC-SHA256, 600,000 iterations, per-user random salt; optional `PASSWORD_PEPPER`), consent timestamp, login lockout counters.
- **Sessions** (`parent_sessions`): SHA-256 hashes of random 256-bit session tokens (raw tokens are only in HttpOnly cookies).
- **Recovery codes** (`recovery_codes`): hashed one-time codes shown once at signup.
- **Child profiles** (`child_profiles`): nickname, avatar, class id, timestamps — no real names, birth dates, or school details.
- **Family snapshots** (`family_snapshots`): encrypted-in-transit JSON backup of learning data for multi-device restore.
- **Assignments** (`assignments`): parent-assigned lessons/due dates/notes.
- **Audit log** (`audit_log`): minimal account/sync actions (no child content, no IPs).
- **School classes and pupil accounts** (`school_classes`, `pupil_accounts`): school class name/level/join code (legacy admin tool); a pupil's full name, username, password hash (same PBKDF2 scheme), onboarding answers (`level`, `onboarding_subjects`, `goal`) and approval status — `pending` until approved, `disabled` when declined. No class code is needed to register.

**Passwords are never stored in plain text.** Plaintext passwords are never logged or returned by the API.

### Setup
1. Create a Neon project and run [`db/schema.sql`](db/schema.sql) in the Neon SQL editor, then any files in [`db/migrations/`](db/migrations) (newest last).
2. Deploy to Vercel (or another host that runs the `/api/*` edge functions).
3. Set environment variables:
   - `DATABASE_URL` (required; `POSTGRES_URL` or `PGHOST`/`PGUSER`/`PGPASSWORD`/`PGDATABASE` are also accepted)
   - `PASSWORD_PEPPER` (recommended, long random secret)
4. In the app: open `/account` → **Create admin account (first setup)**. This works only while no parent account exists; afterwards the endpoint refuses new accounts and only the admin can sign in. The same admin can be created from a terminal with
   `DATABASE_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/create-admin.mjs`.
5. Then **Parent area → Settings & account** saves/restores the family backup, and `/lms` manages cohorts.

Locally, `npm run dev` serves the same `/api/*` handlers through a small Vite middleware, reading `DATABASE_URL` from `.env.development.local`.

If `DATABASE_URL` is not set, learning still works fully offline on the device.

### One sign-in / sign-up page for everyone

`/signin` is the only account screen — learners, teachers and admins all use it. No class codes, no separate wizard, no waiting screen:

- **Sign in** tab: learners enter their username, teachers/admins enter their email. Learners land straight on `/home` (with a 30-day HttpOnly `sp_pupil` session cookie and a local learner profile tied to their account, so closing the browser does not sign them out); admins land on `/admin`.
- **Create account** tab: full name, username and password, plus collapsible optional questions (level, subjects, goal) and guardian consent. New learner accounts are created as `pending` until an admin approves them in **Admin → Pupils**; that approval stays hidden from the learner, who sees a short inline confirmation on the same page and can sign in once approved.

`/join`, `/admin/signin` and `/setup` all redirect to `/signin` — there is no separate local-learner setup page. The optional questions on the create-account form set the learner's level and subjects; **Sign out** in the learner header remains available.

Existing pupils from the class-code flow are migrated automatically: `level` is backfilled from their class on sign-in, and an unclaimed matching local profile on the device is adopted so they keep their progress without re-onboarding.

Apply these migrations (or the full `db/schema.sql`) on existing Neon databases:
`2026-12-27_no_class_code_onboarding.sql`, `2026-12-27_pupil_sessions.sql`, and `2026-12-27_backfill_pupil_levels.sql`.

API: `POST /api/pupil/join`, `POST /api/pupil/signin`, `GET /api/pupil/me`, `POST /api/pupil/signout`, `GET /api/pupil/status` (public, rate-limited, origin-checked); legacy `GET /api/pupil/lookup`; admin-only `GET`/`POST /api/admin/classes` and `GET`/`POST /api/admin/pupils` (returns pending, approved and declined lists, plus optional `assign` actions).

## Expansion release

Guardian access, unit/term tests, verified certificates and offline lesson packs are available. Apply the new optional Neon migration and follow [the expansion setup and policies](docs/expansions.md). The existing React + Vite stack and local-first architecture are preserved.
