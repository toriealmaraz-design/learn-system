# Improvements applied (expanded → full system)

This package merges the **study-portal-expanded** work into the original **learn-system-main** so one tree has everything.

## What was integrated

- **Guardian view** (`guardianView`): admin-provisioned guardian accounts, linked pupils, read-only progress on `/guardian`
- **Unit & term tests** (`unitTermTests`): scheduled assessments, server marking, teacher review, learner `/tests`
- **Certificates** (`certificates`): verified issuance after reviewed ≥70% attempts, printable HTML on `/certificates`
- **Offline lesson packs** (`offlineLessonPacks`): versioned packs with SHA-256, download/import, offline use on `/offline-packs`
- **Expansion admin** at `/admin/expansions` (Assessments & guardian access)
- API under `api/expansion/` (certificates, guardians, progress, review, tests)
- DB migration `db/migrations/2026-12-28_expansion.sql`
- Feature flags enabled for the four delivered areas in `src/lib/flags.ts`
- Tests: `api/expansion.test.ts`, `api/guardian-auth.test.ts`, `e2e/expansions.spec.ts`
- Docs: `docs/expansions.md`, `docs/expansion-verification.md`, updated roadmap

## Preserved from base

- Local-first IndexedDB learning, optional Neon sync
- Existing auth, pupil flows, LMS, curriculum, tech tracks
- `.env.example`, `.gitignore`, GitHub workflow for curriculum sync
- No new runtime dependencies

## Setup reminder

1. `npm install`
2. Apply `db/schema.sql` then migrations (including `2026-12-28_expansion.sql` on existing DBs)
3. Set `DATABASE_URL` for server features; local packs still work offline
4. `npm run dev` → admin → Assessments & guardian access

See `docs/expansions.md` for policies and limits.

## Long-term expansion (28 Dec 2026)

- Full class ladder **B1–B9 + SHS1–SHS3** with graduation map
- Learner sign-up/sign-in levels expanded on `/signin`
- Admin **Health** tab + `GET /api/admin/health`
- Admin **Curriculum** tab + `api/admin/curriculum` (fetch public pages, auto-draft outlines under each course/class)
- Neon: `db/migrations/2026-12-28_longterm_curriculum.sql` and updated `db/schema.sql`
- Docs: `docs/longterm-platform.md`
