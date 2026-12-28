# Study Portal expansions

These additions extend the existing React + Vite application, existing edge handlers, cookie sessions and optional Neon database. No Lovable services or new dependencies are required. Local lessons, profiles and practice still work without the cloud. Nothing in this archive changes your GitHub repository automatically.

## Setup

1. Install as before: `npm install` (or `bun install`). The existing postinstall copies Pyodide for the coding tool.
2. Apply `db/schema.sql` on a fresh database, followed by `db/migrations/2026-12-28_expansion.sql`. On an existing install, apply only the new migration after your current migrations. Back up the database before applying it. The migration preserves existing admin accounts and adds the guardian role and expansion tables.
3. Keep your existing `DATABASE_URL` and password configuration. No credentials are bundled.
4. Run `npm run dev`, sign in as an admin, and open **Assessments & guardian access** from `/admin`.
5. Learners find **Unit & term tests**, **Certificates** and **Offline lesson packs** on `/home`. Guardian accounts sign in through the existing `/signin` and land on `/guardian`.

The four requested flags are enabled in `src/lib/flags.ts`. Other expansion flags remain off. These screens show real empty/error states, not fabricated production results. Without Neon configuration, the server features return a clear setup error; local packs still operate.

## Guardian view

An administrator provisions a guardian using an email, initial password, approved pupil ID and a nickname. Obtain guardian consent before provisioning. Existing guardian accounts keep their passwords when another pupil is linked. An existing non-guardian email cannot be repurposed. Deliver the initial password privately; never paste it into source control.

The guardian view exposes only linked nicknames, class, practice totals and assessment progress/feedback. No learner full names, school names, public shares, answer keys or sibling rankings are returned. Unlink by entering the guardian ID returned at creation and the pupil ID in the admin tool; reads immediately stop returning that pupil. A guardian can have multiple linked learners.

Everyday practice is explicitly **device reported**, not verified assessment evidence. Opening the learner dashboard syncs counts of completed/mastered built-in checked lessons with the authenticated pupil's ID. Unchecked and unknown lesson IDs do not count; locally authored/custom lessons are intentionally excluded from server summaries. An offline dashboard never blocks on this sync; reconnect and reopen Home to refresh. Summaries show the last sync time and reflect that device rather than merging multiple devices. Local practice data remains available unchanged.

Guardian sessions are not accepted by existing admin, backup or assignment APIs. `/api/auth/me` returns only the guardian account, not a family backup. Adult login preserves the account's role. No anonymous progress API or public certificate verification endpoint exists.

## Unit and term tests

Upload a teacher-authored JSON file or paste its contents, check every question/answer, then publish. Questions are data, not hardcoded UI content. Example format (illustrative only; not preloaded or published):

```json
{
  "title": "Number review",
  "kind": "unit",
  "classId": "B4",
  "subjectId": "maths",
  "unitId": "number",
  "opensAt": "2027-01-11T08:00:00.000Z",
  "closesAt": "2027-01-11T10:00:00.000Z",
  "durationMinutes": 20,
  "questions": [
    { "id": "q1", "prompt": "What is 2 + 3?", "options": ["4", "5", "6"], "answer": 1 }
  ]
}
```

- `kind`: `unit` or `term`; unit tests require a nonempty unit ID. Term tests may use an empty unit ID.
- Classes: B4/B7 only. Subjects: english/maths/science/computing.
- UTC ISO schedule dates; closing must follow opening. Start is allowed at opening but not at closing.
- 1–60 single-choice questions; 2–5 unique options each. `answer` is a zero-based option index. IDs are unique. Duration: 1–120 minutes.
- Each question counts equally. Missing answers count incorrect. Score is the rounded correct/total percentage, computed by the server. Client scores and review timestamps are ignored.
- Published definitions are immutable, avoiding a changed answer key during an attempt. Publish a new test for another assessment; do not modify database definitions mid-test.
- One server-recorded attempt per pupil per test. Resuming never restarts the timer. It ends at the earlier of the original duration or the scheduled closing date.
- Answers are saved locally while the test is open so a refresh can resume them. The server only receives final answers; final submissions are immutable and guarded against duplicate concurrent submission.
- Tests require an internet connection. Timer expiry blocks late submissions; unsubmitted expired attempts remain visible to teachers as not submitted. There is no automatic late completion or retake policy in this release.
- Teachers inspect submitted answers and the authoritative key in the admin report, then record feedback and review once. All attempts are visible to the single-instructor admin. Learners see their score and review status, not the answer key.

## Certificates

Default eligibility: a submitted, teacher-reviewed assessment with score **at least 70%**, followed by an administrator explicitly clicking **Verify and issue certificate**. This threshold is an implementation choice; adjust `certificateEligible` and its tests if your school's policy differs. Device-reported practice cannot qualify. One certificate per attempt is enforced in the database.

Learners view issued certificates, print/save as PDF using their browser, or download a self-contained printable HTML certificate. The printable HTML uses escaped nicknames/titles and carries the certificate ID and issue date. It is not a digitally signed credential or a public verification service. The on-screen nickname comes from the local learner profile; the authoritative certificate ID/assessment/score comes from the authenticated server. A downloaded file can be edited by its recipient and must not be treated as tamper-proof. The app ships no new PDF library.

## Offline lesson packs

Select checked lessons in your class, prepare a pack, then use the separate **Download prepared pack** button. Transfer the JSON file yourself to another device, load/install Study Portal on that device first, and import the pack. No pupil data is bundled or uploaded to a third-party service.

- Versioned manifest with lesson IDs, validated lesson content, and a SHA-256 digest per lesson.
- UTF-8 size budget: 2 MB, 1–100 unique lessons. The limit applies before importing too.
- This release supports text-only packs. Lessons with section images/recorded audio are rejected rather than claiming their media is offline.
- Validate every schema, ID and digest before writing. All lesson writes happen in one IndexedDB transaction: a conflict rolls back the whole pack.
- Existing local custom content requires an explicit replacement checkbox; locally hidden lessons remain hidden and cannot be revived by import.
- Imports are checked against the schema and digests, not a cryptographic teacher signature. Import only from a trusted teacher or guardian. Someone able to edit both payload and digest can create a different valid file.
- Packs install content, not the application shell. A production PWA must already have been loaded/installed for cold offline launch. Development servers, embedded/editor previews and `?sw=off` do not install an app service worker and unregister matching `/sw.js` workers. Published navigation uses network-first caching, with no OAuth fallback. Open the subject path after import to use the stored lesson. Unrelated existing custom lessons and progress are preserved.

## Verification

Run `npm run lint`, `npm test -- --maxWorkers=2`, and `npm run build`. Expansion unit/API tests cover scoring, schedule/deadline rules, one-attempt/duplicate submission boundaries, guardian role and linked-child isolation, certificate eligibility and output escaping, size/integrity checks, hidden lessons and atomic installation. API tests use mocked SQL; they are not evidence that a live migration has been applied.

A browser smoke test can use existing local test-profile helpers to exercise pack preparation/download/import and the expansion screens. Live guardian provisioning, authenticated assessment submissions and certificate issuance must also be exercised against your configured Neon database after migration. The source archive does not include your production records or credentials.
