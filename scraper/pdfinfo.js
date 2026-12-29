// Bharti ki notification PDF se mukhya jaankari nikaalna:
// kul pad, aavedan shuru / antim tithi, umar seema, fees, yogyata, vetan / pay level, chayan prakriya.
// Jaankari apne aap nikaali jaati hai — website par saaf likha hota hai ki official PDF se milaan karein.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UA } from './fetch.js';
import { findDate } from './parse.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'scraper', 'cache', 'pdf-info.json');
const MAX_BYTES = 12 * 1024 * 1024;   // isse badi PDF nahi
const MAX_PAGES = 8;                  // shuru ke pages mein hi zaroori jaankari hoti hai
const MAX_NEW_PER_RUN = 200;          // har run mein zyada se zyada nayi PDFs
const PARSER_VERSION = 5;             // badalne par purani cache dobara parse hogi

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
    text += '\n';
  }
  await doc.destroy();
  return { text, pages: doc.numPages };
}

// ---------- Text se jaankari ----------
const DATE = String.raw`(\d{1,2}(?:st|nd|rd|th)?[\s./-]*(?:\d{1,2}|[A-Za-z]{3,9})[\s.,/-]*\d{2,4})`;
const flat = s => s.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n');
// Page number / "Contd." jaise kachre hatakar chhota tukda
const snip = (s, n = 260) => s
  .replace(/\bPage\s*\d+(\s*of\s*\d+)?\b|\(?contd\.?\)?/gi, ' ')
  .replace(/\s+/g, ' ').trim()
  .replace(/^[\s,;:.\-–)]+/, '') // leading punctuation hatao
  .slice(0, n).replace(/\s\S*$/, '') + (s.length > n ? '…' : '');
function dateAfter(t, re) {
  const m = t.match(new RegExp(re.source + String.raw`[^\n\d]{0,80}?` + DATE, 'i'));
  return m ? findDate(m[m.length - 1]) : null;
}
// Heading ke har maukе ko dekho; pehla woh lo jo `ok()` ko pass kare.
// Heading ke baad ":" / naya line / "-" ho tabhi wo heading maana jata hai (vaakya ke beech wala shabd nahi).
// Agle heading tak hi text lo — doosre section ka data mix nahi hoga.
const BROKEN_HINDI = /[िीुूेैोौ्]{2,}|[a-z][ऀ-ॿ]|[ऀ-ॿ][a-z]/i; // galat font se bigda Hindi
const NEXT_HEADING = /\n\s*(?:\d+\.\s*)?(?:essential|educational|eligibility|qualification|age\s*limit|application\s*fee|selection|how\s*to\s*apply|important\s*date|salary|pay|general\s*instructions?|note|disclaimer|अनिवार्य|आयु|शुल्क|चयन|वेतन|आवेदन)\b/i;
// Heading ke baad bache hue faaltu shabd hata do — ye heading ka hissa hote hain, content nahi
const HEADING_TAIL = /^(?:[,;]?\s*(?:and|&|\/)\s*)?(?:experience|eligibility|qualifications?|criteria|requirements?|conditions?|skills?|terms?\s*&?\s*conditions?)\s*/i;
const LEAD_JUNK = /^(?:namely|as\s+(?:follows|under|below|given\s+below)|are\s+as\s+(?:under|follows)|is\s+as\s+(?:under|follows)|mentioned\s+below|given\s+below|details?\s+(?:are|is)|should\s+be)\s*[:\-–.\s]*/i;
// Disclaimer / caveat / administrative text — ye actual content nahi hai, skip karo
const DISCLAIMER = /^(?:[,;]?\s*(?:and\s+(?:other\s+)?)?(?:eligibility|experience|necessary\s+documents?)\s+(?:requirements?|conditions?|etc\.?)[\s,.]*)?(?:shall\s+not|will\s+not|does\s+not|do\s+not|may\s+not|mere\s+(?:possession|fulfillment)|note\s*:|disclaimer|n\.?\s*b\b|failing\s+which|otherwise\s+they|their\s+(?:candidature|application)|canvassing?\s+in\s+any|the\s+(?:bank|corporation|company|organization)\s+reserves?|on\s+the\s+date\s+of\s+(?:document|certificate)\s+verification|proof\s+of\s+age|for\s+each\.\s*a\s+separate|a\s+separate\s+application|in\s+case\s+of\s+(?:your|their)\s+selection|(?:should|must)\s+be\s+enclosed|summarily\s+rejected)/i;

function section(t, re, n = 280, ok = () => true) {
  const g = new RegExp(re.source + String.raw`\s*(?:\([^)\n]{0,40}\))?\s*(?:[:\-–]|\n)`, 'gi');
  for (const m of t.matchAll(g)) {
    let rest = t.slice(m.index + m[0].length).replace(/^[\s:.\-–)]+/, '');
    // Heading ke trailing remnants hatao (e.g. "and experience, namely:")
    for (let i = 0; i < 4; i++) {
      const before = rest.length;
      rest = rest.replace(HEADING_TAIL, '').replace(/^[\s:,;.\-–)●•*&]+/, '');
      rest = rest.replace(LEAD_JUNK, '').replace(/^[\s:,;.\-–)●•*&]+/, '');
      if (rest.length === before) break;
    }
    // Disclaimer / caveat / administrative text reject karo
    if (DISCLAIMER.test(rest)) continue;
    const nextH = rest.search(NEXT_HEADING);
    if (nextH > 0) rest = rest.slice(0, nextH);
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
};

function cleanAmount(value) {
  const s = value.replace(/\s+/g, ' ').trim();
  if (/^(?:nil|no\s+fee)$/i.test(s) || /^exempt/i.test(s)) return 'Exempt / Nil';
  return s.replace(/^rs\.?/i, '₹').replace(/\s*\/-$/, '').replace(/\s+/g, ' ');
}

function extractFees(t) {
  const result = {};
  for (const [name, alias] of Object.entries(categoryAliases)) {
    const after = t.match(new RegExp(`${alias}[^\n;]{0,90}?(${amount})`, 'i'));
    const before = t.match(new RegExp(`(${amount})[^\n;]{0,90}?${alias}`, 'i'));
    const match = after || before;
    if (match) result[name] = cleanAmount(match[1]);
  }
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
  // Kul pad
  const posts = t.match(/(?:number\s*of\s*posts?|no\.?\s*of\s*posts?)\s*[:\-–=]?\s*(\d{1,5})/i)
    || t.match(/(?:total|कुल)\s*(?:no\.?\s*of\s*)?(?:number\s*of\s*)?(?:posts?|vacanc\w*|पद|रिक्तियाँ|रिक्तियां)\s*[:\-–=]?\s*(\d{1,5})/i)
    || t.match(/(\d{1,5})\s*(?:\(\s*[^)]{1,30}\)\s*)?(?:posts|vacancies|पद)\b/i);
  if (posts) { const n = +posts[1]; if (n > 0 && n < 100000) info.posts = n; }
  // Tareekhein
  info.lastDate = dateAfter(t, /(?:last|closing|end)\s*date(?:\s*(?:for|of)\s*(?:online\s*)?(?:submission|receipt|registration|applying|application)[^\n:]{0,40})?|अंतिम\s*(?:तिथि|तारीख)|till|up\s*to/);
  info.startDate = dateAfter(t, /(?:opening|start(?:ing)?|commencement)\s*(?:date)?(?:\s*(?:of|for)\s*(?:online\s*)?(?:application|registration|submission))?|आवेदन\s*प्रारंभ/);
  info.examDate = dateAfter(t, /(?:date\s*of\s*(?:written\s*)?(?:exam|examination|test)|(?:exam|cbt|written test)\s*date|परीक्षा\s*(?:की\s*)?तिथि)/);
  // Umar seema — zyada patterns se catch karo
  const age = t.match(/(?:age\s*(?:-\s*)?limit|age\s*(?:criteria|requirement|eligibility)|age|आयु\s*(?:सीमा)?)[^\n]{0,120}?(\d{2})\s*(?:years?|yrs?|वर्ष)?\s*(?:to|-|–|से)\s*(\d{2})\s*(?:years?|yrs?|वर्ष)/i);
  if (age && +age[1] >= 14 && +age[2] <= 70 && +age[1] < +age[2]) info.age = `${age[1]}–${age[2]}`;
  else {
    const max = t.match(/(?:maximum|upper|max\.?)\s*age(?:\s*-?\s*limit)?[^\d]{0,260}(\d{2})\s*(?:years?|yrs?)/i)
      || t.match(/(?:not\s*(?:more|exceed)\w*\s*than|below|upto|up\s*to)\s*(\d{2})\s*(?:years?|yrs?)/i)
      || t.match(/age[^\n]{0,60}?(?:should\s*(?:not|be)\s*(?:more|less|above|below|exceed)[^\d]{0,40}?)(\d{2})\s*(?:years?|yrs?)/i)
      || t.match(/(?:age\s*(?:as\s*on|on\s*date)[^\n]{0,80}?)(\d{2})\s*(?:years?|yrs?)/i);
    if (max && +max[1] >= 18 && +max[1] <= 70) info.age = `≤ ${max[1]}`;
    else {
      const min = t.match(/(?:minimum|lower|min\.?)\s*age(?:\s*-?\s*limit)?[^\d]{0,80}?(\d{2})\s*(?:years?|yrs?)/i);
      if (min && +min[1] >= 14 && +min[1] <= 45) info.age = `≥ ${min[1]}`;
    }
  }
  // Fees — zyada heading patterns
  const fee = section(t, /(?:application|examination|exam|registration|processing)\s*fee[s]?(?:\s*(?:\/|and)\s*(?:intimation|processing)\s*charges?)?|fee\s*(?:details?|structure|particulars)|आवेदन\s*शुल्क|परीक्षा\s*शुल्क|शुल्क\s*विवरण/i, 200,
    s => /(rs\.?|₹|inr)\s*\d|\d{2,4}\s*\/-|\bnil\b|exempt|no fee|free of cost|no\s*charges?|निःशुल्क|शून्य|छूट/i.test(s.slice(0, 140)));
  if (fee) info.fee = fee;
  if (!fee) {
    const feeInline = t.match(/(?:fee|charges?)\s*[:\-–]?\s*((?:rs\.?|₹|inr)\s*[\d,]+(?:\.\d+)?(?:\s*\/-)?)/i)
      || t.match(/(?:fee|charges?)\s*[:\-–]?\s*(nil|exempt(?:ed)?|no\s*fee|free)/i);
    if (feeInline) info.fee = cleanAmount(feeInline[1]);
  }
  const fees = extractFees(t);
  if (Object.keys(fees).length) info.fees = fees;
  // Fee last date
  info.feeLastDate = dateAfter(t, /(?:last\s*date\s*(?:for|of)\s*(?:fee|payment)|fee\s*(?:payment\s*)?(?:last|closing)\s*date)/);
  // Yogyata: degree/class jaise shabd shuru mein hone chahiye
  const QUAL_WORDS = /degree|graduat|diploma|\bb\.?\s?(?:e|tech|sc|a|com)\b|\bm\.?\s?(?:sc|tech|a|d|s|phil)\b|mbbs|ph\.?\s?d|10th|12th|matric|class\s*(?:x|xii|10|12)|\biti\b|post.?graduate|master'?s|bachelor'?s|engineer|उत्तीर्ण|स्नातक|डिग्री|डिप्लोमा|इंजीनियरिंग/i;
  // Qual reject patterns — ye content nahi hai, heading remnants / disclaimers hain
  const QUAL_REJECT = /^(?:etc\.|as\s+indicated|candidature|a\s+separate|for\s+each|shall\s+not|will\s+not|mere\s+|note\s*:|,\s*experience|on\s+the\s+date|proof\s+of|failing\s+which|otherwise|the\s+bank|canvass|summarily|in\s+case\s+of|should\s+be\s+enclosed|Monthly\s+Stipend|Consolidated\s+Pay\s+per|General\s+Co\s*nditions?)/i;
  const qualOk = s => QUAL_WORDS.test(s.slice(0, 150)) && !QUAL_REJECT.test(s.trim());
  info.qual = section(t, /(?:essential|educational|minimum|academic|required|desired|prescribed)\s*qualifications?(?:\s*(?:and|&|\/)?\s*(?:experience|eligibility))?|qualifications?\s*(?:and|&)\s*experience|eligibility\s*(?:criteria|conditions?|requirements?)|शैक्षिक\s*योग्यता|शैक्षणिक\s*अर्हता|न्यूनतम\s*योग्यता|पात्रता|अर्हता/i, 320, qualOk);
  if (!info.qual) info.qual = section(t, /(?:essential|eligibility|qualifications?)/i, 420, qualOk);
  if (!info.qual) info.qual = section(t, /(?:who\s*can\s*apply|eligible\s*candidates?)/i, 320, qualOk);
  // Vetan: asli rakam / pay level ho tabhi
  const pay = t.match(/(?:pay\s*(?:band|level|scale|matrix)|level\s*-?\s*\d{1,2}\s*(?:of|in)\s*(?:the\s*)?(?:7th\s*)?(?:cpc\s*)?pay\s*matrix|consolidated\s*(?:salary|remuneration|emoluments)|emoluments|remuneration|salary|वेतनमान|वेतन|मानदेय)[^\n]{0,180}/i);
  const payS = pay ? snip(pay[0], 160) : '';
  if (payS && /\d{4,}|level\s*-?\s*\d{1,2}\b|₹\s*\d|rs\.?\s*\d/i.test(payS.replace(/,/g, ''))) info.pay = payS;
  const categories = extractCategoryVacancies(t);
  if (Object.keys(categories).length) info.categories = categories;
  // Job/Role description
  info.description = section(t, /(?:job|role|post)\s*description|duties\s*(?:and|&)\s*responsibilities|scope\s*of\s*work|nature\s*of\s*(?:work|duties)|कार्य\s*(?:विवरण|का\s*स्वरूप)/i, 400,
    s => s.length >= 20 && !/^(the\s+candidate|as\s+per|will\s+be\s+notified)/i.test(s));
  // Chayan prakriya: test/interview jaise shabd hone chahiye
  info.selection = section(t, /(?:mode|method|scheme)\s*of\s*selection|selection\s*(?:process|procedure)|चयन\s*(?:प्रक्रिया|प्रणाली)/i, 220,
    s => /written|test|exam|interview|merit|skill|shortlist|cbt|परीक्षा|साक्षात्कार|मेरिट/i.test(s.slice(0, 120)) && !/^(will be|does not|a\. candidates)/i.test(s));
  // Aavedan ka tareeka
  if (/apply\s*online|online\s*application|online\s*mode|ऑनलाइन\s*आवेदन/i.test(t)) info.mode = 'online';
  else if (/walk[\s-]*in/i.test(t)) info.mode = 'walkin';
  else if (/by\s*(?:speed\s*)?post|offline|प्रारूप में/i.test(t)) info.mode = 'offline';
  for (const k of Object.keys(info)) if (info[k] == null) delete info[k];
  return info;
}

// ---------- Cache ke saath sab items ke liye ----------
export async function enrichWithPdf(items) {
  let cache = {};
  try { cache = JSON.parse(fs.readFileSync(CACHE, 'utf8')); } catch { /* pehli baar */ }
  const want = items.filter(i => i.isPdf && i.url && ['job', 'fair'].includes(i.kind));
  const todo = want.filter(i => !cache[i.url] || cache[i.url].parserVersion !== PARSER_VERSION).slice(0, MAX_NEW_PER_RUN);
  let ok = 0, scanned = 0, failed = 0;
  const work = async it => {
    try {
      const r = await fetch(it.url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(40000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const len = +r.headers.get('content-length') || 0;
      if (len > MAX_BYTES) throw new Error('too big');
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > MAX_BYTES || buf.slice(0, 5).toString() !== '%PDF-') throw new Error('not pdf');
      const { text, pages } = await pdfText(buf);
      if (text.replace(/\s/g, '').length < 200) { cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, scanned: true, pages }; scanned++; return; }
      cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, pages, ...extractInfo(text) }; ok++;
    } catch (e) {
      cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, error: String(e.message).slice(0, 80) }; failed++;
    }
  };
  // 4-4 karke (sites par load na pade)
  for (let i = 0; i < todo.length; i += 4) await Promise.all(todo.slice(i, i + 4).map(work));

  // Items mein jodo; jo jaankari source ne pehle se di hai wo nahi badlo
  const live = new Set(items.map(i => i.url));
  for (const it of want) {
    const c = cache[it.url]; if (!c || c.error) continue;
    if (c.scanned) { it.pdfScanned = true; continue; }
    const info = { ...c }; delete info.at; delete info.pages; delete info.parserVersion;
    if (Object.keys(info).length) it.pdfInfo = info;
    if (!it.vacancies && c.posts) it.vacancies = c.posts;
    if (!it.lastDate && c.lastDate && c.lastDate >= new Date().toISOString().slice(0, 10)) it.lastDate = c.lastDate;
    if (!it.qual && c.qual) it.qual = c.qual;
    if (!it.salary && c.pay) it.salary = c.pay;
    if (!it.fees && c.fees) it.fees = c.fees;
  }
  // Purane URL cache se hatao (file chhoti rahe)
  for (const u of Object.keys(cache)) if (!live.has(u) && Date.now() - cache[u].at > 30 * 864e5) delete cache[u];
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  fs.writeFileSync(CACHE, JSON.stringify(cache));
  console.log(`📄 PDF: ${ok} padhi, ${scanned} scan (text nahi), ${failed} fail, ${want.length - todo.length} cache se`);
}
