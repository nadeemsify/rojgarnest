# International jobs section

Public path: https://www.rojgarnest.in/abroad-jobs/

The Indian jobs dataset stays in site/data/jobs.json. International vacancies use site/abroad-jobs/data/jobs.json only. No shared vacancy IDs are allowed by the regression test. The supported destinations exclude India.

## Evidence and publication
The initial local draft contained 120 records with generic employers and no individual vacancy evidence. Those records were preserved outside the published site and were not approved for publication.

The replacement snapshot comes from the official Rotana Hotels careers board and its individual vacancy records. Published roles must have matching vacancy references, a named employer, country and city, employer posting date, description, nonempty complete employer requirements, and an evidence hash and check time. Nationality-specific roles, incomplete records, and inconsistent records are withheld. No salary, visa sponsorship or Indian nationality eligibility is invented. Complete requirements are linked directly rather than extracted with a brittle sentence fragment.

Data is refreshed by scripts/sync-abroad-jobs.mjs during the existing scheduled deployment. HTTP 429 stops the importer and leaves the last complete snapshot untouched. API errors and failed checks block publication. Browser rendering independently withholds records whose verification is older than 48 hours.

## Checks
- npm run test:parser
- npm run seo
- npm run audit:jobs
- node scripts/validate-abroad-jobs.mjs
- npm test

The deployment workflow runs parser, output and full regression checks on both scheduled and local-data releases. A final check runs after any workflow data commit/rebase, before upload.

## Scope and rollback
The same-domain navigation, 12 category images, 14 country images and original-pixel transparent logo are included. Source registrations, generated metadata and the shared eight-field job renderer were repaired to satisfy the existing production tests. Page text, policies and stale availability claims were reviewed for all 36 new section pages.

Rollback should restore the reviewed paths from the previous production commit using a new commit. Do not reset other people's work or change DNS. The previous production revision and final deployed revision are recorded in the release report under the task's outputs directory.