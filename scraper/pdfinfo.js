// Bharti ki notification PDF se mukhya jaankari nikaalna:
// kul pad, aavedan shuru / antim tithi, umar seema, fees, yogyata, vetan / pay level, chayan prakriya.
// Jaankari apne aap nikaali jaati hai — website par saaf likha hota hai ki official PDF se milaan karein.
import fs from 'node:fs';
import '../site/job-fields.js';
const fields = globalThis.RnJobFields;
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UA } from './fetch.js';
import { findDate } from './parse.js';
import { ocrPdf } from './gemini-ocr.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'scraper', 'cache', 'pdf-info.json');
const MAX_BYTES = 12 * 1024 * 1024;   // isse badi PDF nahi
const MAX_PAGES = 100;                // Vacancy/eligibility annexures can be near the end.
const MAX_NEW_PER_RUN = 200;          // har run mein zyada se zyada nayi PDFs
const PARSER_VERSION = 9;             // badalne par purani cache dobara parse hogi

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
const snip = (s, n = 260) => {
  const clean = s
    .replace(/\bPage\s*\d+(\s*of\s*\d+)?\b|\(?contd\.?\)?/gi, ' ')
    .replace(/\s+/g, ' ').trim()
    .replace(/^[\s,;:.\-–)]+/, '');
  if (clean.length <= n) return clean;
  const cut = clean.slice(0, n);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > n * 0.7 ? cut.slice(0, lastSpace) : cut) + '…';
};
function dateAfter(t, re) {
  const m = t.match(new RegExp(`(?:${re.source})` + String.raw`[^\n]{0,100}?` + DATE, 'i'));
  return m ? findDate(m[m.length - 1]) : null;
}
// Heading ke har maukе ko dekho; pehla woh lo jo `ok()` ko pass kare.
// Heading ke baad ":" / naya line / "-" ho tabhi wo heading maana jata hai (vaakya ke beech wala shabd nahi).
// Agle heading tak hi text lo — doosre section ka data mix nahi hoga.
const BROKEN_HINDI = /[िीुूेैोौ्]{2,}|[a-z][ऀ-ॿ]|[ऀ-ॿ][a-z]/i; // galat font se bigda Hindi
const NEXT_HEADING = /\n\s*(?:\d+\.\s*)?(?:essential|educational|eligibility|qualification|age\s*limit|application\s*fee|selection|how\s*to\s*apply|important\s*date|salary|pay|emoluments?|remuneration|stipend|general\s*instructions?|note|disclaimer|the\s*last\s*date|closing\s*date|अनिवार्य|आयु|शुल्क|चयन|वेतन|आवेदन)|\n\s*₹\s*[\d,]/i;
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

// ---------- Location extraction ----------
const INDIAN_CITIES = /\b(?:New\s*Delhi|Delhi|Mumbai|Kolkata|Chennai|Bangalore|Bengaluru|Hyderabad|Ahmedabad|Pune|Jaipur|Lucknow|Kanpur|Nagpur|Indore|Thane|Bhopal|Visakhapatnam|Pimpri|Patna|Vadodara|Ghaziabad|Ludhiana|Agra|Nashik|Faridabad|Meerut|Rajkot|Varanasi|Srinagar|Aurangabad|Dhanbad|Amritsar|Allahabad|Ranchi|Howrah|Coimbatore|Jabalpur|Gwalior|Vijayawada|Jodhpur|Madurai|Raipur|Kota|Chandigarh|Guwahati|Solapur|Hubli|Tiruchirappalli|Bareilly|Moradabad|Mysore|Mysuru|Tiruppur|Gurgaon|Gurugram|Aligarh|Jalandhar|Bhubaneswar|Salem|Warangal|Guntur|Bhiwandi|Saharanpur|Gorakhpur|Bikaner|Amravati|Noida|Jamshedpur|Bhilai|Cuttack|Firozabad|Kochi|Nellore|Bhavnagar|Dehradun|Durgapur|Asansol|Rourkela|Nanded|Kolhapur|Ajmer|Akola|Gulbarga|Latur|Dhule|Muzaffarnagar|Patiala|Tumkur|Rohtak|Panipat|Darbhanga|Muzaffarpur|Mathura|Shimla|Imphal|Shillong|Aizawl|Kohima|Itanagar|Gangtok|Agartala|Silvassa|Daman|Kavaratti|Port\s*Blair|Pondicherry|Puducherry|Thiruvananthapuram|Vijayanagaram|Tirupati|Navi\s*Mumbai|Greater\s*Noida|Mohali|Panchkula|Jammu|Surat|Udaipur|Mangalore|Mangaluru|Calicut|Kozhikode|Thrissur|Ernakulam|Karnal|Hisar|Sikar|Bhilwara|Alwar|Bharatpur|Tonk|Haldwani|Haridwar|Roorkee|Muzzafarpur|Siliguri|Bilaspur|Korba|Rewa|Satna|Ujjain|Dewas|Sagar)\b/i;
const INDIAN_STATES = /\b(?:Andhra\s*Pradesh|Arunachal\s*Pradesh|Assam|Bihar|Chhattisgarh|Goa|Gujarat|Haryana|Himachal\s*Pradesh|Jharkhand|Karnataka|Kerala|Madhya\s*Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Punjab|Rajasthan|Sikkim|Tamil\s*Nadu|Telangana|Tripura|Uttar\s*Pradesh|Uttarakhand|West\s*Bengal|Jammu\s*(?:&|and)\s*Kashmir|Ladakh)\b/i;
function extractLocation(t) {
  const placeMatch = t.match(/(?:place\s*of\s*(?:posting|duty|work)|(?:job|work)\s*location|posted\s*(?:at|in|to))\s*[:\-–]?\s*([A-Z][a-zA-Z\s,]+?)(?:\.|,\s*[A-Z]|\n|\s*\d{6})/i);
  if (placeMatch) {
    const loc = placeMatch[1].trim();
    const cityM = loc.match(INDIAN_CITIES);
    if (cityM) return cityM[0].trim();
    const stateM = loc.match(INDIAN_STATES);
    if (stateM) return stateM[0].trim();
    if (loc.length >= 3 && loc.length <= 40) return loc;
  }
  return null;
}
function toTitleCase(s) {
  return s.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

// ---------- Advanced post name extraction from PDF ----------
// Boilerplate jo post name ke saath chipak kar aata hai
const POST_BOILERPLATE = /\b(?:applications?\s+(?:are|is)\s+(?:invited|sought|called)|recruitment\s+(?:of|for|to)|advertisement\s+(?:no|for)|advt\.?\s*(?:no|for)|notification\s+(?:no|for)|engagement\s+of|empanelment\s+of|filling\s+(?:up\s+)?(?:of\s+)?(?:the\s+)?(?:\d+\s+)?(?:posts?\s+of|vacanc))\s*/ig;
const POST_TAIL_JUNK = /\s*(?:,?\s*(?:department|dept\.?)\s+of\s+[^\n,]{3,60}(?:,\s*[^\n,]{3,40})?|in\s+the\s+(?:pay\s+(?:band|level|scale|matrix)|level|grade)|(?:on|for)\s+(?:purely\s+)?(?:temporary|contractual|regular|permanent|deputation|contract|ad[\s-]*hoc|project|fixed\s*term)\s+basis|(?:through|by)\s+(?:direct\s+)?recruitment|under\s+(?:the\s+)?(?:scheme|project|department|ministry|office)|for\s+(?:a\s+)?period\s+of|on\s+(?:consolidated|fixed)\s+(?:salary|pay|remuneration)|against\s+(?:the\s+)?(?:sanctioned|vacant|temporary)|(?:purely|initially)\s+on\s+(?:temporary|contract))\b.*/ig;
const POST_PREFIX_JUNK = /^(?:the\s+post\s+of|post\s+of|posts?\s*[:\-–]\s*|name\s+of\s+(?:the\s+)?posts?\s*[:\-–]?\s*|designation\s*[:\-–]?\s*|vacancy\s+(?:for|in)\s*[:\-–]?\s*)\s*/i;

function extractPostName(t) {
  const names = [];
  // Pattern 1: "Name of Post(s):" or "Designation:" heading
  const headingRe = /(?:name\s+of\s+(?:the\s+)?posts?\s*|designation\s*|post\s*name\s*|posts?\s+advertised\s*)[:\-–]\s*([^\n]{5,200})/gi;
  for (const m of t.matchAll(headingRe)) {
    const raw = m[1].replace(POST_TAIL_JUNK, '').replace(/\s*\(\s*\d+\s*(?:posts?|vacanc\w*)?\s*\)/gi, '').replace(/\s*[-–]\s*\d+\s*(?:posts?|vacanc\w*)/gi, '').trim();
    if (raw.length >= 3 && raw.length <= 150 && !/^\d+$/.test(raw)) names.push(fields.postName(cleanField(raw)));
  }
  if (names.some(Boolean)) return [...new Set(names.filter(Boolean))];

  // Pattern 2: "post of Senior Manager" / "appointment to the post of X"
  const postOfRe = /(?:(?:appointment|recruitment|selection)\s+(?:to|for)\s+)?(?:the\s+)?posts?\s+of\s+([A-Z][^\n]{3,150}?)(?:\s+in\s+the\s+(?:pay|grade|level)|(?:\s+on|\s+for)\s+(?:purely\s+)?(?:contract|temporary|regular|deputation)|[\s,]*\d{1,5}\s*(?:posts?|vacanc)|[.(\n])/gi;
  for (const m of t.matchAll(postOfRe)) {
    const raw = m[1].replace(POST_TAIL_JUNK, '').replace(/\s*\(\s*\d+\s*(?:posts?|vacanc\w*)?\s*\)/gi, '').trim();
    if (raw.length >= 3 && raw.length <= 120 && !/^\d+$/.test(raw)) names.push(fields.postName(cleanField(raw)));
  }
  if (names.some(Boolean)) return [...new Set(names.filter(Boolean))];

  // Pattern 3: "Applications are invited for the [temporary] post of X"
  const invitedRe = /(?:applications?\s+(?:are|is)\s+(?:invited|sought|called)\s+(?:for|from)[^\n]{0,80}?(?:posts?\s+of|following\s+posts?)\s*[:\-–]?\s*)([A-Z][^\n]{3,150}?)(?:\s+in\s+the\s+(?:pay|grade|level)|(?:\s+on|\s+for)\s+(?:purely\s+)?(?:contract|temporary|regular|deputation)|[.(\n])/gi;
  for (const m of t.matchAll(invitedRe)) {
    const raw = m[1].replace(POST_TAIL_JUNK, '').trim();
    if (raw.length >= 3 && raw.length <= 120) names.push(fields.postName(cleanField(raw)));
  }
  if (names.some(Boolean)) return [...new Set(names.filter(Boolean))];

  return null;
}

// ---------- Multi-post table parsing (BECIL, ICSIL, etc.) ----------
// Notifications with S.No | Post | Qualification | Vacancies | Salary
function extractPostDetails(t) {
  const details = [];
  // Pattern: S.No/Sl.No table followed by rows like "1. Senior Manager ... 05 posts"
  // or numbered list: "1. Post Name\nQualification: ...\nVacancies: ..."
  const numberedRe = /(?:^|\n)\s*(?:(?:s\.?\s*no\.?|sl\.?\s*no\.?|sr\.?\s*no\.?)\s*\.?\s*)?(\d{1,2})\s*[.):\-–\s]+\s*([A-Z][A-Za-z\s\/&,.()\-–]+?)(?:\s*[-–:]\s*(\d{1,4})\s*(?:posts?|vacanc\w*|nos?\b)|\s*\((\d{1,4})\s*(?:posts?|vacanc\w*)?\)|\s*[-–]\s*(\d{1,4})\s*nos?\b|\s{2,}(\d{1,4})\s{2,})/gi;
  for (const m of t.matchAll(numberedRe)) {
    // Bare numbers in numbered instructions are not vacancy counts. Require a
    // nearby vacancy-table heading when there is no explicit posts/vacancies unit.
    if (m[6] && !/(?:name\s+of\s+(?:the\s+)?post|designation|post\s*name)[\s\S]{0,600}(?:vacanc|no\.?\s*of\s*post)/i.test(t.slice(Math.max(0, m.index - 800), m.index))) continue;
    const name = m[2].replace(POST_TAIL_JUNK, '').replace(/\s+/g, ' ').trim();
    const vac = +(m[3] || m[4] || m[5] || m[6]);
    if (name.length >= 3 && name.length <= 120 && vac > 0 && vac < 10000) {
      if (fields.postName(name)) details.push({ name: fields.postName(name), vacancies: vac });
    }
  }

  // Pattern: Tabular "Post | Qualification | No | Pay" with numbers in columns
  if (!details.length) {
    const rows = t.split('\n');
    let tableStart = -1;
    for (let i = 0; i < rows.length; i++) {
      if (/(?:s\.?\s*no|sl\.?\s*no|name\s+of\s+(?:the\s+)?post|designation|post\s*name)/i.test(rows[i]) &&
          /(?:qualif|vacanc|no\.?\s*of\s*post|pay|salary|stipend|emolument|remunerat)/i.test(rows[i])) {
        tableStart = i + 1;
        break;
      }
    }
    if (tableStart > 0) {
      for (let i = tableStart; i < Math.min(tableStart + 50, rows.length); i++) {
        const row = rows[i].trim();
        if (!row || row.length < 5) continue;
        if (/^(?:total|note|important|general|how\s*to|selection|application\s*fee|eligibility)/i.test(row)) break;
        const postMatch = row.match(/^\s*\d{1,2}\s*[.):\-–\s]+\s*([A-Z][A-Za-z\s\/&,.()\-–]+?)(?:\s{2,}|\t)/);
        if (postMatch) {
          const name = postMatch[1].replace(POST_TAIL_JUNK, '').trim();
          const vacMatch = row.match(/\b(\d{1,4})\s*(?:posts?|vacanc\w*|nos?\b)/i) || row.match(/(?:^|\s)(\d{1,3})(?:\s|$)/g);
          const payMatch = row.match(/(?:₹|rs\.?|inr)\s*[\d,]+(?:\.\d+)?(?:\s*(?:to|–|-)\s*(?:₹|rs\.?|inr)?\s*[\d,]+)?(?:\s*(?:per\s+month|p\.?\s*m\.?|per\s+annum|p\.?\s*a\.?))?/i);
          if (fields.postName(name)) {
            const entry = { name: cleanField(name) };
            if (vacMatch) {
              const v = typeof vacMatch === 'string' ? +vacMatch : (vacMatch[1] ? +vacMatch[1] : null);
              if (v && v > 0 && v < 10000) entry.vacancies = v;
            }
            if (payMatch) entry.pay = cleanField(payMatch[0]);
            details.push(entry);
          }
        }
      }
    }
  }

  // Per-post qual/pay extraction — same line (table) or nearby text
  for (const d of details) {
    const nameEsc = d.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Same-line extraction (table style: "1. DEO  12  Graduation  ₹22,000")
    const sameLine = t.match(new RegExp(nameEsc + String.raw`[^\n]{0,300}`, 'i'));
    if (sameLine) {
      const rest = sameLine[0].slice(d.name.length);
      if (!d.qual) {
        const qInline = rest.match(/(?:degree|graduat\w*|diploma|\bb\.?\s?(?:e|tech|sc|a|com)\b|\bm\.?\s?(?:sc|tech|a|d|s|ca)\b|12th|10th|10\+2|matric\w*|post.?graduat\w*|master|bachelor|mbbs|ph\.?\s?d|engineer\w*|\biti\b)[^\n₹]{0,150}/i);
        if (qInline) d.qual = cleanField(snip(qInline[0], 150));
      }
      if (!d.pay) {
        const pInline = rest.match(/(?:₹|rs\.?|inr)\s*[\d,]+(?:\.\d+)?(?:\s*\/-)?(?:\s*(?:per\s+month|p\.?\s*m\.?|per\s+annum|p\.?\s*a\.?))?/i);
        if (pInline) d.pay = cleanField(pInline[0]);
      }
    }
    // Multi-line: qual/pay on next lines
    const afterPost = t.match(new RegExp(nameEsc + String.raw`[^\n]*\n([\s\S]{0,500})`, 'i'));
    if (afterPost) {
      const chunk = afterPost[1];
      if (!d.qual) {
        const qualMatch = chunk.match(/(?:qualif\w*|eligib\w*)\s*[:\-–]\s*([^\n]{10,200})/i);
        if (qualMatch) {
          const q = cleanField(snip(qualMatch[1], 150));
          if (q.length >= 10 && /degree|graduat|diploma|\bb\.?\s?(?:e|tech|sc|a|com)\b|\bm\.?\s?(?:sc|tech|a|d)\b|12th|10th|matric/i.test(q)) {
            d.qual = q;
          }
        }
      }
      if (!d.pay) {
        const payMatch = chunk.match(/(?:pay|salary|stipend|remunerat\w*|emolument\w*)\s*[:\-–]\s*([^\n]{5,160})/i);
        if (payMatch && /\d{4,}|₹|rs\.?/i.test(payMatch[1])) d.pay = cleanField(snip(payMatch[1], 160));
      }
    }
  }

  return details.length >= 2 ? details : null;
}

// ---------- Clean extracted field text ----------
function cleanField(s) {
  if (!s) return '';
  let r = s
    .replace(/\s+/g, ' ')
    .replace(/^[\s,;:.\-–)●•*&]+/, '')
    .replace(/[\s,;:.\-–(●•*&]+$/, '')
    .trim();
  if (r.length < 3) return '';
  r = r.charAt(0).toUpperCase() + r.slice(1);
  return r;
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
  'All other categories': String.raw`all\s+other\s+categories`,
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

function educationSections(t) {
  const values = [];
  const heading = /(?:^|\n)\s*(?:[A-Z0-9]+[.)]\s*)?(?:(?:essential|educational|education|minimum|required|academic|prescribed)\s+)?qualifications?(?:\s*(?:&|and)\s*(?:age|experience))?\s*(?::|\n)/gi;
  for (const m of t.matchAll(heading)) {
    let chunk = t.slice(m.index + m[0].length, m.index + m[0].length + 1800);
    const stop = chunk.search(/\n\s*(?:[A-Z0-9]+[.)]\s*)?(?:experience\s*:|desirable\s*:|job responsibilities|roles?\s*(?:&|and)\s*responsibilities|skill required|how to apply|maximum age|age limit|application fee|application deadline|important dates?|last date|selection process|general (?:terms|instructions))/i);
    if (stop >= 0) chunk = chunk.slice(0, stop);
    const value = fields.qualification(chunk);
    if (value && !values.includes(value)) values.push(value);
  }
  return values;
}

export function extractInfo(raw) {
  const rawNorm = raw.replace(/\r\n/g, '\n');
  const t = flat(rawNorm);
  const info = {};
  // Kul pad — "Number of Vacancies", "No. of Posts", "Total Posts" sab match karo
  const posts = t.match(/(?:number\s*of\s*(?:posts?|vacanc\w*)|no\.?\s*of\s*(?:posts?|vacanc\w*))\s*[:\-–=]?\s*(\d{1,5})/i)
    || t.match(/(?:total|कुल)\s*(?:no\.?\s*of\s*)?(?:number\s*of\s*)?(?:posts?|vacanc\w*|पद|रिक्तियाँ|रिक्तियां)\s*[:\-–=]?\s*(\d{1,5})/i)
    || t.match(/(\d{1,5})\s*(?:\(\s*[^)]{1,30}\)\s*)?(?:posts|vacancies|पद)\b/i);
  if (posts) { const n = +(posts[1] || posts[2]); if (n > 0 && n < 100000) info.posts = n; }
  // Single-post (deputation) notifications: "01 post of Director", "02 posts of Chief Engineer",
  // "(01 post)". Sirf jab upar koi count na mila ho; reservation sub-count (against/earmarked) chhodo.
  if (!info.posts) {
    for (const m of t.matchAll(/(\d{1,4})\s*posts?\s+of\s+[A-Z]/gi)) {
      if (/(?:against|earmarked|reserved|horizontal|backlog|carried\s*forward)\s+\S{0,15}$/i.test(t.slice(Math.max(0, m.index - 30), m.index))) continue;
      const n = +m[1]; if (n > 0 && n < 10000) { info.posts = n; break; }
    }
    if (!info.posts) {
      const p = t.match(/\(\s*0*(\d{1,4})\s*posts?\s*\)/i);
      if (p && +p[1] > 0 && +p[1] < 10000) info.posts = +p[1];
    }
  }
  // Tareekhein — direct match first, then dateAfter as fallback
  const ldDirect = t.match(/(?:last|closing|end)\s*date[^\n]{0,80}?(\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4})/i)
    || t.match(/(?:last|closing|end)\s*date[^\n]{0,80}?(\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4})/i)
    || t.match(/(?:अंतिम\s*(?:तिथि|तारीख))[^\n]{0,60}?(\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4})/i);
  info.lastDate = ldDirect ? findDate(ldDirect[1]) : dateAfter(t, /(?:last|closing|end)\s*date(?:\s*(?:for|of)\s*(?:online\s*)?(?:submission|receipt|registration|applying|application)[^\n:]{0,40}?)?|अंतिम\s*(?:तिथि|तारीख)|till|up\s*to/);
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
  const genderAge = /maximum\s*age\s*limit\s*for\s*(male|female)\s*candidates?\s*[:\-]?\s*(\d{2})\s*years/gi;
  const ages = Object.fromEntries([...t.matchAll(genderAge)].map(m => [m[1].toLowerCase(), +m[2]]));
  if (ages.male && ages.female) info.age = `Male: ≤ ${ages.male}; Female: ≤ ${ages.female}`;
  // Fees — zyada heading patterns
  const fee = section(t, /(?:application|examination|exam|registration|processing)\s*fee[s]?(?:\s*(?:\/|and)\s*(?:intimation|processing)\s*charges?)?|fee\s*(?:details?|structure|particulars)|आवेदन\s*शुल्क|परीक्षा\s*शुल्क|शुल्क\s*विवरण/i, 200,
    s => /(rs\.?|₹|inr)\s*\d|\d{2,4}\s*\/-|\bnil\b|exempt|no fee|free of cost|no\s*charges?|निःशुल्क|शून्य|छूट/i.test(s.slice(0, 140)));
  if (fee) info.fee = fee;
  if (!fee) {
    const feeInline = t.match(/(?:fee|charges?)\s*[:\-–]?\s*((?:rs\.?|₹|inr)\s*[\d,]+(?:\.\d+)?(?:\s*\/-)?)/i)
      || t.match(/(?:fee|charges?)\s*[:\-–]?\s*(nil|exempt(?:ed)?|no\s*fee|free)/i);
    if (feeInline) info.fee = cleanAmount(feeInline[1]);
  }
  const feeBlocks = [...t.matchAll(/(?:application|examination|registration|processing)\s*fee[^\n]*(?:\n(?!\s*(?:salary|pay|qualification|selection|age limit))[^\n]*){0,10}/gi)].map(m => m[0]).join('\n');
  const fees = extractFees(feeBlocks);
  if (Object.keys(fees).length) info.fees = fees;
  // Fee last date
  info.feeLastDate = dateAfter(t, /(?:last\s*date\s*(?:for|of)\s*(?:fee|payment)|fee\s*(?:payment\s*)?(?:last|closing)\s*date)/);
  // Yogyata: degree/class jaise shabd shuru mein hone chahiye
  const QUAL_WORDS = /degree|graduat|diploma|\bb\.?\s?(?:e|tech|sc|a|com)\b|\bm\.?\s?(?:sc|tech|a|d|s|phil)\b|mbbs|ph\.?\s?d|10th|12th|matric|class\s*(?:x|xii|10|12)|\biti\b|post.?graduate|master'?s|bachelor'?s|engineer|उत्तीर्ण|स्नातक|डिग्री|डिप्लोमा|इंजीनियरिंग/i;
  // Qual reject patterns — ye content nahi hai, heading remnants / disclaimers hain
  const QUAL_REJECT = /^(?:etc\.|as\s+indicated|candidature|a\s+separate|for\s+each|shall\s+not|will\s+not|mere\s+|note\s*:|,\s*experience|on\s+the\s+date|proof\s+of|failing\s+which|otherwise|the\s+bank|canvass|summarily|in\s+case\s+of|should\s+be\s+enclosed|Monthly\s+Stipend|Consolidated\s+Pay\s+per|General\s+Co\s*nditions?)/i;
  const qualOk = s => Boolean(fields.qualification(s)) && !QUAL_REJECT.test(s.trim());
  info.qual = section(t, /(?:essential|educational|minimum|academic|required|desired|prescribed)\s*qualifications?(?:\s*(?:and|&|\/)?\s*(?:experience|eligibility))?|qualifications?\s*(?:and|&)\s*experience|eligibility\s*(?:criteria|conditions?|requirements?)|शैक्षिक\s*योग्यता|शैक्षणिक\s*अर्हता|न्यूनतम\s*योग्यता|पात्रता|अर्हता/i, 320, qualOk);
  if (!info.qual) info.qual = section(t, /(?:essential|eligibility|qualifications?)/i, 420, qualOk);
  if (!info.qual) info.qual = section(t, /(?:who\s*can\s*apply|eligible\s*candidates?)/i, 320, qualOk);
  if (!info.qual) info.qual = section(t, /(?:education\s+)?qualifications?(?:\s*(?:&|and)\s*age)?/i, 420, qualOk);
  const education = educationSections(t);
  if (education.length) info.qual = education[0];
  // Vetan: asli rakam / pay level ho tabhi — ₹1,00,000 format bhi match karo
  const pay = t.match(/(?:pay\s*(?:band|level|scale|matrix)|level\s*-?\s*\d{1,2}\s*(?:of|in)\s*(?:the\s*)?(?:7th\s*)?(?:cpc\s*)?pay\s*matrix|consolidated\s*(?:salary|remuneration|emoluments|pay)|emoluments|remuneration|salary|stipend|वेतनमान|वेतन|मानदेय)\s*[:\-–]?\s*[^\n]{0,200}/i)
    || t.match(/(₹\s*[\d,]+(?:\.\d+)?\s*(?:per\s+month|p\.?\s*m\.?|per\s+annum|p\.?\s*a\.?)?\s*(?:to|–|-)\s*₹\s*[\d,]+(?:\.\d+)?[^\n]{0,60})/i);
  const payS = pay ? snip(pay[0], 200) : '';
  if (payS && /\d{4,}|level\s*-?\s*\d{1,2}\b|₹\s*\d|rs\.?\s*\d/i.test(payS.replace(/,/g, ''))) info.pay = payS;
  const categories = extractCategoryVacancies(t);
  if (Object.keys(categories).length) info.categories = categories;
  // Job/Role description
  info.description = section(t, /(?:job|role|post)\s*description|duties\s*(?:and|&)\s*responsibilities|scope\s*of\s*work|nature\s*of\s*(?:work|duties)|कार्य\s*(?:विवरण|का\s*स्वरूप)/i, 400,
    s => s.length >= 20 && !/^(the\s+candidate|as\s+per|will\s+be\s+notified)/i.test(s));
  // Chayan prakriya: test/interview jaise shabd hone chahiye
  info.selection = section(t, /(?:mode|method|scheme)\s*of\s*selection|selection\s*(?:process|procedure)|चयन\s*(?:प्रक्रिया|प्रणाली)/i, 220,
    s => /written|test|exam|interview|merit|skill|shortlist|cbt|परीक्षा|साक्षात्कार|मेरिट/i.test(s.slice(0, 120)) && !/^(will be|does not|a\. candidates)/i.test(s));
  // Multi-post details (BECIL/ICSIL style with individual qual/salary/vacancies)
  // rawNorm preserves double spaces needed for table column detection
  const postDetails = extractPostDetails(rawNorm);
  if (postDetails) {
    info.postDetails = postDetails;
    info.postName = postDetails.map(d => d.name).join(', ');
  }
  // Post name(s) from PDF — actual role name, not department
  if (!info.postName) {
    const postNames = extractPostName(t);
    if (postNames && postNames.length) {
      info.postName = postNames.length === 1 ? postNames[0] : postNames.join(', ');
    }
  }
  // Location
  info.location = extractLocation(t);
  // Aavedan ka tareeka
  const how = t.match(/how\s*to\s*apply\s*[:\-]?([\s\S]{0,900})/i)?.[1] || '';
  if (/(?:online\s+(?:google\s+)?form|online\s*application|apply\s*online|ऑनलाइन\s*आवेदन)/i.test(how)
    || /(?:applications?[^\n]{0,100}online\s*mode|online\s*applications?|apply\s*online|ऑनलाइन\s*आवेदन)/i.test(t)) info.mode = 'online';
  else if (/(?:submit|send|forward|email|e-mail)[\s\S]{0,400}[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(how)) info.mode = 'email';
  else if (/(?:applications?[\s\S]{0,80}(?:by\s*(?:speed\s*)?post|offline)|send[\s\S]{0,80}hard\s*cop|प्रारूप में)/i.test(how || t)) info.mode = 'offline';
  else if (/walk[\s-]*in\s*(?:interview)?/i.test(t)) info.mode = 'walkin';
  // Clean all text fields — no dirty text, first letter capital
  for (const k of ['qual', 'fee', 'pay', 'description', 'selection']) {
    if (info[k]) info[k] = cleanField(info[k]);
  }
  for (const k of Object.keys(info)) if (info[k] == null || info[k] === '') delete info[k];
  return fields.pdfInfo(info);
}

// ---------- Cache ke saath sab items ke liye ----------
export async function enrichWithPdf(items, { maxNew = MAX_NEW_PER_RUN, concurrency = 4 } = {}) {
  let cache = {};
  try { cache = JSON.parse(fs.readFileSync(CACHE, 'utf8')); } catch { /* pehli baar */ }
  const want = items.filter(i => (i.isPdf || /\/api\/v\d+\/files\/download\/\d+/i.test(i.url || '')) && i.url && ['job', 'fair'].includes(i.kind));
  const todo = [...new Map(want.filter(i => !cache[i.url] || cache[i.url].parserVersion !== PARSER_VERSION
    || (cache[i.url].error && Date.now() - cache[i.url].at > 864e5)).map(i => [i.url, i])).values()].slice(0, maxNew);
  let ok = 0, scanned = 0, failed = 0, ocrOk = 0;
  const work = async it => {
    try {
      const r = await fetch(it.url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(40000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const len = +r.headers.get('content-length') || 0;
      if (len > MAX_BYTES) throw new Error('too big');
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > MAX_BYTES || buf.slice(0, 5).toString() !== '%PDF-') throw new Error('not pdf');
      const { text, pages } = await pdfText(buf);
      if (text.replace(/\s/g, '').length < 200) {
        // Scanned/image PDF — Gemini se RAW text nikaalkar wahi deterministic parser mein daalo.
        const ocr = await ocrPdf(buf);
        if (ocr && ocr.replace(/\s/g, '').length >= 200) {
          cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, pages, ocr: true, ...extractInfo(ocr) }; ocrOk++; return;
        }
        cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, scanned: true, pages }; scanned++; return;
      }
      cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, pages, ...extractInfo(text) }; ok++;
    } catch (e) {
      cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, error: String(e.message).slice(0, 80) }; failed++;
    }
  };
  // 4-4 karke (sites par load na pade)
  for (let i = 0; i < todo.length; i += concurrency) await Promise.all(todo.slice(i, i + concurrency).map(work));

  // Items mein jodo; jo jaankari source ne pehle se di hai wo nahi badlo
  const live = new Set(items.map(i => i.url));
  for (const it of want) {
    // Clear values promoted by the previous PDF parser before merging the new
    // result. Otherwise a corrected extraction cannot replace a stale value.
    const previous = it.pdfInfo;
    if (previous) {
      if (it.qual === previous.qual) delete it.qual;
      if (it.salary === previous.pay) delete it.salary;
      if (it.vacancies === previous.posts) delete it.vacancies;
      if (it.lastDate === previous.lastDate) delete it.lastDate;
      if (JSON.stringify(it.fees) === JSON.stringify(previous.fees)) delete it.fees;
      delete it.pdfInfo;
    }
    const c = cache[it.url];
    if (!c || c.error) { it.pdfReadStatus = 'unavailable'; continue; }
    if (c.scanned) { it.pdfScanned = true; it.pdfReadStatus = 'scanned'; continue; }
    it.pdfReadStatus = c.ocr ? 'ocr' : 'read';
    const info = fields.pdfInfo(c); delete info.at; delete info.pages; delete info.parserVersion;
    if (Object.keys(info).length) it.pdfInfo = info;
    if (!it.vacancies && c.posts) it.vacancies = c.posts;
    if (!it.lastDate && c.lastDate && c.lastDate >= new Date().toISOString().slice(0, 10)) it.lastDate = c.lastDate;
    if (!it.qual && info.qual) it.qual = info.qual;
    if (!it.salary && info.pay) it.salary = info.pay;
    if (!it.fees && info.fees) it.fees = info.fees;
  }
  // Purane URL cache se hatao (file chhoti rahe)
  for (const u of Object.keys(cache)) if (!live.has(u) && Date.now() - cache[u].at > 30 * 864e5) delete cache[u];
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  // Windows par file kabhi (antivirus/lock se) thodi der busy ho sakti hai — atomic write + retry.
  const payload = JSON.stringify(cache);
  for (let i = 0; ; i++) {
    try { fs.writeFileSync(CACHE + '.tmp', payload); fs.renameSync(CACHE + '.tmp', CACHE); break; }
    catch (e) { if (i >= 5) throw e; await new Promise(r => setTimeout(r, 300 * (i + 1))); }
  }
  console.log(`📄 PDF: ${ok} padhi, ${ocrOk} OCR (Gemini), ${scanned} scan (text nahi), ${failed} fail, ${want.length - todo.length} cache se`);
  return { parsed: ok, ocr: ocrOk, scanned, failed, attempted: todo.length, total: want.length };
}
