# AGENTS.md — Study Portal Rules

## Data & Storage
- **Local-first**: data stays in the browser (IndexedDB/localStorage) by default and works offline.
- **Optional cloud sync**: Neon Postgres can be used via `/api/sync` when `DATABASE_URL` is configured (for backup/multi-device). No trackers/ads.
- Lesson content lives in data files under `src/content/`, never inside components.
- Never put children's real names, school name or birth dates in code or commits.

## Child Safety & Privacy
- **No ads, analytics, trackers or external links** in child screens.
- No leaderboard between the two children (different ages make it unfair).
- No lives or hearts. Running out would stop a child practising exactly when he is struggling.
- Streaks allow one missed day a week, so one bad day does not wipe out the effort.

## Dependencies & Build
- Ask before adding a dependency. Keep downloads small for mobile data.
- Run lint, tests and build before saying a task is done.

## Folder Structure
- `src/components/` — reusable UI components.
- `src/features/` — feature-level code (profiles, lesson path, practice, tech track).
- `src/content/` — lesson content data (JSON/TS), never inside components.
- `src/lib/` — utilities, helpers, IndexedDB wrappers.
- `src/styles/` — CSS/SCSS files and style tokens.

## Prompt Workflow
- One OpenCode prompt at a time. Press Tab for Plan mode, read the plan, then Tab back to Build.
- Test the "Done when" list yourself. Then commit, so a bad step is easy to reverse.
- If something breaks, paste the exact error and ask for the smallest fix.

## Milestone
- After prompt 7 you have something usable. Let the boys try it before building further.

## Expansion architecture
- Keep assessment eligibility and pack validation in `src/lib/expansion/`; UI and edge handlers share rules so enforcement agrees.
- Use the existing Neon/cookie stack for guardian and assessment records; default adult-session resolution remains admin-only to preserve legacy API boundaries.
- Keep transferred lesson packs in the existing custom-lesson IndexedDB table to reuse checked-content playback without a parallel content store.
