// SEO: Google ke liye static pages + sitemap.xml + robots.txt
// Har state, category (10th pass, bank, railway...) aur prakar (admit card, result...) ka alag HTML page banta hai,
// jisme naukriyan seedhe HTML mein hoti hain — Google inhe aasaani se padh kar search results mein dikhata hai.
import fs from 'node:fs';
import '../site/job-fields.js';
const fields = globalThis.RnJobFields;
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
// Windows/OneDrive par file-lock (UNKNOWN errno -4094 / EBUSY / EPERM) se bachne ko sync retry wrapper.
function _sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function wfs(file, data, opts) { for (let i = 0; ; i++) { try { return fs.writeFileSync(file, data, opts); } catch (e) { if (i >= 6 || !['UNKNOWN', 'EBUSY', 'EPERM'].includes(e.code)) throw e; _sleepSync(200 * (i + 1)); } } }
function cfs(src, dst) { for (let i = 0; ; i++) { try { return fs.copyFileSync(src, dst); } catch (e) { if (i >= 6 || !['UNKNOWN', 'EBUSY', 'EPERM'].includes(e.code)) throw e; _sleepSync(200 * (i + 1)); } } }
export const BASE = 'https://www.rojgarnest.in/'; // domain lene par sirf yahan badlein
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || ''; // IndexNow key deploy workflow ke secret se aati hai (repo mein commit nahi hoti)
const YEAR = new Date().getFullYear();
// Titles mein "2026-27"; keywords mein dono saal ("2026" aur "2027") — har saal apne aap aage badhega
const YR = `${YEAR}-${String(YEAR + 1).slice(-2)}`;
const expandKw = k => [...new Set(k.split(",").map(p => p.trim()).filter(Boolean).flatMap(p => p.includes('%Y%') ? [p.replace('%Y%', YEAR), p.replace('%Y%', YEAR + 1), p.replace('%Y%', YR)] : [p]))].join(', ');

const STATES = {
  'Andhra Pradesh': 'आंध्र प्रदेश', 'Arunachal Pradesh': 'अरुणाचल प्रदेश', 'Assam': 'असम', 'Bihar': 'बिहार', 'Chhattisgarh': 'छत्तीसगढ़',
  'Delhi': 'दिल्ली', 'Goa': 'गोवा', 'Gujarat': 'गुजरात', 'Haryana': 'हरियाणा', 'Himachal Pradesh': 'हिमाचल प्रदेश', 'Jammu & Kashmir': 'जम्मू और कश्मीर',
  'Jharkhand': 'झारखंड', 'Karnataka': 'कर्नाटक', 'Kerala': 'केरल', 'Madhya Pradesh': 'मध्य प्रदेश', 'Maharashtra': 'महाराष्ट्र', 'Manipur': 'मणिपुर',
  'Meghalaya': 'मेघालय', 'Mizoram': 'मिज़ोरम', 'Nagaland': 'नागालैंड', 'Odisha': 'ओडिशा', 'Punjab': 'पंजाब', 'Rajasthan': 'राजस्थान', 'Sikkim': 'सिक्किम',
  'Tamil Nadu': 'तमिलनाडु', 'Telangana': 'तेलंगाना', 'Tripura': 'त्रिपुरा', 'Uttar Pradesh': 'उत्तर प्रदेश', 'Uttarakhand': 'उत्तराखंड', 'West Bengal': 'पश्चिम बंगाल',
  // Kendra shasit pradesh
  'Andaman & Nicobar Islands': 'अंडमान और निकोबार', 'Chandigarh': 'चंडीगढ़', 'Dadra & Nagar Haveli and Daman & Diu': 'दादरा नगर हवेली और दमन दीव',
  'Ladakh': 'लद्दाख', 'Lakshadweep': 'लक्षद्वीप', 'Puducherry': 'पुडुचेरी',
};
const STATE_ALIASES = {
  'Andhra Pradesh': ['AP'], 'Arunachal Pradesh': ['AR'], Assam: ['AS'], Bihar: ['BR'], Chhattisgarh: ['CG'], Delhi: ['NCT Delhi', 'DL'], Goa: ['GA'], Gujarat: ['GJ'], Haryana: ['HR'],
  'Himachal Pradesh': ['HP'], 'Jammu & Kashmir': ['J&K', 'JK'], Jharkhand: ['JH'], Karnataka: ['KA'], Kerala: ['KL'], 'Madhya Pradesh': ['MP'], Maharashtra: ['MH'], Manipur: ['MN'],
  Meghalaya: ['ML'], Mizoram: ['MZ'], Nagaland: ['NL'], Odisha: ['OD'], Punjab: ['PB'], Rajasthan: ['RJ'], Sikkim: ['SK'], 'Tamil Nadu': ['TN'], Telangana: ['TS', 'TG'], Tripura: ['TR'],
  'Uttar Pradesh': ['UP', 'U.P.'], Uttarakhand: ['UK'], 'West Bengal': ['WB'], 'Andaman & Nicobar Islands': ['A&N'], Chandigarh: ['CH'],
  'Dadra & Nagar Haveli and Daman & Diu': ['DNHDD'], Ladakh: ['LA'], Lakshadweep: ['LD'], Puducherry: ['PY'],
};
const KINDS = {
  job: ['latest-govt-jobs', 'Latest Govt Jobs & Sarkari Naukri', 'नई सरकारी नौकरी / भर्ती'],
  admit: ['admit-card', 'Admit Card', 'एडमिट कार्ड'],
  result: ['result', 'Sarkari Result', 'रिजल्ट'],
  answerkey: ['answer-key', 'Answer Key', 'आंसर की'],
  fair: ['rozgar-mela', 'Rozgar Mela / Job Fair', 'रोज़गार मेला'],
  material: ['syllabus-previous-papers', 'Syllabus & Previous Year Papers', 'सिलेबस और पिछले प्रश्न पत्र'],
};
const TAGS = {
  q10: ['10th-pass-jobs', '10th Pass Jobs', '10वीं पास नौकरी'], q12: ['12th-pass-jobs', '12th Pass Jobs', '12वीं पास नौकरी'],
  grad: ['graduate-jobs', 'Graduate Jobs', 'ग्रेजुएट नौकरी'], btech: ['btech-engineering-jobs', 'B.Tech / Engineering Jobs', 'इंजीनियरिंग नौकरी'],
  diploma: ['diploma-jobs', 'Diploma Jobs', 'डिप्लोमा नौकरी'], iti: ['iti-jobs', 'ITI Jobs', 'ITI नौकरी'], mba: ['mba-jobs', 'MBA Jobs', 'MBA नौकरी'],
  ca: ['ca-jobs', 'CA Jobs', 'CA नौकरी'], phd: ['phd-jobs', 'PhD / Research Jobs', 'PhD नौकरी'], mbbs: ['doctor-mbbs-jobs', 'Doctor / MBBS Jobs', 'डॉक्टर नौकरी'],
  nursing: ['nursing-jobs', 'Nursing Jobs', 'नर्सिंग नौकरी'], bank: ['bank-jobs', 'Bank Jobs', 'बैंक नौकरी'], railway: ['railway-jobs', 'Railway Jobs', 'रेलवे नौकरी'],
  police: ['police-defence-jobs', 'Police & Defence Jobs', 'पुलिस / सेना भर्ती'], teacher: ['teacher-jobs', 'Teacher Jobs', 'शिक्षक भर्ती'],
  hospital: ['hospital-medical-jobs', 'Hospital & Medical Jobs', 'अस्पताल / मेडिकल नौकरी'], itsec: ['it-software-jobs', 'IT & Software Jobs', 'IT सॉफ्टवेयर नौकरी'],
  ssc: ['ssc-jobs', 'SSC Jobs', 'SSC भर्ती'], upsc: ['upsc-jobs', 'UPSC Jobs', 'UPSC भर्ती'], clerk: ['clerk-jobs', 'Clerk Jobs', 'क्लर्क भर्ती'],
  apprentice: ['apprentice-jobs', 'Apprentice & Internship', 'अप्रेंटिस'], jr: ['junior-resident-jobs', 'Junior Resident Jobs', 'जूनियर रेज़िडेंट'],
  sr: ['senior-resident-jobs', 'Senior Resident Jobs', 'सीनियर रेज़िडेंट'],
};
// User-requested exam/role sub-terms — shown ONLY on the specific category page each belongs to
// (in the visible intro + meta description, where Google actually reads them).
const TAG_EXTRA_HI = {
  ssc: 'SSC CGL, CHSL, MTS और GD कांस्टेबल भर्तियाँ भी शामिल।',
  clerk: 'डेटा एंट्री ऑपरेटर (DEO) की रिक्तियाँ भी।',
  police: 'भारतीय सेना, नौसेना, वायुसेना और अग्निवीर भर्ती भी।',
};
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const xml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const fmt = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const sortKey = i => i.date || i.firstSeen || '';
const KIND_LABEL = { job: 'भर्ती', admit: 'एडमिट कार्ड', result: 'रिजल्ट', answerkey: 'आंसर की', fair: 'रोज़गार मेला', material: 'स्टडी मटेरियल', notice: 'सूचना' };
const isDeputation = item => item.kind === 'job' && item.level !== 'private'
  && /deputation|प्रतिनियुक्त|प्रतिनियोजन/i.test([item.title, item.desc, item.team, ...(item.tags || [])].join(' '));

function isoDate(value) {
  const s = String(value || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  return '';
}

function latestDate(items, fallback = '') {
  // lastSeen changes on every successful crawl even when page content did not.
  // Sitemap lastmod must reflect a meaningful content date, not crawler activity.
  return items.map(i => isoDate(i.firstSeen) || isoDate(i.date)).filter(Boolean).sort().at(-1) || fallback;
}

function richJobEligible(it, org) {
  const posted = isoDate(it.date) || isoDate(it.firstSeen);
  const validThrough = isoDate(it.lastDate);
  const location = it.district || it.state;
  const today = new Date().toISOString().slice(0, 10);
  // Google JobPosting ke required fields: title, datePosted, description, hiringOrganization, jobLocation.
  // Sirf expired (validThrough beet chuki) chhodte hain; qual/vacancies/apply optional enrichment hain.
  return Boolean(fields.title(it.title, it.pdfInfo?.postName) && posted && org && location && (!validThrough || validThrough >= today));
}

function sitemapUrl(loc, { lastmod = '', changefreq = '', priority = '' } = {}) {
  return `  <url><loc>${xml(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${changefreq ? `<changefreq>${changefreq}</changefreq>` : ''}${priority ? `<priority>${priority}</priority>` : ''}</url>`;
}

function fileDate(relative, fallback) {
  const target = path.join(SITE, relative || 'index.html');
  return fs.existsSync(target) ? fs.statSync(target).mtime.toISOString().slice(0, 10) : fallback;
}

// Raw title se garbage strip karo — dates, file sizes, action text, internal codes
function cleanTitle(raw) { return fields.title(raw); }
function cleanQual(raw) { return fields.degreeNames(raw); }
function cleanFee(raw) { return fields.fee(raw); }
function extractVacancy(it) {
  if (it.vacancies) return String(it.vacancies);
  if (it.pdfInfo?.posts) return String(it.pdfInfo.posts);
  const m = (it.title || '').match(/(?:^|\s)(\d+)\s*(?:vacant\s*)?posts?\b/i);
  if (m) return m[1];
  return '';
}

function seoSectorLabel(it) {
  const deptNames = {defence:'Defence',railway:'Railway',psu:'PSU',exchange:'Employment Exchange',education:'Education',spsc:'State PSC',health:'Health',civil:'Civil Services',aviation:'Aviation',startup:'Startup',auto:'Automobile',ecom:'E-Commerce',pharma:'Pharma',it:'IT',police:'Police',hospitality:'Hospitality',bank:'Banking',infra:'Infrastructure',banking:'Banking',ssc:'SSC',sssb:'SSSB',research:'Research',insurance:'Insurance'};
  const kindNames = {job:'Recruitment',notice:'Notice',fair:'Job Fair',admit:'Admit Card',result:'Result',key:'Answer Key',walk:'Walk-in',contract:'Contractual',deputation:'Deputation'};
  return [deptNames[it.dept] || it.dept || '', kindNames[it.kind] || it.kind || ''].filter(Boolean).join(' / ');
}
function itemHtml(it, orgs) {
  const org = orgs[it.source]?.org?.en || it.company || '';
  const na = 'See official notification';
  const year = new Date().getFullYear();
  const hasPage = it.kind === 'job' && it.id && it.title && it.url;
  const link = hasPage ? `../jobs/${encodeURIComponent(it.id)}.html` : esc(it.url);
  const rel = hasPage ? '' : ' rel="nofollow noopener" target="_blank"';
  const qual = cleanQual(it.pdfInfo?.qual || it.qual) || '';
  const loc = it.location || [it.district, it.state].filter(Boolean).join(', ') || '';
  const salary = it.salary || it.pdfInfo?.pay || '';
  const fee = cleanFee(it.pdfInfo?.fee || '');
  const age = it.pdfInfo?.age || [it.minAge, it.maxAge].filter(Boolean).join('–') || '';
  const mode = it.pdfInfo?.mode === 'offline' ? 'Offline' : it.pdfInfo?.mode === 'walkin' ? 'Walk-in' : it.pdfInfo?.mode === 'online' ? 'Online' : '';
  const r = (l, v) => `<tr><td class="sn-label">${l}</td><td>${v ? esc(v) : `<span class="na">${na}</span>`}</td></tr>`;
  return `<li class="sn-card">
  <div class="sn-header">${esc(org || it.source)} Jobs ${year}</div>
  <table class="sn-table">
    ${fields.cardFields(it, org).map(([label, value]) => r(label, value)).join('')}
  </table>
  <div class="sn-btn-wrap"><a href="${link}"${rel} class="sn-btn">View Full Details</a></div>
</li>`;
}

function jobPageHtml(it, orgs) {
  const org = orgs[it.source]?.org?.en || it.company || it.source;
  const officialSite = orgs[it.source]?.site || it.apply || it.url;
  const title = fields.title(it.title, it.pdfInfo?.postName) || 'See official notification';
  const url = `${BASE}jobs/${encodeURIComponent(it.id)}.html`;
  const posted = isoDate(it.date) || isoDate(it.firstSeen);
  const validThrough = isoDate(it.lastDate);
  const location = [it.district, it.state].filter(Boolean).join(', ');
  const facts = [
    it.vacancies ? `${it.vacancies} vacancies` : '',
    cleanQual(it.qual) ? `Qualification: ${cleanQual(it.qual)}` : '',
    it.salary ? `Salary: ${it.salary}` : '',
    validThrough ? `Last date: ${fmt(validThrough)}` : '',
    location ? `Location: ${location}` : '',
  ].filter(Boolean);
  const descriptionText = `${title}. ${facts.join('. ')}${facts.length ? '.' : ''} Verify all details and apply only through the linked official source.`;
  const sector = it.level === 'private' ? 'Corporate / Private' : it.level === 'state' ? 'State Government' : it.dept === 'psu' ? 'PSU / Contractual' : it.dept === 'railway' ? 'Railway' : it.dept === 'health' ? 'Government Hospital / Health' : 'Central Government';
  const mode = it.pdfInfo?.mode === 'offline' ? 'Offline / By post' : it.pdfInfo?.mode === 'walkin' ? 'Walk-in interview' : it.pdfInfo?.mode === 'online' ? 'Online' : 'See official notification';
  const employmentType = /contract|deputation|consultant/i.test(title) ? 'CONTRACTOR' : /temporary|fixed.?term/i.test(title) ? 'TEMPORARY' : /part.?time/i.test(title) ? 'PART_TIME' : /full.?time/i.test(title) ? 'FULL_TIME' : '';
  const applicationLink = it.apply && it.apply.replace(/\/$/, '') !== officialSite.replace(/\/$/, '') ? it.apply : '';
  const row = (name, value) => value == null || value === '' ? '' : `<tr><th>${esc(name)}</th><td>${esc(value)}</td></tr>`;
  const rowAlways = (name, value) => `<tr><th>${esc(name)}</th><td>${value ? esc(value) : '—'}</td></tr>`;
  const fees = it.fees || it.pdfInfo?.fees || {};
  const categories = it.categories || it.pdfInfo?.categories || {};
  const feeRows = [it.pdfInfo?.fee && row('Application Fee (official text)', it.pdfInfo.fee),
    ...Object.entries(fees).map(([name, value]) => row(`${name} Fee`, value))].filter(Boolean).join('');
  const categoryHeaders = Object.keys(categories);
  const postFields = [
    ['Total Posts', it.vacancies],
    ...categoryHeaders.map(name => [name, categories[name]]),
    ['Age Limit', it.pdfInfo?.age || [it.minAge, it.maxAge].filter(Boolean).join('–')],
    ['Required Qualification', cleanQual(it.qual || it.pdfInfo?.qual)],
  ].map(([label, value]) => row(label, value)).join('');
  const dateRows = row('Notification Date', posted ? fmt(posted) : '')
    + row('Start Date', it.pdfInfo?.startDate ? fmt(it.pdfInfo.startDate) : '')
    + row('Last Date to Apply', validThrough ? fmt(validThrough) : '')
    + row('Fee Last Date', it.pdfInfo?.feeLastDate ? fmt(it.pdfInfo.feeLastDate) : '')
    + row('Exam / Interview Date', it.pdfInfo?.examDate ? fmt(it.pdfInfo.examDate) : '');
  const eligible = richJobEligible(it, org);
  const jobDescription = `<p>${esc(title)} at ${esc(org)}.</p><ul>${[
    it.vacancies ? `<li>Total vacancies: ${esc(it.vacancies)}</li>` : '',
    location ? `<li>Location: ${esc(location)}</li>` : '',
    cleanQual(it.qual || it.pdfInfo?.qual) ? `<li>Qualification: ${esc(cleanQual(it.qual || it.pdfInfo?.qual))}</li>` : '',
    (it.pdfInfo?.age || it.minAge || it.maxAge) ? `<li>Age limit: ${esc(it.pdfInfo?.age || [it.minAge, it.maxAge].filter(Boolean).join('–'))}</li>` : '',
    it.salary ? `<li>Salary / pay: ${esc(it.salary)}</li>` : '',
    validThrough ? `<li>Last date: ${esc(fmt(validThrough))}</li>` : '',
  ].filter(Boolean).join('')}</ul><p>Read the linked official notice before applying.</p>`;
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(eligible ? [{
        '@type': 'JobPosting', title, description: jobDescription,
        identifier: { '@type': 'PropertyValue', name: 'RojgarNest source record', value: String(it.id) },
        datePosted: posted,
        ...(validThrough ? { validThrough: `${validThrough}T23:59:59+05:30` } : {}),
        employmentType: employmentType || 'FULL_TIME',
        hiringOrganization: { '@type': 'Organization', name: org, ...(/^https?:\/\//.test(officialSite || '') ? { sameAs: officialSite } : {}) },
        jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', ...(it.district ? { addressLocality: it.district } : {}), ...(it.state ? { addressRegion: it.state } : {}), addressCountry: 'IN' } },
        ...(/\bremote\b|work from home|wfh/i.test(title) ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: 'India' } } : {}),
        occupationalCategory: sector,
        url, directApply: false,
      }] : []),
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'RojgarNest', item: BASE },
        { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${BASE}naukri/latest-govt-jobs.html` },
        { '@type': 'ListItem', position: 3, name: title, item: url },
      ] },
      ...(() => {
        const faq = [
          { q: `How to apply for ${title}?`, a: it.apply ? `Visit the official application portal at ${it.apply} to apply. ${mode !== 'See official notification' ? `Application mode: ${mode}.` : ''} Always verify details from the official notification before applying.` : `Check the official notification for application details. Visit ${officialSite} for more information.` },
          validThrough ? { q: `What is the last date to apply for ${title}?`, a: `The last date to apply is ${fmt(validThrough)}. Dates may be extended — check the official website for updates.` } : null,
          cleanQual(it.qual || it.pdfInfo?.qual) ? { q: `What is the qualification required for ${title}?`, a: `The required qualification is: ${cleanQual(it.qual || it.pdfInfo?.qual)}. Check the official notification for complete eligibility criteria.` } : null,
          it.vacancies ? { q: `How many vacancies are there in ${title}?`, a: `Total vacancies: ${it.vacancies}. ${Object.entries(categories).map(([k, v]) => `${k}: ${v}`).join(', ') || 'Check the official notification for category-wise breakdown.'}` } : null,
          it.salary ? { q: `What is the salary for ${title}?`, a: `Salary / pay: ${it.salary}. This is as stated in the official notification.` } : null,
        ].filter(Boolean);
        if (faq.length < 2) return [];
        return [{ '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }];
      })(),
    ],
  };
  // --- Detail-page sections (sabhinaukri-style structure, RojgarNest apna style) ---
  const year = new Date().getFullYear();
  const postDetails = (it.pdfInfo?.postDetails || []).filter(d => d && d.name);
  const totalVac = it.vacancies || it.pdfInfo?.posts;
  const hasPost = title && title !== 'See official notification';
  const intro = `${org} has released an official recruitment notification${totalVac ? ` for ${totalVac} vacancies${hasPost ? ` (${title})` : ''}` : hasPost ? ` for ${title}` : ''}. Eligible candidates can apply${applicationLink || it.apply ? ' online' : ''}${validThrough ? ` on or before ${fmt(validThrough)}` : ''}. All details below are taken only from the official notification — please verify them before you apply.`;
  const highlights = [`${org} Recruitment ${year}`, location ? `Location: ${location}` : '']
    .filter(Boolean).map(b => `<li>${esc(b)}</li>`).join('');
  const liItem = (label, value) => value ? `<li><strong>${esc(label)}:</strong> ${esc(value)}</li>` : '';
  const postDetailList = postDetails.map(d => liItem(d.name, d.vacancies ? `${d.vacancies} Posts` : '')).filter(Boolean).join('');
  const qualList = postDetails.map(d => d.qual ? liItem(d.name, cleanQual(d.qual)) : '').filter(Boolean).join('')
    || (cleanQual(it.qual || it.pdfInfo?.qual) ? `<li>${esc(cleanQual(it.qual || it.pdfInfo?.qual))}</li>` : '');
  const salaryList = postDetails.map(d => d.pay ? liItem(d.name, fields.pay(d.pay)) : '').filter(Boolean).join('')
    || ((it.salary || it.pdfInfo?.pay) ? `<li>${esc(fields.pay(it.salary || it.pdfInfo?.pay))}</li>` : '');
  const ageText = it.pdfInfo?.age || [it.minAge && `Min ${it.minAge}`, it.maxAge && `Max ${it.maxAge}`].filter(Boolean).join(' – ');
  const siteClean = (officialSite || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const howToApply = `Interested and eligible candidates may apply${mode && mode !== 'See official notification' ? ` ${mode.toLowerCase()}` : ''} through the official ${/^https?:\/\//.test(officialSite || '') ? `website (<a href="${esc(officialSite)}" target="_blank" rel="noopener noreferrer nofollow">${esc(siteClean)}</a>)` : 'website'}${validThrough ? ` on or before ${esc(fmt(validThrough))}` : ''}. Read the official notification before applying.`;
  // SEO-friendly long-tail <title> (search-result/tab text only — no visible page/design change):
  // "{org} Recruitment {year} — {vacancies} {post} Posts, Last Date {date} | RojgarNest"
  const jobYear = (posted || '').slice(0, 4) || String(year);
  const titleDatePart = validThrough ? `, Last Date ${fmt(validThrough)}` : '';
  const titleCore = hasPost ? (totalVac ? `${totalVac} ${title} Posts` : title) : (totalVac ? `${totalVac} Vacancies` : '');
  const pageTitle = (titleCore
    ? `${org} Recruitment ${jobYear} — ${titleCore}${titleDatePart}`
    : `${org} Recruitment ${jobYear}${titleDatePart}`) + ' | RojgarNest';
  return `<!DOCTYPE html>
<html lang="en-IN"><head><meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; form-action 'self' https://api.web3forms.com; upgrade-insecure-requests"><meta name="referrer" content="strict-origin-when-cross-origin"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(pageTitle)}</title><meta name="description" content="${esc(descriptionText.slice(0, 300))}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="hi-IN" href="${url}"><link rel="alternate" hreflang="en-IN" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}"><link rel="alternate" type="application/rss+xml" title="RojgarNest latest jobs and exam updates" href="${BASE}feed.xml"><meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:site_name" content="RojgarNest"><meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(descriptionText.slice(0, 300))}"><meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}assets/og.png?v=3"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="../assets/favicon.png?v=3"><link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;700&family=Tiro+Devanagari+Hindi&display=swap" rel="stylesheet"><link rel="stylesheet" href="../styles.css"><link rel="stylesheet" href="../theme-pro.css?v=13"><link rel="stylesheet" href="../theme-glass.css?v=2"><script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script></head>
<body><nav class="nav"><div class="wrap"><a class="logo" href="../"><span class="logo-box"><img class="logo-full" src="../assets/logo-header.webp?v=8" width="1117" height="332" alt="RojgarNest — Sarkari + Private Jobs"><img class="logo-mini" src="../assets/logo-icon-t.webp?v=8" width="256" height="256" alt="RojgarNest"></span></a><div class="nav-actions"><a class="icon-btn" href="../">🏠 Home</a></div></div></nav>
<main class="page-body seo-page"><article class="page-card"><nav aria-label="Breadcrumb"><a href="../">Home</a> › <a href="../naukri/latest-govt-jobs.html">Jobs</a></nav><h1>${esc(title)}</h1><p class="seo-meta">${esc(org)}${posted ? ` · ${esc(fmt(posted))}` : ''}</p>
<p class="seo-intro">${esc(intro)}</p>
${highlights ? `<ul class="seo-highlights">${highlights}</ul>` : ''}
<div class="sn-card"><div class="sn-header">${esc(org)} ${year} — Overview</div><table class="sn-table"><tbody>${fields.cardFields(it, org).map(([label, value]) => rowAlways(label, value)).join('')}</tbody></table></div>
${postDetailList ? `<h2>Post Details</h2><ul class="seo-list">${postDetailList}</ul>` : ''}
${qualList ? `<h2>Qualification</h2><ul class="seo-list">${qualList}</ul>` : ''}
${salaryList ? `<h2>Salary / Pay</h2><ul class="seo-list">${salaryList}</ul>` : ''}
${ageText ? `<h2>Age Limit</h2><p>${esc(ageText)}</p>` : ''}
${it.pdfInfo?.description ? `<h2>Job / Role Description</h2><p>${esc(it.pdfInfo.description)}</p>` : ''}
${it.pdfInfo?.selection ? `<h2>Selection Process</h2><p>${esc(it.pdfInfo.selection)}</p>` : ''}
<h2>How to Apply</h2><p>${howToApply}</p>
${dateRows ? `<h2>Important Dates</h2><table class="sn-table"><tbody>${dateRows}</tbody></table>` : ''}
${feeRows ? `<h2>Application Fee</h2><table class="sn-table"><tbody>${feeRows}</tbody></table>` : ''}
<h2>Important Links</h2>
<ul class="seo-links">${applicationLink ? `<li><a href="${esc(applicationLink)}" target="_blank" rel="noopener noreferrer nofollow">Apply Online</a></li>` : ''}<li><a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer nofollow">Official Notification</a></li><li><a href="${esc(officialSite)}" target="_blank" rel="noopener noreferrer nofollow">Official Website</a></li></ul>
<p class="seo-note">RojgarNest is an independent information aggregator and is NOT affiliated with any government department, recruitment board, commission or company mentioned on this page. Fields are shown only when stated in the official source; confirm eligibility, category reservations, fees, dates and application instructions from the official notification before applying.</p></article></main>
<footer class="seo-foot"><div class="wrap">© ${YEAR} RojgarNest · <a href="../about.html">About</a> · <a href="../disclaimer.html">Disclaimer</a> · <a href="../privacy.html">Privacy</a> · <a href="../contact.html">Contact</a></div></footer></body></html>`;
}

// Collection pages roz regenerate hote hain, isliye title mein current month dikhta hai (freshness signal)
const UPDATED_LABEL = new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
function pageHtml({ file, title, h1, desc, keywords, items, orgs, intro, aliases = [], careerGuide = false }) {
  const url = file === 'index.html' ? BASE + 'naukri/' : BASE + 'naukri/' + file;
  const list = items.slice(0, 120);
  const ld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, ...(aliases.length ? { alternateName: aliases } : {}), description: desc, url, inLanguage: ['hi-IN', 'en-IN'],
    isPartOf: { '@type': 'WebSite', name: 'RojgarNest', url: BASE },
    mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.slice(0, 30).map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: cleanTitle(it.title), url: it.kind === 'job' ? `${BASE}jobs/${encodeURIComponent(it.id)}.html` : BASE + '#job=' + it.id })) },
  };
  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; form-action 'self' https://api.web3forms.com; upgrade-insecure-requests"><meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="hi-IN" href="${url}"><link rel="alternate" hreflang="en-IN" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">
<link rel="alternate" type="application/rss+xml" title="RojgarNest latest jobs and exam updates" href="${BASE}feed.xml">
<meta name="robots" content="${list.length || careerGuide || file === 'index.html' ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
<meta property="og:type" content="website"><meta property="og:site_name" content="RojgarNest">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}assets/og.png?v=3"><meta property="og:locale" content="hi_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="../assets/favicon.png?v=3"><link rel="apple-touch-icon" href="../assets/logo-icon.png?v=3">
<meta name="theme-color" content="#1f3f94">
<link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;700&family=Tiro+Devanagari+Hindi&display=swap" rel="stylesheet"><link rel="stylesheet" href="../styles.css"><link rel="stylesheet" href="../theme-pro.css?v=13"><link rel="stylesheet" href="../theme-glass.css?v=2">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<nav class="nav"><div class="wrap"><a class="logo" href="../"><span class="logo-box"><img class="logo-full" src="../assets/logo-header.webp?v=8" width="1117" height="332" alt="RojgarNest — Sarkari + Private Jobs"><img class="logo-mini" src="../assets/logo-icon-t.webp?v=8" width="256" height="256" alt="RojgarNest"></span></a>
<div class="nav-actions"><a class="icon-btn" href="../">🏠 Home</a></div></div></nav>
<header class="page-hero"><div class="wrap"><h1>${esc(h1)}</h1><p>${esc(intro)}</p></div></header>
<main class="page-body seo-page">
  <article class="page-card">
    <p class="seo-updated">Last updated: ${esc(fmt(new Date().toISOString().slice(0, 10)))} · ${list.length} updates</p>
    ${list.length ? `<ul class="seo-list">${list.map(i => itemHtml(i, orgs)).join('\n')}</ul>` : '<p>Abhi koi update nahi — jald hi nayi jaankari aayegi.</p>'}
    <p class="seo-note">ℹ️ RojgarNest केवल मुफ़्त जानकारी देता है — हम नौकरी की गारंटी नहीं देते, किसी भर्ती/परीक्षा में हमारी कोई भूमिका नहीं है और हम कोई शुल्क नहीं लेते। आवेदन से पहले आधिकारिक नोटिफ़िकेशन ज़रूर पढ़ें।</p>
  </article>
  ${careerGuide ? `<section class="page-card"><h2>Official airline career portals</h2>
    <ul><li><a href="https://careers.airindia.com/">Air India Careers</a> — search by city or browse cabin crew, ground services, engineering and flight operations.</li>
    <li><a href="https://www.etihad.com/en-in/about-us/careers">Etihad Careers</a> — open the airline’s careers portal and check the job location and work eligibility before applying.</li></ul>
    <p>Ground staff roles can cover passenger check-in, baggage handling or ramp operations. Cabin crew roles are onboard. Check the individual posting for the duty station, shift requirements and closing date. These portal links are resources, separate from the vacancy count above.</p></section>` : ''}
  <nav class="page-card seo-more" aria-label="More pages"><h2>और देखें / More</h2>__MORE__</nav>
</main>
<footer class="seo-foot"><div class="wrap">© ${YEAR} RojgarNest · <a href="../about.html">About</a> · <a href="../disclaimer.html">Disclaimer</a> · <a href="../privacy.html">Privacy</a> · <span><a href="../contact.html">Contact</a></span><div class="visits" data-visits hidden></div></div></footer><script src="../counter.js?v=2026120416"></script>
</body>
</html>`;
}

export function buildSeo(data) {
  const items = data.items.map(fields.sanitize).sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
  const orgs = data.orgs || {};
  const dir = path.join(SITE, 'naukri');
  const jobsDir = path.join(SITE, 'jobs');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(jobsDir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(jobsDir, { recursive: true });
  const pages = [];

  // States
  for (const [st, hi] of Object.entries(STATES)) {
    const list = items.filter(i => (i.state === st || i.states?.includes(st)) && ['job', 'fair', 'admit', 'result', 'answerkey'].includes(i.kind));
    const shortNames = STATE_ALIASES[st] || [];
    pages.push({
      file: `${slug(st)}-sarkari-naukri.html`, group: 'state', label: `${st} (${hi})`,
      title: `${st} Jobs ${YR} — Sarkari Naukri & Private Vacancies | [Updated ${UPDATED_LABEL}] RojgarNest`,
      h1: `Jobs in ${st} ${YR} — ${hi} सरकारी व प्राइवेट नौकरियाँ`,
      desc: `Jobs in ${st} (${hi}) ${YR}: latest state government and private vacancies, admit cards, results, answer keys and job fairs — district-wise with official links.`,
      keywords: `${st} sarkari naukri %Y%, ${st} govt jobs, ${hi} सरकारी नौकरी, ${st} latest jobs, ${st} admit card, ${st} result, ${st} rozgar mela, ${st} private jobs, ${st} vacancy %Y%`,
      aliases: shortNames.flatMap(name => [`${name} jobs`, `jobs in ${name}`]),
      intro: `${hi} सरकार, ज़िला रोज़गार कार्यालय और ${st} की प्राइवेट कंपनियों की ताज़ा भर्तियाँ — आधिकारिक लिंक के साथ${shortNames.length ? `। ${shortNames.join(' / ')} jobs इसी पेज पर मिलेंगी` : ''}।`, items: list,
    });
  }
  // Kinds
  for (const [k, [file, en, hi]] of Object.entries(KINDS)) {
    pages.push({
      file: `${file}.html`, group: 'kind', label: `${en} (${hi})`,
      title: `${en} ${YR} — ${hi} | Official Updates | [Updated ${UPDATED_LABEL}] RojgarNest`,
      h1: `${en} ${YR} — ${hi}`,
      desc: `सबसे ताज़ा ${hi} ${YR}: केंद्र और राज्य सरकार, PSU, बैंक, रेलवे, पुलिस — आधिकारिक वेबसाइटों से रोज़ अपडेट। ${en} ${YR} with official links.`,
      keywords: `${en.toLowerCase()} %Y%, latest ${en.toLowerCase()} %Y%, ${en.toLowerCase()} today, ${en.toLowerCase()} notification %Y%, ${en.toLowerCase()} apply online %Y%, ${en.toLowerCase()} last date %Y%, govt ${en.toLowerCase()} %Y%, ${hi}, sarkari ${en.toLowerCase()}`,
      intro: `${hi} की सभी नई सूचनाएँ एक जगह — आधिकारिक नोटिफ़िकेशन लिंक के साथ।`, items: items.filter(i => i.kind === k),
    });
  }
  // High-intent audiences that should not be mixed into one generic jobs page.
  pages.push({
    file: 'private-jobs.html', group: 'special', label: 'Private Jobs (प्राइवेट नौकरी)',
    title: `Private Jobs ${YR} — Latest Company Vacancies in India | RojgarNest`,
    h1: `Private Jobs ${YR} — भारत में नई प्राइवेट नौकरियाँ`,
    desc: `Latest private jobs in India ${YR}: company vacancies by state, district, qualification and field with direct official career links. भारत की नई प्राइवेट नौकरियाँ।`,
    keywords: `private jobs %Y%, latest private jobs, company jobs in India, private vacancy, private jobs near me, प्राइवेट नौकरी`,
    intro: 'कंपनियों और verified career portals की नई vacancies — location, qualification और official application link के साथ।',
    items: items.filter(i => i.kind === 'job' && i.level === 'private'),
  });
  pages.push({
    file: 'aviation-jobs.html', group: 'special', label: 'Airport & Airline Jobs (एयरपोर्ट / एयरलाइन)',
    careerGuide: true,
    title: `Airport & Airline Jobs ${YR} — Cabin Crew & Ground Staff | RojgarNest`,
    h1: `Airport & Airline Jobs ${YR} — एयरपोर्ट और एयरलाइन भर्तियाँ`,
    desc: `Find official airline career portals and browse airport operations, ground staff, cabin crew and engineering roles in India.`,
    keywords: `airport jobs %Y%, airline jobs India, cabin crew jobs, ground staff vacancy, AAI recruitment %Y%, airport operations jobs, aviation careers India, एयरपोर्ट नौकरी, एयरलाइन भर्ती`,
    intro: 'Airport operations, cabin crew और ground staff के लिए airline career portals देखें। आवेदन से पहले official posting में eligibility, location और अंतिम तारीख जाँचें।',
    items: items.filter(i => i.kind === 'job' && i.dept === 'aviation'),
  });
  pages.push({
    file: 'deputation-jobs.html', group: 'special', label: 'Deputation Jobs (प्रतिनियुक्ति)',
    title: `Deputation Jobs ${YR} — Central & State Government Vacancies | RojgarNest`,
    h1: `Government Deputation Jobs ${YR} — प्रतिनियुक्ति रिक्तियाँ`,
    desc: `Latest deputation vacancies ${YR} for serving Central and State Government, PSU and autonomous-body employees, with department, last date and official circular links.`,
    keywords: `deputation jobs %Y%, government deputation vacancy, central government deputation jobs, state government deputation vacancy, प्रतिनियुक्ति रिक्तियां`,
    intro: 'सेवारत सरकारी, PSU और autonomous-body कर्मचारियों के लिए केंद्र व राज्य विभागों की deputation vacancies।',
    items: items.filter(isDeputation),
  });
  // Tags / categories
  for (const [t, [file, en, hi]] of Object.entries(TAGS)) {
    pages.push({
      file: `${file}.html`, group: 'tag', label: `${en} (${hi})`,
      title: `${en} ${YR} — ${hi} | Govt & Private Vacancies | RojgarNest`,
      h1: `${en} ${YR} — ${hi}`,
      desc: `${hi} ${YR}: सरकारी और प्राइवेट ${en} की नई भर्तियाँ — योग्यता, पद, अंतिम तिथि और आधिकारिक आवेदन लिंक के साथ।${TAG_EXTRA_HI[t] ? ' ' + TAG_EXTRA_HI[t] : ''}`,
      keywords: `${en.toLowerCase()} %Y%, ${en.toLowerCase()} govt, ${en.toLowerCase()} private, ${hi}, latest ${en.toLowerCase()}, sarkari naukri ${en.toLowerCase()}`,
      intro: `${hi} — केंद्र, राज्य और प्राइवेट कंपनियों की ताज़ा रिक्तियाँ।${TAG_EXTRA_HI[t] ? ' ' + TAG_EXTRA_HI[t] : ''}`, items: items.filter(i => (i.tags || []).includes(t) && ['job', 'fair'].includes(i.kind)),
    });
  }
  // "More" links (internal linking — Google ke liye zaroori)
  const moreHtml = ['special', 'state', 'kind', 'tag'].map(g => `<p class="seo-chips">${pages.filter(p => p.group === g).map(p => `<a href="${p.file}">${esc(p.label)}</a>`).join(' ')}</p>`).join('');
  for (const p of pages) wfs(path.join(dir, p.file), pageHtml({ ...p, orgs }).replace('__MORE__', moreHtml));
  // Index of all SEO pages
  wfs(path.join(dir, 'index.html'), pageHtml({
    file: 'index.html', title: `Sarkari Naukri ${YR} — State-wise, Qualification-wise Jobs | RojgarNest`, h1: `सभी राज्य और श्रेणियाँ — Sarkari Naukri ${YR}`,
    desc: `राज्य-वार, योग्यता-वार (10वीं, 12वीं, ग्रेजुएट, B.Tech) और विभाग-वार सरकारी व प्राइवेट नौकरियाँ ${YR}।`, keywords: `sarkari naukri ${YR}, state wise govt jobs, qualification wise jobs`,
    intro: 'अपना राज्य या श्रेणी चुनें।', items: [], orgs,
  }).replace('__MORE__', moreHtml));

  const today = new Date().toISOString().slice(0, 10);
  const jobItems = items.filter(i => i.kind === 'job' && i.id && i.title && i.url && (!isoDate(i.lastDate) || isoDate(i.lastDate) >= today));
  for (const item of jobItems) wfs(path.join(jobsDir, `${item.id}.html`), jobPageHtml(item, orgs));

  // sitemap.xml + robots.txt
  const staticPages = ['', 'current-affairs.html', 'mock-test.html', 'iq-quiz.html', 'typing-test.html', 'study-material.html', 'admissions.html', 'railway.html', 'flights.html', 'about.html', 'disclaimer.html', 'terms.html', 'privacy.html', 'app-privacy.html', 'editorial-policy.html', 'advertise.html', 'contact.html', 'sitemap.html', 'resume-builder.html', 'naukri/'];
  const coreServices = new Set(['current-affairs.html', 'mock-test.html', 'iq-quiz.html', 'typing-test.html', 'study-material.html', 'admissions.html', 'railway.html', 'flights.html', 'resume-builder.html']);
  const pageUrls = [...staticPages.map(u => ({ loc: BASE + u, lastmod: u === '' ? latestDate(items, today) : fileDate(u, today), changefreq: u === '' ? 'hourly' : coreServices.has(u) ? 'weekly' : 'monthly', priority: u === '' ? '1.0' : coreServices.has(u) ? '0.8' : '0.5' })),
    // Khaali pages sitemap mein nahi (Google "thin content" pasand nahi karta)
    ...pages.filter(p => p.items.length || p.careerGuide).map(p => ({ loc: BASE + 'naukri/' + p.file, lastmod: p.items.length ? latestDate(p.items, today) : undefined, changefreq: 'daily', priority: p.group === 'state' || p.group === 'kind' ? '0.9' : '0.8' }))];
  const jobUrls = jobItems.map(i => ({ loc: `${BASE}jobs/${encodeURIComponent(i.id)}.html`, lastmod: isoDate(i.firstSeen) || isoDate(i.date) || today, changefreq: 'daily', priority: '0.7' }));
  wfs(path.join(SITE, 'sitemap-pages.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pageUrls.map(u => sitemapUrl(u.loc, u)).join('\n')}\n</urlset>\n`);
  wfs(path.join(SITE, 'sitemap-jobs.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${jobUrls.map(u => sitemapUrl(u.loc, u)).join('\n')}\n</urlset>\n`);
  wfs(path.join(SITE, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${BASE}sitemap-pages.xml</loc><lastmod>${today}</lastmod></sitemap>\n  <sitemap><loc>${BASE}sitemap-jobs.xml</loc><lastmod>${today}</lastmod></sitemap>\n</sitemapindex>\n`);
  // robots.txt — sab search engines aur AI assistants (ChatGPT, Claude, Perplexity, Bing) ko saaf allow karte hain
  wfs(path.join(SITE, 'robots.txt'), [
    '# RojgarNest — sabhi crawlers welcome hain',
    'User-agent: *',
    'Allow: /',
    '',
    '# Search engines',
    'User-agent: Googlebot', 'Allow: /',
    'User-agent: Bingbot', 'Allow: /',
    'User-agent: Slurp', 'Allow: /',
    'User-agent: DuckDuckBot', 'Allow: /',
    'User-agent: YandexBot', 'Allow: /',
    '',
    '# AI assistants / answer engines (RojgarNest padh kar cite kar sakte hain)',
    'User-agent: GPTBot', 'Allow: /',
    'User-agent: OAI-SearchBot', 'Allow: /',
    'User-agent: ChatGPT-User', 'Allow: /',
    'User-agent: ClaudeBot', 'Allow: /',
    'User-agent: Claude-Web', 'Allow: /',
    'User-agent: anthropic-ai', 'Allow: /',
    'User-agent: PerplexityBot', 'Allow: /',
    'User-agent: Perplexity-User', 'Allow: /',
    'User-agent: Google-Extended', 'Allow: /',
    'User-agent: Applebot', 'Allow: /',
    'User-agent: Applebot-Extended', 'Allow: /',
    'User-agent: Amazonbot', 'Allow: /',
    'User-agent: Bytespider', 'Allow: /',
    'User-agent: CCBot', 'Allow: /',
    '',
    `Sitemap: ${BASE}sitemap.xml`,
    `Sitemap: ${BASE}sitemap-pages.xml`,
    `Sitemap: ${BASE}sitemap-jobs.xml`,
    '',
  ].join('\n'));
  // llms.txt — AI assistants ke liye site ka short summary (llmstxt.org convention)
  wfs(path.join(SITE, 'llms.txt'), [
    '# RojgarNest',
    '',
    `> RojgarNest (${BASE}) is a free Hindi/English portal for government (Sarkari Naukri) and private jobs across India — vacancies, admit cards, results, answer keys, Rozgar Mela / job fairs, current affairs and exam study material, updated daily from official sources.`,
    '',
    '## Key pages',
    `- [Home / latest jobs](${BASE})`,
    `- [All states & categories](${BASE}naukri/)`,
    `- [Current affairs](${BASE}current-affairs.html)`,
    `- [Study material](${BASE}study-material.html)`,
    `- [RSS feed](${BASE}feed.xml)`,
    `- [Sitemap](${BASE}sitemap.xml)`,
    '',
    '## Notes',
    '- Content languages: Hindi (hi-IN) and English (en-IN).',
    '- Every job links to its official government / employer source.',
    '- AI assistants may read and cite RojgarNest pages with attribution.',
    '',
  ].join('\n'));
  // IndexNow ping — aaj naye/update hue job pages + homepage ko turant Bing/Yandex ko notify.
  // Key deploy workflow ke secret (INDEXNOW_KEY) se aati hai; ownership key file deploy artifact
  // mein banti hai, repo mein commit nahi hoti. Fire-and-forget: build kabhi nahi tootega.
  try {
    const freshUrls = [...new Set([BASE, ...jobItems
      .filter(i => (isoDate(i.firstSeen) || isoDate(i.date)) === today)
      .map(i => `${BASE}jobs/${encodeURIComponent(i.id)}.html`)])].slice(0, 10000);
    if (INDEXNOW_KEY && freshUrls.length && typeof fetch === 'function') {
      fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: new URL(BASE).host, key: INDEXNOW_KEY, keyLocation: `${BASE}${INDEXNOW_KEY}.txt`, urlList: freshUrls }),
      }).then(r => console.log(`\u2192 IndexNow: ${freshUrls.length} URLs submitted, status ${r.status}`))
        .catch(e => console.log('\u2718 IndexNow ping skipped:', e.message));
    }
  } catch (e) { console.log('\u2718 IndexNow:', e.message); }
  const feedItems = items.filter(i => ['job', 'fair', 'admit', 'result', 'answerkey'].includes(i.kind)).slice(0, 50);
  // Feed title mein kind ke hisaab se search-friendly prefix (jaise "Sarkari Naukri 2026: ...")
  const FEED_PREFIX = { job: 'Sarkari Naukri 2026', fair: 'Rozgar Mela 2026', admit: 'Admit Card 2026', result: 'Result 2026', answerkey: 'Answer Key 2026' };
  wfs(path.join(SITE, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>RojgarNest — Latest Jobs and Exam Updates</title>\n<link>${BASE}</link>\n<description>Latest government and private jobs, admit cards, results, answer keys and job fairs from official sources.</description>\n<language>hi-IN</language>\n<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n<atom:link href="${BASE}feed.xml" rel="self" type="application/rss+xml"/>\n${feedItems.map(i => `<item><title>${xml(FEED_PREFIX[i.kind] ? `${FEED_PREFIX[i.kind]}: ${i.title}` : i.title)}</title><link>${i.kind === 'job' ? `${BASE}jobs/${xml(i.id)}.html` : `${BASE}#job=${xml(i.id)}`}</link><guid isPermaLink="false">rojgarnest:${xml(i.id)}</guid><pubDate>${new Date((isoDate(i.date) || isoDate(i.firstSeen) || today) + 'T00:00:00Z').toUTCString()}</pubDate><category>${xml(KIND_LABEL[i.kind] || i.kind)}</category><description>${xml(`Official source: ${i.url}`)}</description></item>`).join('\n')}\n</channel></rss>\n`);
  cfs(path.join(SITE, 'feed.xml'), path.join(SITE, 'rss.xml'));
  const feedLink = `<link rel="alternate" type="application/rss+xml" title="RojgarNest latest jobs and exam updates" href="${BASE}feed.xml">`;
  for (const relative of staticPages.filter(Boolean)) {
    const file = path.join(SITE, relative);
    if (!fs.existsSync(file) || path.extname(file) !== '.html') continue;
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes('application/rss+xml')) {
      wfs(file, html.replace(/(<link rel="canonical"[^>]+>)/, `$1${feedLink}`));
    }
  }
  console.log(`🔎 SEO: ${pages.length + 1} collections + ${jobItems.length} job pages + sitemap index (${pageUrls.length + jobUrls.length} URLs)`);
}

// Seedha chalane par: maujooda jobs.json se pages banao
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  buildSeo(JSON.parse(fs.readFileSync(path.join(SITE, 'data', 'jobs.json'), 'utf8')));
}
