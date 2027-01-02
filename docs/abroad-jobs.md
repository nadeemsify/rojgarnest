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
The same-domain navigation, 12 category images, 14 country images and original-pixel transparent logo are included. Source registrations, generated metadata and the shared eight-field job renderer were repaired to satisfy the existing production tests. Page text, policies and stale availability claims were reviewed for all 38 section pages.

Rollback should restore the reviewed paths from the previous production commit using a new commit. Do not reset other people's work or change DNS. The previous production revision and final deployed revision are recorded in the release report under the task's outputs directory.
## SEO and contact pages
The international pages have unique metadata, canonical URLs and CollectionPage/BreadcrumbList markup. Vacancy cards are generated into HTML for visitors and crawlers without JavaScript; listing pages do not emit individual JobPosting markup. Empty vacancy categories are noindex/follow and excluded from the dedicated abroad-jobs/sitemap.xml. The root sitemap index and IndexNow path include this sitemap.

Contact uses contact@rojgarnest.in and the existing RojgarNest Web3Forms public client configuration. Candidate applications remain on employer websites. Contact and advertising enquiries voluntarily transmit name, reply email and message; the privacy page discloses this. No paid attachment feature or new service subscription was added. Actual inbox delivery requires a user-approved real submission and receipt confirmation; automated tests mock the provider and never send mail.

Advertise With Us welcomes national and international campaign enquiries, with rates on request, clear ad labels, prohibited categories and no invented reach statistics. AdSense uses the parent domain's existing publisher configuration and ads.txt. Approval and consent-message status must be confirmed in the live AdSense account; code installation alone is not ad approval.