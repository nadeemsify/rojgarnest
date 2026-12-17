import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {runSourceBatch} from './source-batch.js';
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
const PARSER_VERSION = 6;

// OCR confuses category labels and currency in these tables. Use the reviewed
// transcription only for an exact byte match, never by employer or filename.
const reviewed = {
  '211894cac88650781256df108509252a5539eb5831b6c31cec8922fae0e192cc': {"mode":"email","applyEmail":"bhaskar.deka@hy.iitr.ac.in","howToApply":"The notice requests an application with a detailed CV and certificates by 3 pm. Email, post and submission at interview are listed."},
  'ac86195da8c5d9d6c7ecbd12dace917c08a1d9bfa711aa185682a8f1dceacb85': {"mode":"email","applyEmail":"ram.pasupuleti@ar.iitr.ac.in","howToApply":"The email application should include the CV, experience details and attested certificates by 5 pm."},
  'e64d2d729333d1c2c82d3c0f12f00114ccfb9b259526d71931a3db0e591cbbc6': {"mode":"email","applyEmail":"umesh.sharma@ce.iitr.ac.in","howToApply":"The notice requests a CV, degree and experience certificates and the documents listed for interview."},
  'da2b69e25425eeb2290f8dc048828bf8a0e800090a2e4563fc42660f006bd3f4': {"mode":"email","applyEmail":"Coordinator@nch.iitr.ac.in","howToApply":"The notice specifies a CV and attested copies of degree and experience certificates. The cut-off is 3:30 pm."},
  '0f181fa34047fa45175105317662d8f4576d679aa35867aed24002d7fbe04af1': {"mode":"email","applyEmail":"mks@hs.iitr.ac.in","howToApply":"The email application should include a CV, degree and experience certificates by 11:59 pm."},
  '5549a5f04289ecc453f4e9e105ddee515c96ee636b099e45a78b0d8a8fa47671': {"mode":"email","applyEmail":"himanshu.jain@hre.iitr.ac.in","howToApply":"The notice requests a CV, degree and experience certificates by 5 pm."},
  'ab5b2bf287e51f9d0a413d5ff2620f4e0dc4f5e177fefec2d18c8bbbba4a9197': {"mode":"email","applyEmail":"pranawat@pu.ac.in","howToApply":"The department accepts applications by post or email. Include your email address and phone number in the biodata."},
  '90f83f9b4f6828bb431303397eebd214494fa6caea65f9c70a11afccdcb1f2d3': {"mode":"email","applyEmail":"himanshu.jain@hre.iitr.ac.in","howToApply":"The notice allows email, post or submission at interview. Include a detailed CV, experience and attested certificates. The stated cut-off is 5 pm."},
  'd7799017260d3044e3bc92cfc267c1ba77a81cc838728cac337cb16eba029b9d': {"mode":"email","applyEmail":"drvinodk@bhu.ac.in","howToApply":"Email or post the application with personal details, educational history, self-attested marksheets and certificates, and experience details within 21 days of advertisement."},
  'a33fb57b365a018fbf236e9e8481bf44d58429fd6bece17b18c05eb4eb665564': {"mode":"email","applyEmail":"prince.tiwari@bt.iitr.ac.in","howToApply":"The investigator requests a plain-paper application, detailed CV, experience and attested copies of degree and experience certificates."},
  '865d1b955d5ada5bec9672a89d12c74bd23085454cbbb6f62e14793853d88506': {"mode":"email","applyEmail":"skshrivastava.phe@iitbhu.ac.in","howToApply":"The investigator requests the attached form with education, experience and publication details. Use the subject specified in the notice.","confirmedDeadline":"2026-12-25"},
  'fb58d9bba32cbfb1d86edc70f008dffa0ccd33f620fd3802d486ba1fd132d84c': {"mode":"email","applyEmail":"sanjay_itbhu@bhu.ac.in","howToApply":"The application may be submitted by email. Include an active email address and mobile number."},
  'f330c31dae6e8b79263be39586da8a5cb3b4efe3bff66ed95e4833df59324c7a': {"mode":"email","applyEmail":"ms.haryanapondauthority@gmail.com","howToApply":"The authority accepts applications by email or registered post at the Panchkula address on page 4."},
  'f0312fba0b8df383f35f8e840cbceee03d73b3077fecbc57947b832c12f1a616': {"mode":"email","applyEmail":"rohit.pandey1@bhu.ac.in","howToApply":"The notice permits email submission as one PDF with scanned copies of the required documents within 21 days of advertisement."},
  '294a1cb1b42795a9bb913632dffe28648965bcb7ce98bc2242d12ba12adca0a9': {"mode":"email","applyEmail":"ankursingh.iesd@bhu.ac.in","howToApply":"The notice permits email submission within 21 days of advertisement. Include contact details, educational qualifications, attested marksheets and experience."},
  '3a6cc61993f6f537c1ad5e7de03358750d7f5e8ee0dca1c1ed15903da39aa3a9': {"mode":"email","applyEmail":"harendra.rawat@cpfresearch.org, mks@hs.iitr.ac.in","howToApply":"The notice lists two investigator contacts on page 2 for submission by email. Include a plain-paper application, detailed CV and certificates by 5 pm."},
  '2dd5183b42758d680e2e77b26fdf72079fb21a7e30a0fba3124328a4729f38f2': {"mode":"email","applyEmail":"savita.sheoran@igu.ac.in","howToApply":"The prescribed form is accepted by hand, post or email until 4 pm on the closing date."},
  '8062a3cb93df96db184ddfafa6f163095408385373dd306770ddef54539cedfe': {"mode":"email","applyEmail":"seocrrid@gmail.com","howToApply":"The prescribed form and documentary proof can be submitted by post or email by 3 pm on the closing date."},
  'ceb489ecdcc608e3740e0389fc84181e93e46b93e1bd2fcaa67ccbb427ec3958': {"mode":"email","applyEmail":"hr@cmaml.in","howToApply":"Both email and a sealed hard copy are required. Include the prescribed form, photo, CV and supporting certificates. Email alone is insufficient."},
  '61c8ea714b502c7bd3f1d0d12431116f47fa038816f946ec32763258004a37d4': {"mode":"email","applyEmail":"ajay.cse@iitbhu.ac.in","howToApply":"Email the application and supporting documents with subject “Application for JRF2025”. The Google form in the notification is also mandatory."},
  '43f73e8469b676c90b066d9bd1b6ced0369c29d32da48683f352c376f2d6ea1c': {"mode":"email","applyEmail":"ganesh.che@iitbhu.ac.in","howToApply":"Complete the Google form in the notice first, then email the single PDF using the specified SRF subject line."},
  'afa82409911671eb017bb7bc5937d0ef4ee8e3eed9d2709309875e5982f04609': {"mode":"email","applyEmail":"shrutihansda@bhu.ac.in","howToApply":"The investigator requests one PDF with the application, contact details, qualifications and scanned self-attested marksheets and certificates within 21 days of publication."},
  '8941b8df633758094d89fd0cea05fea77155267d02c738820cd21b856df99b96': {"mode":"email","applyEmail":"scale.office@iitrpr.ac.in","howToApply":"The application must include an updated CV and supporting documents. Subject line “Application for the post of Accounts Executive”."},
  '474d16278ae133c5cbfbd82b9d70731ef98e7241152a90e3641bff501edeebd9': {"mode":"email","applyEmail":"aaditya.pandey@iitrpr.ac.in","howToApply":"Send one PDF containing the CV with photo, supporting documents and GATE/NET certificate. Subject line “Application for JRF – IRIS/CH”."},
  '842c22de8a0a2d99cb239e1e243bd843babcfaed2abafefe43679dfe1adf0236': {"mode":"email","applyEmail":"establishment@iiitsonepat.ac.in","howToApply":"The notice asks for a detailed CV by email. The subject line printed in the notice names a different role. Confirm the subject with the institute before applying."},
  'a0375bafb1d193de8f6b68c6c00d87719697dd3c2cdb8b5af855daa57e02f519': {"mode":"email","applyEmail":"establishment@iiitsonepat.ac.in","howToApply":"The institute requests a detailed CV by email with subject “Application for the post of Legal Advisor”."},
  'ad38f9dc425d216816d14fbea56414b3c52ed7024c2b0391aa621b3e63a070e0': {"mode":"email","applyEmail":"himanshu.jain@hre.iitr.ac.in","howToApply":"The notice allows email, post or submission at interview. Include a detailed CV, experience and attested certificates. The stated cut-off is 5 pm."},
  'da0b4047f5b2c5915d1777b094f4c641f6612c1615121d110bc7ec1ff208de65': {"mode":"email","applyEmail":"rvnl.deputation@rvnl.org","howToApply":"Email is for an advance copy only. The formal application must also pass through the controlling authority as detailed in the circular."},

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

const reviewedCriteria = {
  "7bf5046e2e642ed83d7b36c0d8a5539355b9c6673e2be7f03b683845798551fe": "B.E./B.Tech., M.E./M.Tech./M.S. or Ph.D. in Aerospace or Mechanical Engineering. Experience in aerial vehicle configuration design and mathematical modelling is required.",
  "3b6ef75e8bddf5d6d904a2e254121979d8127b6fa7708f648ae89eb357dad34a": "B.E./B.Tech., M.E./M.Tech./M.S. or Ph.D. in any discipline. Experience designing, modelling, analysing and verifying navigation, guidance and control systems is required.",
  "211894cac88650781256df108509252a5539eb5831b6c31cec8922fae0e192cc": "Master’s and bachelor’s degrees in the engineering branches listed in clause 4, or BSc and MSc in Chemistry. The notice also lists a GATE or CSIR-NET score.",
  "ac86195da8c5d9d6c7ecbd12dace917c08a1d9bfa711aa185682a8f1dceacb85": "Masters in Heritage Conservation Studies or Urban Design with previous experience and working knowledge of HIA. Heritage site management planning is desirable."
};
export function reviewedNotice(buf) {
  const key = createHash('sha256').update(buf).digest('hex');
  return reviewedCriteria[key] ? {...reviewed[key], qual:reviewedCriteria[key]} : reviewed[key];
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
  if (!info.mode && !/\b(?:queries|enquiries|inquiries|helpdesk|advance copy|hard copy|google form)\b/i.test(t)) {
    const normalized=t.replace(/\bs hare\b/gi,'share').replace(/\b(?:share|send|submit)\s+(?:(?:your|their|a|the|detailed|updated)\s+)*(?:CV|resume|bio[- ]?data)\s+(?:on|at|to)\s*:?\s*/gi,'submit CV to ');
    const emails = new Set(Array.from(normalized.matchAll(/\b(?:send|submit|email|forward)\s+(?:(?:your|their|the|a|duly|filled|signed|completed|in)\s+){0,5}(?:applications?|cv|resume|bio[- ]?data)(?:\s+form)?\s+(?:(?:by|via|through)\s+e-?mail\s+)?(?:to|at)\s*:?\s*([a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,})\b/gi),m=>m[1]));
    if (emails.size===1 && t.split([...emails][0]).join('').indexOf('@')===-1 && !/\b(?:do not|must not|shall not|not to|no need to|not accepted|will not be accepted)\b/i.test(t)) {
      info.mode='email';
      info.applyEmail=[...emails][0];
      if (/submit CV to /i.test(normalized)) info.howToApply='The notice requests a CV by email.';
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
    .sort((a,b)=> (cache[a.url]?.at || 0)-(cache[b.url]?.at || 0));
  let ok = 0, scanned = 0, failed = 0;
  const work = async it => {
    try {
      let buf;
      try {
        const r = await fetch(it.url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(40000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        if (+r.headers.get('content-length') > MAX_BYTES) throw new Error('too big');
        buf = Buffer.from(await r.arrayBuffer());
      } catch (error) {
        if (error.message !== 'fetch failed') throw error;
        const result = await promisify(execFile)('curl', ['--proto', '=https', '-fsSL', '--max-time', '30', '-A', UA, '--', it.url],
          {encoding:'buffer', maxBuffer:MAX_BYTES, windowsHide:true});
        buf = result.stdout;
      }
      if (buf.length > MAX_BYTES || buf.slice(0, 5).toString() !== '%PDF-') throw new Error('not pdf');
      const approved = reviewedNotice(buf);
      if ((approved?.applyEmail && approved.ref) || approved?.formPage) { cache[it.url] = {at:Date.now(),parserVersion:PARSER_VERSION,...approved}; ok++; return; }
      const { text, pages } = await pdfText(buf);
      if (!approved && text.replace(/\s/g, '').length < 200) { cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, scanned: true, pages }; scanned++; return; }
      cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, pages, ...extractInfo(text), ...reviewedNotice(buf) }; ok++;
    } catch (e) {
      cache[it.url] = { at: Date.now(), parserVersion: PARSER_VERSION, error: String(e.message).slice(0, 80) }; failed++;
    }
  };
  // 4-4 karke (sites par load na pade)
  await runSourceBatch(todo, work, 4);

  // Items mein jodo; jo jaankari source ne pehle se di hai wo nahi badlo
  const live = new Set(items.map(i => i.url));
  for (const it of want) {
    const c = cache[it.url];
    delete it.fees;
    if (it.pdfInfo) { delete it.pdfInfo.fees; delete it.pdfInfo.fee; delete it.pdfInfo.feeNote; }
    if (!c || c.error || c.parserVersion !== PARSER_VERSION) continue;
    if (c.applyEmail || c.formPage) { delete it.pdfScanned; if (c.exp) it.exp=c.exp; if (it.desc==='Click Here for Details') delete it.desc; }
    if (c.confirmedDeadline) it.lastDate=c.confirmedDeadline;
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
