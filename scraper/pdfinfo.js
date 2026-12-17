// Bharti ki notification PDF se mukhya jaankari nikaalna:
// kul pad, aavedan shuru / antim tithi, umar seema, fees, yogyata, vetan / pay level, chayan prakriya.
// Jaankari apne aap nikaali jaati hai — website par saaf likha hota hai ki official PDF se milaan karein.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UA } from './fetch.js';
import { applyPdfDeadline } from './deadlines.js';
import { findDate } from './parse.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'scraper', 'cache', 'pdf-info.json');
const MAX_BYTES = 12 * 1024 * 1024;   // isse badi PDF nahi
const MAX_PAGES = 8;                  // shuru ke pages mein hi zaroori jaankari hoti hai
const MAX_NEW_PER_RUN = 80;           // har run mein zyada se zyada nayi PDFs
const PARSER_VERSION = 4;

// OCR confuses category labels and currency in these tables. Use the reviewed
// transcription only for an exact byte match, never by employer or filename.
const reviewed = {
  '906263042d5d4264b98ce1ce4044b1dc3d451d6387392fcffe78edf92098ab7e': {
    ref:'IIRPSG(AN)-I-2026-04-00414',mode:'email',applyEmail:'dranand2412@gmail.com',posts:1,age:'Max 35 years',
    qual:'Postgraduate degree in Zoology, Animal Science, Life Sciences or Biological Sciences',
    pay:'₹56,000 per month + 20% HRA',selection:'Interview for shortlisted candidates',
    howToApply:'Email your CV for Project Research Scientist-I (Non-Medical) to the investigator named in the PDF within 21 days of the BHU advertisement. Check the recipient and attach your CV before sending.'
  },
  '012cb34021d01cbe570e10df89df8d15419ab2c171bd605932c5c7b01522edcf': {
    ref:'UPMRC/HR/D/6/2026',mode:'offline',formPage:4,deputation:true,posts:1,age:'Max 40 years on 13 Jan 2027',
    qual:'Diploma or BE / BTech in Civil Engineering with at least 60% or equivalent CGPA',
    pay:'Parent pay plus deputation allowance or ₹44,000–89,600 on contract',
    exp:'8 years in a government organization or government metro company. Check the civil works and pay grade requirements on pages 1–2.',
    selection:'Shortlisting and interview in Lucknow',
    howToApply:'Complete the form on page 4. Send the mandatory hard copy through the proper channel to Manager (HR), UPMRC, Administrative Building, Near Ambedkar Samajik Parivartan Sthal, Vipin Khand, Gomti Nagar, Lucknow 226010 by 13 Jan 2027. See page 2 for NOC, vigilance, disciplinary clearance and APAR requirements. Email alone is insufficient.'
  },
  // IPPB/CO/HR/RECT/2026-27/02, pages 1, 2 and 6.
  '33f8d6bd84a24b2cdaa76cb97f66a42c12c6bf0dabf87b622785cb8bb7368060': {
    date:'2026-12-01', startDate:'2026-12-05', lastDate:'2026-12-25', age:'25–45 (01 Oct 2026)',
    location:'New Delhi (transferable across India)', mode:'online',
    categories:{UR:5,OBC:1,EWS:0,SC:1,ST:0},
    fees:{'General / UR':'₹1,000',OBC:'₹1,000',EWS:'₹1,000',SC:'₹250',ST:'₹250'},
    feeNote:'GST extra'
  },
  // NH/Talent Acquisition/07/2026, pages 1–2. The service bond is separate.
  '1e6a2624eb6488cb97f2aafc138a1dd52b04816027d122c9b40945fc8fc23a14': {
    date:'2026-11-24', startDate:'2026-11-27', lastDate:'2026-12-26', age:'≤ 30 (26 Dec 2026)',
    location:'India or abroad', mode:'online', categories:{UR:89,OBC:41,EWS:44,SC:20,ST:11},
    fees:{'General / UR':'₹708','OBC (NCL)':'₹708',EWS:'₹708',SC:'Exempt / Nil',ST:'Exempt / Nil',PwBD:'Exempt / Nil',Female:'Exempt / Nil','Ex-servicemen':'Exempt / Nil'},
    feeNote:'Tax included. Bank or processing charges extra'
  }
};

export function reviewedNotice(buf) {
  return reviewed[createHash('sha256').update(buf).digest('hex')];
}

let pdfjs;
async function pdfText(buf) {
  pdfjs ??= await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), disableFontFace: true, useSystemFonts: false, verbosity: 0 }).promise;
  let text = '';
  for (let p = 1; p <= Math.min(doc.numPages, MAX_PAGES); p++) {
    const c = await (await doc.getPage(p)).getTextContent();
    let lastY = null;
    for (const it of c.items) {
      const y = it.transform?.[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) text += '\n';
      text += it.str + (it.hasEOL ? '\n' : ' ');
      lastY = y;
    }
    text += '\f';
  }
  await doc.destroy();
  return { text, pages: doc.numPages };
}

// ---------- Text se jaankari ----------
const DATE = String.raw`(\d{1,2}(?:st|nd|rd|th)?[\s./-]*(?:\d{1,2}|[A-Za-z]{3,9})[\s.,/-]*\d{2,4})`;
const flat = s => s.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n');
// Page number / "Contd." jaise kachre hatakar chhota tukda
const snip = (s, n = 260) => s.replace(/\bPage\s*\d+(\s*of\s*\d+)?\b|\(?contd\.?\)?/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, n).replace(/\s\S*$/, '') + (s.length > n ? '…' : '');
function dateAfter(t, re) {
  const m = t.match(new RegExp(`(?:${re.source})` + String.raw`[^\n\d]{0,80}?` + DATE, 'i'));
  return m ? findDate(m[m.length - 1]) : null;
}
// Heading ke har maukе ko dekho; pehla woh lo jo `ok()` ko pass kare.
// Heading ke baad ":" / naya line / "-" ho tabhi wo heading maana jata hai (vaakya ke beech wala shabd nahi).
const BROKEN_HINDI = /[िीुूेैोौ्]{2,}|[a-z][ऀ-ॿ]|[ऀ-ॿ][a-z]/i; // galat font se bigda Hindi
function section(t, re, n = 280, ok = () => true) {
  const g = new RegExp(re.source + String.raw`\s*(?:\([^)\n]{0,40}\))?\s*(?:[:\-–]|\n)`, 'gi');
  for (const m of t.matchAll(g)) {
    const rest = t.slice(m.index + m[0].length).replace(/^[\s:.\-–)]+/, '');
    const s = snip(rest, n);
    if (s.length < 10 || BROKEN_HINDI.test(s.slice(0, 80))) continue;
    if (ok(s)) return s;
  }
  return null;
}

const amount = String.raw`(?:₹\s*[\d,]+(?:\.\d+)?|(?:rs\.?|inr)\s*[\d,]+(?:\.\d+)?(?:\s*\/-)?|[\d,]+\s*\/-|nil|no\s+fee|exempt(?:ed)?)`;
const categoryAliases = {
  'General / UR': String.raw`(?:general|unreserved|\bUR\b)`,
  OBC: String.raw`(?:\bOBC(?:\s*\(NCL\))?\b|other\s+backward\s+class(?:es)?)`,
  EWS: String.raw`(?:\bEWS\b|economically\s+weaker\s+section)`,
  SC: String.raw`(?:\bSC\b|scheduled\s+caste)`,
  ST: String.raw`(?:\bST\b|scheduled\s+tribe)`,
  'PwD (Divyang)': String.raw`(?:\bPwB?D\b|persons?\s+with\s+(?:benchmark\s+)?disabilit(?:y|ies)|divyang)`,
  Female: String.raw`(?:female|women\s+candidates?)`,
  'Ex-servicemen': /ex[- ]?(?:servicemen|sm)\b/i.source,
};

function cleanAmount(value) {
  const s = value.replace(/\s+/g, ' ').trim();
  if (/^(?:nil|no\s+fee)$/i.test(s) || /^exempt/i.test(s)) return 'Exempt / Nil';
  return s.replace(/^rs\.?/i, '₹').replace(/\s*\/-$/, '').replace(/\s+/g, ' ');
}

function extractFees(t) {
  const result = {};
  const conflicts = new Set();
  for (const section of t.matchAll(/(?:application|registration|examination|exam|processing)\s*fees?\b|आवेदन\s*शुल्क|परीक्षा\s*शुल्क/gi)) {
    const block = t.slice(section.index + section[0].length, section.index + 500)
      .split(/\b(?:bond|pay scale|salary|remuneration|selection|security deposit|refund policy)\b/i)[0];
    for (const line of block.split('\n').slice(0,9).join(';').split(';')) {
      const hits = [...line.matchAll(new RegExp(amount,'gi'))];
      if (hits.length !== 1 || /not exempt|except|excluding|plus tax|plus applicable|relaxation/i.test(line)) continue;
      const value = cleanAmount(hits[0][0]);
      if (value !== 'Exempt / Nil' && !/^₹\s*(?:\d{1,4}|\d,\d{3})(?:\.00)?$/.test(value)) continue;
      for (const [name,alias] of Object.entries(categoryAliases)) {
        if (!new RegExp(alias,'i').test(line)) continue;
        if (result[name] && result[name] !== value) conflicts.add(name);
        result[name] = value;
      }
    }
  }
  for (const name of conflicts) delete result[name];
  return result;
}

// Common reservation table: UR OBC EWS SC ST [PwD] [Total] ke baad sankhyaein.
// Adhoori/ambiguous table ko guess nahi karte.
function extractCategoryVacancies(t) {
  const header = /(?:\bUR\b|unreserved)\s+(?:\bOBC\b(?:\s*\(NCL\))?)\s+\bEWS\b\s+\bSC\b\s+\bST\b(?:\s+(?:\bPwB?D\b))?(?:\s+total)?/ig;
  for (const m of t.matchAll(header)) {
    const names = ['UR', 'OBC', 'EWS', 'SC', 'ST'];
    if (/PwB?D/i.test(m[0])) names.push('PwD');
    const rest = t.slice(m.index + m[0].length, m.index + m[0].length + 180);
    const values = [...rest.matchAll(/\b(\d{1,5})\b/g)].map(x => +x[1]).slice(0, names.length);
    if (values.length !== names.length || values.some(n => n > 99999)) continue;
    return Object.fromEntries(names.map((name, i) => [name, values[i]]));
  }
  return {};
}

export function extractInfo(raw) {
  const t = flat(raw);
  const info = {};
  if (/\b(?:on\s+(?:a\s+)?deputation(?:\s+basis)?|mode\s+of\s+(?:appointment|recruitment|selection)\s*[:–-]?\s*deputation|terms\s+of\s+appointment\s*[:–-]?\s*deputation)\b/i.test(t.slice(0,5000)) &&
      !/\b(?:not|currently|already|presently)\s+on\s+deputation\b/i.test(t)) info.deputation = true;
  // Kul pad
  const posts = t.match(/(?:number\s*of\s*posts?|no\.?\s*of\s*posts?)\s*[:\-–=]?\s*(\d{1,5})/i)
    || t.match(/(?:total|कुल)\s*(?:no\.?\s*of\s*)?(?:number\s*of\s*)?(?:posts?|vacanc\w*|पद|रिक्तियाँ|रिक्तियां)\s*[:\-–=]?\s*(\d{1,5})/i)
    || t.match(/(\d{1,5})\s*(?:\(\s*[^)]{1,30}\)\s*)?(?:posts|vacancies|पद)\b/i);
  if (posts) { const n = +posts[1]; if (n > 0 && n < 100000) info.posts = n; }
  // Tareekhein
  info.lastDate = dateAfter(t, /(?:last|closing|end)\s*date(?:\s*(?:for|of)\s*(?:online\s*)?(?:submission|receipt|registration|applying|application)[^\n:]{0,40})?|अंतिम\s*(?:तिथि|तारीख)|till|up\s*to/);
  info.startDate = dateAfter(t, /(?:opening|start(?:ing)?|commencement)\s*(?:date)?(?:\s*(?:of|for)\s*(?:online\s*)?(?:application|registration|submission))?|आवेदन\s*प्रारंभ/);
  info.examDate = dateAfter(t, /(?:date\s*of\s*(?:written\s*)?(?:exam|examination|test)|(?:exam|cbt|written test)\s*date|परीक्षा\s*(?:की\s*)?तिथि)/);
  // Umar seema
  const age = t.match(/(?:age\s*(?:-\s*)?limit|age|आयु)[^\n]{0,120}?(\d{2})\s*(?:years?|yrs?|वर्ष)?\s*(?:to|-|–|से)\s*(\d{2})\s*(?:years?|yrs?|वर्ष)/i);
  if (age && +age[1] >= 14 && +age[2] <= 70 && +age[1] < +age[2]) info.age = `${age[1]}–${age[2]}`;
  else {
    const max = t.match(/(?:maximum|upper|max\.?)\s*age(?:\s*-?\s*limit)?[^\d]{0,260}(\d{2})\s*(?:years?|yrs?)/i) || t.match(/(?:not\s*(?:more|exceed)\w*\s*than|below)\s*(\d{2})\s*years/i);
    if (max && +max[1] >= 18 && +max[1] <= 70) info.age = `≤ ${max[1]}`;
  }
  // Fees
  // Fees: rakam (Rs/₹/Nil/exempt) shuru ke hisse mein honi chahiye
  const fee = section(t, /(?:application|examination|exam)\s*fee[s]?(?:\s*\/\s*intimation charges)?|आवेदन\s*शुल्क|परीक्षा\s*शुल्क/i, 200,
    s => /(rs\.?|₹|inr)\s*\d|\d{2,4}\s*\/-|\bnil\b|exempt|no fee|free of cost|निःशुल्क|शून्य|छूट/i.test(s.slice(0, 140)));
  if (fee && !/bond|salary|remuneration|pay scale/i.test(fee)) info.fee = fee;
  const fees = extractFees(t);
  if (Object.keys(fees).length) info.fees = fees;
  // Yogyata: degree/class jaise shabd shuru mein hone chahiye ("eligibility criteria" wale aam vaakya nahi)
  info.qual = section(t, /(?:essential|educational|minimum|academic|required)\s*qualifications?|शैक्षिक\s*योग्यता|शैक्षणिक\s*अर्हता|न्यूनतम\s*योग्यता/i, 320,
    s => /degree|graduat|diploma|\bb\.?\s?(?:e|tech|sc|a|com)\b|\bm\.?\s?(?:sc|tech|a|d|s)\b|mbbs|ph\.?\s?d|10th|12th|matric|class\s*(?:x|xii|10|12)|\biti\b|post.?graduate|उत्तीर्ण|स्नातक|डिग्री|डिप्लोमा/i.test(s.slice(0, 160)));
  if (!info.qual) info.qual = section(t, /essential/i, 420,
    s => /degree|graduat|diploma|\bb\.?\s?(?:e|tech|sc|a|com)\b|\bm\.?\s?(?:sc|tech|a|d|s)\b|mbbs|ph\.?\s?d|10th|12th|matric|\biti\b/i.test(s.slice(0, 220)));
  // Vetan: asli rakam / pay level ho tabhi
  const pay = t.match(/(?:pay\s*(?:band|level|scale|matrix)|level\s*-?\s*\d{1,2}\s*(?:of|in)\s*(?:the\s*)?(?:7th\s*)?(?:cpc\s*)?pay\s*matrix|consolidated\s*(?:salary|remuneration|emoluments)|emoluments|remuneration|salary|वेतनमान|वेतन|मानदेय)[^\n]{0,180}/i);
  const payS = pay ? snip(pay[0], 160) : '';
  if (payS && /\d{4,}|level\s*-?\s*\d{1,2}\b|₹\s*\d|rs\.?\s*\d/i.test(payS.replace(/,/g, ''))) info.pay = payS;
  const categories = extractCategoryVacancies(t);
  if (Object.keys(categories).length) info.categories = categories;
  // Chayan prakriya: test/interview jaise shabd hone chahiye
  info.selection = section(t, /(?:mode|method|scheme)\s*of\s*selection|selection\s*(?:process|procedure)|चयन\s*(?:प्रक्रिया|प्रणाली)/i, 220,
    s => /written|test|exam|interview|merit|skill|shortlist|cbt|परीक्षा|साक्षात्कार|मेरिट/i.test(s.slice(0, 120)) && !/^(will be|does not|a\. candidates)/i.test(s));
  // Aavedan ka tareeka
  if (/apply\s*online|online\s*application|online\s*mode|ऑनलाइन\s*आवेदन/i.test(t)) info.mode = 'online';
  else if (/walk[\s-]*in/i.test(t)) info.mode = 'walkin';
  else if (/by\s*(?:speed\s*)?post|offline|प्रारूप में/i.test(t)) info.mode = 'offline';

  // Only use explicit submission instructions. Help desks and multiple recipients are ambiguous.
  if (!info.mode) {
    const emails = new Set(Array.from(t.matchAll(/\b(?:send|submit|email|forward)\s+(?:(?:your|their|the|a|duly|filled|signed|completed|in)\s+){0,5}(?:applications?|cv|resume|bio[- ]?data)(?:\s+form)?\s+(?:(?:by|via|through)\s+e-?mail\s+)?(?:to|at)\s*:?\s*([a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,})\b/gi),m=>m[1]));
    if (emails.size===1 && (t.match(/@/g)||[]).length===1 && !/\b(?:do not|must not|shall not|not to|no need to|not accepted|will not be accepted)\b/i.test(t)) {
      info.mode='email';
      info.applyEmail=[...emails][0];
    }
  }
  if (info.mode==='offline') {
    const forms = raw.split('\f').map((page,i)=>{
      const top=flat(page).slice(0,650);
      return /^(?:(?:annexure|appendix)\s*[-:–]?\s*\w+\s*)?(?:application (?:form|proforma)|proforma for application|आवेदन प्रपत्र)/i.test(top) &&
        /(?:name of (?:the )?(?:applicant|candidate)|applicant.s name|अभ्यर्थी का नाम)/i.test(top) &&
        /(?:date of birth|address|जन्म तिथि|पता)/i.test(top) ? i+1 : null;
    }).filter(Boolean);
    if (forms.length===1) info.formPage=forms[0];
  }
  for (const k of Object.keys(info)) if (info[k] == null) delete info[k];
  return info;
}

// ---------- Cache ke saath sab items ke liye ----------
export function cleanNoticeFields(info) {
  if (/qualification\s*\/\s*degree\s+year\s*\/\s*division/i.test(info.qual || '')) delete info.qual;
  if (info.pay) info.pay = info.pay.replace(/\s+o\s*r\s+shall\s*$/i,'');
  return info;
}

export function verifiedPayText(value) {
  if (value && (/(?:per|as per|of the pay|consolidated|against\s*\d+%|[,;:])\s*$/i.test(value)
      || /[{}<>]|\d--\d|[a-z']\d,\d{3}|\d,\s+\d/i.test(value)
      || value.split('(').length !== value.split(')').length)) return null;
  if (/(?:rs\.?|₹)\s*\d{1,3}\s*$/i.test(value)) return null;
  if (!value || /\d\s+\d|\d[.,]\d*[a-z]\d|(?:rs\.?|₹|[-+–]|with|to)\s*$/i.test(value)) return null;
  return value;
}

export async function enrichWithPdf(items) {
  let cache = {};
  try { cache = JSON.parse(fs.readFileSync(CACHE, 'utf8')); } catch { /* pehli baar */ }
  const want = items.filter(i => i.isPdf && i.url && ['job', 'fair'].includes(i.kind) && i.level !== 'private');
  const todo = want.filter(i => !cache[i.url] || cache[i.url].scanned || cache[i.url].parserVersion !== PARSER_VERSION || cache[i.url].error || Date.now()-cache[i.url].at>86400000)
    .sort((a,b)=> (cache[a.url]?.at || 0)-(cache[b.url]?.at || 0)).slice(0, MAX_NEW_PER_RUN);
  let ok = 0, scanned = 0, failed = 0;
  const work = async it => {
    try {
      const r = await fetch(it.url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(40000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const len = +r.headers.get('content-length') || 0;
      if (len > MAX_BYTES) throw new Error('too big');
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > MAX_BYTES || buf.slice(0, 5).toString() !== '%PDF-') throw new Error('not pdf');
      const approved = reviewedNotice(buf);
      if (approved?.applyEmail || approved?.formPage) { cache[it.url] = {at:Date.now(),parserVersion:PARSER_VERSION,...approved}; ok++; return; }
      const { text, pages } = await pdfText(buf);
      if (text.replace(/\s/g, '').length < 200) { cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, scanned: true, pages }; scanned++; return; }
      cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, pages, ...extractInfo(text), ...reviewedNotice(buf) }; ok++;
    } catch (e) {
      cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, error: String(e.message).slice(0, 80) }; failed++;
    }
  };
  // 4-4 karke (sites par load na pade)
  for (let i = 0; i < todo.length; i += 4) await Promise.all(todo.slice(i, i + 4).map(work));

  // Items mein jodo; jo jaankari source ne pehle se di hai wo nahi badlo
  const live = new Set(items.map(i => i.url));
  for (const it of want) {
    const c = cache[it.url];
    delete it.fees;
    if (it.pdfInfo) { delete it.pdfInfo.fees; delete it.pdfInfo.fee; delete it.pdfInfo.feeNote; }
    if (!c || c.error || c.parserVersion !== PARSER_VERSION) continue;
    if (c.applyEmail || c.formPage) { delete it.pdfScanned; if (c.exp) it.exp=c.exp; if (it.desc==='Click Here for Details') delete it.desc; }
    if (c.date) it.date = c.date;
    if (c.location) it.location = c.location;
    if (c.scanned) { it.pdfScanned = true; continue; }
    const info = { ...c }; delete info.at; delete info.pages; delete info.parserVersion;
    cleanNoticeFields(info);
    if (it.qual === c.qual && !info.qual) delete it.qual;
    if (it.salary === c.pay && info.pay) it.salary = info.pay;
    if (info.pay && !verifiedPayText(info.pay)) {
      if (it.salary === info.pay) delete it.salary;
      delete info.pay;
    }
    if (Object.keys(info).length) it.pdfInfo = info;
    if (!it.vacancies && c.posts) it.vacancies = c.posts;
    applyPdfDeadline(it, c);
    if (!it.qual && info.qual) it.qual = info.qual;
    if (!it.salary && info.pay) it.salary = info.pay;
    if (!it.fees && c.fees) it.fees = c.fees;
  }
  // Purane URL cache se hatao (file chhoti rahe)
  for (const u of Object.keys(cache)) if (!live.has(u) && Date.now() - cache[u].at > 30 * 864e5) delete cache[u];
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  fs.writeFileSync(CACHE, JSON.stringify(cache));
  console.log(`📄 PDF: ${ok} padhi, ${scanned} scan (text nahi), ${failed} fail, ${want.length - todo.length} cache se`);
}
