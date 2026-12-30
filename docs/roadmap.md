# NexusLearn roadmap

This document tracks expansion-ready areas. Guardian view, unit/term tests, certificates and offline lesson packs are implemented and enabled; see `docs/expansions.md` for setup, policies and verification limits. Other unfinished features remain behind OFF flags. Do not show "coming soon" buttons to users.

## Current focus (live)
- Basic 4 and Basic 7
- Single-instructor admin
- Checked lessons only for pupils
- Local-first learning (IndexedDB/Dexie) with optional cloud sync

## Expansion areas

### Guardian view (`guardianView`) — implemented
- Purpose: read-only progress view for a guardian.
- Delivered: admin-provisioned guardian accounts, revocable pupil links, read-only progress API/UI and role isolation.
- Data: only child's nickname/class/progress; no public sharing.

### More classes (`moreClasses`)
- Purpose: enable B1–B3, B5–B6, B8–B9 after content review.
- Needed: checked curriculum per class/subject, rollout QA, class-code/admin setup.
- Note: content/catalog already supports B1–B9 IDs; UI exposure stays limited until ready.

### Unit and term tests (`unitTermTests`) — implemented
- Purpose: scheduled assessments with teacher review.
- Delivered: typed definitions, schedules, equal-weight server marking, persistent single attempts, reports and teacher review.

### Projects (`projects`)
- Purpose: longer project-based tasks with rubric/feedback.
- Needed: submission model, file/text evidence rules, teacher review flow.

### Certificates (`certificates`) — implemented
- Purpose: completion certificates after verified progress.
- Delivered: teacher-reviewed >=70% eligibility, explicit admin verification, printable and downloadable HTML certificates.

### Offline lesson packs (`offlineLessonPacks`) — implemented
- Purpose: downloadable packs for weak-data environments.
- Delivered: versioned text-only manifest, 2 MB budget, SHA-256 checks, explicit download/import UI and atomic installation.

### Local languages (`localLanguages`)
- Purpose: local-language support for instructions/content.
- Needed: translation workflow, language switcher, reviewed translations, TTS voice mapping.

## Course delivery (NexusLearn course track)

- **Course player** (`/course/:courseId`): immersive two-pane shell with video, module tree, progress, previous/next, tabs (Syllabus, Q&A, Announcements). Coexists with the subject lesson player (`/lesson/:id`).
- **Sample course:** "Digital Marketing Basics" (id `sample-digital-marketing`), stored locally; progress in `nexuslearn_course_progress_*`.
- **Q&A and announcements:** per-lesson/per-course, stored in `localStorage` (`nexuslearn_qa_*`, `nexuslearn_ann_*`); instructors/admins can post announcements.
- **AI widget:** floating "Nexus AI" on signed-in screens; passes course/lesson/progress context to `/api/ai-tutor`.
- **Themes:** both light and dark supported via `:root[data-theme]` tokens; course player and AI widget verified in both modes.
- **Tests:** `e2e/course-player.spec.ts` covers render, progress, Q&A, announcements, AI widget, navigation (laptop + 360px phone).

## Engineering notes
- Keep interface work separated from auth/DB/API security changes.
- Use typed mock services only in development (`import.meta.env.DEV`); production must never show fake success.
- Show only checked lessons to pupils.
- No pupil chat, public leaderboard, lives, or adverts.
- Lazy-load admin and tech tools; avoid new deps unless approved.
