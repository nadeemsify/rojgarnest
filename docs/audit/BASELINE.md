# V2 acceptance baseline

Production baseline commit: `11a263a7`. Work branch: `audit/rojgarnest-v2`. Production release requires owner approval.

## Inventory and evidence

- GitHub Pages serves the static HTML, browser JS, `site/data/jobs.json`, generated collections and detail pages. `.github/workflows/update-jobs.yml` owns scheduled ingestion and deployment. Node scraper and SEO generator are separate entry points. The checkout also includes an Android Gradle project and Cloudflare Worker and payment API directories. Their active release linkage, external repositories and storage topology require separate verification.
- Live HTTP smoke PASS: all 19 root public HTML routes returned 200, including home, admissions, current affairs, railway, flights, quizzes, typing, resume, study, contact and policy pages. HTTP status alone does not establish functional acceptance.
- Feed baseline: 3,315 records, including 2,772 jobs. 2,618 jobs have no stated deadline, 345 lack a separate apply URL and zero had an explicit deadline earlier than 2026-12-15. Unknown deadlines are not proof that a vacancy is open or closed.
- Source health FAIL: 84 of 227 source status entries reported failed. Counts describe the feed snapshot, not an independent verification of every provider.

## Requirements matrix

| Area | Status | Evidence and remaining acceptance work |
|---|---|---|
| A Public routes | FAIL | HTTP smoke passed. Rendered journeys, responsive captures, error states and link checks still require coverage. |
| B Ingestion and data | FAIL | Source failure baseline above. Per-connector provenance, fixture coverage, manual samples and dry-run repair evidence outstanding. |
| C UX and accessibility | FAIL | Keyboard, five viewport widths and bilingual filter journeys outstanding. |
| D Feature quality | FAIL | Regression suite passed. Feature-level production journeys and editorial source review remain outstanding. |
| E Architecture/API/Android | FAIL | Components located. Active backend contracts and installed Android release acceptance outstanding. |
| F Reliability/privacy/security | FAIL | Restore, outage, retention and authorized defensive checks outstanding. Exploit development is excluded. |
| G Performance and SEO | FAIL | Root HTTP smoke passed. Full canonical crawl, mobile lab baseline and Google verification outstanding. |
| H AdSense/editorial | FAIL | Readiness remains unestablished. Need template-level content and policy review and current account verdict. |
| I Admin and alerts | FAIL | Actual admin deployment and owner-visible operational workflow require verification. |
| J Release gates | FAIL | Missing staging, restore and regression evidence. No production release initiated. |
| K Monitoring | BLOCKED | Post-deployment monitoring depends on an approved production release. |
| L Final evidence | FAIL | Baseline and focused tests exist. Full acceptance evidence is outstanding. |

## Repair and test record

**DATA-01 (P0)**. The feed previously collapsed records by title, organization and deadline alone. It could remove a distinct vacancy, location or result. The replacement requires matching notice URL and compares employer, type, location and dates alongside the title. Near duplicates remain eligible for manual review. The published feed was not rewritten.

- `node --test test/dedupe.test.js`: 1 passed.
- `node --check scraper/run.js`: passed.
- `npm test`: 61 passed, 0 failures.
- Release status: **not ready**. No production or account state changed.
