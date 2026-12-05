# RojgarNest — Handoff (Codex ke liye)

Repo: `C:\Users\LENOVO\Documents\RojgarNest` · branch `main` · origin `nadeemsify/rojgarnest`
Live site: https://www.rojgarnest.in/ · current revision: run `git log -1 --oneline`.

## 2026-12-05 execution update
- Bank feeds completed: IDBI, PNB and IndusInd now read their official career systems.
- Zero-result repairs completed: BHEL and HAL; FCI now returns a current official record. IIT Madras was checked and currently exposes completed/old recruitment material rather than an active vacancy.
- Defence/PSU expansion completed for this batch: BEML, Mazagon Dock, Cochin Shipyard and Munitions India official sources added; BEL remains blocked by its invalid public TLS certificate.
- Private official feeds repaired: Sun Pharma, Cipla and Hero MotoCorp (SuccessFactors) plus Wipro (SuccessFactors JSON service). Axis Bank, Medanta and Dr Reddy's still expose no accessible machine-readable current listing from their public landing pages (Dr Reddy's returns HTTP 403 to the updater).
- IIT/IIM expansion completed for the accessible official listings: IIT Bombay, Kharagpur SRIC, Mandi, Patna, Palakkad, Bhilai, Dharwad, ISM Dhanbad and IIT (BHU); IIM Bangalore, Shillong, Raipur, Udaipur, Amritsar and Rohtak. Empty current listings remain empty instead of generating cards; IIT Bhilai is externally blocked by an invalid TLS chain.
- Exam-wise tags added without extra home cards: UPSC CSE/CDS/NDA/CAPF/EPFO/ESE/IES-ISS/CMS/Geo-Scientist/IFS, SSC CGL/CHSL/MTS/CPO/GD, RRB NTPC/Group D/ALP, IBPS/SBI PO-Clerk, UGC NET, CTET and KVS PRT/TGT/PGT.
- Verified dataset after the batch: 3,009 records, including 2,590 jobs; 32 automated tests pass.

## Project basics
- Static site (`site/`) + Node scraper (`scraper/`). Tests: `npm test` (32 pass).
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

**Zero items / broken (fix next):**
- `bhu` — URL now `https://www.bhu.ac.in/Site/UnitHomeTemplate/1_3355_6217_Main-Site-Recruitment-and-Assessment-Cell` returns 200 but no notice links parsed. Notices are PDFs under `bhu.ac.in/Images/files/Advt...`; find the page that lists them (or the bhunt.samarth.edu.in listing).
- `iit-madras` — 0. Listings at `https://www.iitm.ac.in/careers/non-teaching-positions` and `/careers/project-positions`; check link text/containers.
- `bhel` — careers.bhel.in returns a tiny JS page; needs its real notice list API/page.
- `iocl` — iocl.com/latest-job-opening is JS-rendered (1.3 KB); find the underlying JSON/list.
- `fci` (fci.gov.in), `hal` (hal-india.co.in/career), `bob` (bankofbaroda.bank.in/career/current-opportunities) — 0 items; the `include` regex or the page structure doesn't match.
- `upsc-notices` — HTTP 403 from upsc.gov.in (bot block). Needs a different approach (browser-like headers, or a different UPSC listing URL, e.g. `/recruitment/recruitment-advertisement/archives`).
- `india-post-gds` — REMOVED. The page's links are annexure PDFs, not notices. Needs a dedicated parser (use the "Descriptive Notification" / Final_Post_Consolidation items only).
- `ongc` gave 50 items earlier but titles may be generic (`locFromTitle`); verify quality.
- `ntpc` — items present; some titles include the link text "Apply Now"; `displayTitle` may need one more pattern.

**Not yet added (from the user's category list):**
- Govt: Army (joinindianarmy.nic.in login-only page; need the rally/notice page), Air Force (airmenselection.cdac.in — not reachable from here), Navy (exists), DRDO main (exists partially), HAL/BEL, EPFO (old URL 404; try epfindia.gov.in/site_en/Recruitments.php), India Post (see above), FCI, Ordnance, BSNL, NLC, SAIL (exists, 16), GAIL (gailonline.com/careers 406 — try the currentOpnning PDF folder or an alternate listing), Oil PSUs (BPCL, HPCL), Power (NTPC ok, NHPC ok), Banks (PNB, Union, BoI, Indian Bank, Central Bank), Central universities (BHU, AMU, Hyderabad, Calcutta, Jadavpur, Pune, Mumbai…), state universities, IITs (Bombay, Delhi covered partly, Guwahati, Roorkee, Hyderabad…), IIMs (Bangalore — iimb.ac.in returned 403 from curl; try browser-like request), NITs, AIIMS (3 exist).
- Private: IT services (TCS, Infosys, Wipro, HCLTech, Tech Mahindra, Cognizant — check Workday/Oracle/Greenhouse), banks (HDFC, ICICI, Axis, Kotak), telecom (Airtel), FMCG (HUL, ITC, Nestle), pharma (Sun, Cipla, Dr Reddy's, Lupin), auto (Maruti, Hero, TVS, Toyota Kirloskar), aviation/logistics (IndiGo, Air India, Delhivery, Blue Dart), retail/e-com (Reliance Retail, D-Mart, Flipkart, Myntra), hospitals (Fortis, Max, Apollo, Medanta, Manipal, Artemis), hotels (ITC, IHCL/Taj, OYO, Lemon Tree), real estate (DLF, Godrej), education (BYJU'S, Unacademy), power (Tata Power, Suzlon).
- UPSC sub-categories: the user wants every UPSC category (CSE, CDS, NDA/NA, CAPF, EPFO, Engg Services, IES/ISS, CMS, Geo-Scientist, Medical Officer, Forest, Pharmacist, Assistant Professor etc.) as separate cards/tags.

## Sub-categories (exam-wise) — not started
Plan: parse exam name from title (SSC CGL/CHSL/MTS/CPO/GD, RRB NTPC/Group D/ALP, IBPS PO/Clerk, SBI PO/Clerk, UPSC CSE/CDS/NDA/CAPF, UGC NET, CTET, KVS PRT/TGT/PGT, State PSC names) → add `exam` field + tag row + filter in `site/app.js` (`TAGS` / `tagItem` in `scraper/tags.js`). Do after sources are stable.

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
- Current local release candidate: 3,009 records / 2,590 jobs. Run `git log -1 --oneline` after publication for the deployed revision. Tests: 32 pass.
- Current verified additions: IIT Bombay (5), IIT Kharagpur SRIC (47), IIT Mandi (7), IIT Patna (4), IIT Dharwad (31), IIT ISM Dhanbad (2), IIT BHU (71), IIM Bangalore (2), IIM Raipur (1), IIM Udaipur (1), IIM Amritsar (2), IIM Rohtak (9), Cipla (14), Hero MotoCorp (85), Sun Pharma (142) and Wipro (85).
- Genuine empty / external gate examples: IIT Palakkad current feed and IIM Shillong expose no qualifying fresh record; IIT Bhilai and BEL have invalid public TLS chains; Dr Reddy's and UPSC return HTTP 403 to the updater. These do not generate fabricated cards.
- Removed: india-post-gds (annexure junk), byjus (404). Remaining older zero-result sources need individual official-endpoint review; a failed remote endpoint is not marked repaired.
- Bank feeds now parsed: IDBI, PNB and IndusInd. Other inaccessible bank endpoints remain external/endpoint research items.

## Next steps (in order)
1. [x] Bank batch: IDBI, PNB and IndusInd official listings.
2. [ ] Fix remaining genuine 0-item sources; BHEL/HAL/FCI repaired, the unresolved list is recorded above.
3. [x] Defence/PSU batch: HAL/BEML/Mazagon/Cochin Shipyard/Munitions India; BEL is externally blocked by invalid TLS.
4. [x] Universities/IITs/IIMs batch: official sources added for IIT Bombay, Kharagpur, Mandi, Patna, Palakkad, Bhilai, Dharwad, Dhanbad and BHU-IIT; IIM Bangalore, Shillong, Raipur, Udaipur, Rohtak and Amritsar. Current genuine-empty pages stay at zero; IIT Bhilai's invalid public TLS chain is recorded as an external gate.
5. [x] Private batch: Sun Pharma, Wipro, Cipla and Hero MotoCorp official feeds repaired/added. Dr Reddy's HTTP 403 and landing pages without a verifiable listing are recorded instead of fabricating jobs.
6. [x] Exam-wise sub-category tags mapped to existing `tags` without new UI cards.
7. After each batch: `node scraper/run.js <ids>`, `npm test`, commit with `[local-data]`, `git push`. If pull conflicts on generated files: reset to origin/main and reapply only `scraper/sources.js`.
