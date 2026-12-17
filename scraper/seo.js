import '../site/job-details.js';
// SEO: Google ke liye static pages + sitemap.xml + robots.txt
// Har state, category (10th pass, bank, railway...) aur prakar (admit card, result...) ka alag HTML page banta hai,
// jisme naukriyan seedhe HTML mein hoti hain — Google inhe aasaani se padh kar search results mein dikhata hai.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
export const BASE = 'https://www.rojgarnest.in/'; // domain lene par sirf yahan badlein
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

function indexableJob(it, org, officialSite) {
  const posted = isoDate(it.date);
  const validThrough = isoDate(it.lastDate);
  const qualification = it.qual || it.pdfInfo?.qual;
  const location = it.district || it.state;
  return Boolean(posted && validThrough && validThrough >= indiaDay()
    && posted <= validThrough && posted <= indiaDay()
    && org && location && qualification
    && (it.vacancies || (it.checkedAt && it.isPdf && qualification.length >= 60
      && !/^\s*[&:]/.test(qualification) && /\b(?:degrees?|masters?|bachelors?|graduation|diploma|ph\.?d|graduate|engineering|science|B\.?Tech|M\.?Sc)\b/i.test(qualification)))
    && (officialApplication(it, officialSite) || /^https:\/\/(?:[a-z0-9-]+\.)+(?:gov|ac|nic)\.in\/.+/i.test(it.url)));
}

function sitemapUrl(loc, { lastmod = '', changefreq = '', priority = '' } = {}) {
  return `  <url><loc>${xml(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${changefreq ? `<changefreq>${changefreq}</changefreq>` : ''}${priority ? `<priority>${priority}</priority>` : ''}</url>`;
}

function fileDate(relative, fallback) {
  const target = path.join(SITE, relative || 'index.html');
  return fs.existsSync(target) ? fs.statSync(target).mtime.toISOString().slice(0, 10) : fallback;
}

function itemHtml(it, orgs) {
  const portal = officialApplication(it, orgs[it.source]?.site || it.apply || it.url);
  const org = it.company || orgs[it.source]?.org?.en || '';
  const detail = it.kind === 'job' ? `../jobs/${encodeURIComponent(it.id)}.html` : `../#job=${encodeURIComponent(it.id)}`;
  const age = it.pdfInfo?.age || [it.minAge && 'Min ' + it.minAge, it.maxAge && 'Max ' + it.maxAge].filter(Boolean).join(', ');
  const buttons = it.kind === 'job' ? RnVacancy.buttons(it,portal,false) : [];
  const fees = RnVacancy.feeRows(it).map(([name,value]) => name === 'Application fee' ? value : name + ' ' + value).join(' · ');
  const facts = [
    KIND_LABEL[it.kind], it.district ? `📍 ${it.district}` : (it.state ? `📍 ${it.state}` : ''),
    it.vacancies ? `👥 ${it.vacancies} posts` : '', it.lastDate ? `⏳ Last date: ${fmt(it.lastDate)}` : '',
    it.salary && it.salary.length < 40 ? `💰 ${it.salary}` : '', it.qual && it.qual.length < 80 ? `🎓 ${it.qual}` : '',
    ...(it.kind === 'job' ? [!it.lastDate && 'Last date: -', 'Age limit: ' + (age || '-'),
      'Application fee: ' + fees] : []),
  ].filter(Boolean);
  return `<li class="seo-item">
  <h3><a href="${detail}">${esc(it.title)}</a></h3>
  <p class="seo-meta">${esc(org)}${org ? ' · ' : ''}${it.kind === 'job' ? 'Posting date: ' + esc(isoDate(it.date) ? fmt(it.date) : '-') : esc(fmt(sortKey(it)))}</p>
  ${facts.length ? `<p class="seo-facts">${facts.map(esc).join(' · ')}</p>` : ''}
  <p class="seo-links">${buttons.length ? buttons.map(([href,label])=>`<a href="${esc(href)}" rel="nofollow noopener" target="_blank">${esc(label)}</a>`).join(' · ') : `<a href="${esc(it.url)}" rel="nofollow noopener" target="_blank">Source notice</a>`}</p>
</li>`;
}

function jobPageHtml(it, orgs) {
  const org = it.company || orgs[it.source]?.org?.en || it.source;
  const collection = it.level === 'private' ? 'private-jobs' : 'latest-govt-jobs';
  const officialSite = orgs[it.source]?.site || it.apply || it.url;
  const url = `${BASE}jobs/${encodeURIComponent(it.id)}.html`;
  const posted = isoDate(it.date);
  const validThrough = isoDate(it.lastDate);
  const location = [it.district, it.state].filter(Boolean).join(', ') || it.location || '';
  const facts = [
    it.vacancies ? `${it.vacancies} vacancies` : '',
    it.qual ? `Qualification: ${it.qual}` : '',
    it.salary ? `Salary: ${it.salary}` : '',
    validThrough ? `Last date: ${fmt(validThrough)}` : '',
    location ? `Location: ${location}` : '',
  ].filter(Boolean);
  const descriptionText = `${it.title}. ${facts.join('. ')}${facts.length ? '.' : ''} Verify all details and apply only through the linked official source.`;
  const employmentType = /contract|deputation|consultant/i.test(it.title) ? 'CONTRACTOR' : /temporary|fixed.?term/i.test(it.title) ? 'TEMPORARY' : /part.?time/i.test(it.title) ? 'PART_TIME' : /full.?time/i.test(it.title) ? 'FULL_TIME' : '';
  const applicationLink = officialApplication(it, officialSite);
  const eligible = indexableJob(it, org, officialSite);
  const jobDescription = `<p>${esc(it.title)} at ${esc(org)}.</p><ul>${[
    it.vacancies ? `<li>Total vacancies: ${esc(it.vacancies)}</li>` : '',
    location ? `<li>Location: ${esc(location)}</li>` : '',
    (it.qual || it.pdfInfo?.qual) ? `<li>Qualification: ${esc(it.qual || it.pdfInfo?.qual)}</li>` : '',
    (it.pdfInfo?.age || it.minAge || it.maxAge) ? `<li>Age limit: ${esc(it.pdfInfo?.age || [it.minAge, it.maxAge].filter(Boolean).join('–'))}</li>` : '',
    it.salary ? `<li>Salary / pay: ${esc(it.salary)}</li>` : '',
    validThrough ? `<li>Last date: ${esc(fmt(validThrough))}</li>` : '',
  ].filter(Boolean).join('')}</ul><p>Read the linked official notice before applying.</p>`;
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(eligible ? [{
        '@type': 'JobPosting', title: it.title, description: jobDescription,
        identifier: { '@type': 'PropertyValue', name: 'RojgarNest source record', value: String(it.id) },
        ...(posted ? { datePosted: posted } : {}),
        ...(validThrough ? { validThrough: `${validThrough}T23:59:59+05:30` } : {}),
        hiringOrganization: { '@type': 'Organization', name: org },
        ...(location ? { jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', ...(it.district ? { addressLocality: it.district } : {}), ...(it.state ? { addressRegion: it.state } : {}), addressCountry: 'IN' } } } : {}),
        url, directApply: false, ...(employmentType ? { employmentType } : {}),
      }] : []),
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'RojgarNest', item: BASE },
        { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${BASE}naukri/${collection}.html` },
        { '@type': 'ListItem', position: 3, name: it.title, item: url },
      ] },
    ],
  };
  const pageTitle = `${it.title} | ${org} | RojgarNest`;
  return `<!DOCTYPE html>
<html lang="en-IN"><head><meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; form-action 'self' https://api.web3forms.com; upgrade-insecure-requests"><meta name="referrer" content="strict-origin-when-cross-origin"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(pageTitle)}</title><meta name="description" content="${esc(descriptionText.slice(0, 300))}">
<link rel="canonical" href="${url}"><link rel="alternate" type="application/rss+xml" title="RojgarNest latest jobs and exam updates" href="${BASE}feed.xml"><meta name="robots" content="${eligible ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
<meta property="og:type" content="article"><meta property="og:site_name" content="RojgarNest"><meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(descriptionText.slice(0, 300))}"><meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}assets/og.png?v=3"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="../assets/favicon.png?v=3"><link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;700&family=Tiro+Devanagari+Hindi&display=swap" rel="stylesheet"><link rel="stylesheet" href="../styles.css?v=2026121703"><link rel="stylesheet" href="../theme-pro.css?v=13"><link rel="stylesheet" href="../theme-glass.css?v=2"><script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script></head>
<body><nav class="nav"><div class="wrap"><a class="logo" href="../"><span class="logo-box"><img class="logo-full" src="../assets/logo-header.webp?v=8" width="1117" height="332" alt="RojgarNest — Sarkari + Private Jobs"><img class="logo-mini" src="../assets/logo-icon-t.webp?v=8" width="256" height="256" alt="RojgarNest"></span></a><div class="nav-actions"><a class="icon-btn" href="../">🏠 Home</a></div></div></nav>
<main class="page-body seo-page"><article class="page-card job-view"><nav aria-label="Breadcrumb"><a href="../">Home</a> › <a href="../naukri/${collection}.html">Jobs</a></nav><h1>${esc(it.title)}</h1><p class="seo-meta">${esc(org)}${posted ? ` · Posted ${esc(fmt(posted))}` : ''}${isoDate(it.lastSeen) ? ` · Last seen at source ${esc(fmt(it.lastSeen))}` : ''}</p>
${RnVacancy.render(it,{org,site:officialSite,where:it.location||it.state||(it.panIndia?'All India':''),apply:applicationLink,esc,fmt,page:true})}
</article></main>
<footer class="seo-foot"><div class="wrap"><p>RojgarNest is an independent information portal. We charge no fees for job listings, admit cards, results, or study material, and we have no role in recruitment or selection. Optional paid services (such as Premium Resume Builder templates) are clearly labeled and processed solely via PayU on this website. Always verify job details on the official notification.</p><a href="../terms.html">Terms &amp; Conditions</a> · <a href="../refund-policy.html">Payment &amp; Refund Policy</a> · <a href="../advertise.html">Advertise with us</a> · <a href="../sitemap.html">Sitemap</a> · © ${YEAR} RojgarNest · <a href="../about.html">About</a> · <a href="../contact.html">Contact</a></div></footer></body></html>`;
}

// Collection pages roz regenerate hote hain, isliye title mein current month dikhta hai (freshness signal)
const UPDATED_LABEL = new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const guides = {
  'arunachal-pradesh-sarkari-naukri.html': [
    'Arunachal Pradesh · APSSB recruitment checklist','Arunachal Pradesh Staff Selection Board','https://apssb.nic.in/Index/institute_home',
    'APSSB के Advertisement में परीक्षा का नाम और post code साथ में लिखें। एक संयुक्त परीक्षा में अलग-अलग पदों की शैक्षणिक योग्यता और skill test की शर्तें अलग हो सकती हैं। अपने पद की पंक्ति में दी गई योग्यता को आवेदन की अंतिम तिथि से मिलाएँ।',
    'Notices में उसी विज्ञापन संख्या का संशोधन देखें। Apply में आवेदन जमा होने पर acknowledgement सुरक्षित रखें। Admit Card अलग चरण है और वहाँ नया आवेदन जमा नहीं होता।'
  ],
  'mizoram-sarkari-naukri.html': [
    'Mizoram PSC · Finding the correct advertisement','Mizoram Public Service Commission','https://mpsc.mizoram.gov.in/',
    'Mizoram PSC पर Advertisement में विभाग, पद और विज्ञापन वर्ष मिलाएँ। Direct Recruitment और विभागीय परीक्षा की पात्रता अलग हो सकती है। यदि आप पहले से सरकारी सेवा में नहीं हैं, तो service requirement पहले पढ़ें।',
    'विज्ञापन में भाषा संबंधी शर्त और स्वीकार किए गए प्रमाणपत्र देखें। अपनी डिग्री का नाम, परिणाम घोषित होने की तारीख और प्रमाणपत्र जारी होने की तारीख अलग-अलग नोट करें। संशोधन हो तो नई अंतिम तिथि उसी विज्ञापन संख्या से मिलाएँ।'
  ],
  'ladakh-sarkari-naukri.html': [
    'Ladakh · Checking a Leh district recruitment notice','District Leh recruitment notices','https://leh.nic.in/notice-category/recruitment/',
    'Leh जिला पोर्टल पर विभाग और notice title देखकर विस्तृत PDF खोलें। यह लिंक Leh की भर्तियों का है। Kargil या पूरे केंद्रशासित प्रदेश की पात्रता केवल Leh की सूची से तय न करें।',
    'जिला कैडर, नियुक्ति का स्थान और निवास प्रमाण की शर्त अलग-अलग पढ़ें। डाक से आवेदन हो तो पता, कमरा या शाखा और पहुँचने का अंतिम समय लिख लें। साक्षात्कार की तारीख को आवेदन की अंतिम तारीख न मानें।'
  ],
  'lakshadweep-sarkari-naukri.html': [
    'Lakshadweep · Island postings and application steps','Lakshadweep Administration recruitments','https://lakshadweep.gov.in/notice_category/recruitment/',
    'प्रशासन की सूची में पहले विभाग और पद मिलाएँ। Candidate checklist, provisional list और objection notice पहले से आवेदन कर चुके उम्मीदवारों के लिए हो सकते हैं। नए आवेदन के लिए मूल recruitment notice और उसके annexures देखें।',
    'कार्यस्थल का द्वीप, दस्तावेज़ जमा करने का कार्यालय और interview venue एक जगह होना ज़रूरी नहीं है। यात्रा तय करने से पहले नवीनतम संशोधन में रिपोर्टिंग का समय और मूल प्रमाणपत्रों की सूची जाँचें।'
  ],
  'senior-resident-jobs.html': [
    'Senior Resident · Specialty and eligibility checklist','AIIMS examination and recruitment portal','https://www.aiimsexams.ac.in/',
    'Senior Resident और Senior Demonstrator की सीटों को विभाग और specialty के अनुसार अलग पढ़ें। जिस विभाग में आवेदन करना है उसकी पंक्ति में मान्य postgraduate qualification, result cut-off और medical registration की शर्त मिलाएँ।',
    'पहले की residency का संस्थान, विभाग, आरंभ और समाप्ति की तारीख लिखें। जहाँ अधिकतम कार्यकाल लागू है वहाँ पुराने अनुभव की गणना जाँचें। Interview या counselling से पहले संशोधित seat matrix और दस्तावेज़ सत्यापन की सूची देखें।'
  ]
};

function pageHtml({ file, title, h1, desc, keywords, items, orgs, intro, aliases = [], careerGuide = false }) {
  const url = file === 'index.html' ? BASE + 'naukri/' : BASE + 'naukri/' + file;
  const guide = guides[file];
  const list = items.slice(0, 120);
  const ld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, ...(aliases.length ? { alternateName: aliases } : {}), description: desc, url, inLanguage: ['hi-IN', 'en-IN'],
    isPartOf: { '@type': 'WebSite', name: 'RojgarNest', url: BASE },
    mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.slice(0, 30).map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.title, url: it.kind === 'job' ? `${BASE}jobs/${encodeURIComponent(it.id)}.html` : BASE + '#job=' + it.id })) },
  };
  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; form-action 'self' https://api.web3forms.com; upgrade-insecure-requests"><meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" type="application/rss+xml" title="RojgarNest latest jobs and exam updates" href="${BASE}feed.xml">
<meta name="robots" content="${list.length || guide || careerGuide || file === 'index.html' ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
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
${list.length ? `<ul class="seo-list">${list.map(i => itemHtml(i, orgs)).join('\n')}</ul>` : file === 'index.html' ? '' : '<p>इस समय इस श्रेणी में कोई सत्यापित अपडेट उपलब्ध नहीं है।</p>'}
    <p class="seo-note">ℹ️ RojgarNest केवल मुफ़्त जानकारी देता है — हम नौकरी की गारंटी नहीं देते, किसी भर्ती/परीक्षा में हमारी कोई भूमिका नहीं है और हम कोई शुल्क नहीं लेते। आवेदन से पहले आधिकारिक नोटिफ़िकेशन ज़रूर पढ़ें।</p>
  </article>
${guide ? `<section class="page-card"><h2>${esc(guide[0])}</h2><p>${esc(guide[3])}</p><p>${esc(guide[4])}</p><p><a href="${esc(guide[2])}" rel="noopener noreferrer">${esc(guide[1])} ↗</a></p></section>` : ''}
  ${careerGuide ? `<section class="page-card"><h2>Official airline career portals</h2>
    <ul><li><a href="https://careers.airindia.com/">Air India Careers</a> — search by city or browse cabin crew, ground services, engineering and flight operations.</li>
    <li><a href="https://www.etihad.com/en-in/about-us/careers">Etihad Careers</a> — open the airline’s careers portal and check the job location and work eligibility before applying.</li></ul>
    <p>Ground staff roles can cover passenger check-in, baggage handling or ramp operations. Cabin crew roles are onboard. Check the individual posting for the duty station, shift requirements and closing date. These portal links are resources, separate from the vacancy count above.</p></section>` : ''}
  <nav class="page-card seo-more" aria-label="More pages"><h2>और देखें / More</h2>__MORE__</nav>
</main>
<footer class="seo-foot"><div class="wrap"><p>RojgarNest is an independent information portal. We charge no fees for job listings, admit cards, results, or study material, and we have no role in recruitment or selection. Optional paid services (such as Premium Resume Builder templates) are clearly labeled and processed solely via PayU on this website. Always verify job details on the official notification.</p><a href="../terms.html">Terms &amp; Conditions</a> · <a href="../refund-policy.html">Payment &amp; Refund Policy</a> · <a href="../advertise.html">Advertise with us</a> · <a href="../sitemap.html">Sitemap</a> · © ${YEAR} RojgarNest · <a href="../about.html">About</a> · <a href="../disclaimer.html">Disclaimer</a> · <a href="../privacy.html">Privacy</a> · <span><a href="../contact.html">Contact</a></span><div class="visits" data-visits hidden></div></div></footer><script src="../counter.js?v=2026120416"></script>
</body>
</html>`;
}

export function officialApplication(item, officialSite) {
  if (!item.apply || ['offline', 'walkin'].includes(item.pdfInfo?.mode)) return '';
  try {
    const destination = new URL(item.apply);
    if (destination.protocol !== 'https:' || destination.username || destination.password) return '';
    if (destination.pathname === '/' && !destination.search) return '';
    if (/\.pdf$/i.test(destination.pathname) || /admitcard|callletter/i.test(destination.pathname)) return '';
    const normalized = url => url.split('#')[0].replace(/\/$/, '');
    if (officialSite && normalized(destination.href) === normalized(officialSite)) return '';
    return destination.href;
  } catch { return ''; }
}

function indiaDay() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export function buildSeo(data) {
  const today = indiaDay();
  const items = data.items.filter(i => i.kind !== 'job' || (Date.parse(i.checkedAt) >= Date.now() - 86400000 && (!i.lastDate || isoDate(i.lastDate) >= today)))
    .sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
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
    const list = items.filter(i => (i.state === st || i.states?.includes(st)) && i.kind === 'job' && ['central','state'].includes(i.level));
    const shortNames = STATE_ALIASES[st] || [];
    pages.push({
      file: `${slug(st)}-sarkari-naukri.html`, group: 'state', label: `${st} (${hi})`,
      title: `${st} Jobs ${YR} — Sarkari Naukri & PSU Vacancies | [Updated ${UPDATED_LABEL}] RojgarNest`,
      h1: `Jobs in ${st} ${YR} — ${hi} सरकारी नौकरियाँ`,
      desc: `Jobs in ${st} (${hi}) ${YR}: government and PSU vacancies with official notices and deadlines.`,
      keywords: `${st} sarkari naukri %Y%, ${st} govt jobs, ${hi} सरकारी नौकरी, ${st} latest jobs, ${st} admit card, ${st} result, ${st} rozgar mela, ${st} private jobs, ${st} vacancy %Y%`,
      aliases: shortNames.flatMap(name => [`${name} jobs`, `jobs in ${name}`]),
      intro: `${hi} में सरकारी विभागों और सार्वजनिक उपक्रमों की भर्तियाँ — आधिकारिक लिंक के साथ${shortNames.length ? `। ${shortNames.join(' / ')} jobs इसी पेज पर मिलेंगी` : ''}।`, items: list,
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
      intro: `${hi} की सभी नई सूचनाएँ एक जगह — आधिकारिक नोटिफ़िकेशन लिंक के साथ।`, items: items.filter(i => i.kind === k && (k !== 'job' || i.level !== 'private')),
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
      desc: `${hi} ${YR}: सरकारी और प्राइवेट ${en} की नई भर्तियाँ — योग्यता, पद, अंतिम तिथि और आधिकारिक आवेदन लिंक के साथ।`,
      keywords: `${en.toLowerCase()} %Y%, ${en.toLowerCase()} govt, ${en.toLowerCase()} private, ${hi}, latest ${en.toLowerCase()}, sarkari naukri ${en.toLowerCase()}`,
      intro: `${hi} — केंद्र, राज्य और प्राइवेट कंपनियों की ताज़ा रिक्तियाँ।`, items: items.filter(i => (i.tags || []).includes(t) && ['job', 'fair'].includes(i.kind)),
    });
  }
  // "More" links (internal linking — Google ke liye zaroori)
  const moreHtml = ['special', 'state', 'kind', 'tag'].map(g => `<p class="seo-chips">${pages.filter(p => p.group === g && (p.items.length || guides[p.file] || p.careerGuide)).map(p => `<a href="${p.file}">${esc(p.label)}</a>`).join(' ')}</p>`).join('');
  for (const p of pages) fs.writeFileSync(path.join(dir, p.file), pageHtml({ ...p, orgs }).replace('__MORE__', moreHtml));
  // Index of all SEO pages
  fs.writeFileSync(path.join(dir, 'index.html'), pageHtml({
    file: 'index.html', title: `Sarkari Naukri ${YR} — State-wise, Qualification-wise Jobs | RojgarNest`, h1: `सभी राज्य और श्रेणियाँ — Sarkari Naukri ${YR}`,
    desc: `राज्य-वार, योग्यता-वार (10वीं, 12वीं, ग्रेजुएट, B.Tech) और विभाग-वार सरकारी व प्राइवेट नौकरियाँ ${YR}।`, keywords: `sarkari naukri ${YR}, state wise govt jobs, qualification wise jobs`,
    intro: 'अपना राज्य या श्रेणी चुनें।', items: [], orgs,
  }).replace('__MORE__', moreHtml));

  const jobItems = items.filter(i => i.kind === 'job' && i.id && i.title && i.url);
  for (const item of jobItems) fs.writeFileSync(path.join(jobsDir, `${item.id}.html`), jobPageHtml(item, orgs));

  // sitemap.xml + robots.txt
  const staticPages = ['', 'current-affairs.html', 'mock-test.html', 'iq-quiz.html', 'typing-test.html', 'resume-builder.html', 'refund-policy.html', 'study-material.html', 'admissions.html', 'railway.html', 'flights.html', 'about.html', 'disclaimer.html', 'terms.html', 'privacy.html', 'editorial-policy.html', 'advertise.html', 'contact.html', 'sitemap.html', 'naukri/'];
  const pageUrls = [...staticPages.map(u => ({ loc: BASE + u, lastmod: u === '' ? latestDate(items, today) : fileDate(u, today), changefreq: u === '' ? 'hourly' : 'monthly', priority: u === '' ? '1.0' : '0.5' })),
    // Khaali pages sitemap mein nahi (Google "thin content" pasand nahi karta)
    ...pages.filter(p => p.items.length || guides[p.file] || p.careerGuide).map(p => ({ loc: BASE + 'naukri/' + p.file, lastmod: guides[p.file] ? [latestDate(p.items, ''), '2026-12-17'].sort().pop() : p.items.length ? latestDate(p.items, today) : undefined, changefreq: 'daily', priority: p.group === 'state' || p.group === 'kind' ? '0.9' : '0.8' }))];
  const richJobItems = jobItems.filter(i => indexableJob(i, i.company || orgs[i.source]?.org?.en || i.source, orgs[i.source]?.site || i.apply || i.url));
  const jobUrls = richJobItems.map(i => ({ loc: `${BASE}jobs/${encodeURIComponent(i.id)}.html`, lastmod: isoDate(i.firstSeen) || isoDate(i.date) || today, changefreq: 'daily', priority: '0.7' }));
  fs.writeFileSync(path.join(SITE, 'sitemap-pages.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pageUrls.map(u => sitemapUrl(u.loc, u)).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(SITE, 'sitemap-jobs.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${jobUrls.map(u => sitemapUrl(u.loc, u)).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(SITE, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${BASE}sitemap-pages.xml</loc><lastmod>${today}</lastmod></sitemap>\n  <sitemap><loc>${BASE}sitemap-jobs.xml</loc><lastmod>${today}</lastmod></sitemap>\n</sitemapindex>\n`);
  fs.writeFileSync(path.join(SITE, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
  const feedItems = items.filter(i => ['job', 'fair', 'admit', 'result', 'answerkey'].includes(i.kind)).slice(0, 50);
  // Feed title mein kind ke hisaab se search-friendly prefix (jaise "Sarkari Naukri 2026: ...")
  const FEED_PREFIX = { fair: 'Rozgar Mela', admit: 'Admit Card', result: 'Result', answerkey: 'Answer Key' };
  fs.writeFileSync(path.join(SITE, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>RojgarNest — Latest Jobs and Exam Updates</title>\n<link>${BASE}</link>\n<description>Latest government and private jobs, admit cards, results, answer keys and job fairs from official sources.</description>\n<language>hi-IN</language>\n<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n<atom:link href="${BASE}feed.xml" rel="self" type="application/rss+xml"/>\n${feedItems.map(i => `<item><title>${xml(FEED_PREFIX[i.kind] ? `${FEED_PREFIX[i.kind]}: ${i.title}` : i.title)}</title><link>${i.kind === 'job' ? `${BASE}jobs/${xml(i.id)}.html` : `${BASE}#job=${xml(i.id)}`}</link><guid isPermaLink="false">rojgarnest:${xml(i.id)}</guid><pubDate>${new Date((isoDate(i.date) || isoDate(i.firstSeen) || today) + 'T00:00:00Z').toUTCString()}</pubDate><category>${xml(KIND_LABEL[i.kind] || i.kind)}</category><description>${xml(`Official source: ${i.url}`)}</description></item>`).join('\n')}\n</channel></rss>\n`);
  fs.copyFileSync(path.join(SITE, 'feed.xml'), path.join(SITE, 'rss.xml'));
  const feedLink = `<link rel="alternate" type="application/rss+xml" title="RojgarNest latest jobs and exam updates" href="${BASE}feed.xml">`;
  for (const relative of staticPages.filter(Boolean)) {
    const file = path.join(SITE, relative);
    if (!fs.existsSync(file) || path.extname(file) !== '.html') continue;
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes('application/rss+xml')) {
      fs.writeFileSync(file, html.replace(/(<link rel="canonical"[^>]+>)/, `$1${feedLink}`));
    }
  }
  console.log(`🔎 SEO: ${pages.length + 1} collections + ${jobItems.length} job pages + sitemap index (${pageUrls.length + jobUrls.length} URLs)`);
}

// Seedha chalane par: maujooda jobs.json se pages banao
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  buildSeo(JSON.parse(fs.readFileSync(path.join(SITE, 'data', 'jobs.json'), 'utf8')));
}
