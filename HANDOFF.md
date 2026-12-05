# RojgarNest — Handoff (Codex ke liye)

Repo: `C:\Users\LENOVO\Documents\RojgarNest` · branch `main` · origin `nadeemsify/rojgarnest`
Live site: https://www.rojgarnest.in/ · current revision: run `git log -1 --oneline`.

## 2026-12-06 Claude-batch reconciliation
- Audited the ten Claude-authored commits after `b1965b76`: Mazagon Dock, Goa/Hindustan Shipyard, Indian Coast Guard, Shipping Corporation, UCO, Union Bank and Kotak sources plus the Finance / Accounts category.
- Removed Claude's duplicate `mazagon-dock` source ID and added a regression test requiring every configured source ID to be unique.
- Corrected Goa Shipyard and Hindustan Shipyard from `defence` to `psu`; Goa's 40 records now classify by their actual field (apprentice/engineering/admin/finance/etc.) and no longer appear under Police / Defence. Indian Coast Guard remains Defence.
- Audited all field categories: removed false Police / Defence matches from corporate Fire & Safety, Cyber Defense and Fisheries Inspector titles; removed false Medical matches from post-doctoral/non-medical wording, false Teaching matches from corporate Principal/Education wording, and false Hospitality matches from finance Front Office roles. Remaining cross-sector Defence/Railway matches are genuine warder, police, Agniveer, Fireman, rail-project or DMRC roles.
- Repaired Goa Shipyard and Coast Guard fetches by using their working canonical non-`www` HTTPS hosts. Targeted verification fetched 40 and 1 official records respectively; Kotak fetched 200, Union Bank 23, UCO 1 and Mazagon Dock 4.
- Full refresh completed with 3,241 records / 2,815 jobs, 204 unique source configurations, seven days of current affairs, 12 admissions sources and refreshed flight reference data. HSL currently has no published qualifying item; Shipping Corporation's official shore-recruitment page times out and remains an external endpoint gate.

## 2026-12-05 execution update
- University feed repair completed: IIT Madras uses the official IC&SR API, IIT Ropar its public advertisement API, BHU its public temporary-vacancy endpoint, and IIT Roorkee/Jodhpur/Goa plus IIM Lucknow use their current official listings. The repaired batch retains 27 current records after expiry and semantic-deduplication rules.
- Current canonical snapshot: 3,036 records / 2,617 jobs. Of those jobs, 2,026 have a state and 1,414 have a district derived from official location/title data. Deputation classification retains 56 records, including two current ED vacancies.
- Current-affairs state/UT filtering is implemented for all 36 names. Separate direct, verified syllabus pages for every state board remain incomplete; the site currently routes all boards through official DIKSHA plus CBSE/CISCE/NIOS/NCERT resources.
- Bank feeds completed: IDBI, PNB and IndusInd now read their official career systems.
- Zero-result repairs completed: BHEL and HAL; FCI now returns a current official record. IIT Madras now reads seven current IC&SR openings from its official API.
- Defence/PSU expansion completed for this batch: BEML, Mazagon Dock, Cochin Shipyard and Munitions India official sources added; BEL remains blocked by its invalid public TLS certificate.
- Private official feeds repaired: Sun Pharma, Cipla and Hero MotoCorp (SuccessFactors) plus Wipro (SuccessFactors JSON service). Axis Bank, Medanta and Dr Reddy's still expose no accessible machine-readable current listing from their public landing pages (Dr Reddy's returns HTTP 403 to the updater).
- IIT/IIM expansion completed for the accessible official listings: IIT Bombay, Kharagpur SRIC, Mandi, Patna, Palakkad, Bhilai, Dharwad, ISM Dhanbad and IIT (BHU); IIM Bangalore, Shillong, Raipur, Udaipur, Amritsar and Rohtak. Empty current listings remain empty instead of generating cards; IIT Bhilai is externally blocked by an invalid TLS chain.
- Exam-wise tags added without extra home cards: UPSC CSE/CDS/NDA/CAPF/EPFO/ESE/IES-ISS/CMS/Geo-Scientist/IFS, SSC CGL/CHSL/MTS/CPO/GD, RRB NTPC/Group D/ALP, IBPS/SBI PO-Clerk, UGC NET, CTET and KVS PRT/TGT/PGT.
- Verified dataset after the batch: 3,009 records, including 2,590 jobs; 32 automated tests pass.

## Project basics
- Static site (`site/`) + Node scraper (`scraper/`). Tests: `npm test` (run before every release; current suite has 36 tests).
- Scraper run: `node scraper/run.js [sourceId ...]` (no args = all sources). Output: `site/data/jobs.json` + SEO pages.
- Publish: `git push origin main`. Commit message with `[local-data]` => GitHub skips its own scrape and publishes the committed data. Use it for every data/code push.
- Deploy takes ~4–5 min. Don't push again while a deploy is running (the newer run cancels the older one).
- Never use `sed` for multi-line edits on CRLF files; use node scripts or the Edit tool. Check with `node --check`.
- Scheduled data refresh: Windows task "Naukrenest Daily Update" (8:00 AM, runs `scripts/local-update.ps1`, commits generated data). GitHub's 2-hour schedule often times out on Indian govt sites, so the PC is the real source of truth.

## What is live now
- Home: "All Jobs" tab first, then नई भर्ती; jump bar (central/state/private); category dropdown; 7 service cards; EizyTrips + Drive India ribbon ads (ribbons expire 12 Dec 2026 23:59 IST via `EXPIRES` in `site/partner-ads.js`); DaniyalTech animated ad (logo at `site/assets/ads/daniyaltech-logo.webp`) with "विज्ञापन/Advertisement" label.
- Flight enquiry (`flights.html`) and railway enquiry (`railway.html`): Google Flights / IRCTC Air links, train cards with class boxes.
- Admissions, current affairs, mock test, contact, about, privacy, terms, disclaimer, sitemap. Editorial Policy removed from menu/footer only (page + sitemap kept for Google).
- Theme: `site/theme-pro.css` (newspaper style, navy + saffron, serif headings). Cache-bust by bumping `?v=` in `site/index.html` (and other pages that load it).

## Sources (scraper/sources.js) — status as of handoff
Working (items seen recently): ssc, upsc-related pages partly, isro, ntpc (41), coal-india (6), powergrid (40), sbi (21), esic (10), nhpc (7), canara (5), du (22), jnu (3), iim-ahmedabad (8), iim-calcutta (1), iit-kanpur (8), cmrl (10), gmrc (3), cisf (5), aster-hospitals (~164), marriott (~200), adani (~300), railway-board, railway zones (nr, cr, nwr, nfr, ser), kvs, nvs, bel, becil, icsil, edcil, lic, ibps, mha/police/bsf/navy, state PSC/SSC portals, jobs from corporates (Tata, Jio, Mahindra, Bajaj, Amazon, Swiggy…).

**Zero items / broken (external or genuine-empty; do not fabricate):**
- `bhu`, `iit-madras`, `iit-roorkee`, `iit-jodhpur`, `iit-ropar`, `iit-goa` and `iim-lucknow` were repaired against their current official endpoints on 2026-12-05.
- `bhel`, `hal` and `fci` were repaired in the preceding batch.
- `iocl` — iocl.com/latest-job-opening is JS-rendered (1.3 KB); find the underlying JSON/list.
- `bob` currently exposes no qualifying current item through its public opportunities page.
- `upsc-notices` — HTTP 403 from upsc.gov.in (bot block). Needs a different approach (browser-like headers, or a different UPSC listing URL, e.g. `/recruitment/recruitment-advertisement/archives`).
- `india-post-gds` — REMOVED. The page's links are annexure PDFs, not notices. Needs a dedicated parser (use the "Descriptive Notification" / Final_Post_Consolidation items only).
- `ongc` gave 50 items earlier but titles may be generic (`locFromTitle`); verify quality.
- `ntpc` — items present; some titles include the link text "Apply Now"; `displayTitle` may need one more pattern.

## Coverage boundaries still requiring an external source change
- UPSC and Dr Reddy's reject the updater with HTTP 403; BEL and IIT Bhilai expose invalid public TLS chains; IOCL is JavaScript-only and its public listing API has not been exposed. Genuine empty pages remain empty.
- Live railway seats/fares require authorised IRCTC TIES access; live flight fares/availability require an authorised distribution backend. AdSense review and payout-form availability are controlled by Google.
- Exam-wise tags are complete for UPSC CSE/CDS/NDA/CAPF/EPFO/ESE/IES-ISS/CMS/Geo-Scientist/IFS, SSC CGL/CHSL/MTS/CPO/GD, RRB NTPC/Group D/ALP, banking, UGC NET, CTET and KVS.

## Known pitfalls
- Titles: `scraper/parse.js` `cleanTitle` / `displayTitle` (run.js) strip file-size and "Apply Now" suffixes; check new sources' titles after each run.
- `isQuality` drops short titles (<7 words) unless they contain a year/advt number.
- `requireYear` drops items without a 20xx year in the title — remove for sources where titles lack years.
- Same-URL notices get `#n-<hash>` links (run.js, after `securePublicUrl`).
- Stale/expired records are removed by `keep()` in run.js (lastDate < today, missing > 21 days for govt).

## Pending decisions for the owner
- Video vs animated ad: animated ad is live (DaniyalTech). Old mp4 file removed.
- EizyTrips ribbon expires 12 Dec 2026 (owner asked for one-week expiry).
- Train booking stays on IRCTC; flight booking on Google Flights / IRCTC Air (EizyTrips links were removed on owner's request).

## Latest status (handoff update)
- Current local release candidate: 3,241 records / 2,815 jobs. Run `git log -1 --oneline` after publication for the deployed revision. Tests: 37 expected; publish only after the full suite passes.
- Current verified additions: IIT Bombay (5), IIT Kharagpur SRIC (47), IIT Mandi (7), IIT Patna (4), IIT Dharwad (31), IIT ISM Dhanbad (2), IIT BHU (71), IIM Bangalore (2), IIM Raipur (1), IIM Udaipur (1), IIM Amritsar (2), IIM Rohtak (9), Cipla (14), Hero MotoCorp (85), Sun Pharma (142) and Wipro (85).
- Genuine empty / external gate examples: IIT Palakkad current feed and IIM Shillong expose no qualifying fresh record; IIT Bhilai and BEL have invalid public TLS chains; Dr Reddy's and UPSC return HTTP 403 to the updater. These do not generate fabricated cards.
- Removed: india-post-gds (annexure junk), byjus (404). Remaining older zero-result sources need individual official-endpoint review; a failed remote endpoint is not marked repaired.
- Bank feeds now parsed: IDBI, PNB and IndusInd. Other inaccessible bank endpoints remain external/endpoint research items.

## Next steps (in order)
1. [x] Bank batch: IDBI, PNB and IndusInd official listings.
2. [x] Repair verified changed zero-result endpoints and classify the rest; BHEL/HAL/FCI plus the IIT/IIM/BHU batch are repaired, while inaccessible or genuinely empty official sources remain recorded without fake cards.
3. [x] Defence/PSU batch: HAL/BEML/Mazagon/Cochin Shipyard/Munitions India; BEL is externally blocked by invalid TLS.
4. [x] Universities/IITs/IIMs batch: official sources added for IIT Bombay, Kharagpur, Mandi, Patna, Palakkad, Bhilai, Dharwad, Dhanbad and BHU-IIT; IIM Bangalore, Shillong, Raipur, Udaipur, Rohtak and Amritsar. Current genuine-empty pages stay at zero; IIT Bhilai's invalid public TLS chain is recorded as an external gate.
5. [x] Private batch: Sun Pharma, Wipro, Cipla and Hero MotoCorp official feeds repaired/added. Dr Reddy's HTTP 403 and landing pages without a verifiable listing are recorded instead of fabricating jobs.
6. [x] Exam-wise sub-category tags mapped to existing `tags` without new UI cards.
7. After each batch: `node scraper/run.js <ids>`, `npm test`, commit with `[local-data]`, `git push`. If pull conflicts on generated files: reset to origin/main and reapply only `scraper/sources.js`.
