# Expansion verification — 28 December 2026

- Original source: attached `learn-system-main.zip`, React + Vite. Existing authentication, content and local storage retained; no new dependency added.
- Full lint: passed.
- Full unit/API suite: 249 tests passed across 23 files, including 55 added expansion tests.
- TypeScript project build and Vite production build: passed. Existing Lottie eval and large main-chunk warnings remain; no compilation errors.
- Content validation: 460 valid lessons; 434 remain draft. No unchecked curriculum was promoted. Corrected the stale existing test that assumed only two drafts: it still checks the original two samples are drafts, and now checks the complete draft list against the manifest.
- Browser check: anonymous guardian access requires sign-in; learner navigation loads all expansion screens; anonymous admin tools require sign-in; a real JSON lesson-pack download contained one checked lesson with a SHA-256 digest; import validated and stored it; reload and production offline reload succeeded; guardian access screen fit a 360px phone; no JavaScript page errors.
- Browser offline check expected an internet-disconnected API request; local lesson use was not blocked.
- Added reusable `e2e/expansions.spec.ts` for pack transfer, guardian sign-in gate and certificate download fixtures. The repository's entire legacy Playwright suite was not run; independent Python Playwright smoke checks exercised the production app.
- Live Neon migration, guardian provisioning/login, linked-child reads, timed server submissions, review and certificate issuance have not been exercised against production data: no live database connection/credentials were supplied. API tests use controlled SQL mocks.
- Downloadable certificates are printable HTML with browser Print/Save as PDF, not signed PDF credentials. Pack digests detect corruption, not author authenticity. Details and setup are in `docs/expansions.md`.
- Delivery includes source/configuration/tests/docs and the original package lock; excludes dependencies, build output, local credentials, test artifacts and repository metadata.
