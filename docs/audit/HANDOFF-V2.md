# RojgarNest V2 handoff

## Owner request

Apply the attached V2 master plan and the AdSense improvement checklist. Audit existing functionality, implement demonstrated gaps, keep evidence and update this handoff. Production deployment requires approval under the V2 plan.

## Completed on the audit branch

- Production release `272f038c` includes the age calculator, deadline tracker and corrected Apply actions. The release suite passed 62 tests. The live revision, homepage script references, both tool modules (HTTP 200) and updated Apply script were verified. Ingestion changes remain on the audit branch.

- `02345564`: documented the baseline and preserved distinct notices in deduplication.
- `f2cd10a7`: bounded source fetches to eight and isolated incomplete source processing from the fresh feed.
- `0a4570e4`: added `node scripts/source-audit.js` for per-source quality counts. The feed snapshot reported 143 successful and 84 failed sources.
- Added a bilingual cutoff-date age calculator on the homepage. It calculates completed years against user-entered limits without storing the date of birth. Tested birthdays, leap dates and reversed dates. Full suite passed 63 tests. Mobile interaction and staging deployment still need verification.
- Added a homepage deadline tracker with state filtering, paging and retry. It uses the live jobs feed and IST date boundaries. On the 2026-12-15 local feed snapshot, it found 154 upcoming job deadlines and all 154 detail pages existed. Full suite passed 64 tests. Local browser acceptance passed for both tools, including 375px layout, empty filter, and simulated feed failure followed by successful retry.

## Open work

- BMRCL: corrected the obsolete URL to the official career page. The live isolated run fetched the page but found no parseable recruitment notices and correctly exited 1 with no proposed additions or removals. Full vacancy sync remains blocked. EdCIL's alternate official careers URL reproduced the TLS/HTTP 400 error; its separate application portal loaded with zero vacancy document links in the initial HTML. Keep both connectors unresolved.

- PDF date regression reproduced and repaired: alternative headings in the date matcher could bypass date capture. The focused test now verifies a parsed closing date, expiry, unknown deadlines and preservation of a source extension. The 3,315-record snapshot contained one previously undated vacancy with a past date in the PDF cache (AIIMS Bhopal, c5c592d0adc1, 2026-09-30). This was a read-only candidate check, not a feed write.

- Fixed a lifecycle bug: PDF enrichment previously discarded past deadlines. It now preserves extracted closing dates and the scraper filters expired records again after enrichment, using the India calendar day. Syntax check and all 67 tests passed. A full enriched staging run remains required before publishing scraper changes.

- Read-only rehearsal: `node scraper/run.js --dry-run upmrc singapore-airlines-careers` passed. Existing feed 3,315, proposal 3,320, five additions, zero removals and 31 jobs reclassified as notices. The existing feed SHA-256 was unchanged. PDF enrichment, SEO generation and auxiliary refreshes are outside the dry run.

- Recruitment classification repair: a dry run against the existing feed found 31 `job` records matching recruitment-update patterns. The ingestion pass now classifies those as notices and removes their Apply action. Tests cover CBT handouts, physical measurement tests, recommendations, deadline extensions, and genuine applications. The production feed has not been regenerated under this rule.

- Connector recovery: Singapore Airlines now uses the official India careers search. A real parser run returned zero and the portal explicitly confirmed no matching positions. The connector rejects an unexpected empty response. UPMRC now uses the official public notice API. The live parser returned five new notices, including four recruitment records and one extension. BMRCL remains blocked for automated extraction: its career page is a client-rendered shell backed by a credentialed service, and the public application portal returned a help link without a vacancy feed.
- Eligibility checker needs source-backed qualification and exemption rules. The age calculation is only one input. A dedicated exam calendar still needs implementation. Staging verification is tracked under release gates.
- Complete data, duplicate, broken-link and stale-job reviews, then validate search, alerts, policies, resume exports and other journeys on desktop, mobile and Android.
- Complete source-by-source verification, accessibility/performance, Google indexing, AdSense readiness, staging restore and rollout gates in the baseline acceptance matrix.

No production deploy, AdSense submission or account changes were made for this batch.
 
## 2026-12-16 | Website vacancy verification and AdSense quality
- Website work isolated in node_modules/.rn-play-release-1216, branch fix/adsense-review, pushed 9018d578 and b37e9a60 to origin/main. The primary working tree has independent Android work. Do not publish its stale generated site over origin/main.
- Previous search results were retained on failed refresh. Some employer pages returned HTTP 200 even for filled posts. Check the employer page for SuccessFactors including Mahindra and Wipro, require current feed membership, probe other destinations, suppress unverified jobs and expired dates, and withhold non-specific application buttons. Undated public notices are excluded from open vacancies. Job pages and RSS regenerated. No changes to two-hour schedule, payment, AI credentials, visitor counter or travel.
- Snapshot 1,943 openings (116 public, 1,827 private), 1,523 district tags. 51 Mahindra jobs retained. Removed six confirmed filled Mahindra IDs 4a81564d4cd5, 64ea21d91c98, fab333e18417, a1d1437efd78, fd0448ea0b0e, a897b3dc9b3f. Direct ATS checks excluded 11 missing Adani listings. Quarantined India Post / IBPS link mismatch.
- Official information only. No job guarantee in the editorial policy, no new warning on cards. Ad injection scoped to the home page. No Google account changes or review submission.
- Tests passed 5/5 focused, 80/80 full, npm run seo 69 collections and 1,943 job pages. Local checks included RSS, sitemap, policy and removed URLs.
- Limitations: Job status can change after checks. JS application portals depend on current API membership. HTTP reachability cannot verify every form. No applications submitted. Structured age fields on 39, qualifications on 95, location/state/district on 1,901, application URL field on 1,787. Continue source-specific field extraction from official notices only. End-to-end next scheduled scrape and AdSense decision unverified.
- b37e9a60 production run 49807429010 succeeded. Verified the revision, home-only ad injection on sampled routes, six removed Mahindra pages returning 404 and live employer page f08670170db7. RSS verified 200 after one transient 503.
- Follow-up f5308aae. Rechecked 1,385 private detail pages and removed two more closures plus two timeouts. Job dataset now 1,939 (116 public / 1,823 private). 733 with qualification, 539 experience, 39 structured age limits, 1,897 locations or state/district, 1,520 district tags. 225 separate application URLs, 1,558 employer details with application path on the same page, 156 source-only. No job has an expired recorded deadline. Public vacancies must have a dated closing. Omit missing fee and date rows. Where eligibility is missing link to the official notice. Added structured validThrough guard for future checks. No interpolation.
- node --test test/job-status.test.js 6/6, npm run seo 69 collections and 1,939 pages, npm test 81/81. Rendered all 1,939 job detail tables in English and Hindi in Node VM and checked links and invalid dates. No separate lint or typecheck script. No manual submission or scheduled-run verification.

## 2026-12-16 | RN-005 / RN-048 job facts
- f5308aae initially verified live. Scheduled run 49834140560 subsequently completed and generated 7741f134. Scoped rerun fetched HREX, Punjab, Jharkhand and HP. Failed sources remain visible in SOURCE_AUDIT.csv. Never mark the entire source inventory as passed.
- eae78aa1 production revision confirmed by deploy-version.txt and requests for home, versioned JS/CSS, job feed, latest-govt-jobs collection and three job pages. IPPB and NHPC category fees manually checked against PDF tables and transcribed with exact-document SHA-256 gates. Removed bond and malformed currency matches. Empty fields display a hyphen. Rate fields must never be guessed when missing.
- 3 focused tests passed. npm run seo generated 69 collections and 2,606 pages. npm test 84 passed, zero failed. Live app.js and jobs.json rendered through Node VM in English and Hindi for all 2,606 cards and modals. HTML validation only, not device layout testing. Posting date on 2,395, last date on 142, age on 29 and confirmed fee categories on 2. 15 initial image-only PDF scans and five extraction failures, retry of 12 links reached actual PDF headers but five full extractions still failed. Fee coverage remains limited. No fake data, no new application submission or AdSense request.

## 2026-12-16 | 815661c9 verified-only recovery
- Rechecked 70 previous failures using configured official connectors with OS certificate trust. 67 responded. Final snapshot includes 180 nonempty, 44 empty and 3 failed sources. TCS Careers HTTP 403, IndiGo Careers timeout and BMRCL unparseable. No jobs from failed sources. Retain all three in SOURCES for automatic retries on each unchanged two-hour GitHub schedule. Never re-enable from HTTP status alone.
- Six dated Railway Board notices added. Removed three PNB shared recruitment anchors. Undated generic directory records excluded. 2,609 jobs (107 public and 2,502 private). 10/10 focused tests and 85/85 full tests passed, 69 collections. Source matrix reflects this snapshot.

## 2026-12-17 | Live 815661c9 and local release candidate
- Run 49869820393 successful. Initial audit at 815661c9 counted 2,697 HTML pages, 50,333 local references and 160 PDF signatures. The directory /naukri/ maps to naukri/index.html. 523 repeated titles outside the indexed jobs subset. No duplicate sitemap entries. Five Chrome widths across 23 route samples in VIEWPORTS_815661c9.json. Overflow on 320px current affairs and government list. Unnamed controls flagged on four routes, including a hidden spam honeypot. Layout was not changed.
- VACANCY_LINKS_815661c9.csv describes the original 2,609 records. Two Paytm timeouts resolved on retry, one Mahindra closure and Jio error redirect confirmed. The 707 other records were checked separately. AIIMS Bhopal PDF returned SAMEORIGIN and HTTP 200. The job-only renderer failed to provide notice/result details. Force no embedded PDF viewer for these records. Browser tests and screenshots must distinguish local and deployed revisions.
