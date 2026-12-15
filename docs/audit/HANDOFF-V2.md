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
