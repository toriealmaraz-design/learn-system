# Long-term platform notes

Study Portal is designed to run for many years across **Primary 1 → SHS 3**.

## Graduation path

```
B1 → B2 → B3 → B4 → B5 → B6 → B7 (JHS1) → B8 → B9 → SHS1 → SHS2 → SHS3
```

Learners enrol with a level; admins approve and can reassign class/level. Promotion can be recorded in `pupil_graduations` (migration `2026-12-28_longterm_curriculum.sql`).

## Learner login

1. Learner creates an account on `/signin` (username + password, chooses class level).
2. Status is `pending` until an admin approves on **Admin → Pupils**.
3. After approval, the same username/password signs in via `POST /api/pupil/signin` and lands on `/home`.
4. Admins and guardians use email on the same `/signin` page.

Without `DATABASE_URL`, cloud sign-in returns a clear setup error; local parent profiles still work on-device.

## Admin health check

**Admin → Health** calls `GET /api/admin/health` and reports:

- Neon connectivity
- Admin session
- Expected tables (including curriculum drafts)
- Live pupil/class/draft counts
- Environment flags

## Curriculum scrape & automated draft

**Admin → Curriculum**:

1. Optionally paste a **public** educational URL and **Fetch & extract text** (server-side HTML → text).
2. Or paste notes directly.
3. **Generate rough draft** stores an outline under `curriculum_drafts` keyed by class + subject.
4. Mark **Ready for review**, then import/refine as a real lesson and mark **checked** before learners see it.

Auto-drafts are never learner-facing by default. Respect copyright: only use sources you have rights to reuse for your school.

## Neon SQL

Always ship:

- `db/schema.sql` — full fresh install (includes SHS levels + curriculum tables)
- `db/migrations/*.sql` — incremental upgrades

Apply order for existing databases: existing migrations in date order, then `2026-12-28_expansion.sql`, then `2026-12-28_longterm_curriculum.sql`.

## Admin dashboard

Tabs: Overview, Health, Curriculum, Pupils, Classes, Content, LMS, Reports (as enabled). Expansion tools remain at `/admin/expansions`.
