# Local storage migrations

Study Portal stores learner data in IndexedDB via Dexie (`src/lib/db.ts`).

## Rules for changing the schema

1. Bump the Dexie version number in `db.ts` when you add, remove or rename a table or index.
2. Add an `.upgrade()` callback for that version. Keep it idempotent so it is safe to run more than once.
3. Never delete user data in an upgrade. Move or copy fields instead.
4. Test the upgrade against a real exported backup before shipping.
5. Keep a backup export handy: Settings -> Export backup. Restore replaces everything on the device.

## Cloud (Neon) migrations

SQL migrations live in `db/migrations/`. Apply them with `psql $DATABASE_URL -f db/migrations/<file>.sql` or the Neon SQL editor. Migrations are append-only; never edit a shipped migration file.
