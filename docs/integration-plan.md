# NexusLearn — Repo Integration Plan

Goal: bring freeCodeCamp-style interactive courses, mini-games, and leveled
English/Math content from selected GitHub repositories into NexusLearn, using the
repositories' exact code, re-branded to the NexusLearn system (N logo, violet
`#7C3AED` theme, dark/light class switching, Tailwind tokens).

This document is the plan only. Execution starts after the user picks which
repositories to import (see `docs/integration-manifest.md`).

---

## 1. Current system (integration points)

- **Backend**: Express + Prisma/PostgreSQL (Neon). Courses → Modules → Lessons.
  Lesson fields: `title`, `videoUrl`, `content` (HTML/Markdown), `duration`,
  `isFreePreview`. `Course.isBasic` marks free basic courses (auto-enrolled).
- **Frontend**: React + Vite + Tailwind. Student dashboard, course player
  (video + text notes), admin CourseBuilder (YouTube search, no API key).
- **Interactive notes app**: `docs/lesson-notes/` — pure HTML/CSS/JS,
  freeCodeCamp-style (sidebar, editor, live iframe preview, test runner,
  localStorage progress). Data in `lessons-data.js` (7 courses × 6 lessons).
- **Branding**: dark default, light variant via `darkMode: 'class'` +
  ThemeProvider. Primary `#7C3AED`, dark bg `#0F172A`, sidebar `#0B1120`,
  accent cyan `#06B6D4`. Logo: violet rounded square with white "N".
- **Dev port**: frontend 3000, backend 5000.

## 2. Branding rules (apply to every imported file)

Every file taken from a repo must be re-branded before it ships. Rules:

1. **Names**: replace repo/product name with `NexusLearn`. Assistant stays
   `Nexa`. Never keep the source repo's brand in UI text.
2. **Colors**: replace primary brand color with `#7C3AED` (hover `#8B5CF6`).
   Backgrounds: `#0F172A` (dark) / `#F8FAFC` (light). Sidebar `#0B1120`.
   Accent cyan `#06B6D4`. Use CSS variables, not hardcoded hex, where possible.
3. **Theme**: every page must support `dark`/`light` via the `.dark` class on
   `<html>` and global CSS transitions (already in `frontend/src/index.css`).
4. **Logo**: use the NexusLearn "N" mark (violet rounded square). Source repo
   logos are removed.
5. **Fonts**: keep system font stack; do not import repo-specific web fonts
   unless added to the shared Tailwind config.
6. **Assets**: images go under `frontend/public/assets/branding/` or
   `frontend/public/games/<slug>/assets/`.
7. **No external CDNs** for branding; only for libraries already used by NexusLearn.

Branding is automated by `scripts/rebrand.mjs` (see section 7).

## 3. Integration tracks

### Track A — Repo intake & staging
- Clone chosen repos into `external/<repo-slug>/` (already gitignored).
- Record each repo in `docs/integration-manifest.md` with: source URL, license,
  files used, target track, branding status, notes.
- Keep `external/` out of commits (gitignored). Only branded output is committed.

### Track B — Interactive lesson notes expansion
- Source: `docs/lesson-notes/` (freeCodeCamp-style app).
- Action: append new courses/lessons to `lessons-data.js`. Each lesson needs:
  `title`, `instructions` (HTML), `hints[]`, `examples[]`, `starter` (HTML
  code), `tests[]` (`dom`/`js`/`contains`).
- New subjects/levels to add (examples):
  - Coding: HTML/CSS, JavaScript, Python, SQL (beginner → advanced)
  - English: A1 greetings, A2 reading, B1 writing, B2 essays
  - Math: arithmetic, algebra, geometry, statistics
- The app already supports arbitrary course/lesson counts (sidebar + prev/next).
- No build step; pure HTML/CSS/JS. Keep sandboxed iframe (`allow-scripts
  allow-same-origin`) and `escapeHtml()` for hints.

### Track C — Course catalog (backend) expansion
- Source: backend seed (`backend/prisma/seed.js`) + `docs/sql-schema.sql`.
- Action: add new basic courses (`isBasic: true`) for each new subject/level.
  Each course gets modules + 6 lessons with YouTube URLs (searched via the
  existing `/youtube/search` endpoint, no API key) and `content` HTML notes.
- Re-run seed / SQL in Neon. Keep idempotent cleanup (delete old lessons
  before re-inserting).
- Admin can also create courses via CourseBuilder (YouTube search panel).

### Track D — Mini-games
- Source: game repos (e.g. `peterlodri-sec/offline-game-school`,
  `TheLearnCodeFoundation/learn-code-foundation`).
- Target: `frontend/public/games/<slug>/index.html` (branded static HTML).
- Add a Games page: route `/student/games` + `/student/games/:slug`.
- Game page embeds the game in an iframe or links out. Track completion in
  localStorage (or backend later).
- Add a "Games" entry to the student sidebar/bottom nav.

### Track E — English & Math leveled content
- Combines Track B (interactive notes) + Track C (courses with videos).
- Levels: Beginner / Intermediate / Advanced (store as `skillLevel` on Course;
  for notes, group by course title like "Basic English — Level 2").
- Use repos: `oyekamal/english-reading-course`, `ossu/precollege-math`,
  `lsvekis/JavaScript-DOM-Exercises` (for coding practice).

### Track F — Dashboard & navigation
- Add tabs/sections: "Practice" (games), "Levels" filter, subject filter.
- Add "Games" to student nav (sidebar + bottom nav).
- Keep "Browse Courses" as a tab in the student page (already done).

### Track G — Verification
- `npm run build` (frontend) must pass.
- Open `docs/lesson-notes/index.html` via local HTTP server; check sidebar
  counts and run tests for sample lessons.
- Open games in browser; check branding and playability.
- Test theme switching (dark/light) on imported pages.
- Test enrollment flow for new basic courses.

## 4. Data model changes (minimal)

Add to `Course` (Prisma + SQL):
- `level String?` — `BEGINNER` | `INTERMEDIATE` | `ADVANCED` (reuse
  `skillLevel` if already present; check schema — CourseBuilder already sends
  `skillLevel`). Use existing `skillLevel` field; no new column needed.
- `subject String?` — `English` | `Math` | `Coding` | `Science` | ... for
  filtering on the dashboard. **New column** (or store in `category`).
- `isGame Boolean @default(false)` — only if games are modeled as courses.
  Preferred: keep games as static files (Track D) and only add a `Game` table
  if progress tracking is needed. Defer `Game` model until needed.

Preferred minimal approach: reuse `category` + `skillLevel` for courses; games
stay as static branded files with localStorage progress. Add `subject` only if
filtering becomes a requirement.

## 5. File layout after integration

```
external/                      # cloned repos (gitignored)
  <repo-slug>/
frontend/
  public/
    games/
      <game-slug>/
        index.html             # branded game
        assets/
  src/
    pages/student/
      Games.jsx                # games catalog
      GamePlayer.jsx           # iframe wrapper
docs/
  lesson-notes/
    lessons-data.js            # expanded with new courses/levels
    notes/                     # detailed markdown per course
  integration-plan.md         # this file
  integration-manifest.md     # repo tracking
scripts/
  rebrand.mjs                 # automated branding pass
branding/
  brand-tokens.json           # colors, names, fonts
```

## 6. Execution phases

Phase 0 — Preparation (no repo code yet)
- [ ] User selects repositories from the provided list.
- [ ] Fill `docs/integration-manifest.md`.
- [ ] Create `branding/brand-tokens.json` and `scripts/rebrand.mjs` (skeleton).

Phase 1 — Branding tooling
- [ ] Implement `rebrand.mjs`: copy source → target, apply name/color/font
      replacements, inject theme CSS, write manifest entry.
- [ ] Test on one small repo; verify dark/light switching.

Phase 2 — Interactive notes expansion (Track B + E)
- [ ] Add first new course (e.g., JavaScript basics) to `lessons-data.js`.
- [ ] Validate with Node (counts, no placeholders).
- [ ] Verify in browser (sidebar, tests pass, hints escaped).

Phase 3 — Backend courses (Track C + E)
- [ ] Add new basic courses to seed + SQL schema.
- [ ] Search YouTube videos per lesson (no API key).
- [ ] Run seed / SQL in Neon; verify via `/api/v1/courses`.

Phase 4 — Mini-games (Track D)
- [ ] Brand and place first game under `frontend/public/games/`.
- [ ] Add Games route + catalog page.
- [ ] Add "Games" to student nav.

Phase 5 — Dashboard wiring (Track F)
- [ ] Add subject/level filters and Practice section.
- [ ] Wire Nexa to new content (optional).

Phase 6 — Verification (Track G)
- [ ] Build frontend; run lesson-notes; play games; test theme switching.
- [ ] Commit + push; verify Vercel redeploy.

## 7. Rebrand script (skeleton)

`scripts/rebrand.mjs` inputs:
- `--src <path>` source folder (under `external/`)
- `--dest <path>` destination folder
- `--slug <name>` game/course slug
- `--type game|notes` integration type

Steps:
1. Copy files (excluding `.git`, `node_modules`).
2. Apply replacements from `branding/brand-tokens.json`:
   - Names: `Nexify`, repo name, etc. → `NexusLearn`.
   - Colors: map source hex → NexusLearn hex.
   - Fonts: strip `@import` of external fonts (optional).
3. Inject `<link rel="stylesheet" href="/brand.css">` or inline theme CSS into
   HTML files (for standalone pages).
4. Write a `BRANDED.md` marker in the destination.

Manual review is still required after the script runs (layouts, images, scripts).

## 8. Risks & open questions

- **License**: verify each repo's license permits reuse/rebranding before import.
  Record in manifest.
- **Iframe sandbox**: games needing `allow-same-origin` + scripts may trigger
  browser warnings; acceptable for local learning tool, harden later.
- **Exact code vs. branding**: "exact code" means keep logic/structure; branding
  only changes names/colors/fonts/logos, not behavior.
- **Scope**: full list has ~48 repos. Recommend importing in batches of 3-5
  per phase to keep quality high.
- **Games progress**: localStorage first; backend tracking deferred.
- **No backend access to Neon locally** (port 5432 blocked); test via Vercel
  or Neon HTTP driver.

## 9. What I need from the user

1. Pick repositories from the provided list (or provide new ones).
2. Confirm license/usage rights for each.
3. Confirm priority order (notes vs. games vs. English/Math levels).
4. Confirm whether games should be embedded in the portal or linked out.

---

*Drafted for NexusLearn. Update this file as decisions are made.*