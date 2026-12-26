# Study Portal roadmap

This document tracks expansion-ready areas. Unfinished features are behind flags in `src/lib/flags.ts` (default OFF). Do not show "coming soon" buttons to users.

## Current focus (live)
- Basic 4 and Basic 7
- Single-instructor admin
- Checked lessons only for pupils
- Local-first learning (IndexedDB/Dexie) with optional cloud sync

## Expansion areas (flagged off)

### Guardian view (`guardianView`)
- Purpose: read-only progress view for a guardian.
- Needed: guardian role/account model, child-guardian link, read-only progress API/UI.
- Data: only child's nickname/class/progress; no public sharing.

### More classes (`moreClasses`)
- Purpose: enable B1–B3, B5–B6, B8–B9 after content review.
- Needed: checked curriculum per class/subject, rollout QA, class-code/admin setup.
- Note: content/catalog already supports B1–B9 IDs; UI exposure stays limited until ready.

### Unit and term tests (`unitTermTests`)
- Purpose: scheduled assessments with teacher review.
- Needed: test schema, server-marked/counting rules, attempt records, reporting.

### Projects (`projects`)
- Purpose: longer project-based tasks with rubric/feedback.
- Needed: submission model, file/text evidence rules, teacher review flow.

### Certificates (`certificates`)
- Purpose: completion certificates after verified progress.
- Needed: eligibility rules, printable/downloadable template, admin verification.

### Offline lesson packs (`offlineLessonPacks`)
- Purpose: downloadable packs for weak-data environments.
- Needed: pack manifest, size budgeting, integrity checks, explicit download UI.

### Local languages (`localLanguages`)
- Purpose: local-language support for instructions/content.
- Needed: translation workflow, language switcher, reviewed translations, TTS voice mapping.

## Engineering notes
- Keep interface work separated from auth/DB/API security changes.
- Use typed mock services only in development (`import.meta.env.DEV`); production must never show fake success.
- Show only checked lessons to pupils.
- No pupil chat, public leaderboard, lives, or adverts.
- Lazy-load admin and tech tools; avoid new deps unless approved.
