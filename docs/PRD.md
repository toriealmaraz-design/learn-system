# NexusLearn — Product Requirements Document (PRD)

Status: Draft v1 · Owner: product/engineering · Last updated: 2026-12-30

This document is the single source of truth for the NexusLearn student portal.
Every change should be checked against the relevant section before it is made.
When a decision changes, update this file first.

## 1. Vision

NexusLearn is a calm, local-first learning portal for primary and junior-high
learners (Basic 1 → Basic 9, and beyond). It keeps the trusted content and
offline-first engine we already ship, and adopts the modern, focused look and
feel of the Nexify reference (dark navy + violet accent, card-based shells,
immersive course player) while staying usable in both light and dark mode.

Brand: **NexusLearn** (product), **Gemini Nexus** (brand). Internal identifiers
such as `study-portal`, IndexedDB names, route slugs and storage keys stay
unchanged so existing learners keep their progress.

## 2. Goals

1. Keep every existing feature, route and test working.
2. Adopt the Nexify visual language (spacing, cards, sidebar shells, course
   player layout) without copying proprietary code.
3. Support both light mode and dark mode, chosen by the learner.
4. Make course delivery feel like freeCodeCamp: short steps, instant feedback,
   clear progress, "learn by doing", no dead ends.
5. Add a Nexify-style AI assistant (Nexa) that is scoped to the learner's own
   data and the course they are viewing.
6. Plan in phases so each phase ships and is verifiable on its own.

## 3. Non-goals (do not build unless asked)

- No new packages or services.
- No paid marketplace, checkout, affiliates, or creator payouts (Nexify has
  these; we do not need them for the school portal).
- No games, sound, heavy animation beyond what already exists.
- No new auth providers; keep the existing pupil/parent/admin sign-in.

## 4. Personas

- **Learner (pupil):** Basic 1–9 student. Uses a phone or low-end laptop.
  Needs clear steps, encouragement, offline access.
- **Parent/guardian:** Checks progress, unlocks lessons, reads reports.
- **Teacher/admin:** Approves pupils, checks lessons, manages curriculum.
- **Instructor (optional):** Adds courses/content where enabled.

## 5. Branding and naming

- Visible product name: **NexusLearn**.
- Brand: **Gemini Nexus**.
- Keep internal `study-portal` identifiers, IndexedDB database names, storage
  keys and route paths unchanged.
- Logo, favicon and app icons already generated; do not regenerate unless asked.

## 6. Theming (light + dark)

- Theme is chosen in Settings and persisted in `appSettings.theme`.
- `:root[data-theme='light'|'dark']` drives all tokens (already defined in
  `src/styles/tokens.css`).
- Nexify's visual language (midnight navy base, violet accent, card surfaces,
  soft borders) must be expressed as **tokens**, not hardcoded hex, so both
  modes work.
- Dark mode keeps the Nexify feel (navy + violet). Light mode keeps the same
  structure with light surfaces and the same violet accent.
- No component may hardcode `#0F172A`, `#7C3AED`, etc. outside of tokens. Any
  such value found during the rework is migrated to a token.
- Contrast: text on surfaces must meet WCAG AA in both modes.

## 7. Visual language (from Nexify, adapted)

- **Surfaces:** rounded cards (`--radius-lg`), 1px borders, soft shadow.
- **Accent:** violet (`--brand` in dark, teal in light — keep existing brand
  tokens; the Nexify violet maps to `--brand` only where the screen is a
  "Nexify-style" surface such as the course player and dashboard cards).
  Decision: keep existing brand tokens as the source of truth; do not recolour
  the whole app violet. Only the course player and dashboard shells may use a
  violet accent token added as `--accent-violet` if needed (additive token,
  default value taken from Nexify `#7C3AED`).
- **Typography:** Plus Jakarta Sans (already loaded). Nexify uses Inter; we
  keep Plus Jakarta Sans to protect brand consistency.
- **Spacing:** 4/8/12/16/24/32 scale (already in tokens).
- **Icons:** lucide-react is already a dependency; use it for new chrome.
- **Motion:** keep motion fluid; do not gate on `prefers-reduced-motion` for
  the mascot and primary transitions (existing policy).

## 8. Layout shells

- **App shell:** top bar + (sidebar on md+, bottom nav on mobile). Already in
  `src/components/app-shell`. Keep breakpoints (sidebar `hidden md:flex`).
- **Dashboard (`/home`):** renders its own three-column Flaevo shell; app
  chrome hidden. Keep.
- **Course player:** immersive two-pane (video/content left, module tree +
  Q&A + announcements right), like Nexify `CoursePlayer`. This replaces the
  current split-pane lesson player only for "course" lessons; the existing
  interactive lesson player stays for subject lessons.
- **Full-bleed:** dashboard and course player go edge-to-edge; other pages use
  `.page` max-width.

## 9. Course delivery (freeCodeCamp style + digital marketing course)

The digital marketing course referenced by the user delivered lessons as:
video intro → short text → quiz/checkpoint → next step, with visible progress
and a clear "continue" action. freeCodeCamp adds: small atomic steps, instant
feedback, hints, "run/check" loops, streaks, certificates at the end.

Requirements:

1. **Atomic lessons.** Each lesson is 5–15 minutes, one concept, one outcome.
2. **Mixed media per lesson:** video (optional) + reading + 1–3 checks.
3. **Instant feedback.** Every check shows right/wrong immediately with a
   short explanation; retry allowed.
4. **Progress everywhere.** Per-lesson, per-module and per-course progress
   bars; "continue where you left off" on the dashboard.
5. **Navigation.** Previous / Next lesson, plus a module tree that shows
   completed (green tick), current (violet), locked (lock).
6. **Completion reward.** Certificate link + review prompt when 100% done
   (already exists; keep).
7. **Q&A per lesson** (Nexify `QAPanel`) — questions scoped to the lesson;
   creator/admin can answer.
8. **Announcements per course** (Nexify) — creator posts; students read.
9. **Offline.** Lessons must remain readable offline (IndexedDB + service
   worker). Video is online-only; text + checks work offline.
10. **Accessibility.** Keyboard navigation, focus rings, read-aloud where
    supported.

Two delivery tracks coexist:
- **Subject track** (existing): `/subject/:id` → `/lesson/:id` interactive
  lesson player with sections + exercises. Keep as-is.
- **Course track** (new shell): `/courses` → course detail → course player
  with video + modules + Q&A + announcements. Reuse the existing progress
  store where possible; add a course progress record if needed (migration).

## 10. AI assistant (Nexify Nexa style)

- **Floating widget** (bottom-right FAB) on signed-in screens, like
  `NexaWidget`, opening a chat panel.
- **Dedicated page** `/ai` (already exists) with full history.
- **Scoping:** assistant answers only about the learner's progress, enrolled
  courses, and the course/lesson currently open. It must not leak other
  learners' data.
- **Context injection:** pass the current course id / lesson id / progress
  summary to `/api/ai-tutor` (extend the request body; keep the endpoint).
- **Safety:** no PII in logs; graceful offline message; rate-limit friendly.
- **Branding:** assistant is called "Nexus AI" (not Nexa), avatar uses the
  3D avatar set.

## 11. Feature inventory to keep (do not remove)

Routes, pages and capabilities listed in `src/App.tsx` and `docs/roadmap.md`,
including: subjects/lessons, review sessions, progress, badges, profile,
settings, courses, podcasts, quiz, rooms, tech track (typing/coding/data lab),
focus timer, AI tutor, certificates, offline packs, guardian view, admin
console, curriculum, LMS, share progress.

## 12. Phases

### Phase 0 — Plan (this document) ✅
Deliverable: `docs/PRD.md`. No code changes.

### Phase 1 — Theme and tokens
- Add `--accent-violet` token (light + dark).
- Audit and remove hardcoded hex in dashboard.css, landing.css, admin css.
- Add a theme toggle in the top bar (not only Settings) — optional, gated on
  user feedback.
- Verify `npx tsc -b` + `npm run build`.

### Phase 2 — Course player shell (Nexify style)
- Build `CoursePlayer` component with video + module tree + progress +
  previous/next + tabs (Syllabus, Q&A, Announcements).
- Reuse existing `QAPanel`-equivalent (port to TS, no new deps).
- Wire to existing course data; keep offline text.
- Verify build + focused e2e.

### Phase 3 — AI widget
- Add floating `NexaWidget`-equivalent (TS) on signed-in screens.
- Extend `/api/ai-tutor` request with `courseId`/`lessonId`/`progress`.
- Add chat history page (already `/ai`).
- Verify build.

### Phase 4 — Polish and verification
- Dark-mode pass on every page; fix contrast.
- Full-bleed course player and dashboard.
- Focused e2e for course player + AI widget.
- Update `docs/roadmap.md`.

## 13. Success metrics

- `npx tsc -b` and `npm run build` pass after every phase.
- No regression in existing e2e (onboarding + parent PIN failures are
  pre-existing and out of scope).
- New course player renders in both themes without console errors.
- AI widget opens and returns an answer when online.

## 14. Risks and open questions

- Risk: scope creep. Mitigation: phases; each phase ships alone.
- Risk: hardcoded colours in many files. Mitigation: token audit in Phase 1.
- Risk: offline video. Mitigation: text + checks offline; video online-only.
- Open question: should the course player replace the subject lesson player
  entirely, or coexist? Current decision: coexist (subject track vs course
  track). Revisit if users are confused.
- Open question: course data source. Current app uses local IndexedDB courses
  (`listCourses`). Nexify uses a backend marketplace. We keep local-first and
  do not add a marketplace.
- Open question: which Nexify features to borrow beyond Q&A/announcements
  (waitlist, coupons, in-person labs, affiliate). Decision pending from user.

## 15. Change log

- 2026-12-30: v1 created from user request + Nexify analysis.
