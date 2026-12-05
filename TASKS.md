# RojgarNest execution queue

## Active batch

- [x] Restore fresh state/private feeds that time out on large responses; verify affected sources.
- [x] Refresh and audit the complete jobs dataset: 3,036 current records / 2,617 jobs; state filtering, government-first ordering, district inference and direct action validation are applied to the canonical snapshot.
- [x] Run syntax/data checks and browser verification on the production build.
- [x] Publish the verified batch to GitHub Pages and verify `https://www.rojgarnest.in/`.

## Pinned / deferred external gates (owner requested 2026-12-04)

- [ ] Live train availability and fare through authorised IRCTC TIES — deferred by owner on 2026-12-02.
- [ ] Live bookable flight fares — requires an authorised flight distribution API/backend; static or fabricated fares are prohibited.
- [ ] AdSense approval — review requested; Google controls the decision and timing.
- [ ] Union Bank payout method — payment profile is verified, but Google has not exposed the bank-account form at the current balance.

## Active: official sources returning zero records

- [x] Separate zero-result official sources from genuine empty/external failures and repair verified changed endpoints/parsers; inaccessible, TLS-blocked and genuinely empty sources remain explicit external-state records rather than fabricated cards.
- [x] Remove internal source-health telemetry and the empty coverage shell from the public UI.
- [x] Restore confirmed-current notices from broken zero-result sources, starting with OPSC.
- [x] Add official IDBI, PNB and IndusInd feeds; repair BHEL, HAL, Sun Pharma and Wipro feeds.
- [x] Add official BEML, Mazagon Dock, Cochin Shipyard and Munitions India sources.
- [x] Add accessible official IIT/IIM sources and dedicated IIT Patna and IIT Kharagpur SRIC parsers; preserve genuine-empty current listings without fake cards.
- [x] Add structured Cipla and Hero MotoCorp feeds and support both table and tile layouts used by official SuccessFactors sites.
- [x] Add exam-wise UPSC, SSC, RRB, banking, UGC NET, CTET and KVS tags without new home-page cards.

## Active: search and major employer coverage

- [x] Add accessible global search suggestions for jobs, departments/companies and states, including keyboard selection.
- [x] Add verified daily official-career sync for Tata Motors (Tata Group), Jio/Reliance, Adani Group, Mahindra Group and Bajaj Group; never ingest unofficial/fraudulent career sites.
- [x] Complete the current major-employer batch with official Sun Pharma, Wipro, Cipla and Hero MotoCorp listings; inaccessible/blocked official endpoints remain documented external gates.

## Next: Task 1 — zero-budget organic reach and revenue readiness

- [x] Verify repository/branch/hosting/domain and audit existing Search Console, Analytics and AdSense integration without exposing identifiers.
- [x] Audit/fix canonical crawlability, robots, sitemap/lastmod, redirects, 404/duplicates, metadata, internal links, accessibility, performance, images and applicable structured data.
- [x] Validate genuine vacancy pages and `JobPosting` schema; keep expired jobs out and never invent fields.
- [x] Inspect Search Console property, sitemap, indexing, manual actions and Core Web Vitals; security report remains separately noted if it cannot render.
- [x] Research free India search demand and map approved titles/target keywords without a keywords meta tag.
- [x] Add/audit Discover eligibility signals, 1200px images, `max-image-preview:large`, author/update/source information and a discoverable RSS/Atom feed without promising Discover traffic.
- [x] Audit/create policy, editorial and disclosure pages; add AdSense/ads.txt only after an approved real publisher ID is supplied securely.
- [x] Add ethical free distribution support (RSS, native share, WhatsApp/Telegram and genuine directory checklist); no fake traffic, spam links or manipulation.
- [x] Run narrow and full checks, publish through the authorised workflow and verify live URLs; report authenticated/manual gates separately.

## Then: Task 2 — fresh travel information and official redirects

- [x] Inventory the existing flight/railway module and preserve unrelated jobs/site functionality.
- [x] Build a responsive Flights/Railways search UI, route/date/class controls, central official/authorised redirect configuration, comparison drawer, enquiry handoff and legal disclaimer.
- [x] Render real route-reference flight cards after a route search and label date-specific operation, seats and fares as requiring authorised live verification.
- [x] Use genuine live data only when an authorised API/backend exists. Until then show verified schedules and official checks; never label sample fares, seats or status as live.
- [x] Keep checkout/payment outside RojgarNest and open official/authorised destinations with safe new-tab attributes.
- [x] Verify route/date controls, enquiry handoff and outbound redirect safety with zero syntax/build errors, then publish and inspect live.

## Integrated UI requirements for the next relevant batches

- [x] Replace every visible “email will be provided”/email placeholder block with a link to the Contact/Enquiry form; do not expose the recipient address.
- [x] Make the enquiry form compact and remove decorative blank hero space wherever it adds no useful content.
- [x] Redesign flight and train enquiry forms into a compact responsive layout.
- [x] Add One-way/Round-trip selection, onward date and a conditional return date for both flight and rail journeys.

## Already delivered; regression-check only

- [x] RojgarNest branding, logo, favicon, canonical domain, sitemap, robots and Search Console verification file.
- [x] Clean canonical homepage URL without `/index.html` in internal navigation.
- [x] State/UT and complete district dropdown directory.
- [x] Expand district-level vacancy ingestion: the full district directory is wired and 1,414 current jobs are district-tagged from official location/title data; records whose source publishes no district remain unassigned instead of guessed.
- [x] State results separated from generic central jobs and ordered government before private.
- [x] Full vacancy cards exist for fetched records; 56 current deputation records are classified, including both current ED records plus NIA, MHA, DOR, Income Tax and NCRB official feeds.
- [x] Direct official destinations for admit cards, results and answer keys where the source publishes them.
- [x] Contact form with reason, subject, PDF/JPG attachment limit and two-business-day confirmation.
- [ ] National/world current affairs and a 36-state/UT filter are live; free Nursery–12 CBSE/CISCE/NIOS/NCERT/DIKSHA coverage is live, but separate verified direct syllabus URLs for every individual state board are still incomplete.
- [x] Job-fair ingestion from official public sources.
