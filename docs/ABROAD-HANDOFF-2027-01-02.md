# RojgarNest international section handoff

## Source and release scope

Repository: https://github.com/nadeemsify/rojgarnest.git
Working checkout: `C:\Users\LENOVO\Documents\Codex\2027-01-02\lo\work\rojgarnest-integration`
Working branch: `release/abroad-jobs-20270102`; deployment branch: `main`.
Public section: https://www.rojgarnest.in/abroad-jobs/ (same domain, no additional subdomain).
Production is deployed by `.github/workflows/update-jobs.yml` using GitHub Pages. Never upload an older Claude scratch folder over this repository.

## Owner decisions

- Preserve the approved design from commit `71b2acd`, its stylesheet, sharp transparent logo, twelve category photos and fourteen country photos. Claude's redesign in `4a2cfb4` was rejected by the owner.
- Keep India vacancies in the root feed and overseas vacancies in `site/abroad-jobs/data/jobs.json`. Never merge their datasets or present overseas visa eligibility as confirmed.
- Remove unsupported claims; never invent salary, audience, vacancy, qualification, visa, agent registration or course certification information.
- Contact destination is contact@rojgarnest.in. Contact form uses the existing Web3Forms configuration; personal data is voluntarily submitted and privacy wording must reflect that.
- National and international advertiser enquiries are supported. Do not invent traffic statistics, rates or recruitment guarantees. No advertiser outreach email has been sent.

## Claude review and corrections

Reviewed commits `4a2cfb4`, `bc763bc`, `d741745` and the available repository handoff `docs/audit/HANDOFF-V2.md`. No separate recent abroad-specific Claude handoff was found in the local documents or Claude scratch folders searched. The commit diffs were the current evidence.
Retained the learning resources page and navigation link, and reviewed resource descriptions against their actual destinations. Corrected misleading licensing, course coverage and resume pricing descriptions. Kept the already published contact and advertiser enquiry pages.
Restored original homepage/style/job renderer: Claude's changes had removed shared publication validation, restored unsupported counts and replaced supplied photos. Restored fail-closed validation and static crawlable listings.
Correct employer vacancy URLs contain `/_/j/REFERENCE/`; the old `/j/REFERENCE/` route redirected into a generic job board. Browser inspection before this review confirmed the actual Front Desk Manager vacancy and its apply control at the corrected route. No job application was submitted.
All 48 saved URLs were corrected without changing evidence hashes or pretending to refresh source-check times. Snapshot checks expire after 48 hours. The importer must stop on HTTP 429 and preserve the last valid snapshot, without circumventing rate limits.
The sitemap contains only useful indexable pages. Do not put JobPosting schema on country/sector collection pages. Empty categories remain noindex.

## Exact validation and publication process (PowerShell)

Run inside the checkout above. First inspect `git status --short`, `git remote -v`, `git branch --show-current`, and `git fetch origin main`. Read new commits before integrating. Preserve local changes with a named stash or backup; never force push or reset hard. If clean and behind, use `git merge --ff-only origin/main`; otherwise resolve deliberately and rerun checks.

```powershell
npm ci
npm run test:parser
node scripts/render-abroad-summary.mjs
node scripts/validate-abroad-jobs.mjs
npm run seo
npm run audit:jobs
npm test
npm run serve
```

There is no separate build/lint/typecheck script in package.json. Check the changed browser journeys and compare the approved layout before release. Do not count HTTP 200 alone as functional verification. `npm run seo` may change only RSS/feed build timestamps: review and exclude unrelated generated changes from the scoped release.

```powershell
git diff --check
git diff --stat
git add -- scripts/lib/abroad-seo.mjs scripts/sync-abroad-jobs.mjs site/abroad-jobs test/abroad-jobs.test.js test/abroad-seo-contact.test.js docs/ABROAD-HANDOFF-2027-01-02.md
git diff --cached --stat
git commit -m "[local-data] Restore approved abroad design and validate Claude updates"
gh auth status --hostname github.com
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin HEAD:main
git rev-parse HEAD
gh run list --repo nadeemsify/rojgarnest --limit 3 --json databaseId,status,conclusion,url,headSha
gh run view RUN_ID --repo nadeemsify/rojgarnest --json status,conclusion,jobs
```

`[local-data]` skips scraping for this reviewed data-only release; it DOES NOT skip parser, snapshot, regression or output validation. Normal scheduled runs remain every two hours. Use the authenticated GitHub CLI credential helper; never print tokens or commit secrets. Workflow edits require the workflow scope. If login is needed, use the normal GitHub device flow and let the owner complete it.
After workflow success, fetch https://www.rojgarnest.in/deploy-version.txt and confirm the exact commit SHA. Check the home, contact, learning and advertiser pages; all photos; data isolation; correct employer destination; sitemap; ad code and ads.txt. Record actual results and any untested steps in the release report.

## Rollback

Use a normal reviewed `git revert RELEASE_SHA` on an up-to-date checkout, rerun the same checks, commit and push through the same helper. Never force push. Do not blindly revert into Claude's rejected redesign or restore the original fabricated 120-job draft. If rollback would reintroduce bad URLs or claims, make a targeted forward fix instead.

## External completion limits

## International source expansion and separate counter

The owner requested new vacancies in all supported countries/sectors and explicitly chose SEPARATE public visit counters. The international counter uses namespace `rojgarnest-abroad-jobs` and browser day marker `ga_visit_day`; it never uses the main-site namespace or marker. Main `site/counter.js` remains unchanged. The footer labels this an approximate count. HTTP 200 plus CORS support was verified on read-only counter requests; test traffic did not increment the service. Tests mock hit/get requests and verify unavailable service responses do not display fake zero counts.

The reviewed snapshot contains 420 active-source-checked vacancies, spanning all fourteen supported countries and all twelve category sectors overall. Counts in every country/sector intersection are in `International-Jobs-Coverage.csv`; some intersections genuinely contain zero jobs. Do not invent entries to fill them.

Added public SmartRecruiters employer sources: Bosch Group, AECOM, SGS, AccorHotel, Eurofins, H&M Group, University of Auckland, NMC Healthcare and Radisson Hotel Group. A registered source may return zero eligible jobs; this is not a fault to hide. Combined with Rotana, the current snapshot has nine publishing employers. Country-filtered posting lists and individual active/public records are both checked. Requirements, country/city, exact reference/company, dates, closing date and nationality/clearance restrictions are screened. Published cards link to individual employer records; salaries are linked to their source without invented amounts. Source evidence hashes/check times are stored per vacancy; additional raw evidence remains under ignored `work/abroad-evidence/`.

```powershell
node scripts/sync-abroad-jobs.mjs
node scripts/sync-abroad-partners.mjs
# Optional scoped refresh, preserving other still-valid sources:
node scripts/sync-abroad-partners.mjs --employer=radisson
# Additional full detail and expiry audit, or append --employer=radisson:
node scripts/audit-abroad-partners.mjs
node scripts/render-abroad-summary.mjs
node scripts/validate-abroad-jobs.mjs
npm run test:parser
npm run audit:jobs
npm test
```

Scheduled two-hour deployments now run both source importers. Rotana refresh preserves valid partner records rather than overwriting them. HTTP 429 stops requests and prevents partial source snapshots from replacing verified data. Never bypass provider rate limits. Expired or unsupported records fail publication and the client-side display gate. The shared policy contains the approved employer/board mapping; do not accept arbitrary hosts or unrelated job-board search links.

Restriction checks include Tamheer, UAEN, country-national and citizenship-only labels. Generic equal-opportunity national-origin wording is not itself evidence of a restriction. Tamheer eligibility was checked against the official HRDF programme guide: https://www.hrdf.org.sa/media/qucnluum/program-guide-for-individuals-2026-en.pdf . No visa sponsorship or Indian-national eligibility is inferred.

CSS and section script URLs now contain content hashes. Always run the renderer after editing these assets so old cached policy/scripts cannot hide new sources or reuse the prior layout. Removed the duplicate manually embedded GA4 snippet on Free Courses; the approved deployment injector supplies the single site-wide configuration. This does not prove GA4 event receipt in the account.

Validation for this batch: 89 full tests passed, 12 parser tests passed, 420 international records passed validation, and the unchanged India feed passed its separate output audit. Real employer sample links responded HTTP 200, but JS application forms and account analytics remain untested because browser automation is unavailable. No job applications, emails, or payments were submitted.

AdSense publisher configuration already exists; account review was pending Google approval when last inspected. Do not claim approval or ad delivery from the code alone. Google Search Console sitemap submission and URL inspection require account UI confirmation; a sitemap file does not itself prove indexing. Contact form mocked success/error tests do not prove inbox receipt; no real test email was sent. Do not send one without explicit authorization. These outcomes must be reported separately from deployment success.
