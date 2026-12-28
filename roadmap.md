# Current work
- [x] Guardian account/link and read-only progress view
- [x] Scheduled unit/term assessments, server marking, attempt reports and teacher review
- [x] Verified certificates with printable/downloadable output
- [x] Size-bounded, integrity-checked offline lesson packs
- [x] Full lint, 249 unit/API tests, production build and browser smoke checks
- [x] Full updated source ZIP

Deployment verification (requires the owner's existing Neon configuration): apply `db/migrations/2026-12-28_expansion.sql`, then exercise guardian provisioning/login, assessment submission/review and certificate issuance with real accounts. No production data or credentials were supplied.
