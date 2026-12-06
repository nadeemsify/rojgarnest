# Study Material — Blueprint & Checklist

Lakshya: students ko har exam category ke **previous year papers (pichhle 3 saal), study material aur notes** RojgarNest par hi mile, aur **download bhi RojgarNest se hi ho** (koi external download link nahi).

## Pakke niyam (har phase mein)
1. **File hamari site se:** har PDF `site/papers/...` ya `site/notes/...` mein (ya baad mein `files.rojgarnest.in` par). Download button kabhi source site par nahi jayega.
2. **Source credit:** har item par "Source: upsc.gov.in" jaisa credit, taaki students ko bharosa ho aur hum kanooni roop se surakshit rahein.
3. **Sirf free + dobara chhaapne laayak material:** sarkari aayog/board ki official files (UPSC, SSC, RRB, CBSE, NTA, state PSC), ya open license (CC-BY waghaira).
4. **Coaching/kitab ka material NAHI:** Drishti IAS, Vision IAS, Adda247, Testbook, PW, kitabon ke PDF/notes — free padhne ko hain, par copyright unka hai. Re-upload = DMCA/AdSense ka khatra. Inke liye sirf likhit ijazat milne par hi.
5. **NCERT kitabein upload nahi** (copyright NCERT ka) — hamare apne NCERT-based notes theek hain.
6. **Notes do hisson mein:**
   - **A. Official / Source se** — aayog ka syllabus, pattern, answer key, official study material (source credit ke saath)
   - **B. RojgarNest Notes** — hamare khud likhe notes (Hindi + English), PDF bhi hamari site se
7. **Database nahi:** files + ek list file (`site/papers-data.js`).

## Storage ka hisaab (sabse zaroori faisla)
- GitHub Pages: ek file < 100 MB, poori site ~1 GB tak, ~100 GB/mahina traffic. Abhi site ~32 MB.
- UPSC ke objective papers **scan kiye hue** hain: 20–65 MB har ek. Sirf UPSC ke 78 kaam ke papers (3 saal) = **~1.5 GB** → seedha GitHub par nahi aa sakte.
- Raaste:
  - **(a) Compress:** Ghostscript se scan PDF ~70–85% chhote ho jaate hain (30 MB → ~5 MB). Iske liye PC par Ghostscript install karna hoga (user ki ijazat).
  - **(b) Alag storage, apna hi domain — SUJHAV: Cloudflare Pages** (free, card nahi chahiye, 25 MB/file, bandwidth unlimited) par `files.rojgarnest.in`. Link hamara hi rahega. Iske liye user ka Cloudflare account + DNS (CNAME) chahiye. (R2 mein card chahiye; Drive/GitHub Releases/Archive = external link, isliye nahi.)
  - Tab tak: sirf chhoti files (< 10 MB) GitHub par; badi files list mein "jald aa raha hai" ke saath.
- Budget: GitHub par papers/notes kul **≤ 400 MB** rakhein.

## Folder aur data ka dhaancha
```
site/papers/<category>/<exam>/<year>-<paper>.pdf      e.g. site/papers/upsc/cse-mains/2025-gs-1.pdf
site/notes/official/<category>/<file>.pdf             (A. source se)
site/notes/rojgarnest/<topic>.html (+ .pdf)           (B. hamare notes)
site/papers-data.js                                   (sab items ki list: category, exam, saal, title, file, size, source)
site/study-material.html                              (page: category → exam → saal filters, Dekhein / Download)
scripts/papers/  (download + check + rename scripts; har file ka SHA, size aur source URL record)
```

## Category aur official source (status)
| Category | Exams | Official source | Status |
|---|---|---|---|
| UPSC | CSE Prelims/Mains, NDA, CDS, CAPF, CMS, ESE | upsc.gov.in → Previous Exam Details (2024–26 sab papers) | ✅ mil gaya (593 papers; badi scan files) |
| School boards | CBSE 10/12 sample paper + marking scheme (Hindi bhi) | cbseacademic.nic.in | ✅ mil gaya (chhoti files) |
| SSC | CGL, CHSL, MTS, GD, CPO | ssc.gov.in (answer key/question paper) | ⏳ jaanchna hai |
| Railway | NTPC, Group D, ALP | rrb sites (answer key mostly login ke peeche) | ⏳ jaanchna hai |
| Banking | IBPS, SBI, RBI | IBPS/SBI papers publish nahi karte | ⚠️ shayad sirf syllabus/pattern |
| Teaching | CTET, state TET, KVS | ctet.nic.in, state boards | ⏳ jaanchna hai |
| State PSC | UPPSC, BPSC, RPSC, MPPSC, HPSC… | state PSC sites (kai papers publish karti hain) | ⏳ jaanchna hai |
| NTA | UGC NET, CUET | nta.ac.in (question paper + answer key) | ⏳ jaanchna hai |
| Police/Defence | state police, Agniveer | state police boards | ⏳ jaanchna hai |

## Phases aur checklist

### Phase 0 — Taiyaari
- [x] Niyam tay (upar) aur memory mein save
- [x] Site ka size aur GitHub Pages ki seema check
- [x] UPSC aur CBSE ke official source verify
- [ ] Storage ka faisla: Ghostscript compress (a) aur/ya R2 (b) — **user se**

### Phase 1 — Dhaancha + pehla material (UPSC + CBSE)
- [x] `site/papers/` folder, `papers-data.js` format (notes folders Phase 4 mein)
- [x] Download script (`scripts/papers/fetch.mjs`): official URL se file lao, PDF hone ki jaanch (`%PDF`), size, SHA, source URL record
- [x] UPSC CSE Mains GS I–IV + Essay (2024–26) — 15 files, sab khol kar check
- [x] CBSE Class 10 & 12 sample paper + marking scheme **2026-27** (19 subjects, 38 files). Note: CBSE ki 2026-27 Hindi-medium (`_hi`) files unke server par abhi 404 hain — jab aayein tab jodna; tab tak 2025-26 Hindi ek vikalp
- [x] `study-material.html` page: category → exam → saal filter, "Dekhein" / "Download" (hamari file), source credit
- [x] Sitemap + seo.js + home "Study Material" tab mein sabse upar card (home par 11va card nahi — grid 5+5 hi rahe)
- [x] Browser mein 53/53 download link check (koi external nahi), mobile + Hindi + dark, tests 37/37, commit

### Phase 2 — Badi UPSC files (storage faisle ke baad)
- [ ] CSE Prelims GS I & CSAT, NDA, CDS, CAPF, CMS, ESE Prelims (2024–26) compress karke
- [ ] Har file khol kar check (pages sahi, padhne laayak)

### Phase 3 — Baaki categories (ek-ek karke)
- [ ] SSC → Railway → State PSC (UP, Bihar, Rajasthan, MP pehle) → Teaching (CTET) → NTA → Police
- [ ] Har category: source verify → 3 saal ke papers → syllabus/pattern (A. official notes)

### Phase 4 — RojgarNest Notes (B)
- [ ] Topic list: Polity, History, Geography, Economy, Science, Maths formulas, Reasoning, GK one-liners, Current affairs saar
- [ ] Har topic: Hindi + English HTML page + PDF (hamari site se), tathya jaanch ke saath
- [ ] Har exam page se related notes ke link

### Phase 5 — Rakh-rakhaav
- [ ] Har naye saal ke papers jodna (scraper/script se check)
- [ ] Download counter (bina database, jaise visitor counter)
- [ ] Toote/purane items ki jaanch
