# RojgarNest V2 ordered worklist

Work on the first open item. Add test evidence and a commit reference before marking an item verified. If an external dependency blocks it, record the exact failure, isolate it and continue with the next independent item. Keep the handoff as a backup record.

| Order | Work | Completion evidence | State |
|---|---|---|---|
| 1 | Age calculator and deadline tracker acceptance | Browser walkthrough of valid and invalid inputs, state filter, no results, retry, mobile layout and official detail links | Verified locally. Age 26 and invalid age range checked; 154 deadlines, Delhi 12, pagination 20 to 40, empty Andhra Pradesh filter, job detail navigation, feed failure/retry, and controls inside 375px viewport. Staging deploy is covered by item 9. |
| 2 | Job source recovery | Classify every failed connector, repair reproducible failures, verify representative live extraction and explicit empty cases, record remaining upstream errors | Full read-only run completed: 221/227 succeeded. Six remain failing: bob, upsc-notices, tcs-careers, indigo-careers, bmrcl, edcil. |
| 3 | Recruitment data and expired jobs | Audit duplicates, classification, deadlines, corrections and broken links; review ambiguous records before merging; verify regenerated cards and old URLs | Open. Deduplication guard tested. |
| 4 | Vacancy descriptions and official actions | Verify eligibility, age, selection, exam pattern and application instructions per source sample; show unknown fields accurately; verify employer and application links | Open. Empty fields and generic apply labels previously improved. |
| 5 | Eligibility checker and exam calendar | Test source-backed eligibility criteria and dates, limitations, boundary cases and end-to-end journeys | Open. Age calculator covers age only. |
| 6 | Existing services | Verify state/qualification filters, study material, papers, resume and job alerts; fix reproduced defects | Open. |
| 7 | Trust, privacy, editorial and AdSense | Verify policy/ownership pages, correction flow, content and ad placement; document Google review status | Open. Policy routes previously returned HTTP 200. |
| 8 | Mobile, accessibility and SEO | Run five viewport checks, keyboard and accessibility tests, measure performance, crawl sitemap and inspect indexing | Open. |
| 9 | Admin, Android and release | Verify active deployments, admin roles, data/backup restore, Android contracts and rollback in staging; obtain owner approval for production | Open. |
| 10 | Production verification and monitoring | After approved release, verify exact revision, journeys, feed and rollback signals; record monitoring checkpoints | Waiting on release gate. |

## 2026-12-16 | Website priority
1. Recheck filled, expired, stale and broken entries and application links — b37e9a60, 80/80 tests passed. Deployment evidence in HANDOFF-V2.md.
2. Verify subsequent two-hour production refresh. Continue extracting explicit qualifications, age and locations. Do not infer eligibility or advertise a general directory as an application form.
3. Google approval remains external. No resubmission.

## 2026-12-16 | Fees, dates and age
- eae78aa1 updates bilingual cards, detail views and static collections. No guessed zero fees or first-seen date substitution. The schedule produced 7741f134 before this change.
- Full V2/V1 tracking by master-plan line in REQUIREMENTS_MATRIX.md. Source status and extracted field counts in SOURCE_AUDIT.csv. Current snapshot has 70 failed fetches and 27 empty responses. The previous 221/227 result is historical.
Recovery 815661c9 supersedes the 70 failures at eae78aa1. Preserve two-hour retries for TCS, IndiGo and BMRCL. Future upstream recovery remains unverified.
