# RojgarNest AdSense remediation handoff

## Owner request

Improve the existing site after an AdSense rejection. The owner has already submitted Request Review. Preserve the jobs portal and fix content quality, duplicate records, broken links, empty sections, mobile navigation, and stale jobs. Make vacancy details actionable using official information. Evaluate requested jobseeker tools against existing features before building duplicates.

## Verified audit

- Homepage, About, Contact, Privacy, Disclaimer, Editorial Policy, robots.txt and ads.txt returned HTTP 200.
- The live AdSense script was present on the homepage, utility pages and aviation collection. The deploy injector previously attempted to tag every HTML document with a head.
- Four sampled job pages from the 29-entry live job sitemap each repeated five missing-field messages. Two Agile Herbales records are a probable duplicate. Compare employer, location, requisition and source before merging.
- The account-specific rejection wording was not supplied. Obtain the exact issue from AdSense Sites or Policy center before attributing the decision to a specific problem. Do not submit a second review while this one is pending.

## Local changes and verification

- `scraper/adsense-deploy.js` excludes generated vacancy details and robots-noindex pages from AdSense injection while keeping the homepage and ads.txt verification path.
- `site/index.html` adds an original Hindi/English checklist covering amendments, eligibility cutoffs, certificates, fees and receipts.
- `scraper/seo.js` now omits empty dates, fees and eligibility rows and shows selection details when extracted from the source. The SEO build regenerated local HTML.
- `test/site.test.js` covers ad exclusions, verifies that vacancy overview and official actions remain, and rejects empty tables. Verify actual deployment before claiming these changes are live.

## Next work

1. Curate generated vacancy pages. Render known facts and real actions, distinguish employer portals from direct application links, and never guess eligibility, age, fees or deadlines.
2. Audit source identifiers and duplicate candidates. Fix high-confidence duplicates upstream and verify regenerated cards, sitemaps and old links.
3. Check navigation and internal links across homepage, listings, study material and policy pages. Audit mobile usability with a real browser and measure performance.
4. Audit expired records and fallback empty categories. Verify that active feeds and existing user features remain intact. Prioritize verified content improvements before new tools.
5. After authorized deploy, confirm the homepage still has the verification tag, ads.txt remains reachable, and generated job pages lack the ad tag. Recheck the owner’s AdSense review status separately.

Google guidance: https://support.google.com/adsense/answer/12176698 and https://support.google.com/adsense/answer/10502938
