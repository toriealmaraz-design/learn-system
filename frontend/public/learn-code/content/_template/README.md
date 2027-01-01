# Course template

Copy this folder to `content/<your-language-id>/`, then:

1. Fill in `course.json` — every field, real curriculum, 6–9 modules. Keep `status` as `outline` until lessons exist, then flip it to `course`.
2. Add your language to `content/index.json` if it isn't already there (same `id`, `name`, `tagline`, `status`).
3. Write one `.md` file per lesson under `lessons/<module-id>/<lesson-id>.md`. The example lesson in this folder shows every block type; [content/STYLE.md](../STYLE.md) is the writing contract.
4. Check your work: `node scripts/validate.mjs --fix` from the repo root.

Delete this README from your copy.
