# JobSamaachaar — Sarkari + Private Naukri Ki Har Khabar

Sarkari aur private naukriyan, admit card, result aur answer key. Saara data official websites aur companies ke career pages se apne aap aata hai.

## Folder

| Path | Kya hai |
|---|---|
| `site/` | Website (HTML, CSS, JS). Isi folder ko host karna hai. |
| `site/data/jobs.json` | Scraper ka banaya hua data. Website isi se jobs dikhati hai. |
| `site/portals.js` | Official recruitment portals ki list ("आधिकारिक पोर्टल" tab), saath mein state aur department ke naam. |
| `scraper/sources.js` | Data ke sources: kaunsi website, kaunsa state, kaunsa department. |
| `scraper/run.js` | Scraper. Sab sources padhkar `jobs.json` banata hai. |
| `scraper/parse.js` | Title saaf karna, tareekh nikalna, aur category pehchanna (job, admit card, result, answer key, notice). |
| `scraper/exchanges.js` | Rajya rozgar portals: Haryana (HREX API), Punjab Rozgar API, Jharkhand (Jharniyojan, district-wise), West Bengal Employment Bank, Tamil Nadu rozgar mele |
| `scraper/pdfinfo.js` | Sarkari bharti ki notification PDF padhkar kul pad, tareekhein, umar seema, fees, yogyata, vetan, chayan prakriya nikaalta hai. Nateeje `scraper/cache/pdf-info.json` mein cache hote hain (har PDF sirf ek baar padhi jaati hai, har run mein max 80 nayi) |
| `scraper/geo.js` | Shehar ya state code se state pehchanna (private jobs ke liye) |
| `scraper/category.js`, `scraper/tags.js` | Field category (medical, IT...) aur tags (UPSC, SSC, Group A–D, 10th/12th, B.Tech, MBA, CA, PhD...) |
| `site/extras.js` | Tags ke naam, Study Material ke official links, Railway services ke links |
| `scraper/flights.js` | Live flights aur routes — adsb.lol ka free open data (ODbL: credit dena zaroori, ads/fees nahi) → `site/data/flights.json`, `site/data/routes.json` |
| `site/travel-data.js` | Airlines, airports, offers, train schedule ke official links |
| `site/railway.html`, `site/flights.html`, `site/travel.js` | Railway aur Flight enquiry ke alag pages (naukri wale page se alag) |
| `site/site-config.js` | Site ka naam, contact email, footer aur fraud notice |
| `scripts/schedule-windows.ps1` | Apne PC par roz subah 7 baje auto-update |
| `.github/workflows/update-jobs.yml` | GitHub par roz 3 baar data update aur publish. |

## Chalana

```powershell
npm install
npm run scrape    # official sites se naya data laata hai
npm run serve     # http://localhost:8765 par website kholta hai
```

Sirf kuch sources chalane ke liye: `node scraper/run.js ssc bpsc`

## Naya source jodna

`scraper/sources.js` mein ek entry jodein:

- **Sarkari website (`type: 'html'`)**
  - `url`: wo page jahan notices ki list hai
  - `include`: regex jo sahi links pehchane, jaise PDF ka path
  - `level`: `central` ya `state`
  - `state`: state ka naam (sirf `level: 'state'` ke liye)
  - `dept`: department ki category
- **Company (`type: 'lever'` ya `type: 'greenhouse'`)**
  - `board`: company ka board naam

Phir `node scraper/run.js <id>` chalakar output check karein.

## Dhyan dein

- Scraper sirf public pages padhta hai, din mein kuch hi baar.
- Jis site ka SSL certificate kharab hai ya jo automated requests block karti hai, use skip kiya jaata hai. Abhi aisi sites hain: UPPSC, RPSC, HPPSC, MP ESB aur J&K PSC. Ye "आधिकारिक पोर्टल" tab mein link ke roop mein maujood hain.
- Category (bharti, result wagairah) title ke shabdon se apne aap tay hoti hai, isliye kabhi-kabhi galat ho sakti hai.
- Har job ke saath official notification aur apply ka link hai. Users ko hamesha official site par details jaanchne ko kaha jaata hai.
