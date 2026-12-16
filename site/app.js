/* ================= RojgarNest — app ================= */
(() => {
'use strict';

// GitHub Pages /index.html serve karta hai; dedicated domain par address bar
// hamesha canonical https://www.rojgarnest.in/ jaisa saaf rakho.
if (/\/index\.html$/i.test(location.pathname)) {
  history.replaceState(null, '', location.pathname.replace(/index\.html$/i, '') + location.search + location.hash);
}

// ---------------- Bhasha (Hindi / English) ----------------
const T = {
  hi: {
    alerts: 'अलर्ट', heroTitle: 'हर <span class="grad">सरकारी और प्राइवेट नौकरी</span>, एक ही जगह',
    heroSub: 'केंद्र सरकार, आपके राज्य और बड़ी कंपनियों की नई भर्तियाँ, एडमिट कार्ड, रिजल्ट और आंसर की — सीधे आधिकारिक वेबसाइटों से।',
    search: 'खोजें: SSC, पुलिस, इंजीनियर, बिहार, Amazon...', searchBtn: 'खोजें',
    updated: d => `लाइव डेटा · अपडेट: ${d}`,
    statJobs: 'खुली भर्तियाँ', statUpdates: 'एडमिट/रिजल्ट/की', statSources: 'आधिकारिक स्रोत', statStates: 'राज्य कवर',
    tabs: { all: 'सभी नौकरियाँ', job: 'नई भर्ती', deputation: 'Deputation Vacancies', admit: 'एडमिट कार्ड', result: 'रिजल्ट', answerkey: 'आंसर की', material: 'स्टडी मटेरियल', railway: 'रेलवे', travel: 'फ़्लाइट / यात्रा', notice: 'सूचनाएँ', portals: 'आधिकारिक पोर्टल', fair: 'रोज़गार मेला' },
    pdfHead: '📄 नोटिफ़िकेशन से मुख्य जानकारी', pdfNote: 'यह जानकारी नोटिफ़िकेशन PDF से अपने आप निकाली गई है — आवेदन से पहले PDF से मिलान ज़रूर करें।', pdfScanned: 'यह नोटिफ़िकेशन स्कैन की हुई PDF है — पूरी जानकारी के लिए PDF खोलें।', fStart: 'आवेदन शुरू', fExam: 'परीक्षा तिथि', fFee: 'आवेदन शुल्क', fPay: 'वेतन / पे लेवल', fSel: 'चयन प्रक्रिया', fMode: 'आवेदन का तरीका', modes: { online: '🌐 ऑनलाइन', offline: '✉️ ऑफ़लाइन / डाक से', walkin: '🚶 वॉक-इन इंटरव्यू' },
    allDist: '🏘️ सभी ज़िले', fPosts: 'पद', fSalary: 'वेतन', fQual: 'योग्यता', fExp: 'अनुभव', fAge: 'आयु सीमा', fCompany: 'कंपनी / विभाग', fVenue: 'स्थान (मेला)', fDesc: 'विवरण', fDistrict: 'ज़िला', years: n => n === 0 ? 'फ़्रेशर' : `${n} साल`, posts: n => `${n} पद`, pdfAd: '📄 विज्ञापन / नोटिफ़िकेशन PDF',
    flLive: '🛫 अभी उड़ान में — भारत के आसमान में (लाइव)', flNote: 'डेटा अपडेट के समय भारत के ऊपर उड़ रहे यात्री विमान, उनका रूट, ऊँचाई और रफ़्तार। रूट आम तौर पर चलने वाला रूट है — देरी, गेट और ताज़ा स्टेटस के लिए एयरलाइन या एयरपोर्ट की आधिकारिक साइट देखें।', allAirlines: 'सभी एयरलाइंस', onGround: 'ज़मीन पर', credit: 'फ़्लाइट डेटा: <a href="https://adsb.lol" target="_blank" rel="noopener noreferrer">adsb.lol</a> (ODbL लाइसेंस) · रूट डेटा: VRS Standing Data',
    rTitle: '🔎 रूट खोजें — दो शहरों के बीच कौन-सी फ़्लाइट चलती है', rFromPh: 'कहाँ से (जैसे Delhi या DEL)', rToPh: 'कहाँ तक (जैसे Patna या PAT)', rHint: 'दोनों शहर लिखें — उस रूट पर चलने वाली सभी फ़्लाइट नंबर दिखेंगे (बीच के स्टॉप समेत)। दिन और समय के लिए एयरलाइन की साइट देखें।', rNoCity: 'यह शहर / एयरपोर्ट नहीं मिला — अंग्रेज़ी नाम या 3 अक्षर का कोड लिखें (जैसे BOM, BLR)।', rNone: 'इस रूट पर कोई फ़्लाइट नहीं मिली।', rFound: n => `${n} फ़्लाइट इस रूट पर चलती हैं:`, flAll: 'सभी एयरपोर्ट', flEnRoute: 'उड़ान जारी', flUnknown: 'अज्ञात', flDep: 'रवाना', flNone: 'अभी उड़ानों का डेटा उपलब्ध नहीं है — कुछ देर बाद देखें।', flUpdated: d => `डेटा अपडेट: ${d}`, ago: m => m < 60 ? `${m} मिनट पहले` : `${Math.floor(m / 60)} घंटे पहले`,
    airlinesT: '✈️ एयरलाइंस — बुकिंग, किराया और आधिकारिक ऑफ़र', airportsT: '🛬 एयरपोर्ट — लाइव फ़्लाइट स्टेटस', travelT: '🧳 यात्रा के लिए ज़रूरी', fareNote: 'ℹ️ किराया (fare) और ऑफ़र हर पल बदलते हैं और इनका कोई मुफ़्त आधिकारिक API नहीं है — सही किराया और ऑफ़र एयरलाइन की आधिकारिक साइट या IRCTC Air पर ही देखें।',
    kind: { job: 'भर्ती', admit: 'एडमिट कार्ड', result: 'रिजल्ट', answerkey: 'आंसर की', material: 'स्टडी मटेरियल', notice: 'सूचना', fair: 'रोज़गार मेला' },
    searchFor: (q, n) => `“${q}” के लिए ${n} परिणाम (सभी सेक्शन में)`, seeAll: n => `सभी ${n} देखें →`, clearSearch: '✕ खोज हटाएँ', searchEmpty: q => `“${q}” के लिए कुछ नहीं मिला`, searchTip: 'कोई और शब्द आज़माएँ — जैसे SSC, डॉक्टर, 10th, बैंक, बिहार, Amazon',
    tagPost: 'श्रेणी', tagQual: 'योग्यता', all: 'सभी', qualNote: 'योग्यता पद के नाम से अनुमानित है — पक्की योग्यता आधिकारिक नोटिफ़िकेशन में देखें।',
    studyFree: '📚 मुफ़्त आधिकारिक पढ़ाई प्लेटफ़ॉर्म', studyPapers: '📝 सिलेबस और पिछले प्रश्न पत्र (आधिकारिक साइटों से)', studyKeys: '🔑 ताज़ा आंसर की देखें →',
    railServices: '🚆 रेलवे सेवाएँ — लाइव ट्रेन, PNR, टिकट (आधिकारिक)', railJobs: '💼 रेलवे नौकरियाँ और सूचनाएँ', railNone: 'अभी कोई रेलवे भर्ती सूचना नहीं मिली — RRB आवेदन पोर्टल ऊपर है।', open: 'खोलें →',
    allStates: '📍 सभी राज्य', allOrgs: '🏢 सभी विभाग / कंपनियाँ', lvAll: 'सभी', lv: { central: 'केंद्र', state: 'राज्य', private: 'प्राइवेट' },
    clear: 'फ़िल्टर हटाएँ',
    groups: { state: s => s ? `${s} सरकार` : 'राज्य सरकारें', central: 'केंद्र सरकार (सभी राज्यों के लिए)', private: 'प्राइवेट कंपनियाँ' },
    found: n => `${n} परिणाम`,
    more: n => `और देखें (${n})`, view: 'देखें', newB: 'नवीनतम / Current',
    daysLeft: n => n === 0 ? 'आज अंतिम दिन' : `${n} दिन बाकी`, closed: 'आवेदन बंद',
    empty: 'इस फ़िल्टर में कुछ नहीं मिला', emptySub: 'राज्य, श्रेणी या खोज बदलकर देखें।',
    published: 'प्रकाशित', lastDate: 'अंतिम तिथि', location: 'स्थान', dept: 'विभाग', source: 'स्रोत', firstSeen: 'हमें मिला',
    openNotice: '📄 आधिकारिक नोटिफ़िकेशन देखें', openPage: '🔗 आधिकारिक पेज देखें', apply: '✅ आवेदन करें / आधिकारिक वेबसाइट', share: '📤 शेयर करें',
    panIndia: 'पूरे भारत में', na: '—',
    alertTitle: '🔔 नई नौकरी अलर्ट', alertSub: 'अपना राज्य और श्रेणी चुनें। साइट खोलने पर आपके लिए आई नई सूचनाएँ यहाँ और ब्राउज़र नोटिफ़िकेशन में दिखेंगी।',
    alertOn: 'अलर्ट चालू करें', browserNotif: 'ब्राउज़र नोटिफ़िकेशन की अनुमति दें', notifOk: 'ब्राउज़र नोटिफ़िकेशन चालू हैं ✓',
    alertNew: n => n ? `पिछली बार के बाद ${n} नई सूचनाएँ` : 'अभी कोई नई सूचना नहीं', markRead: 'सब पढ़ लिया', save: 'सेव करें',
    toastNew: n => `🔔 आपके लिए ${n} नई सूचनाएँ आई हैं`, toastBtn: 'देखें', saved: 'अलर्ट सेव हो गए ✓',
    footer: 'सरकारी और प्राइवेट नौकरियों की जानकारी, आधिकारिक स्रोतों से।',
    disclaimer: 'RojgarNest किसी सरकारी विभाग या कंपनी से जुड़ा नहीं है।',
    portalGo: 'आधिकारिक साइट खोलें →', copied: 'लिंक कॉपी हो गया ✓',
    latest: 'ताज़ा अपडेट', gs: 'नौकरी, विभाग, कंपनी या राज्य खोजें...', gsNone: 'कुछ नहीं मिला', gsAll: n => `सभी ${n} परिणाम देखें →`,
    qNotice: '📄 आधिकारिक सूचना', qApply: '✅ आवेदन करें', qAdmit: '🎫 एडमिट कार्ड खोलें', qResult: '🏆 रिजल्ट खोलें', qAnswer: '🔑 आंसर की खोलें', qOfficial: '🔗 आधिकारिक साइट',
  },
  en: {
    alerts: 'Alerts', heroTitle: 'Every <span class="grad">Government & Private Job</span>, in one place',
    heroSub: 'New recruitments, admit cards, results and answer keys from the Central Government, your state and top companies — straight from official websites.',
    search: 'Search: SSC, police, engineer, Bihar, Amazon...', searchBtn: 'Search',
    updated: d => `Live data · Updated: ${d}`,
    statJobs: 'Open recruitments', statUpdates: 'Admit/Result/Keys', statSources: 'Official sources', statStates: 'States covered',
    tabs: { all: 'All Jobs', job: 'Latest Jobs', deputation: 'Deputation Vacancies', admit: 'Admit Card', result: 'Results', answerkey: 'Answer Key', material: 'Study Material', railway: 'Railway', travel: 'Flights & Travel', notice: 'Notices', portals: 'Official Portals', fair: 'Job Fairs' },
    pdfHead: '📄 Key details from the notification', pdfNote: 'These details are extracted automatically from the notification PDF — always verify with the PDF before applying.', pdfScanned: 'This notification is a scanned PDF — open the PDF for full details.', fStart: 'Application starts', fExam: 'Exam date', fFee: 'Application fee', fPay: 'Pay / Pay level', fSel: 'Selection process', fMode: 'How to apply', modes: { online: '🌐 Online', offline: '✉️ Offline / by post', walkin: '🚶 Walk-in interview' },
    allDist: '🏘️ All districts', fPosts: 'Posts', fSalary: 'Salary', fQual: 'Qualification', fExp: 'Experience', fAge: 'Age limit', fCompany: 'Company / Department', fVenue: 'Venue (fair)', fDesc: 'Description', fDistrict: 'District', years: n => n === 0 ? 'Fresher' : `${n} yrs`, posts: n => `${n} posts`, pdfAd: '📄 Advertisement / notification PDF',
    flLive: '🛫 In the air now — over India (live)', flNote: 'Passenger flights flying over India at the time of the last update, with route, altitude and speed. The route is the usual scheduled route — for delays, gates and live status check the airline or airport official site.', allAirlines: 'All airlines', onGround: 'On ground', credit: 'Flight data: <a href="https://adsb.lol" target="_blank" rel="noopener noreferrer">adsb.lol</a> (ODbL licence) · Route data: VRS Standing Data',
    rTitle: '🔎 Route finder — which flights fly between two cities', rFromPh: 'From (e.g. Delhi or DEL)', rToPh: 'To (e.g. Patna or PAT)', rHint: 'Enter both cities to see every flight number on that route (including stopovers). Check the airline site for days and timings.', rNoCity: 'City / airport not found — type the English name or 3-letter code (e.g. BOM, BLR).', rNone: 'No flights found on this route.', rFound: n => `${n} flights fly on this route:`, flAll: 'All airports', flEnRoute: 'In flight', flUnknown: 'Unknown', flDep: 'Departed', flNone: 'Flight data is not available right now — please check back later.', flUpdated: d => `Data updated: ${d}`, ago: m => m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} hr ago`,
    airlinesT: '✈️ Airlines — booking, fares and official offers', airportsT: '🛬 Airports — live flight status', travelT: '🧳 Travel essentials', fareNote: 'ℹ️ Fares and offers change every moment and there is no free official API for them — check the exact fare and offers only on the airline official site or IRCTC Air.',
    kind: { job: 'Recruitment', admit: 'Admit Card', result: 'Result', answerkey: 'Answer Key', material: 'Study Material', notice: 'Notice', fair: 'Job Fair' },
    searchFor: (q, n) => `${n} results for “${q}” (across all sections)`, seeAll: n => `See all ${n} →`, clearSearch: '✕ Clear search', searchEmpty: q => `Nothing found for “${q}”`, searchTip: 'Try another word — e.g. SSC, doctor, 10th, bank, Bihar, Amazon',
    tagPost: 'Category', tagQual: 'Qualification', all: 'All', qualNote: 'Qualification is estimated from the post name — check the official notification for exact eligibility.',
    studyFree: '📚 Free official study platforms', studyPapers: '📝 Syllabus & previous question papers (from official sites)', studyKeys: '🔑 See latest answer keys →',
    railServices: '🚆 Railway services — live train, PNR, tickets (official)', railJobs: '💼 Railway jobs & notices', railNone: 'No railway recruitment notice right now — the RRB apply portal is above.', open: 'Open →',
    allStates: '📍 All states', allOrgs: '🏢 All departments / companies', lvAll: 'All', lv: { central: 'Central', state: 'State', private: 'Private' },
    clear: 'Clear filters',
    groups: { state: s => s ? `${s} Government` : 'State Governments', central: 'Central Government (open to all states)', private: 'Private Companies' },
    found: n => `${n} results`,
    more: n => `Show more (${n})`, view: 'View', newB: 'LATEST / CURRENT',
    daysLeft: n => n === 0 ? 'Last day today' : `${n} days left`, closed: 'Applications closed',
    empty: 'Nothing found for this filter', emptySub: 'Try changing the state, category or search.',
    published: 'Published', lastDate: 'Last date', location: 'Location', dept: 'Department', source: 'Source', firstSeen: 'Found on',
    openNotice: '📄 View official notification', openPage: '🔗 View official page', apply: '✅ Apply / Official website', share: '📤 Share',
    panIndia: 'Across India', na: '—',
    alertTitle: '🔔 New job alerts', alertSub: 'Pick your state and categories. When you open the site, new updates for you appear here and as a browser notification.',
    alertOn: 'Turn on alerts', browserNotif: 'Allow browser notifications', notifOk: 'Browser notifications are on ✓',
    alertNew: n => n ? `${n} new updates since your last visit` : 'No new updates right now', markRead: 'Mark all read', save: 'Save',
    toastNew: n => `🔔 ${n} new updates for you`, toastBtn: 'View', saved: 'Alerts saved ✓',
    footer: 'Government and private job updates from official sources.',
    disclaimer: 'RojgarNest is not affiliated with any government department or company.',
    portalGo: 'Open official site →', copied: 'Link copied ✓',
    latest: 'Latest Updates', gs: 'Search jobs, departments, companies or states...', gsNone: 'No matches', gsAll: n => `See all ${n} results →`,
    qNotice: '📄 Official notice', qApply: '✅ Apply', qAdmit: '🎫 Open admit card', qResult: '🏆 Open result', qAnswer: '🔑 Open answer key', qOfficial: '🔗 Official site',
  },
};
const KINDS = ['job', 'fair', 'admit', 'result', 'answerkey', 'material', 'notice'];
const TABS = ['all', 'job', 'deputation', 'fair', 'admit', 'result', 'answerkey', 'material', 'notice', 'portals'];
const LEVELS = ['state', 'central', 'private'];
const PAGE = 12;
const ALL_KINDS = ['job', 'admit', 'result', 'answerkey', 'notice', 'fair'];

// ---------------- State ----------------
const S = { dist: '', airline: '', rFrom: '', rTo: '', lang: localStorage.getItem('jd-lang') || 'hi', tab: 'job', st: '', level: '', org: '', q: '', ptag: '', qtag: '', shown: {} };
// Refresh par wahi tab aur filter wapas aayen (sirf isi browser tab ke session tak); page hamesha upar se khule
const VIEW_KEY = 'rn-view';
const VIEW_FIELDS = ['tab', 'st', 'dist', 'level', 'org', 'ptag', 'qtag', 'q', 'searchAll'];
try { const v = JSON.parse(sessionStorage.getItem(VIEW_KEY) || '{}'); VIEW_FIELDS.forEach(k => { if (k in v && k !== 'tab') S[k] = v[k]; }); } catch (e) {}
// Shareable state/district views also make state-wise live verification possible.
const initialView = new URLSearchParams(location.search);
if (initialView.get('state') && STATES[initialView.get('state')]) S.st = initialView.get('state');
if (initialView.get('district')) S.dist = initialView.get('district');
function saveView() { try { sessionStorage.setItem(VIEW_KEY, JSON.stringify(Object.fromEntries(VIEW_FIELDS.map(k => [k, S[k]])))); } catch (e) {} }
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
let DATA = { items: [], orgs: {}, sources: [] };
let searchSuggestions = [];
let activeSuggestion = -1;
const $ = id => document.getElementById(id);
const t = k => T[S.lang][k];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '#';
const stName = s => s ? (S.lang === 'hi' ? (STATES[s] || s) : s) : '';
const deptName = d => DEPTS[d] ? DEPTS[d][S.lang] : d;
const orgName = it => it.company || (it.org && it.org[S.lang]) || it.source;
const TODAY = new Date(new Date().toDateString());
const validDate = iso => /^20\d{2}-\d{2}-\d{2}$/.test(iso || '') && !Number.isNaN(Date.parse(`${iso}T00:00:00`));
const daysFrom = iso => validDate(iso) ? Math.round((new Date(iso + 'T00:00:00') - TODAY) / 864e5) : null;
const fmtDate = iso => validDate(iso) ? new Date(iso + 'T00:00:00').toLocaleDateString(S.lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : t('na');
const when = it => it.date || it.firstSeen;
// Sort ke liye: asli tareekh; na ho to pehli baar dikhne ki tareekh (pehle run wale bina-tareekh items neeche)
const sortKey = it => it.date || (it.firstSeen !== DATA.firstRun ? it.firstSeen : '0000');
const isNew = it => {
  if (it.date) return daysFrom(it.date) !== null && daysFrom(it.date) >= -3;
  return it.firstSeen !== DATA.firstRun && daysFrom(it.firstSeen) !== null && daysFrom(it.firstSeen) >= -3;
};
// Freshly published records always lead; older records follow by publication date.
const freshSort = (a, b) => Number(isNew(b)) - Number(isNew(a)) || sortKey(b).localeCompare(sortKey(a));
const initials = s => (s.match(/\(([A-Z]{2,6})\)/)?.[1] || s.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map(w => w[0]).join('')).slice(0, 3).toUpperCase() || '★';

// ---------------- Filtering ----------------
// State chuna ho to: usi state ki state-government naukriyan + us state/location wali
// private jobs. Generic pan-India central jobs ko state result mein mix nahi karte;
// wo alag Central tab mein milti hain.
// Kendra ki job jiski posting kisi ek rajya mein hai (AIIMS Bhopal, BEL Panchkula...) sirf usi rajya mein; bina jagah wali sab jagah.
// Kai rajyon wali job (Chandigarh, "Mumbai / Bangalore") un sab rajyon mein.
const DELHI_NCR = /\b(delhi|new delhi|gurugram|gurgaon|noida|greater noida|ghaziabad|faridabad|ncr)\b/i;
function inState(it) {
  if (!S.st) return true;
  // Delhi view covers the employment market users understand as Delhi NCR,
  // while Haryana/UP state-government recruitments remain in their own states.
  if (S.st === 'Delhi' && (it.level === 'private' || it.level === 'central' || it.kind === 'fair')
      && DELHI_NCR.test([it.location, it.district, it.title, it.company].join(' '))) return true;
  if (it.level === 'state') return it.state === S.st;
  if (it.states?.length) return it.states.includes(S.st);
  if (it.level === 'central') return it.state === S.st;
  // State view mein sirf usi state/location ki private vacancy dikhayein.
  // Generic India/remote roles "All states" view mein milti rahengi.
  return it.state === S.st;
}
// ---------- Search: text ko ek jaisa banao (b.tech = btech jaisa), shabd alag karo ----------
const norm = s => String(s || '').toLowerCase().replace(/[.\-\/_,()'"’‘“”|:;+&]+/g, ' ').replace(/\s+/g, ' ').trim();
const compact = s => s.replace(/ /g, '');
// Ek-akshar wale shabd pichhle shabd se jude rehte hain: "group d", "b tech"
function qTerms() {
  const out = [];
  for (const w of norm(S.q).split(' ').filter(Boolean)) {
    const last = out[out.length - 1];
    if (last && (w.length === 1 || last.length === 1)) out[out.length - 1] += ' ' + w; else out.push(w);
  }
  return out;
}
// Field category ke aam shabd (dono bhasha) — "doctor", "रेलवे", "पुलिस" se bhi mile
const SYN = {
  medical: 'doctor hospital medical health nurse डॉक्टर अस्पताल चिकित्सा स्वास्थ्य', railway: 'railway rail train रेलवे रेल',
  defence: 'police army defence force पुलिस सेना फ़ौज', teaching: 'teacher teaching शिक्षक अध्यापक', banking: 'bank banking finance बैंक',
  it: 'it software tech आईटी सॉफ्टवेयर', engineering: 'engineer engineering इंजीनियर', apprentice: 'apprentice intern internship अप्रेंटिस', hospitality: 'hotel hospitality chef housekeeping होटल',
  admin: 'clerk office admin क्लर्क', legal: 'law legal कानून', research: 'research scientist अनुसंधान', sales: 'sales marketing सेल्स',
  operations: 'operations logistics delivery', support: 'customer support', civil: 'civil services ias pcs सिविल सेवा',
};
function itemHay(it) {
  if (it._hay) return it._hay;
  const parts = [it.title, it.org?.en, it.org?.hi, it.source, it.location, it.team, it.district, it.company, it.qual, it.state, STATES[it.state], DEPTS[it.dept]?.en, DEPTS[it.dept]?.hi,
    T.hi.kind[it.kind], T.en.kind[it.kind], SYN[it.cat], it.level === 'private' ? 'private प्राइवेट' : 'sarkari govt government सरकारी',
    ...(it.tags || []).flatMap(k => { const d = TAGS.post[k] || TAGS.qual[k]; return d ? [d.en, d.hi, d.en.replace(/[^a-z0-9]/gi, '')] : []; })];
  const h = ' ' + norm(parts.join(' ')) + ' ';
  it._hay = h;
  return it._hay;
}
// Chhote shabd (jaise "it", "ssc") sirf shabd ki shuruaat se mile, taaki galat match na ho
function matchHay(h) {
  const terms = qTerms();
  // "b tech" jaise do-hisse wale shabd "btech" se bhi milein
  return terms.every(w => w.includes(' ')
    ? h.includes(' ' + w + ' ') || h.includes(' ' + compact(w))
    : h.includes(w.length <= 3 ? ' ' + w : w));
}
function matchQ(hay) { return !S.q.trim() || matchHay(' ' + norm(hay) + ' '); }
const linkMatch = l => matchQ([l.name.en, l.name.hi, l.d.en, l.d.hi].join(' '));
const hasTag = (it, t) => !t || (it.tags || []).includes(t);
const isRail = it => it.cat === 'railway' || (it.tags || []).includes('railway');
const isDeputation = it => it.kind === 'job' && it.level !== 'private' && /deputation|प्रतिनियुक्त|प्रतिनियोजन/i.test([it.title, it.desc, it.team, it.org?.en, it.org?.hi, ...(it.tags || [])].join(' '));
function filtered(kind = S.tab, ignoreOrg = false, ignore = '') {
  return DATA.items.filter(it =>
    (kind === 'all' ? ALL_KINDS.includes(it.kind) : kind === 'railway' ? isRail(it) : kind === 'deputation' ? isDeputation(it) : it.kind === kind) && inState(it) && (ignore === 'd' || !S.dist || norm(it.district) === norm(S.dist)) && (!S.level || it.level === S.level) && (ignoreOrg || !S.org || it.source === S.org) &&
    (ignore === 'p' || hasTag(it, S.ptag)) && (ignore === 'q' || hasTag(it, S.qtag)) &&
    (!S.q.trim() || matchHay(itemHay(it))));
}
function portalList() {
  return PORTALS.filter(p => {
    const lvl = p.level;
    if (S.level && lvl !== S.level) return false;
    if (S.st && lvl === 'state' && p.state !== S.st) return false;
    return matchQ([p.name, p.name_hi, p.en, p.hi, p.state, STATES[p.state], deptName(p.dept)].join(' '));
  });
}

// ---------------- Render helpers ----------------
function moveSegPill(seg) {
  const b = seg.querySelector('button.active'); const pill = seg.querySelector('.pill');
  if (!b || !pill) return;
  pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px';
}
function applyText() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-t]').forEach(el => { const v = t(el.dataset.t); if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('[data-t-html]').forEach(el => el.innerHTML = t(el.dataset.tHtml));
  $('q').placeholder = t('search');
  document.querySelectorAll('#lang button').forEach(b => b.classList.toggle('active', b.dataset.l === S.lang));
  const lvBtns = document.querySelectorAll('#fLevel button');
  lvBtns.forEach(b => { b.textContent = b.dataset.v ? t('lv')[b.dataset.v] : t('lvAll'); b.classList.toggle('active', b.dataset.v === S.level); });
  requestAnimationFrame(() => { moveSegPill($('lang')); moveSegPill($('fLevel')); });
  if (DATA.updatedAt) $('updated').textContent = t('updated')(new Date(DATA.updatedAt).toLocaleString(S.lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }));
}

function suggestionPool(query) {
  const needle = norm(query);
  if (!needle || needle.length < 2) return [];
  const seen = new Set();
  const out = [];
  const add = (value, meta, icon, hay = '') => {
    const key = norm(value);
    if (!key || seen.has(key)) return;
    const text = norm([value, meta, hay].join(' '));
    const pos = text.indexOf(needle);
    if (pos < 0) return;
    seen.add(key);
    out.push({ value, meta, icon, rank: (key.startsWith(needle) ? 0 : pos < 24 ? 1 : 2) });
  };
  DATA.items.forEach(it => add(it.title, [orgName(it), stName(it.state)].filter(Boolean).join(' · '), '💼', itemHay(it)));
  Object.values(DATA.orgs || {}).forEach(entry => {
    const name = entry.org?.[S.lang] || entry.org?.en;
    add(name, S.lang === 'hi' ? 'विभाग / कंपनी' : 'Department / Company', '🏢', [entry.org?.en, entry.org?.hi, entry.state].join(' '));
  });
  Object.keys(STATES).forEach(state => add(stName(state), S.lang === 'hi' ? 'राज्य की नौकरियाँ' : 'Jobs in this state', '📍', state));
  return out.sort((a, b) => a.rank - b.rank || a.value.localeCompare(b.value)).slice(0, 8);
}

function closeSuggestions() {
  searchSuggestions = []; activeSuggestion = -1;
  $('searchSuggestions').hidden = true;
  $('q').setAttribute('aria-expanded', 'false');
  $('q').removeAttribute('aria-activedescendant');
}

function renderSuggestions() {
  const query = $('q').value.trim();
  if (query.length < 2) return closeSuggestions();
  searchSuggestions = suggestionPool(query);
  activeSuggestion = -1;
  $('searchSuggestions').innerHTML = searchSuggestions.length
    ? searchSuggestions.map((item, index) => `<button type="button" class="search-suggestion" id="searchSuggestion${index}" role="option" data-suggestion="${index}"><span class="sg-icon" aria-hidden="true">${item.icon}</span><span><b>${esc(item.value)}</b><small>${esc(item.meta)}</small></span></button>`).join('')
    : `<div class="search-suggestion empty" role="option" aria-disabled="true">${esc(t('gsNone'))}</div>`;
  $('searchSuggestions').hidden = false;
  $('q').setAttribute('aria-expanded', 'true');
}

function chooseSuggestion(index) {
  const item = searchSuggestions[index];
  if (!item) return;
  $('q').value = item.value; S.q = item.value; S.searchAll = true;
  closeSuggestions(); resetPaging(); render();
  $('main').scrollIntoView({ behavior: 'smooth' });
}

function moveSuggestion(step) {
  if (!searchSuggestions.length) return;
  activeSuggestion = (activeSuggestion + step + searchSuggestions.length) % searchSuggestions.length;
  $('searchSuggestions').querySelectorAll('[data-suggestion]').forEach((el, index) => el.classList.toggle('active', index === activeSuggestion));
  const active = $(`searchSuggestion${activeSuggestion}`);
  $('q').setAttribute('aria-activedescendant', active.id);
  active.scrollIntoView({ block: 'nearest' });
}

function renderStateSelect() {
  const keys = Object.keys(STATES).sort();
  const opt = k => `<option value="${esc(k)}">${esc(stName(k))}</option>`;
  // Rajya aur kendra shasit pradesh alag-alag group mein
  $('fState').innerHTML = `<option value="">${t('allStates')}</option>`
    + `<optgroup label="${S.lang === 'hi' ? 'राज्य' : 'States'}">${keys.filter(k => !UTS.has(k)).map(opt).join('')}</optgroup>`
    + `<optgroup label="${S.lang === 'hi' ? 'केंद्र शासित प्रदेश' : 'Union Territories'}">${keys.filter(k => UTS.has(k)).map(opt).join('')}</optgroup>`;
  $('fState').value = S.st;
}
// Jile ka filter — chune hue rajya/UT ke saare jile hamesha dikhenge. Data item
// ki spelling/case alag ho to bhi normalised comparison se filter chalega.
function renderDistSelect() {
  const sel = $('fDist'); if (!sel) return;
  const pool = TABS.includes(S.tab) && S.tab !== 'portals' ? filtered(S.tab, true, 'd') : [];
  const directory = S.st && typeof DISTRICTS !== 'undefined' ? (DISTRICTS[S.st] || []) : [];
  const extra = pool.map(i => i.district).filter(Boolean);
  const ds = [...new Set([...directory, ...extra])].sort((a, b) => a.localeCompare(b));
  const counts = Object.fromEntries(ds.map(d => [d, pool.filter(i => norm(i.district) === norm(d)).length]));
  if (S.dist && !ds.some(d => norm(d) === norm(S.dist))) S.dist = '';
  sel.parentElement.style.display = S.st && ds.length ? '' : 'none';
  sel.innerHTML = `<option value="">${t('allDist')}</option>` + ds.map(d => `<option value="${esc(d)}">${esc(d)}${counts[d] ? ` (${counts[d]})` : ''}</option>`).join('');
  sel.value = S.dist;
}
function renderCoverage() {
  const el = $('coverage'); if (!el) return;
  const pool = DATA.items.filter(i => i.kind === 'job' && inState(i));
  if (!S.st || !pool.length) { el.innerHTML = ''; return; }
  const count = (arr, key) => Object.entries(arr.reduce((m, i) => { const v = i[key] || (key === 'source' ? i.org?.en : '') || 'Other'; m[v] = (m[v] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const districtRows = (DISTRICTS[S.st] || []).map(d => {
    const a = pool.filter(i => norm(i.district) === norm(d));
    return [d, a.filter(i => i.level !== 'private').length, a.filter(i => i.level === 'private').length, a.length];
  }).filter(r => r[3]).sort((a, b) => b[3] - a[3] || a[0].localeCompare(b[0]));
  const govt = pool.filter(i => i.level !== 'private');
  const deputation = govt.filter(i => /deputation|प्रतिनियुक्त|प्रतिनियोजन/i.test([i.title, i.desc, i.team, i.org?.en, i.org?.hi, ...(i.tags || [])].join(' ')));
  const stateCards = [
    ['💼', pool.length, S.lang === 'hi' ? 'कुल current openings' : 'Current openings', 'all'],
    ['🏛️', govt.length, S.lang === 'hi' ? 'सरकारी openings' : 'Government openings', 'govt'],
    ['🏢', pool.filter(i => i.level === 'private').length, S.lang === 'hi' ? 'Private openings' : 'Private openings', 'private'],
    ['📍', districtRows.length, S.lang === 'hi' ? 'जिलों में openings' : 'Districts with openings', 'district']
  ];
  // State coverage cards: pehle rajya/kendra sarkari jobs, phir private jobs.
  const sorted = [...pool].sort((a, b) => (a.level === 'private') - (b.level === 'private') || freshSort(a, b));
  const openingCards = sorted.slice(0, 12);
  el.innerHTML = `<div class="coverage-head"><div><h3>📊 ${esc(stName(S.st))} — ${S.lang === 'hi' ? 'आज की current openings' : 'today’s current openings'}</h3><p>${S.lang === 'hi' ? 'Official state/district portals और verified company career feeds से fetched records' : 'Fetched from official state/district portals and verified company career feeds'}</p></div></div>
    <div class="coverage-stat-grid">${stateCards.map(([icon, n, label]) => `<div class="coverage-stat-card"><span>${icon}</span><strong>${n}</strong><small>${label}</small></div>`).join('')}</div>
    <div class="coverage-panel"><h4>🏢 ${S.lang === 'hi' ? 'विभाग / कंपनी के current openings' : 'Current openings by department / company'} <span class="n">${pool.length}</span></h4><div class="grid">${openingCards.map(card).join('')}</div>${pool.length > openingCards.length ? `<button class="more" data-goto="job">${t('seeAll')(pool.length)}</button>` : ''}</div>
    ${districtRows.length ? `<div class="coverage-panel"><h4>🏘️ ${S.lang === 'hi' ? 'जिला-वार current openings' : 'District-wise current openings'}</h4><div class="coverage-mini-grid">${districtRows.map(([d, g, p, n]) => `<div class="coverage-mini-card"><span class="coverage-mini-icon">📍</span><div><b>${esc(d)}</b><small>${n} total · ${g} govt · ${p} private</small></div></div>`).join('')}</div></div>` : ''}
    ${deputation.length ? `<div class="coverage-panel deputation-panel"><h4>📄 ${S.lang === 'hi' ? 'सरकारी विभागों की deputation vacancies' : 'Government department deputation vacancies'} <span class="n">${deputation.length}</span></h4><div class="grid">${deputation.slice(0, 6).map(card).join('')}</div>${deputation.length > 6 ? `<button class="more" data-goto="deputation">${t('seeAll')(deputation.length)}</button>` : ''}</div>` : ''}`;
}
function renderOrgSelect() {
  let opts = [];
  if (S.tab === 'portals') { $('fOrg').parentElement.style.display = 'none'; return; }
  $('fOrg').parentElement.style.display = '';
  const pool = filtered(S.tab, true);
  const counts = {};
  pool.forEach(i => counts[i.source] = (counts[i.source] || 0) + 1);
  opts = Object.keys(counts).map(id => ({ id, name: (DATA.orgs[id]?.org?.[S.lang]) || id, n: counts[id] })).sort((a, b) => a.name.localeCompare(b.name));
  if (S.org && !counts[S.org]) S.org = '';
  $('fOrg').innerHTML = `<option value="">${t('allOrgs')}</option>` + opts.map(o => `<option value="${esc(o.id)}">${esc(o.name)} (${o.n})</option>`).join('');
  $('fOrg').value = S.org;
}
function renderTabs() {
  const tabs = TABS;
  const icons = { all: '🗂️', job: '💼', deputation: '📄', admit: '🎫', result: '🏆', answerkey: '🔑', material: '📚', railway: '🚆', travel: '✈️', notice: '📢', portals: '🏛️', fair: '🤝' };
  $('tabs').innerHTML = tabs.map(k => {
    const n = k === 'portals' ? portalList().length : k === 'material' ? STUDY_LINKS.filter(linkMatch).length + filtered(k).length : filtered(k).length;
    return `<button class="tab ${S.tab === k && !searchMode() ? 'active' : ''}" data-k="${k}">${icons[k]} ${esc(t('tabs')[k])} <span class="count">${n}</span></button>`;
  }).join('');
  requestAnimationFrame(hsRefresh);
}
let filterCarouselStops = [];
function startFilterCarousels() {
  filterCarouselStops.forEach(stop => stop());
  filterCarouselStops = [];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.tag-section:not(.qualification-section) .filter-card-grid').forEach(grid => {
    const cards = [...grid.querySelectorAll('.filter-card')];
    if (cards.length < 2 || grid.scrollWidth <= grid.clientWidth) return;
    const loopCard = cards[0].cloneNode(true);
    loopCard.classList.add('filter-card-clone');
    loopCard.setAttribute('aria-hidden', 'true');
    loopCard.tabIndex = -1;
    grid.append(loopCard);
    let index = 0, timer = 0, frame = 0, paused = false;
    const listeners = [];
    const on = (type, fn) => { grid.addEventListener(type, fn); listeners.push([type, fn]); };
    const centerAt = card => card.offsetLeft - (grid.clientWidth - card.offsetWidth) / 2;
    const markCentered = card => {
      cards.forEach(item => item.classList.remove('is-centered'));
      card.classList.remove('is-centered');
      void card.offsetWidth;
      card.classList.add('is-centered');
    };
    const queue = () => {
      clearTimeout(timer);
      if (!paused) timer = setTimeout(step, 2000);
    };
    const animate = (card, done) => {
      const from = grid.scrollLeft, to = centerAt(card), started = performance.now(), duration = 1600;
      cancelAnimationFrame(frame);
      const tick = now => {
        if (paused) return;
        const p = Math.min(1, (now - started) / duration);
        const eased = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        grid.scrollLeft = from + (to - from) * eased;
        if (p < 1) frame = requestAnimationFrame(tick); else done();
      };
      frame = requestAnimationFrame(tick);
    };
    function step() {
      if (paused) return;
      if (index === cards.length - 1) {
        animate(loopCard, () => {
          grid.scrollLeft = centerAt(cards[0]);
          index = 0;
          markCentered(cards[0]);
          queue();
        });
      } else {
        const targetIndex = index + 1;
        animate(cards[targetIndex], () => { index = targetIndex; markCentered(cards[index]); queue(); });
      }
    }
    const pause = () => { paused = true; clearTimeout(timer); cancelAnimationFrame(frame); };
    const resume = () => { if (!paused) return; paused = false; queue(); };
    on('mouseenter', pause); on('mouseleave', resume);
    on('focusin', pause); on('focusout', e => { if (!grid.contains(e.relatedTarget)) resume(); });
    on('pointerdown', pause); on('pointerup', resume); on('pointercancel', resume);
    grid.scrollLeft = centerAt(cards[0]);
    markCentered(cards[0]);
    queue();
    filterCarouselStops.push(() => {
      clearTimeout(timer); cancelAnimationFrame(frame);
      listeners.forEach(([type, fn]) => grid.removeEventListener(type, fn));
    });
  });
}
// Category (exam / post / group) ab dropdown mein — har option ke aage ginti
function renderCatSelect(filtered) {
  const sel = $('fCat'); if (!sel) return;
  const pool = filtered(S.tab, false, 'p');
  const counts = {};
  pool.forEach(i => (i.tags || []).forEach(tg => { if (TAGS.post[tg]) counts[tg] = (counts[tg] || 0) + 1; }));
  const keys = Object.keys(TAGS.post).filter(k => counts[k] || S.ptag === k);
  sel.innerHTML = `<option value="">${S.lang === 'hi' ? '🗂️ सभी श्रेणियाँ' : '🗂️ All categories'}</option>` +
    keys.map(k => `<option value="${k}">${esc(TAGS.post[k][S.lang])} (${counts[k] || 0})</option>`).join('');
  sel.value = S.ptag || '';
  sel.parentElement.style.display = S.tab === 'portals' || S.tab === 'material' ? 'none' : '';
}
// Category (exam/post/group) aur qualification ke cards — har card par live ginti
function renderTagRows() {
  const box = $('tagRows');
  if (S.tab === 'portals') { box.innerHTML = ''; return; }
  const icons = {
    all: 'all', upsc: 'government', ssc: 'exam', bank: 'bank', railway: 'railway', police: 'shield', teacher: 'teacher',
    hospital: 'hospital', jr: 'doctor', sr: 'doctor', clerk: 'folder', jrclerk: 'folder', grpA: 'group', grpB: 'group',
    grpC: 'group', grpD: 'group', itsec: 'computer', engg: 'engineering', apprentice: 'tools', hotel: 'business', q10: 'school', q12: 'school',
    grad: 'graduate', btech: 'engineering', mtech: 'engineering', bca: 'computer', bba: 'business', mba: 'business', accounts: 'accounts',
    ca: 'accounts', icwa: 'accounts', phd: 'research', mbbs: 'doctor', nursing: 'nursing', diploma: 'certificate', iti: 'tools',
  };
  const row = (key, label, defs, which) => {
    const pool = filtered(S.tab, false, which);
    const counts = {};
    pool.forEach(i => (i.tags || []).forEach(tg => { if (defs[tg]) counts[tg] = (counts[tg] || 0) + 1; }));
    const keys = Object.keys(defs).filter(k => counts[k] || S[key] === k);
    if (!keys.length) return '';
    const tone = i => ['blue', 'violet', 'green', 'orange', 'pink', 'cyan'][i % 6];
    // Har category ka apna pakka rang — carousel mein position badle to bhi rang wahi rahe
    const hues = {
      upsc: '#b45309', ssc: '#2563eb', bank: '#059669', railway: '#dc2626', police: '#4d7c0f', teacher: '#d97706',
      hospital: '#e11d48', jr: '#db2777', sr: '#c026d3', clerk: '#7c3aed', jrclerk: '#6d28d9', grpA: '#0369a1',
      grpB: '#0891b2', grpC: '#0d9488', grpD: '#65a30d', itsec: '#4f46e5', engg: '#ea580c', apprentice: '#ca8a04', hotel: '#be123c',
      q10: '#16a34a', q12: '#0284c7', grad: '#7c3aed', btech: '#ea580c', mtech: '#c2410c', bca: '#4f46e5', bba: '#0d9488',
      mba: '#9333ea', accounts: '#047857', ca: '#15803d', icwa: '#0f766e', phd: '#be185d', mbbs: '#e11d48',
      nursing: '#db2777', diploma: '#ca8a04', iti: '#a16207',
    };
    const card = (k, name, n, css, active) => `<button class="filter-card ${css} ${active ? 'active' : ''}"${hues[k] ? ` style="--chip-color:${hues[k]}"` : ''} aria-label="${esc(name)}" aria-pressed="${active}" data-tk="${key}" data-tv="${k}">
      <svg class="filter-card-icon" aria-hidden="true" focusable="false"><use href="assets/category-icons.svg#${icons[k] || 'all'}"></use></svg>
      <span class="filter-card-copy"><b>${esc(name)}</b>${k ? `<small>${which === 'q' ? n : `${n} ${S.lang === 'hi' ? 'अवसर' : n === 1 ? 'opening' : 'openings'}`}</small>` : which === 'q' ? '' : `<small>${S.lang === 'hi' ? 'सभी देखें' : 'View all'}</small>`}</span>
    </button>`;
    const cards = keys.map((k, i) => card(k, defs[k][S.lang], counts[k] || 0, `tone-${tone(i)}`, S[key] === k)).join('');
    const controls = which === 'q'
      ? `<div class="hs qualification-hs"><button class="hs-btn l" aria-label="${S.lang === 'hi' ? 'योग्यता बाएँ स्क्रॉल करें' : 'Scroll qualifications left'}">‹</button><div class="filter-card-grid hs-track" data-filter-grid="${key}">${card('', t('all'), 0, 'tone-all', !S[key])}${cards}</div><button class="hs-btn r" aria-label="${S.lang === 'hi' ? 'योग्यता दाएँ स्क्रॉल करें' : 'Scroll qualifications right'}">›</button></div>`
      : `<div class="filter-card-row"><div class="filter-card-pinned">${card('', S.lang === 'hi' ? 'सभी नौकरियाँ' : 'All Jobs', 0, 'tone-all', !S[key])}</div><div class="filter-card-grid" data-filter-grid="${key}">${cards}</div></div>`;
    return `<section class="tag-section ${which === 'q' ? 'qualification-section' : ''}" aria-label="${esc(label)}">
      <h2 class="tag-section-title">${esc(label)}</h2>${controls}
    </section>`;
  };
  renderCatSelect(filtered);
  box.innerHTML = row('ptag', t('tagPost'), TAGS.post, 'p') + row('qtag', t('tagQual'), TAGS.qual, 'q') +
    (S.qtag ? `<div class="qual-note">ℹ️ ${esc(t('qualNote'))}</div>` : '');
  requestAnimationFrame(() => { startFilterCarousels(); hsRefresh(); });
}

// ---------------- Horizontal scroll (chips / tabs): mouse wheel, drag, arrows ----------------
function hsUpdate(hs) {
  const tr = hs.querySelector('.hs-track'); if (!tr) return;
  hs.classList.toggle('can-l', tr.scrollLeft > 8);
  hs.classList.toggle('can-r', tr.scrollLeft + tr.clientWidth < tr.scrollWidth - 8);
}
function hsRefresh() { document.querySelectorAll('.hs').forEach(hsUpdate); }
// Mouse wheel upar/neeche ghumane par row left/right chalti hai
document.addEventListener('wheel', e => {
  const tr = e.target.closest?.('.hs-track');
  if (!tr || tr.scrollWidth <= tr.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const atStart = tr.scrollLeft <= 0 && e.deltaY < 0;
  const atEnd = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 1 && e.deltaY > 0;
  if (atStart || atEnd) return; // kinare par ho to page normal scroll ho
  e.preventDefault();
  tr.scrollLeft += e.deltaY;
  hsUpdate(tr.parentElement);
}, { passive: false });
// Arrow buttons
document.addEventListener('click', e => {
  const b = e.target.closest('.hs-btn'); if (!b) return;
  const tr = b.parentElement.querySelector('.hs-track');
  tr.scrollBy({ left: (b.classList.contains('l') ? -1 : 1) * tr.clientWidth * 0.7, behavior: 'smooth' });
});
document.addEventListener('scroll', e => { if (e.target.classList?.contains('hs-track')) hsUpdate(e.target.parentElement); }, true);
// Mouse se pakadkar kheenchna (drag)
let drag = null;
document.addEventListener('pointerdown', e => {
  const tr = e.target.closest('.hs-track');
  if (!tr || e.pointerType !== 'mouse' || e.button !== 0) return;
  drag = { tr, x: e.clientX, left: tr.scrollLeft, moved: false };
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; drag.tr.classList.add('dragging'); }
  if (drag.moved) drag.tr.scrollLeft = drag.left - dx;
});
document.addEventListener('pointerup', () => {
  if (!drag) return;
  const d = drag; drag = null; d.tr.classList.remove('dragging');
  // Kheenchne ke baad chip par galti se click na ho
  if (d.moved) document.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
});
window.addEventListener('resize', hsRefresh);

function renderStats() {
  const jobs = DATA.items.filter(i => i.kind === 'job').length;
  const upd = DATA.items.filter(i => i.kind !== 'job' && i.kind !== 'notice').length;
  const srcOk = DATA.sources.filter(s => s.ok).length;
  const states = new Set(DATA.items.filter(i => i.state).map(i => i.state)).size;
  const cells = [[jobs, 'statJobs'], [upd, 'statUpdates'], [srcOk, 'statSources'], [states, 'statStates']];
  $('stats').innerHTML = cells.map(([n, k]) => `<div class="stat"><b data-count="${n}">0</b><small>${esc(t(k))}</small></div>`).join('');
  $('stats').querySelectorAll('[data-count]').forEach(el => countUp(el, +el.dataset.count));
}
function countUp(el, to) {
  const t0 = performance.now(), dur = 1100;
  const step = now => { const p = Math.min(1, (now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

function jobFacts(it) {
  const p = it.pdfInfo || {};
  const hi = S.lang === 'hi';
  const groups = new Map();
  for (const [category, amount] of Object.entries(it.fees || p.fees || {})) {
    if (amount == null || amount === '') continue;
    if (!groups.has(amount)) groups.set(amount, []);
    groups.get(amount).push(category);
  }
  const fact = (key,value) => `<div><dt>${esc(key)}</dt><dd>${esc(value || '-')}</dd></div>`;
  const fees = [...groups].map(([amount,names]) =>
    `<div class="fee-line"><span>${esc(names.join(' · '))}</span><b>${esc(amount === 'Exempt / Nil' && hi ? 'छूट' : amount)}</b></div>`).join('');
  const age = p.age || [it.minAge && (hi ? 'न्यूनतम ' : 'Min ') + it.minAge, it.maxAge && (hi ? 'अधिकतम ' : 'Max ') + it.maxAge].filter(Boolean).join(' · ');
  return `<dl class="job-facts">
    ${fact(hi ? 'प्रकाशन तिथि' : 'Posting date', validDate(it.date) && fmtDate(it.date))}
    ${fact(t('lastDate'), validDate(it.lastDate) && fmtDate(it.lastDate))}
    ${fact(t('fAge'),age)}
    <div class="job-fees"><dt>${hi ? 'आवेदन शुल्क' : 'Application fee'}</dt><dd>${fees || esc(p.fee || '-')}${p.feeNote ? `<small>${esc(p.feeNote)}</small>` : ''}</dd></div>
  </dl>`;
}
function card(it) {
  const dl = it.lastDate ? daysFrom(it.lastDate) : null;
  const where = it.kind === 'job' && !it.location && !it.state && !it.district && !it.panIndia ? '-' : it.district ? `${it.district}, ${stName(it.state)}` : it.level === 'state' ? stName(it.state) : it.level === 'private' ? (it.location ? it.location.split(',')[0] : (it.state ? stName(it.state) : t('panIndia'))) : it.kind === 'job' ? it.location || stName(it.state) || '-' : t('lv').central;
  return `<article class="card ${it.level}" data-id="${it.id}" tabindex="0">
    ${isNew(it) ? `<span class="new-badge">${t('newB')}</span>` : ''}
    <div class="org"><span class="avatar">${esc(initials(it.org?.en || it.source))}</span><span>${esc(orgName(it))}</span></div>
    <h3>${esc(it.title)}</h3>
    <div class="meta">
      <span class="tag k-${it.kind}">${esc(t('kind')[it.kind])}</span>
      <span class="tag">📍 ${esc(where)}</span>
      ${it.team ? `<span class="tag">${esc(it.team.slice(0, 28))}</span>` : ''}
      ${(it.tags || []).filter(x => TAGS.qual[x]).slice(0, 3).map(x => `<span class="tag q">🎓 ${esc(TAGS.qual[x][S.lang])}</span>`).join('')}
      ${dl !== null ? `<span class="tag last">⏳ ${esc(dl >= 0 ? t('daysLeft')(dl) : t('closed'))}</span>` : ''}
    </div>
    ${it.vacancies || it.salary || it.pdfInfo?.mode ? `<div class="card-facts">${it.vacancies ? `<span>👥 ${esc(t('posts')(it.vacancies))}</span>` : ''}${it.salary && it.salary.length < 40 ? `<span>💰 ${esc(it.salary)}</span>` : ''}${it.pdfInfo?.mode ? `<span>${esc(t('modes')[it.pdfInfo.mode])}</span>` : ''}</div>` : ''}
    ${it.kind === 'job' ? jobFacts(it) : ''}
    <div class="quick">${quickLinks(it)}</div>
    <div class="card-foot"><span>${it.kind === 'job' ? '' : '🗓️ ' + esc(fmtDate(when(it)))}</span><span class="cta">${t('view')} →</span></div>
  </article>`;
}
// Card par seedhe links: notification (PDF/page) aur apply
function quickLinks(it) {
  const a = (href, cls, label) => safeUrl(href) === '#' ? '' : `<a class="${cls}" href="${esc(safeUrl(href))}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  if (it.level === 'private' && it.kind === 'job') {
    return applicationUrl(it) ? a(applicationUrl(it), 'apply', t('qApply')) : a(it.url, '', t('qOfficial'));
  }
  if (it.kind === 'admit') {
    const direct = it.apply && it.apply !== it.url && it.apply !== it.site ? it.apply : it.url;
    return a(direct, 'apply', t('qAdmit'));
  }
  if (it.kind === 'result') return a(it.url, 'apply', t('qResult'));
  if (it.kind === 'answerkey') return a(it.url, 'apply', t('qAnswer'));
  const notice = a(it.url, '', it.isPdf ? t('qNotice') : t('qOfficial'));
  if (it.kind === 'job' && applicationUrl(it) !== it.url) return notice + a(applicationUrl(it), 'apply', t('qApply'));
  return notice;
}
function applicationUrl(item) {
  const url = safeUrl(item.apply);
  if (url === '#' || item.pdfInfo?.mode === 'offline' || item.pdfInfo?.mode === 'walkin') return '';
  try {
    const destination = new URL(url);
    const site = item.site ? new URL(item.site) : null;
    if (destination.pathname === '/' && !destination.search) return '';
    if (site && destination.origin === site.origin && destination.pathname.replace(/\/$/, '') === site.pathname.replace(/\/$/, '') && destination.search === site.search) return '';
    if (/\.pdf$/i.test(destination.pathname) || /admitcard|callletter/i.test(destination.pathname)) return '';
    return url;
  } catch { return ''; }
}
function portalCard(p) {
  return `<article class="card portal ${p.level}">
    <div class="org"><span class="avatar">${esc(initials(p.name))}</span><span>${esc(p.level === 'state' ? stName(p.state) : t('lv')[p.level])} · ${esc(deptName(p.dept))}</span></div>
    <h3>${esc(S.lang === 'hi' && p.name_hi ? p.name_hi : p.name)}</h3>
    <p>${esc(p[S.lang])}</p>
    <a class="go-link" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer">${t('portalGo')}</a>
  </article>`;
}

function linkCard(l) {
  return `<a class="card link-card in" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">
    <span class="lc-icon">${l.icon}</span><div><h3>${esc(l.name[S.lang])}</h3><p>${esc(l.d[S.lang])}</p></div><span class="cta">${t('open')}</span></a>`;
}
function sectionHead(title, n) { return `<div class="group-head"><span class="bar" style="background:var(--brand)"></span><h2>${esc(title)}</h2>${n != null ? `<span class="n">${n}</span>` : ''}</div>`; }

const searchMode = () => S.searchAll && !!S.q.trim();

// Poori site mein search: har section ke results alag-alag
function renderSearch() {
  const icons = { job: '💼', admit: '🎫', result: '🏆', answerkey: '🔑', material: '📚', railway: '🚆', travel: '✈️', notice: '📢', portals: '🏛️', fair: '🤝' };
  const by = freshSort;
  const sections = [];
  for (const k of KINDS) {
    const list = filtered(k).sort(by);
    const links = k === 'material' ? STUDY_LINKS.filter(linkMatch) : [];
    if (list.length || links.length) sections.push({ k, n: list.length + links.length, html: links.map(linkCard).join('') + list.slice(0, 6).map(card).join('') });
  }
  const portals = portalList();
  if (portals.length) sections.push({ k: 'portals', n: portals.length, html: portals.slice(0, 6).map(portalCard).join('') });
  const total = sections.reduce((a, x) => a + x.n, 0);
  $('resultLine').textContent = t('searchFor')(S.q.trim(), total);
  $('sourceLine').innerHTML = `<button class="chip-clear" data-clearq>${t('clearSearch')}</button>`;
  $('results').innerHTML = total ? sections.map(x => `<section class="group">${sectionHead(icons[x.k] + ' ' + t('tabs')[x.k], x.n)}
      ${x.html ? `<div class="grid">${x.html}</div>` : ''}${x.after || ''}
      ${x.n > 6 ? `<button class="more" data-goto="${x.k}">${t('seeAll')(x.n)}</button>` : ''}</section>`).join('')
    : `<div class="empty"><span class="big">🔎</span><b>${esc(t('searchEmpty')(S.q.trim()))}</b><br>${t('searchTip')}</div>`;
  reveal();
}

function render() {
  saveView();
  renderTabs();
  if (searchMode()) { $('tagRows').innerHTML = ''; $('fOrg').parentElement.style.display = 'none'; return renderSearch(); }
  renderOrgSelect(); renderDistSelect(); renderCoverage(); renderTagRows();
  if (S.tab === 'material') return renderSpecial(STUDY_LINKS, t('studyFree'), t('studyPapers'), '', true);
  const isPortal = S.tab === 'portals';
  const list = isPortal ? portalList() : filtered().sort(freshSort);
  $('resultLine').textContent = t('found')(list.length);
  // Source-health telemetry is monitored internally; job seekers only need
  // the useful result count and cards.
  $('sourceLine').textContent = '';

  if (!list.length) {
    $('results').innerHTML = `<div class="empty"><span class="big">🔎</span><b>${t('empty')}</b><br>${t('emptySub')}</div>`;
    return;
  }
  // Teen alag group: rajya sarkar / kendra sarkar / private
  const order = S.st ? ['state', 'central', 'private'] : ['central', 'state', 'private'];
  // Upar ek jump bar: sarkari, rajya aur PRIVATE jobs seedhe khul jaayein (private neeche chhup na jaye)
  const jumpCount = lv => list.filter(i => i.level === lv).length;
  const jump = order.filter(lv => jumpCount(lv)).map(lv => `<a class="jump jump-${lv}" href="#grp-${lv}">${esc(t('groups')[lv] && lv !== 'state' ? t('groups')[lv] : (lv === 'state' ? t('groups').state(stName(S.st)) : ''))} <b>${jumpCount(lv)}</b></a>`).join('');
  $('results').innerHTML = (jump ? `<nav class="jump-bar" aria-label="Groups">${jump}</nav>` : '') + order.map(lv => {
    const items = list.filter(i => i.level === lv);
    if (!items.length) return '';
    const shown = S.shown[lv] || PAGE;
    const title = lv === 'state' ? t('groups').state(stName(S.st)) : t('groups')[lv];
    return `<section class="group g-${lv}" id="grp-${lv}">
      <div class="group-head"><span class="bar"></span><h2>${esc(title)}</h2><span class="n">${items.length}</span></div>
      <div class="grid">${items.slice(0, shown).map(isPortal ? portalCard : card).join('')}</div>
      ${items.length > shown ? `<button class="more" data-more="${lv}">${t('more')(items.length - shown)}</button>` : ''}
    </section>`;
  }).join('');
  reveal();
}

// Railway / Study: upar official links, neeche scraper ka data
function renderSpecial(links, linksTitle, listTitle, emptyMsg, study) {
  links = links.filter(linkMatch);
  const list = filtered().sort(freshSort);
  $('resultLine').textContent = t('found')(list.length + links.length);
  $('sourceLine').textContent = '';
  const shown = S.shown.special || PAGE;
  // Hamari site par hi download hone wale papers (study-material.html) — sabse upar
  const own = study ? `<a class="card link-card in" href="study-material.html"><span class="lc-icon">📥</span><div><h3>${S.lang === 'hi' ? 'पिछले साल के प्रश्न पत्र — RojgarNest से डाउनलोड' : 'Previous Year Papers — download from RojgarNest'}</h3><p>${S.lang === 'hi' ? 'UPSC, RAS, HCS, पुलिस SI, JE, REET, CET, CBSE के पेपर, सिलेबस और हिंदी-English नोट्स' : 'UPSC, RAS, HCS, Police SI, JE, REET, CET, CBSE papers, syllabus and Hindi-English notes'}</p></div><span class="cta">${t('open')}</span></a>` : '';
  $('results').innerHTML = `<section class="group">${sectionHead(linksTitle, links.length)}<div class="grid links">${own}${links.map(linkCard).join('')}</div></section>
    <section class="group">${sectionHead(listTitle, list.length)}
      ${study ? `<button class="chip-clear" data-goto="answerkey">${t('studyKeys')}</button>` : ''}
      ${list.length ? `<div class="grid">${list.slice(0, shown).map(card).join('')}</div>` : (emptyMsg ? `<div class="empty">${esc(emptyMsg)}</div>` : '')}
      ${list.length > shown ? `<button class="more" data-more="special">${t('more')(list.length - shown)}</button>` : ''}
    </section>`;
  reveal();
}

// Cards scroll karne par ek-ek karke animate hote hain
let io;
function reveal() {
  io?.disconnect();
  io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.card:not(.in)').forEach((c, i) => { c.style.transitionDelay = `${(i % 6) * 55}ms`; io.observe(c); });
}

// ---------------- Detail modal ----------------
function jobDetailTables(it, where) {
  const p = it.pdfInfo || {};
  const na = '-';
  const val = v => v === 0 ? 0 : v || na;
  const row = (k, v) => v == null || v === "" || v === na ? "" : `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`;
  const sector = it.source === 'hrex' ? (S.lang === 'hi' ? 'रोज़गार पोर्टल की सूची' : 'Employment exchange listing') : it.level === 'private' ? (S.lang === 'hi' ? 'प्राइवेट / कॉर्पोरेट' : 'Private / Corporate') : it.level === 'state' ? (S.lang === 'hi' ? 'राज्य सरकार' : 'State Government') : it.dept === 'psu' ? 'PSU / Contractual' : it.dept === 'railway' ? 'Railway' : it.dept === 'health' ? 'Government Hospital / Health' : (S.lang === 'hi' ? 'केंद्र सरकार' : 'Central Government');
  const mode = p.mode && t('modes')[p.mode] ? t('modes')[p.mode] : na;
  const fees = it.fees || p.fees || {};
  const categories = it.categories || p.categories || {};
  const feeRows = [p.fee && row(S.lang === 'hi' ? 'आवेदन शुल्क (आधिकारिक विवरण)' : 'Application Fee (official text)', p.fee),
    ...Object.entries(fees).map(([name, value]) => row(`${name} ${t('fFee')}`, value)), p.feeNote && row(t('fFee'),p.feeNote)].filter(Boolean).join('');
  const categoryHeaders = Object.keys(categories);
  const age = p.age || [it.minAge && 'Min ' + it.minAge, it.maxAge && 'Max ' + it.maxAge].filter(Boolean).join(', ');
  const postHeaders = ['Post Name', 'Total', ...categoryHeaders, age ? 'Age Limit' : it.agePreference ? 'Age preference' : 'Age Limit', 'Qualification'];
  const postValues = [it.title, it.vacancies, ...categoryHeaders.map(name => categories[name]), age || it.agePreference, it.qual || p.qual];

  const officialSite = it.site || it.apply || it.url;
  const actionRow = (k, href, label) => safeUrl(href) === '#' ? '' : `<tr><th>${esc(k)}</th><td><a href="${esc(safeUrl(href))}" target="_blank" rel="noopener noreferrer nofollow">${esc(label)}</a></td></tr>`;
  return `<h3>${S.lang === 'hi' ? '1. विवरण और सेक्टर' : '1. Overview & Sector Details'}</h3><div class="table-scroll"><table class="adv-table"><tbody>${row(S.lang === 'hi' ? 'विभाग / कंपनी' : 'Department / Company Name', orgName(it))}${row(S.lang === 'hi' ? 'सेक्टर / प्रकार' : 'Sector / Type', sector)}${row(S.lang === 'hi' ? 'राज्य / ज़िला' : 'State / District Location', [it.district, where].filter(Boolean).join(', '))}${row(S.lang === 'hi' ? 'कुल पद' : 'Total Vacancies', it.vacancies)}${it.salary ? row(t('fPay'), it.salary) : ''}${it.exp != null ? row(S.lang === 'hi' ? 'अनुभव' : 'Experience as listed', it.exp) : ''}${it.agePreference && age ? row(S.lang === 'hi' ? 'आयु वरीयता' : 'Age preference', it.agePreference) : ''}${row(S.lang === 'hi' ? 'आवेदन का तरीका' : 'Application Mode', mode)}</tbody></table></div>
  ${it.date || it.lastDate || p.startDate || p.feeLastDate || p.examDate || feeRows ? `<h3>${S.lang === 'hi' ? '2. महत्वपूर्ण तिथियाँ और शुल्क' : '2. Important Dates & Application Fees'}</h3><div class="table-scroll"><table class="adv-table"><tbody>${row(S.lang === 'hi' ? 'नोटिफ़िकेशन तिथि' : 'Notification Date', it.date ? fmtDate(it.date) : '')}${row(t('fStart'), p.startDate ? fmtDate(p.startDate) : '')}${row(t('lastDate'), it.lastDate ? fmtDate(it.lastDate) : '')}${row(S.lang === 'hi' ? 'फ़ीस अंतिम तिथि' : 'Fee Last Date', p.feeLastDate ? fmtDate(p.feeLastDate) : '')}${row(t('fExam'), p.examDate ? fmtDate(p.examDate) : '')}${feeRows}</tbody></table></div>` : ''}
  <h3>${S.lang === 'hi' ? '3. पद, श्रेणी, आयु और योग्यता' : '3. Post, Vacancy, Age & Qualification'}</h3><div class="table-scroll"><table class="adv-table"><thead><tr>${postHeaders.map(name => `<th>${esc(name)}</th>`).join('')}</tr></thead><tbody><tr>${postValues.map(value => `<td>${esc(val(value))}</td>`).join('')}</tr></tbody></table></div>
  <h3>${S.lang === 'hi' ? '4. आधिकारिक लिंक' : '4. Official Action Links'}</h3><div class="table-scroll"><table class="adv-table"><tbody>${actionRow('Application portal', applicationUrl(it), 'Open official application portal')}${actionRow('Official vacancy source', it.url, 'Read vacancy details and application instructions')}${actionRow('Source website', officialSite, 'Visit source website')}</tbody></table></div>`;
}

function openItem(id) {
  const it = DATA.items.find(i => i.id === id); if (!it) return;
  const shareUrl = `${location.origin}${location.pathname}#job=${encodeURIComponent(id)}`;
  const shareText = `${it.title} — ${orgName(it)}`;
  const dl = it.lastDate ? daysFrom(it.lastDate) : null;
  const admitDirect = it.kind === 'admit' && it.apply && it.apply !== it.url && it.apply !== it.site;
  const jobApply = it.kind === 'job' ? applicationUrl(it) : '';
  const where = it.kind === 'job' ? it.location || stName(it.state) || (it.panIndia ? t('panIndia') : '-') : it.level === 'state' ? stName(it.state) : it.level === 'private' ? (it.location || t('panIndia')) : t('lv').central;
  const m = $('modal');
  m.style.setProperty('--c', `var(--${it.level})`);
  m.innerHTML = `
    <div class="modal-top">
      <button class="close" data-close aria-label="Close">✕</button>
      <div class="org"><span class="avatar" style="--c:var(--${it.level})">${esc(initials(it.org?.en || it.source))}</span><b>${esc(orgName(it))}</b></div>
      <h2>${esc(it.title)}</h2>
      <div class="meta" style="margin-top:12px"><span class="tag k-${it.kind}">${esc(t('kind')[it.kind])}</span><span class="tag">${esc(t('lv')[it.level])}</span>${isNew(it) ? `<span class="tag last">${t('newB')}</span>` : ''}</div>
    </div>
    <div class="modal-body">
      ${it.kind === 'job' ? jobDetailTables(it, where) : ''}
      ${it.qual ? `<div class="detail-block"><small>🎓 ${t('fQual')}</small><p>${esc(it.qual)}</p></div>` : ''}
      ${it.venue ? `<div class="detail-block"><small>📍 ${t('fVenue')}</small><p>${esc(it.venue)}</p></div>` : ''}
      ${it.desc ? `<div class="detail-block"><small>📝 ${t('fDesc')}</small><p>${esc(it.desc)}</p></div>` : ''}
      ${pdfBlock(it)}
      ${it.kind === 'result' && it.isPdf ? `<div class="pdf-box"><b>📄 ${S.lang === 'hi' ? 'रिजल्ट PDF' : 'Result PDF'}</b><iframe title="${esc(it.title)}" src="${esc(safeUrl(it.url))}" loading="lazy" style="width:100%;height:480px;border:1px solid var(--line);border-radius:10px;margin-top:10px"></iframe><p><a class="btn primary" href="${esc(safeUrl(it.url))}" target="_blank" rel="noopener noreferrer" download>${S.lang === 'hi' ? 'रिजल्ट PDF डाउनलोड करें' : 'Download Result PDF'}</a></p></div>` : ''}
      <div class="actions">
        ${safeUrl(it.url) !== '#' && it.url !== jobApply ? `<a class="btn ${it.kind === 'job' || admitDirect ? '' : 'primary'}" href="${esc(safeUrl(it.url))}" target="_blank" rel="noopener noreferrer">${it.kind === 'admit' ? (admitDirect ? t('qNotice') : t('qAdmit')) : it.kind === 'result' ? t('qResult') : it.kind === 'answerkey' ? t('qAnswer') : it.isPdf ? t('openNotice') : t('openPage')}</a>` : ''}
        ${jobApply || admitDirect ? `<a class="btn primary" href="${esc(safeUrl(jobApply || it.apply))}" target="_blank" rel="noopener noreferrer">${it.kind === 'admit' ? t('qAdmit') : t('apply')}</a>` : ''}
        ${it.pdf ? `<a class="btn" href="${esc(safeUrl(it.pdf))}" target="_blank" rel="noopener noreferrer">${t('pdfAd')}</a>` : ''}
        <button class="btn" data-share="${it.id}">${t('share')}</button>
        <a class="btn" href="contact.html?purpose=Job+information+correction+%2F+Broken+link&amp;subject=${encodeURIComponent('Correction ' + it.id + ' — ' + it.title)}">${S.lang === 'hi' ? 'गलती बताएं' : 'Report an error'}</a>
        <a class="btn" href="https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}" target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">WhatsApp</a>
        <a class="btn" href="https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener noreferrer" aria-label="Share on Telegram">Telegram</a>
      </div>
    </div>`;
  $('overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  history.replaceState(null, '', '#job=' + it.id);
}
// Notification PDF se nikali jaankari (scraper/pdfinfo.js)
function pdfBlock(it) {
  if (it.pdfScanned) return `<div class="pdf-box"><b>${t('pdfHead')}</b><p class="pdf-note">${t('pdfScanned')}</p></div>`;
  const p = it.pdfInfo; if (!p) return '';
  const today = new Date().toISOString().slice(0, 10);
  const facts = [
    p.posts && [t('fPosts'), '👥 ' + p.posts],
    p.startDate && [t('fStart'), fmtDate(p.startDate)],
    p.lastDate && p.lastDate >= today && [t('lastDate'), '⏳ ' + fmtDate(p.lastDate)],
    p.examDate && p.examDate >= today && [t('fExam'), '📝 ' + fmtDate(p.examDate)],
    p.age && [t('fAge'), p.age.replace(/^(.*?\d)(?= \(|$)/, S.lang === 'hi' ? '$1 वर्ष' : '$1 yrs')],
    p.mode && [t('fMode'), t('modes')[p.mode]],
  ].filter(Boolean);
  const blocks = [
    p.fee && [t('fFee'), '💳', p.fee],
    p.pay && it.salary !== p.pay && [t('fPay'), '💰', p.pay],
    p.selection && [t('fSel'), '✅', p.selection],
  ].filter(Boolean);
  if (!facts.length && !blocks.length) return '';
  return `<div class="pdf-box"><b>${t('pdfHead')}</b>
    ${facts.length ? `<div class="facts">${facts.map(([k, v]) => `<div class="fact"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
    ${blocks.map(([k, i, v]) => `<div class="detail-block"><small>${i} ${esc(k)}</small><p>${esc(v)}</p></div>`).join('')}
    <p class="pdf-note">ℹ️ ${t('pdfNote')}</p></div>`;
}
function closeModal() {
  $('overlay').classList.remove('open'); document.body.style.overflow = '';
  if (location.hash) history.replaceState(null, '', location.pathname);
}
async function share(id) {
  const it = DATA.items.find(i => i.id === id);
  const url = location.origin + location.pathname + '#job=' + id;
  const text = `${it.title} — ${orgName(it)}`;
  if (navigator.share) { try { await navigator.share({ title: 'RojgarNest', text, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(text + '\n' + url); toast(t('copied')); }
  catch { window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener'); }
}

// ---------------- Alerts ----------------
// Site static hai, isliye alert tab dikhte hain jab user site kholta hai (ya tab khula ho).
const getAlerts = () => JSON.parse(localStorage.getItem('jd-alerts') || '{"on":false,"state":"","kinds":["job","admit","result"]}');
const getSeen = () => new Set(JSON.parse(localStorage.getItem('jd-seen') || 'null') || []);
function newForMe() {
  const a = getAlerts(); if (!a.on) return [];
  const raw = localStorage.getItem('jd-seen'); if (!raw) return [];
  const seen = getSeen();
  return DATA.items.filter(it => !seen.has(it.id) && a.kinds.includes(it.kind) &&
    (!a.state || (it.level === 'state' ? it.state === a.state : it.state === a.state)));
}
function markSeen() { localStorage.setItem('jd-seen', JSON.stringify(DATA.items.map(i => i.id))); updateBell(); }
function updateBell() {
  const n = newForMe().length;
  $('alertBtn').querySelector('.dot')?.remove();
  if (n) $('alertBtn').insertAdjacentHTML('beforeend', `<span class="dot">${n > 99 ? '99+' : n}</span>`);
}
function openAlerts() {
  const a = getAlerts(); const fresh = newForMe();
  const perm = 'Notification' in window ? Notification.permission : 'denied';
  $('modal').style.removeProperty('--c');
  $('modal').innerHTML = `
    <div class="modal-top"><button class="close" data-close aria-label="Close">✕</button><h2>${t('alertTitle')}</h2></div>
    <div class="modal-body panel">
      <p>${t('alertSub')}</p>
      <label class="row"><input type="checkbox" id="aOn" ${a.on ? 'checked' : ''}> <b>${t('alertOn')}</b></label>
      <div class="select" style="margin:10px 0"><select id="aState" aria-label="State or Union Territory"><option value="">${t('allStates')}</option>${Object.keys(STATES).sort().map(k => `<option value="${esc(k)}" ${a.state === k ? 'selected' : ''}>${esc(stName(k))}</option>`).join('')}</select></div>
      ${KINDS.map(k => `<label class="row"><input type="checkbox" class="aKind" value="${k}" ${a.kinds.includes(k) ? 'checked' : ''}> ${esc(t('tabs')[k])}</label>`).join('')}
      <div class="actions" style="margin-top:14px">
        <button class="btn primary" id="aSave">${t('save')}</button>
        ${'Notification' in window ? (perm === 'granted' ? `<div class="warn" style="margin:0">${t('notifOk')}</div>` : `<button class="btn" id="aPerm">${t('browserNotif')}</button>`) : ''}
      </div>
      <h3 style="margin-top:22px">${esc(t('alertNew')(fresh.length))}</h3>
      <ul class="new-list">${fresh.slice(0, 30).map(i => `<li data-open="${i.id}"><b>${esc(orgName(i))}</b> · ${esc(i.title.slice(0, 120))}</li>`).join('')}</ul>
      ${fresh.length ? `<button class="more" id="aRead">${t('markRead')}</button>` : ''}
    </div>`;
  $('overlay').classList.add('open'); document.body.style.overflow = 'hidden';
}
function notifyIfNew() {
  const fresh = newForMe(); updateBell();
  if (!fresh.length) return;
  toast(t('toastNew')(fresh.length), t('toastBtn'), openAlerts);
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('RojgarNest', { body: t('toastNew')(fresh.length) + '\n' + fresh.slice(0, 3).map(i => '• ' + i.title.slice(0, 70)).join('\n') });
  }
}

let toastTimer;
function toast(msg, btn, fn) {
  const el = $('toast');
  el.innerHTML = `<span>${esc(msg)}</span>${btn ? `<button>${esc(btn)}</button>` : ''}`;
  if (btn) el.querySelector('button').onclick = () => { el.classList.remove('show'); fn(); };
  el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 6000);
}

// ---------------- Latest updates marquee (right → left) ----------------
function renderTicker() {
  const icons = { job: '💼', admit: '🎫', result: '🏆', answerkey: '🔑', notice: '📢', fair: '🤝', material: '📚' };
  const items = DATA.items.filter(i => i.level !== 'private').sort(freshSort).slice(0, 25);
  if (!items.length) { $('ticker').style.display = 'none'; return; }
  const html = items.map(i => `<a data-open="${i.id}"><span class="tk ${i.kind}">${icons[i.kind]} ${esc(t('kind')[i.kind])}</span>${esc(i.title.slice(0, 110))}</a>`).join('');
  $('tickerMove').innerHTML = html + html; // do baar — taaki loop bina jhatke chale
  // Raftaar: TICKER_SPEED pixel / second (kam = dheema). Aadhi chaudai = ek poora chakkar.
  const TICKER_SPEED = 35;
  const half = $('tickerMove').scrollWidth / 2; // innerHTML ke turant baad layout naap lete hain
  $('tickerMove').style.setProperty('--dur', Math.max(60, Math.round((half || items.length * 750) / TICKER_SPEED)) + 's');
}
$('tickerMove').addEventListener('click', e => { const a = e.target.closest('[data-open]'); if (a) openItem(a.dataset.open); });

// '/' dabane par search box par jao
document.addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); $('q').focus(); $('q').scrollIntoView({ block: 'center', behavior: 'smooth' }); } });

// ---------------- Events ----------------
function resetPaging() { S.shown = {}; }
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('.tab'); if (!b) return;
  S.tab = b.dataset.k; S.searchAll = false; S.org = ''; S.ptag = ''; S.qtag = ''; resetPaging(); render();
  b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
});
$('fState').addEventListener('change', e => { S.st = e.target.value; S.dist = ''; resetPaging(); renderDistSelect(); render(); });
$('fOrg').addEventListener('change', e => { S.org = e.target.value; resetPaging(); render(); });
$('fDist').addEventListener('change', e => { S.dist = e.target.value; resetPaging(); render(); });
$('fLevel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.level = b.dataset.v; resetPaging();
  $('fLevel').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)); moveSegPill($('fLevel')); render();
});
$('fCat')?.addEventListener('change', e => { S.ptag = e.target.value; resetPaging(); render(); });
$('clear').addEventListener('click', () => {
  Object.assign(S, { st: '', level: '', org: '', q: '', ptag: '', qtag: '', searchAll: false, dist: '' }); $('q').value = ''; $('fState').value = ''; resetPaging(); applyText(); render();
});
let qTimer;
$('q').addEventListener('input', e => {
  renderSuggestions(); clearTimeout(qTimer);
  qTimer = setTimeout(() => { S.q = e.target.value; S.searchAll = true; resetPaging(); render(); }, 180);
});
$('q').addEventListener('focus', renderSuggestions);
$('q').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if ($('searchSuggestions').hidden) renderSuggestions(); moveSuggestion(e.key === 'ArrowDown' ? 1 : -1); }
  else if (e.key === 'Enter' && activeSuggestion >= 0) { e.preventDefault(); chooseSuggestion(activeSuggestion); }
  else if (e.key === 'Escape') closeSuggestions();
});
$('searchSuggestions').addEventListener('pointerdown', e => { const option = e.target.closest('[data-suggestion]'); if (option) { e.preventDefault(); chooseSuggestion(Number(option.dataset.suggestion)); } });
$('searchForm').addEventListener('focusout', () => setTimeout(() => { if (!$('searchForm').contains(document.activeElement)) closeSuggestions(); }, 0));
$('searchForm').addEventListener('submit', e => { e.preventDefault(); closeSuggestions(); S.q = $('q').value; S.searchAll = true; resetPaging(); render(); $('main').scrollIntoView({ behavior: 'smooth' }); });
$('tagRows').addEventListener('click', e => {
  const c = e.target.closest('[data-tk]'); if (!c) return;
  S[c.dataset.tk] = c.dataset.tv; resetPaging(); render();
});
$('results').addEventListener('click', e => {
  const go = e.target.closest('[data-goto]');
  if (go) { S.tab = go.dataset.goto; S.searchAll = false; resetPaging(); render(); $('main').scrollIntoView({ behavior: 'smooth' }); return; }
  if (e.target.closest('[data-clearq]')) { S.q = ''; $('q').value = ''; S.searchAll = false; resetPaging(); render(); return; }
  const more = e.target.closest('[data-more]');
  if (more) { const lv = more.dataset.more; const base = lv === 'flights' ? 30 : PAGE; S.shown[lv] = (S.shown[lv] || base) + base; render(); return; }
  if (e.target.closest('a')) return;
  const c = e.target.closest('.card[data-id]'); if (c) openItem(c.dataset.id);
});
$('sourceLine').addEventListener('click', e => {
  if (e.target.closest('[data-clearq]')) { S.q = ''; $('q').value = ''; S.searchAll = false; resetPaging(); render(); }
});
$('results').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.card[data-id]')) openItem(e.target.dataset.id); });
$('coverage').addEventListener('click', e => {
  const go = e.target.closest('[data-goto]');
  if (go) { S.tab = go.dataset.goto; S.searchAll = false; resetPaging(); render(); $('main').scrollIntoView({ behavior: 'smooth' }); return; }
  if (e.target.closest('a')) return;
  const c = e.target.closest('.card[data-id]'); if (c) openItem(c.dataset.id);
});
$('coverage').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.card[data-id]')) openItem(e.target.dataset.id); });
$('overlay').addEventListener('click', async e => {
  if (e.target === $('overlay') || e.target.closest('[data-close]')) return closeModal();
  const sh = e.target.closest('[data-share]'); if (sh) return share(sh.dataset.share);
  const op = e.target.closest('[data-open]'); if (op) return openItem(op.dataset.open);
  if (e.target.id === 'aSave') {
    const kinds = [...document.querySelectorAll('.aKind:checked')].map(x => x.value);
    const first = !localStorage.getItem('jd-seen');
    localStorage.setItem('jd-alerts', JSON.stringify({ on: $('aOn').checked, state: $('aState').value, kinds }));
    if (first) markSeen(); // pehli baar: abhi tak ki sab purani maan lo
    updateBell(); toast(t('saved')); closeModal();
  }
  if (e.target.id === 'aPerm') { await Notification.requestPermission(); openAlerts(); }
  if (e.target.id === 'aRead') { markSeen(); openAlerts(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('alertBtn').addEventListener('click', openAlerts);
$('lang').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.lang = b.dataset.l; localStorage.setItem('jd-lang', S.lang); applyText(); renderStateSelect(); renderStats(); render(); renderTicker();
});
$('themeBtn').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next; localStorage.setItem('jd-theme', next); $('themeBtn').textContent = next === 'dark' ? '☀️' : '🌙';
});
window.addEventListener('scroll', () => {
  $('nav').classList.toggle('scrolled', scrollY > 10);
  $('backTop').classList.toggle('show', scrollY > 700);
}, { passive: true });
$('backTop').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
window.addEventListener('resize', () => { moveSegPill($('lang')); moveSegPill($('fLevel')); });

// ---------------- Start ----------------
async function init() {
  $('themeBtn').textContent = document.documentElement.dataset.theme === 'dark' ? '☀️' : '🌙';
  applyText(); renderStateSelect(); renderSiteFooter($('siteFooter'));
  $('serviceCards').innerHTML = serviceCardsHtml(); $('why').remove(); $('browse').innerHTML = browseHtml(); renderAds(); requestAnimationFrame(hsRefresh);
  $('results').innerHTML = `<div class="grid">${'<div class="skel"></div>'.repeat(6)}</div>`;
  try {
    const res = await fetch(`data/jobs.json?fresh=${Date.now()}`, { cache: 'no-store' });
    DATA = await res.json();
    // Har item mein vibhag/company ka naam aur site jodo (file chhoti rakhne ke liye ye alag rakhe gaye hain)
    DATA.items.forEach(i => { const o = DATA.orgs[i.source] || {}; i.org = o.org; i.site = o.site; });
    // Antim tithi nikal gayi to agle update ka intezaar kiye bina turant chhupao (IST ke hisaab se)
    const todayIST = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
    const freshSince = Date.now() - 24 * 3600e3;
    DATA.items = DATA.items.filter(i => (!i.lastDate || i.lastDate >= todayIST)
      && (i.kind !== 'job' || Date.parse(i.checkedAt) >= freshSince));
  } catch (e) {
    console.error(e);
  }
  if (!TABS.includes(S.tab)) S.tab = 'job';
  if (S.q) $('q').value = S.q;
  applyText(); renderStateSelect(); renderStats(); render(); renderTicker();
  window.scrollTo(0, 0);
  const m = location.hash.match(/job=([a-f0-9]+)/); if (m) openItem(m[1]);
  // Sitemap jaise links: index.html#tab=material&qtag=grad
  // Google ke search box se aaye: ?q=SSC
  const sq = new URLSearchParams(location.search).get('q');
  if (sq) { S.q = sq; $('q').value = sq; S.searchAll = true; render(); $('main').scrollIntoView(); }
  // #tab=... — page khulte waqt bhi, aur home par hi card dabane par bhi (jaise Study Material card)
  const applyHashTab = () => {
    const hp = new URLSearchParams(location.hash.slice(1));
    if (!hp.get('tab') || !TABS.includes(hp.get('tab'))) return;
    S.tab = hp.get('tab'); S.ptag = hp.get('ptag') || ''; S.qtag = hp.get('qtag') || '';
    S.searchAll = false; resetPaging(); render();
    $('main').scrollIntoView({ behavior: 'smooth' });
    history.replaceState(null, '', location.pathname + location.search); // agli baar dabane par bhi chale
  };
  applyHashTab();
  window.addEventListener('hashchange', applyHashTab);
  notifyIfNew();
}
init();
})();
