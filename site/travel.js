/* ================= RojgarNest — Railway & Flights pages =================
   Naukri wale home page se bilkul alag. <body data-page="railway"> ya data-page="flights". */
(() => {
'use strict';
const T = {
  hi: {
    open: 'खोलें →', more: n => `और देखें (${n})`,
    railSearchT: 'रेलवे इंक्वायरी', railFrom: 'कहाँ से स्टेशन', railTo: 'कहाँ तक स्टेशन', journeyDate: 'जाने की तारीख', returnDate: 'वापसी की तारीख', search: 'खोजें', oneWay: 'एक तरफ़', roundTrip: 'आना-जाना', travellers: 'यात्री और श्रेणी', railClass: 'श्रेणी', quota: 'कोटा', compare: 'अधिकृत पोर्टल पर तुलना करें', inquiry: 'किराया / सीट इंक्वायरी', disclaimer: 'RojgarNest एक स्वतंत्र सूचना पोर्टल है। वास्तविक किराया, सीट, स्थिति, बुकिंग और भुगतान केवल एयरलाइन, IRCTC या अधिकृत यात्रा पोर्टल पर सत्यापित और पूरे किए जाते हैं।',
    railPick: 'सूची से सही स्टेशन चुनें।', railLoading: 'ट्रेनें खोजी जा रही हैं…', railNone: 'इस तारीख को इस रूट पर कोई ट्रेन नहीं मिली।',
    railFound: n => `${n} ट्रेन मिलीं`, seatsFare: 'सीट और किराया देखें', bookIrctc: 'IRCTC पर टिकट बुक करें', railCredit: 'ट्रेन सूची eRail के Indian Railways data-source से; सीट और किराया आधिकारिक Indian Railways/IRCTC पर जाँचें।',
    flightReady: 'चुने गए रूट की उपलब्ध फ़्लाइट सेवाएँ:',
    flightScheduleNote: 'ये रूट/फ़्लाइट नंबर reference data से हैं; चुनी तारीख पर संचालन, समय, सीट और किराया नीचे दिए अधिकृत search link पर जाँचें।',
    railT: '🚆 रेलवे सेवाएँ — आधिकारिक', railNote: 'ये सभी लिंक Indian Railways / IRCTC की आधिकारिक वेबसाइटों के हैं। ट्रेन की लाइव स्थिति, PNR और शेड्यूल वहीं पर खुलते हैं।',
    railJobs: '💼 रेलवे की नौकरियाँ देखनी हैं? नौकरी पेज पर “रेलवे” श्रेणी देखें →',
    rTitle: 'फ़्लाइट इंक्वायरी', rFromPh: 'कहाँ से (जैसे Delhi या DEL)', rToPh: 'कहाँ तक (जैसे Patna या PAT)',
    rHint: 'दोनों शहर लिखें — उस रूट पर चलने वाली सभी फ़्लाइट नंबर दिखेंगे (बीच के स्टॉप समेत)। दिन और समय के लिए एयरलाइन की साइट देखें।',
    rNoCity: 'यह शहर / एयरपोर्ट नहीं मिला — अंग्रेज़ी नाम या 3 अक्षर का कोड लिखें (जैसे BOM, BLR)।', rNone: 'इस रूट पर कोई फ़्लाइट नहीं मिली।', rFound: n => `${n} फ़्लाइट इस रूट पर चलती हैं:`,
    flLive: '🛫 अभी उड़ान में — भारत के आसमान में (लाइव)', flNote: 'डेटा अपडेट के समय भारत के ऊपर उड़ रहे यात्री विमान, उनका रूट, ऊँचाई और रफ़्तार। रूट आम तौर पर चलने वाला रूट है — देरी, गेट और ताज़ा स्टेटस के लिए एयरलाइन या एयरपोर्ट की आधिकारिक साइट देखें।',
    allAirlines: 'सभी एयरलाइंस', unknown: 'अज्ञात', onGround: 'ज़मीन पर', flNone: 'अभी उड़ानों का डेटा उपलब्ध नहीं है — कुछ देर बाद देखें।', flUpdated: d => `डेटा अपडेट: ${d}`,
    credit: 'फ़्लाइट डेटा: <a href="https://adsb.lol" target="_blank" rel="noopener noreferrer">adsb.lol</a> (ODbL लाइसेंस) · रूट डेटा: VRS Standing Data',
    airlinesT: '✈️ एयरलाइंस — बुकिंग, किराया और आधिकारिक ऑफ़र', airportsT: '🛬 एयरपोर्ट — लाइव फ़्लाइट स्टेटस', travelT: '🧳 यात्रा के लिए ज़रूरी',
    fareNote: 'ℹ️ किराया (fare) और ऑफ़र हर पल बदलते हैं और इनका कोई मुफ़्त आधिकारिक API नहीं है — सही किराया और ऑफ़र एयरलाइन की आधिकारिक साइट या IRCTC Air पर ही देखें।',
  },
  en: {
    open: 'Open →', more: n => `Show more (${n})`,
    railSearchT: 'Railway Enquiry', railFrom: 'From station', railTo: 'To station', journeyDate: 'Onward date', returnDate: 'Return date', search: 'Search', oneWay: 'One way', roundTrip: 'Round trip', travellers: 'Travellers & class', railClass: 'Class', quota: 'Quota', compare: 'Compare authorised portals', inquiry: 'Fare / seat enquiry', disclaimer: 'RojgarNest is an independent informational portal. Actual fares, seats, status, booking and payment must be verified and completed only on the airline, IRCTC or an authorised travel portal.',
    railPick: 'Choose a valid station from the list.', railLoading: 'Finding trains…', railNone: 'No train was found on this route for this date.',
    railFound: n => `${n} trains found`, seatsFare: 'Check seats & fare', bookIrctc: 'Book on IRCTC', railCredit: 'Train list uses eRail’s Indian Railways data-source; verify live seats and fares on official Indian Railways/IRCTC.',
    flightReady: 'Available flight services for the selected route:',
    flightScheduleNote: 'These routes and flight numbers come from reference data; verify operation on the selected date, timings, seats and fares using the authorised search link below.',
    railT: '🚆 Railway services — official', railNote: 'All links go to official Indian Railways / IRCTC websites. Live train status, PNR and schedules open there.',
    railJobs: '💼 Looking for railway jobs? See the “Railway” category on the jobs page →',
    rTitle: 'Flight Enquiry', rFromPh: 'From (e.g. Delhi or DEL)', rToPh: 'To (e.g. Patna or PAT)',
    rHint: 'Enter both cities to see every flight number on that route (including stopovers). Check the airline site for days and timings.',
    rNoCity: 'City / airport not found — type the English name or 3-letter code (e.g. BOM, BLR).', rNone: 'No flights found on this route.', rFound: n => `${n} flights fly on this route:`,
    flLive: '🛫 In the air now — over India (live)', flNote: 'Passenger flights flying over India at the time of the last update, with route, altitude and speed. The route is the usual scheduled route — for delays, gates and live status check the airline or airport official site.',
    allAirlines: 'All airlines', unknown: 'Unknown', onGround: 'On ground', flNone: 'Flight data is not available right now — please check back later.', flUpdated: d => `Data updated: ${d}`,
    credit: 'Flight data: <a href="https://adsb.lol" target="_blank" rel="noopener noreferrer">adsb.lol</a> (ODbL licence) · Route data: VRS Standing Data',
    airlinesT: '✈️ Airlines — booking, fares and official offers', airportsT: '🛬 Airports — live flight status', travelT: '🧳 Travel essentials',
    fareNote: 'ℹ️ Fares and offers change every moment and there is no free official API for them — check the exact fare and offers only on the airline official site or IRCTC Air.',
  },
};
const PAGE = document.body.dataset.page;
const root = $('travelRoot');
const today = new Date().toISOString().slice(0, 10);
const Q = new URLSearchParams(location.search);
const S = { airline: '', rFrom: Q.get('from') || '', rTo: Q.get('to') || '', railFrom: Q.get('from') || '', railTo: Q.get('to') || '', date: Q.get('date') || today, returnDate: Q.get('return') || '', trip: Q.get('trip') === 'round' ? 'round' : 'one', travellers: '1 Economy', railClass: 'ALL', quota: 'GN', shown: 30 };
let FLIGHTS = { live: [], airports: {}, airlines: {} }, ROUTES = null, HIST = { flights: {} };
let RAIL_STATIONS = null;
const RAIL = { journeys: null, f: {} };

function $(id) { return document.getElementById(id); }
const lang = () => document.documentElement.lang === 'en' ? 'en' : 'hi';
const t = k => T[lang()][k];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '#';
const norm = s => String(s || '').toLowerCase().replace(/[.\-\/_,()'"’|:;+&]+/g, ' ').replace(/\s+/g, ' ').trim();
const head = (title, n) => `<div class="group-head"><span class="bar" style="background:var(--brand)"></span><h2>${esc(title)}</h2>${n != null ? `<span class="n">${n}</span>` : ''}</div>`;
const linkCard = l => `<a class="card link-card in" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">
  <span class="lc-icon">${l.icon}</span><div><h3>${esc(l.name[lang()])}</h3><p>${esc(l.d[lang()])}</p></div><span class="cta">${t('open')}</span></a>`;
const links = (title, list, note) => list.length ? `<section class="group">${head(title, list.length)}${note ? `<p class="fl-note">${esc(note)}</p>` : ''}<div class="grid links">${list.map(linkCard).join('')}</div></section>` : '';
const inquiryUrl = (mode, from, to) => `contact.html?purpose=${encodeURIComponent('Travel enquiry')}&subject=${encodeURIComponent(`${mode}: ${from || ''} to ${to || ''} — ${S.date}`)}`;
const portalLinks = (mode, query) => `<details class="travel-compare"><summary>${esc(t('compare'))}</summary><div>${(window.TRAVEL_REDIRECTS?.[mode] || []).map(p => `<a class="chip-clear" target="_blank" rel="noopener noreferrer" href="${esc(p.url(query))}">${esc(p.name)} ↗</a>`).join('')}</div></details>`;
const disclaimer = () => `<p class="travel-disclaimer">ℹ️ ${esc(t('disclaimer'))}</p>`;

// ---------------- Railway ----------------
function renderRailway() {
  root.innerHTML = `<section class="group travel-search"><div class="compact-page-title"><h1 data-title-hi="रेलवे इंक्वायरी" data-title-en="Railway Enquiry">🚆 ${esc(t('railSearchT'))}</h1></div>
    ${tripPicker()}
    <div class="mx-form rail-form">
      <label class="mx-cell"><span>${esc(t('railFrom'))}</span><input id="railFrom" autocomplete="off" placeholder="New Delhi"></label>
      <button class="route-swap" id="railSwap" aria-label="Swap">⇄</button>
      <label class="mx-cell"><span>${esc(t('railTo'))}</span><input id="railTo" autocomplete="off" placeholder="Patna Jn"></label>
      <label class="mx-cell"><span>${esc(t('journeyDate'))}</span><input id="railDate" type="date" min="${today}" value="${S.date}"><small>${esc(weekday(S.date))}</small></label>
      ${S.trip === 'round' ? `<label class="mx-cell"><span>${esc(t('returnDate'))}</span><input id="railReturnDate" type="date" min="${S.date}" value="${esc(S.returnDate)}"><small>${esc(weekday(S.returnDate))}</small></label>` : ''}
      <label class="mx-cell"><span>${esc(t('railClass'))}</span><select id="railClass"><option value="ALL">All Classes</option><option>SL</option><option>3A</option><option>2A</option><option>1A</option></select></label>
      <label class="mx-cell"><span>${esc(t('quota'))}</span><select id="railQuota"><option value="GN">General</option><option value="TQ">Tatkal</option></select></label>
    </div>
    <button class="mx-search" id="railSearch">${esc(t('search'))}</button><div id="railOut"></div>
    ${portalLinks('rail', '')}<p><a class="chip-clear" href="${inquiryUrl('Rail', S.railFrom, S.railTo)}">${esc(t('inquiry'))}</a></p>${disclaimer()}
  </section>` + links(t('railT'), RAIL_LINKS, t('railNote')) +
    `<p><a class="chip-clear" href="./#tab=job&ptag=railway">${t('railJobs')}</a></p>`;
  loadRailStations();
}

async function loadRailStations() {
  if (!RAIL_STATIONS) RAIL_STATIONS = await (await fetch('data/rail-stations.json', { cache: 'force-cache' })).json();
  const list = $('railStations');
  if (list) list.innerHTML = RAIL_STATIONS.map(([code, name]) => `<option value="${esc(name)} (${code})"></option>`).join('');
  const display = value => { const code = String(value).toUpperCase(); const hit = RAIL_STATIONS.find(s => s[0] === code); return hit ? `${hit[1]} (${hit[0]})` : value; };
  if ($('railFrom')) $('railFrom').value = display(S.railFrom);
  if ($('railTo')) $('railTo').value = display(S.railTo);
  if (S.railFrom && S.railTo) searchTrains();
}
function stationCode(value) {
  const code = String(value).match(/\(([A-Z0-9]{1,5})\)\s*$/i)?.[1]?.toUpperCase();
  if (code && RAIL_STATIONS.some(s => s[0] === code)) return code;
  const n = norm(value);
  const exact = RAIL_STATIONS.find(([c, name]) => c === String(value).trim().toUpperCase() || norm(name) === n)?.[0];
  // "patna" likha ho to sabse sahi station (Patna Jn) — suggestion list ka pehla
  return exact || suggestions('rail', value)[0]?.code || null;
}
async function searchTrains() {
  const out = $('railOut');
  S.railFrom = $('railFrom').value; S.railTo = $('railTo').value;
  S.date = $('railDate').value || today; S.returnDate = $('railReturnDate')?.value || '';
  const from = stationCode($('railFrom').value), to = stationCode($('railTo').value);
  if (!from || !to || from === to) { out.innerHTML = `<div class="empty">${esc(t('railPick'))}</div>`; return; }
  out.innerHTML = `<div class="empty">${esc(t('railLoading'))}</div>`;
  try {
    const getTrains = async (a, b, date) => {
      const url = `https://erail.in/rail/getTrains.aspx?Station_From=${encodeURIComponent(a)}&Station_To=${encodeURIComponent(b)}&DataSource=0&Language=0&Cache=true`;
      const response = await fetch(url); if (!response.ok) throw new Error('rail source');
      const day = (new Date(`${date}T12:00:00`).getDay() + 6) % 7;
      return (await response.text()).split('^').slice(1).map(row => row.split('~')).filter(f => /^\d{5}$/.test(f[0] || '') && (!/^[01]{7}$/.test(f[13] || '') || f[13][day] === '1'));
    };
    const journeys = [{ from, to, date: S.date, trains: await getTrains(from, to, S.date) }];
    if (S.trip === 'round') {
      if (!S.returnDate || S.returnDate < S.date) { out.innerHTML = `<div class="empty">${esc(t('returnDate'))}</div>`; return; }
      journeys.push({ from: to, to: from, date: S.returnDate, trains: await getTrains(to, from, S.returnDate) });
    }
    RAIL.journeys = journeys.map(j => ({ ...j, trains: j.trains.map(parseTrain) }));
    renderTrains();
  } catch { out.innerHTML = `<div class="empty">${esc(t('railNone'))}</div>`; }
}

// eRail row → train object. Class bitmap ka kram eRail ke apne ClassList jaisa hai.
const CLASS_ORDER = ['1A', '2A', '3A', 'CC', 'FC', 'SL', '2S', '3E', 'GN', 'MC', 'EC', 'EC', 'EV', 'VC', 'VS'];
const CLASS_NAME = { '1A': 'First AC', '2A': '2 Tier AC', '3A': '3 Tier AC', CC: 'AC Chair Car', FC: 'First Class', SL: 'Sleeper', '2S': 'Second Sitting', '3E': '3 Tier Economy', GN: 'General', MC: 'Multi Class', EC: 'Executive Chair Car', EV: 'Vistadome AC', VC: 'Vistadome Chair Car', VS: 'Vistadome Non-AC' };
const AC_CLASSES = new Set(['1A', '2A', '3A', 'CC', '3E', 'EC', 'EV', 'VC']);
const TYPES = ['RAJDHANI', 'SHATABDI', 'VANDE', 'DURONTO', 'TEJAS', 'HUMSAFAR', 'GARIB', 'JAN', 'SUPERFAST', 'MAIL', 'EXPRESS', 'PASS', 'MEMU', 'DEMU'];
const mins = v => { const [h, m] = String(v || '').split('.'); return h ? +h * 60 + +(m || 0) : null; };
function parseTrain(f) {
  const bits = f.find((x, i) => i > 13 && /^[01]{12,}$/.test(x)) || '';
  const classes = [...new Set([...bits].map((b, i) => b === '1' ? CLASS_ORDER[i] : null).filter(Boolean))];
  const type = (f.find(x => /^[A-Z_]{3,}$/.test(x) && TYPES.some(k => x.includes(k))) || '').replace(/_/g, ' ');
  const dep = mins(f[10]), run = mins(f[12]);
  return { no: f[0], name: f[1], fromCode: f[7], fromName: f[6], toCode: f[9], toName: f[8], dep, arr: mins(f[11]), run, days: /^[01]{7}$/.test(f[13] || '') ? f[13] : '', classes, type, plusDays: dep != null && run != null ? Math.floor((dep + run) / 1440) : 0 };
}
const slot = m => m == null ? -1 : Math.floor(m / 360); // 0: 12am-6am, 1: 6am-12pm, 2: 12pm-6pm, 3: 6pm-12am
function renderTrains() {
  const out = $('railOut'); if (!out || !RAIL.journeys) return;
  const hi = lang() === 'hi', F = RAIL.f;
  const hm = m => m == null ? '' : `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const span = m => m == null ? '' : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
  const dShort = (d, plus = 0) => { const x = new Date(`${d}T12:00:00`); x.setDate(x.getDate() + plus); return x.toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }); };
  const all = RAIL.journeys[0].trains;
  const count = fn => all.filter(fn).length;
  const chip = (key, val, label, n) => `<button class="fx-chip ${F[key] === val ? 'active' : ''}" data-rf="${key}" data-rv="${esc(val)}">${esc(label)} <span>${n}</span></button>`;
  const slots = hi ? ['रात 12–सुबह 6', 'सुबह 6–दोपहर 12', 'दोपहर 12–शाम 6', 'शाम 6–रात 12'] : ['12am–6am', '6am–12pm', '12pm–6pm', '6pm–12am'];
  const classList = CLASS_ORDER.filter((c, i, a) => a.indexOf(c) === i && all.some(tr => tr.classes.includes(c)));
  const types = [...new Set(all.map(tr => tr.type).filter(Boolean))];
  const fromSt = [...new Set(all.map(tr => tr.fromCode))], toSt = [...new Set(all.map(tr => tr.toCode))];
  const filters = `<div class="rx-filters">
    <div class="fx-filters">${chip('ac', '', hi ? 'सभी' : 'All', all.length)}${chip('ac', '1', 'AC', count(tr => tr.classes.some(c => AC_CLASSES.has(c))))}${chip('ac', '0', hi ? 'नॉन-AC' : 'Non-AC', count(tr => tr.classes.some(c => !AC_CLASSES.has(c))))}</div>
    <div class="fx-filters">${chip('cls', '', hi ? 'सभी क्लास' : 'All classes', all.length)}${classList.map(c => chip('cls', c, `${c} · ${CLASS_NAME[c]}`, count(tr => tr.classes.includes(c)))).join('')}</div>
    <div class="fx-filters"><b class="rx-lbl">${hi ? 'प्रस्थान' : 'Departure'}</b>${chip('dep', '', hi ? 'कभी भी' : 'Any', all.length)}${slots.map((s, i) => chip('dep', String(i), s, count(tr => slot(tr.dep) === i))).join('')}</div>
    <div class="fx-filters"><b class="rx-lbl">${hi ? 'पहुँच' : 'Arrival'}</b>${chip('arr', '', hi ? 'कभी भी' : 'Any', all.length)}${slots.map((s, i) => chip('arr', String(i), s, count(tr => slot(tr.arr) === i))).join('')}</div>
    ${types.length > 1 ? `<div class="fx-filters"><b class="rx-lbl">${hi ? 'ट्रेन प्रकार' : 'Train type'}</b>${chip('type', '', hi ? 'सभी' : 'All', all.length)}${types.map(ty => chip('type', ty, ty.toLowerCase(), count(tr => tr.type === ty))).join('')}</div>` : ''}
    ${fromSt.length > 1 ? `<div class="fx-filters"><b class="rx-lbl">${hi ? 'कहाँ से' : 'From'}</b>${chip('fs', '', hi ? 'सभी' : 'All', all.length)}${fromSt.map(s => chip('fs', s, `${all.find(tr => tr.fromCode === s).fromName} - ${s}`, count(tr => tr.fromCode === s))).join('')}</div>` : ''}
    ${toSt.length > 1 ? `<div class="fx-filters"><b class="rx-lbl">${hi ? 'कहाँ तक' : 'To'}</b>${chip('ts', '', hi ? 'सभी' : 'All', all.length)}${toSt.map(s => chip('ts', s, `${all.find(tr => tr.toCode === s).toName} - ${s}`, count(tr => tr.toCode === s))).join('')}</div>` : ''}
    <div class="fx-sort" role="group">${[['dep', hi ? 'प्रस्थान' : 'Departure'], ['arr', hi ? 'पहुँच' : 'Arrival'], ['run', hi ? 'कम समय' : 'Travel time'], ['name', hi ? 'नाम' : 'Train name']].map(([k, l]) => `<button class="${(F.sort || 'dep') === k ? 'active' : ''}" data-rsort="${k}">${l}</button>`).join('')}</div>
  </div>`;
  const pass = tr => (!F.ac || (F.ac === '1' ? tr.classes.some(c => AC_CLASSES.has(c)) : tr.classes.some(c => !AC_CLASSES.has(c)))) &&
    (!F.cls || tr.classes.includes(F.cls)) && (!F.dep || slot(tr.dep) === +F.dep) && (!F.arr || slot(tr.arr) === +F.arr) &&
    (!F.type || tr.type === F.type) && (!F.fs || tr.fromCode === F.fs) && (!F.ts || tr.toCode === F.ts);
  const sorter = { dep: (a, b) => a.dep - b.dep, arr: (a, b) => (a.dep + a.run) - (b.dep + b.run), run: (a, b) => a.run - b.run, name: (a, b) => a.name.localeCompare(b.name) }[F.sort || 'dep'];
  const card = (tr, date) => `<div class="fx-card train">
    <div class="fx-legs"><div class="fx-leg">
      <div class="fx-air"><span class="fx-logo rail"><i>🚆</i></span><div><b>${esc(tr.name)}</b><small>#${esc(tr.no)}${tr.type ? ` · ${esc(tr.type.toLowerCase())}` : ''}</small>${tr.days ? `<small class="fx-days">${'MTWTFSS'.split('').map((d, i) => `<i class="${tr.days[i] === '1' ? 'on' : ''}">${d}</i>`).join('')}</small>` : ''}</div></div>
      <div class="fx-pt"><b>${esc(hm(tr.dep))}</b><small>${esc(dShort(date))} · ${esc(tr.fromName)} (${esc(tr.fromCode)})</small></div>
      <div class="fx-mid"><small>${esc(span(tr.run))}</small><span class="fx-line"></span><small><a href="https://erail.in/train-enquiry/${encodeURIComponent(tr.no)}" target="_blank" rel="noopener noreferrer">${hi ? 'रूट देखें' : 'View route'}</a></small></div>
      <div class="fx-pt end"><b>${esc(hm(tr.arr))}</b><small>${esc(dShort(date, tr.plusDays))} · ${esc(tr.toName)} (${esc(tr.toCode)})</small></div>
    </div>
    ${tr.classes.length ? `<div class="rx-classes">${tr.classes.map(c => `<a class="rx-class ${AC_CLASSES.has(c) ? 'ac' : ''}" href="https://www.irctc.co.in/nget/train-search" target="_blank" rel="noopener noreferrer"><b>${esc(c)}</b><small>${esc(CLASS_NAME[c] || c)}</small><small class="rx-check">${hi ? 'सीट और किराया देखें' : 'Check seats & fare'}</small></a>`).join('')}</div>` : ''}</div>
    <div class="fx-cta"><a class="more" href="https://www.irctc.co.in/nget/train-search" target="_blank" rel="noopener noreferrer">${esc(t('bookIrctc'))} ↗</a><small><a href="https://www.indianrail.gov.in/enquiry/SEAT/SeatAvailability.html?locale=en" target="_blank" rel="noopener noreferrer">${esc(t('seatsFare'))}</a></small></div>
  </div>`;
  out.innerHTML = filters + RAIL.journeys.map((j, k) => {
    const list = j.trains.filter(k === 0 ? pass : () => true).sort(sorter);
    return list.length ? `<p class="fl-note"><b>${esc(t('railFound')(list.length))}</b> · ${esc(j.from)} → ${esc(j.to)} · ${esc(dShort(j.date))}, ${esc(weekday(j.date))}</p><div class="fx-list">${list.map(tr => card(tr, j.date)).join('')}</div>`
      : `<div class="empty">${esc(j.from)} → ${esc(j.to)} · ${esc(t('railNone'))}</div>`;
  }).join('') + `<p class="credit">${esc(t('railCredit'))}</p>`;
}

// ---------------- Flights ----------------
const apInfo = c => (FLIGHTS.airports || {})[c] || (ROUTES?.airports || {})[c];
const apCity = c => apInfo(c)?.c || c || '';
const apIata = c => apInfo(c)?.i || c || '';
const airlineOf = cs => FLIGHTS.airlines?.[cs.slice(0, 3)]?.[0] || cs.slice(0, 3);
const flightNoOf = cs => { const a = FLIGHTS.airlines?.[cs.slice(0, 3)]; return a ? a[1] + ' ' + cs.slice(3).replace(/^0+/, '') : cs; };
const CITY_ALIAS = { bengaluru: 'bangalore', bombay: 'mumbai', calcutta: 'kolkata', madras: 'chennai', prayagraj: 'allahabad', kochi: 'cochin', gurugram: 'delhi', gurgaon: 'delhi', noida: 'delhi', trivandrum: 'thiruvananthapuram', vizag: 'visakhapatnam', mysuru: 'mysore' };

function flightList() {
  return (FLIGHTS.live || []).filter(f => !S.airline || f.cs.slice(0, 3) === S.airline)
    .sort((a, b) => (!!b.to - !!a.to) || ((b.alt || 0) - (a.alt || 0)));
}
function flightRow(f) {
  const city = c => c ? `<b title="${esc(apIata(c))}">${esc(apCity(c))}</b>` : `<b><em>${t('unknown')}</em></b>`;
  const alt = f.alt === 0 ? t('onGround') : f.alt ? `⬆ ${Math.round(f.alt * 0.3048).toLocaleString('en-IN')} m` : '';
  return `<div class="flight">
    <span class="fl-no"><b>${esc(f.no)}</b><small>${esc(f.al)}${f.type ? ' · ' + esc(f.type) : ''}</small></span>
    <span class="fl-route">${city(f.from)}<span class="fl-line"><i>✈</i></span>${city(f.to)}</span>
    <span class="fl-time">${esc(alt)}<small>${f.gs ? f.gs + ' km/h' : ''}</small></span>
  </div>`;
}
async function loadRoutes() {
  if (!ROUTES) {
    const [routes, hist] = await Promise.all([
      fetch('data/routes.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({ routes: {}, airports: {} })),
      fetch('data/flight-history.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({ flights: {} })),
    ]);
    ROUTES = routes; HIST = hist;
  }
  return ROUTES;
}
function findAirports(q) {
  // Suggestion se chuna "Delhi (DEL)" — bracket wala IATA code hi airport hai
  const picked = String(q || '').match(/\(([A-Z]{3})\)/)?.[1];
  if (picked && ROUTES) { const hit = Object.entries(ROUTES.airports).filter(([, a]) => a.i === picked).map(([c]) => c); if (hit.length) return hit; }
  let n = norm(q); if (!n) return [];
  n = CITY_ALIAS[n] || n;
  const all = Object.entries(ROUTES.airports);
  // 3-4 akshar ka code (DEL, VIDP) diya ho to sirf wahi airport
  const exact = all.filter(([code, a]) => (a.i || '').toLowerCase() === n || code.toLowerCase() === n);
  if (exact.length) return exact.map(([c]) => c);
  const e = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cityRe = new RegExp('(^| )' + e);           // shehar: shabd ki shuruaat ("patna" ≠ "Visakhapatnam")
  const nameRe = new RegExp('(^| )' + e + '( |$)'); // airport ka naam: poora shabd ("patna" ≠ "Biju Patnaik")
  return all.filter(([code, a]) => /^V[AEIO]/.test(code) ? (cityRe.test(norm(a.c)) || nameRe.test(norm(a.n))) : norm(a.c) === n).map(([c]) => c);
}
function routeResults(fromQ = S.rFrom, toQ = S.rTo) {
  const from = new Set(findAirports(fromQ)), to = new Set(findAirports(toQ));
  if (!from.size || !to.size) return null;
  const out = [];
  for (const [cs, r] of Object.entries(ROUTES.routes)) {
    const legs = r.split('-'); const i = legs.findIndex(c => from.has(c));
    const j = i >= 0 ? legs.findIndex((c, index) => index > i && to.has(c)) : -1;
    if (i >= 0 && j > i) out.push({ cs, legs: legs.slice(i, j + 1), direct: j === i + 1 });
  }
  return out.sort((a, b) => Number(b.direct) - Number(a.direct) || a.cs.localeCompare(b.cs));
}
// ---- Result cards (travel portal jaisa: logo · samay · avadhi · samay · button) ----
const iataOf = cs => FLIGHTS.airlines?.[cs.slice(0, 3)]?.[1] || '';
const hhmm = m => m == null ? '' : `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const dur = m => m ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : '';
const daysAgo = d => Math.max(0, Math.round((Date.parse(today) - Date.parse(d)) / 864e5));
const logo = cs => {
  const code = iataOf(cs);
  // Airline ka asli logo (IATA code se); na mile to code wala rangeen badge
  return code ? `<span class="fx-logo"><img src="https://pics.avs.io/80/80/${encodeURIComponent(code)}.png" alt="" width="40" height="40" referrerpolicy="no-referrer" onerror="this.remove()"><i>${esc(code)}</i></span>`
    : `<span class="fx-logo"><i>✈</i></span>`;
};
// Booking: hamare travel partner EizyTrips par (RojgarNest tag ke saath — redirect-config.js)
const eizyPlace = c => `${apCity(c)} (${apIata(c)})${/^V[AEIO]/.test(c) ? ', India' : ''}`;
function bookUrl(fromC, toC) {
  const [n, ...cab] = String(S.travellers || '1 Economy').split(' ');
  return window.EIZY_FLIGHT({ from: eizyPlace(fromC), to: eizyPlace(toC), date: S.date, returnDate: S.trip === 'round' ? S.returnDate : '', adults: +n || 1, cabin: cab.join('') || 'Economy' });
}
// Ek flight ki line: logo/airline · jaane ka samay · avadhi + Non-stop · pahunchne ka samay
function legRow(r, date) {
  const h = r.hist, stops = r.legs.slice(1, -1).map(apCity).filter(Boolean);
  const hi = lang() === 'hi';
  const dShort = d => new Date(`${d}T12:00:00`).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' });
  const pt = (code, time, cls) => `<div class="fx-pt ${cls}"><b>${time ? `~${esc(time)}` : esc(apIata(code))}</b><small>${esc(apIata(code))} · ${esc(dShort(date))}</small></div>`;
  return `<div class="fx-leg">
    <div class="fx-air">${logo(r.cs)}<div><b>${esc(airlineOf(r.cs))}</b><small>${esc(flightNoOf(r.cs))}</small></div></div>
    ${pt(r.legs[0], r.direct ? hhmm(h?.t) : '', '')}
    <div class="fx-mid"><small>${r.direct && h?.mins ? `~${dur(h.mins)}` : '&nbsp;'}</small><span class="fx-line"></span><small class="${stops.length ? '' : 'direct'}">${stops.length ? `${stops.length} stop · ${esc(stops.join(', '))}` : (hi ? 'नॉन-स्टॉप' : 'Non-stop')}</small></div>
    ${pt(r.legs.at(-1), r.direct ? hhmm(h?.a) : '', 'end')}
  </div>`;
}
function flightCard(pair) {
  const [out, back] = pair;
  const hi = lang() === 'hi';
  return `<div class="fx-card confirmed">
    <div class="fx-legs">${legRow(out, S.date)}${back ? legRow(back, S.returnDate) : ''}</div>
    <div class="fx-cta"><a class="more" target="_blank" rel="noopener sponsored" href="${esc(bookUrl(out.legs[0], out.legs.at(-1)))}">${hi ? 'किराया देखें व बुक करें' : 'View fares & book'} ↗</a></div>
  </div>`;
}
function renderRouteBox() {
  const box = $('routeOut'); if (!box) return;
  if (!S.rFrom.trim() || !S.rTo.trim()) { box.innerHTML = `<p class="fl-note">${t('rHint')}</p>`; return; }
  if (!ROUTES) { box.innerHTML = '<div class="skel" style="height:70px"></div>'; loadRoutes().then(renderRouteBox); return; }
  const from = findAirports(S.rFrom), to = findAirports(S.rTo);
  if (!from.length || !to.length) { box.innerHTML = `<div class="empty">${t('rNoCity')}</div>`; return; }
  const hi = lang() === 'hi';
  // Sirf wahi flight jo is route par abhi chal rahi hai (purane/band records nahi)
  const live = (a, b) => (routeResults(a, b) || []).map(r => {
    const h = HIST.flights?.[r.cs];
    return { ...r, hist: h && h.n > 0 && h.r === ROUTES.routes[r.cs] && daysAgo(h.last) <= 21 ? h : null };
  }).filter(r => r.hist);
  const round = S.trip === 'round' && S.returnDate;
  const back = round ? live(S.rTo, S.rFrom) : [];
  const all = live(S.rFrom, S.rTo).filter(r => !round || back.length);
  const searchAll = `<p><a class="more" target="_blank" rel="noopener sponsored" href="${esc(bookUrl(from[0], to[0]))}">${hi ? 'सभी फ़्लाइट के किराये देखें व बुक करें' : 'See all fares & book'} ↗</a></p><p class="fl-note">${hi ? 'फ़्लाइट बुकिंग हमारे ट्रैवल पार्टनर EizyTrips पर होती है; इससे RojgarNest को कमीशन मिल सकता है।' : 'Flight bookings happen on our travel partner EizyTrips; RojgarNest may earn a commission.'}</p>`;
  if (!all.length) { box.innerHTML = `<div class="empty">${esc(t('rNone'))}</div>${searchAll}`; return; }
  const airlines = [...new Set(all.map(r => r.cs.slice(0, 3)))];
  const list = all.filter(r => (!S.airline || r.cs.slice(0, 3) === S.airline) && (!S.direct || r.direct) && (!S.dslot || slot(r.hist?.t) === +S.dslot));
  const slots = hi ? ['रात 12–सुबह 6', 'सुबह 6–दोपहर 12', 'दोपहर 12–शाम 6', 'शाम 6–रात 12'] : ['Before 6am', '6am–12pm', '12pm–6pm', 'After 6pm'];
  const slotChips = `<div class="fx-filters"><b class="rx-lbl">${hi ? 'प्रस्थान' : 'Departure'}</b><button class="fx-chip ${!S.dslot ? 'active' : ''}" data-dslot="">${hi ? 'कभी भी' : 'Any'} <span>${all.length}</span></button>${slots.map((s, i) => `<button class="fx-chip ${S.dslot === String(i) ? 'active' : ''}" data-dslot="${i}">${s} <span>${all.filter(r => slot(r.hist?.t) === i).length}</span></button>`).join('')}</div>`;
  const byTime = (a, b) => (a.hist?.t ?? 9999) - (b.hist?.t ?? 9999) || Number(b.direct) - Number(a.direct);
  const byDur = (a, b) => (a.hist?.mins ?? 9999) - (b.hist?.mins ?? 9999) || byTime(a, b);
  const confirmed = list.sort(S.sort === 'dur' ? byDur : byTime);
  // Round trip: wapsi mein pehle usi airline ki flight, na ho to koi bhi
  const backSorted = [...back].sort(byTime);
  const pairs = confirmed.map(o => [o, round ? (backSorted.find(b => b.cs.slice(0, 3) === o.cs.slice(0, 3)) || backSorted[0]) : null]);
  const nonstop = all.filter(r => r.direct).length;
  const chips = `<div class="fx-filters"><button class="fx-chip ${!S.direct ? 'active' : ''}" data-direct="">${hi ? 'कोई भी' : 'Any stops'} <span>${all.length}</span></button><button class="fx-chip ${S.direct ? 'active' : ''}" data-direct="1">${hi ? 'नॉन-स्टॉप' : 'Non-stop'} <span>${nonstop}</span></button></div>
  <div class="fx-filters"><button class="fx-chip ${!S.airline ? 'active' : ''}" data-al="">${esc(t('allAirlines'))} <span>${all.length}</span></button>${airlines.map(al => {
    const one = all.find(r => r.cs.startsWith(al));
    return `<button class="fx-chip ${S.airline === al ? 'active' : ''}" data-al="${esc(al)}">${logo(one.cs)}${esc(airlineOf(one.cs))} <span>${all.filter(r => r.cs.startsWith(al)).length}</span></button>`;
  }).join('')}</div>
  <div class="fx-sort" role="group"><button class="${S.sort !== 'dur' ? 'active' : ''}" data-sort="time">${hi ? 'जल्दी उड़ान' : 'Departure'}</button><button class="${S.sort === 'dur' ? 'active' : ''}" data-sort="dur">${hi ? 'कम समय' : 'Fastest'}</button></div>`;
  const head = `<p class="fl-note"><b>${apIata(from[0])} → ${apIata(to[0])}</b> · ${esc(S.date)}${S.trip === 'round' && S.returnDate ? ` → ${esc(S.returnDate)}` : ''} · ${hi ? `${confirmed.length} फ़्लाइट इस रूट पर चल रही हैं` : `${confirmed.length} flights operating on this route`}</p>`;
  const note = `<p class="fl-note">${hi ? '~ लगा समय अनुमानित है। पक्का समय, सीट और किराया “किराया देखें” पर जाँचें।' : '~ times are approximate. Confirm exact time, seats and fare via “Check fare”.'}</p>`;
  box.innerHTML = head + chips + slotChips + note + `<div class="fx-list">${pairs.map(flightCard).join('')}</div>` + searchAll;
  fillSubs();
}
function weekday(d) {
  if (!d) return '';
  return new Date(`${d}T12:00:00`).toLocaleDateString(lang() === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long' });
}
// From/To ke neeche "DEL, Indira Gandhi International Airport" jaisa
function fillSubs() {
  if (!ROUTES) return;
  for (const [id, q] of [['rFromSub', S.rFrom], ['rToSub', S.rTo]]) {
    const el = $(id); if (!el) continue;
    const code = findAirports(q)[0];
    el.textContent = code ? `${apIata(code)}, ${apInfo(code)?.n || apCity(code)}` : ' ';
  }
  if ($('flightDateSub')) $('flightDateSub').textContent = weekday(S.date);
}
function tripPicker() {
  return `<div class="trip-picker" role="radiogroup" aria-label="Journey type"><label><input type="radio" name="trip" value="one" ${S.trip === 'one' ? 'checked' : ''}> ${esc(t('oneWay'))}</label><label><input type="radio" name="trip" value="round" ${S.trip === 'round' ? 'checked' : ''}> ${esc(t('roundTrip'))}</label></div>`;
}
// Travel partner EizyTrips ki baaki services (site-config.js ke EIZY_SERVICES se, RojgarNest tag ke saath)
function partnerServices() {
  if (typeof EIZY_SERVICES === 'undefined') return '';
  const hi = lang() === 'hi';
  return `<section class="group">${head(hi ? '🧳 और ट्रैवल सेवाएँ — EizyTrips पर' : '🧳 More travel services — on EizyTrips', EIZY_SERVICES.length)}
    <div class="eizy-services">${EIZY_SERVICES.map(s => `<a class="svc ${s.cls}" href="${esc(s.href)}" target="_blank" rel="noopener sponsored"><span class="svc-icon">${s.icon}</span><span class="svc-text"><b>${esc(s[lang()][0])}</b><small>${esc(s[lang()][1])}</small></span><span class="svc-go">→</span></a>`).join('')}</div></section>`;
}
function renderFlights() {
  root.innerHTML = `
    <section class="group travel-search"><div class="compact-page-title"><h1 data-title-hi="फ़्लाइट इंक्वायरी" data-title-en="Flight Enquiry">✈️ ${esc(t('rTitle'))}</h1></div>
      ${tripPicker()}
      <div class="mx-form">
        <label class="mx-cell"><span>${esc(t('railFrom'))}</span><input id="rFrom" type="text" autocomplete="off" placeholder="Delhi" value="${esc(S.rFrom)}"><small id="rFromSub">&nbsp;</small></label>
        <button class="route-swap" id="rSwap" aria-label="Swap">⇄</button>
        <label class="mx-cell"><span>${esc(t('railTo'))}</span><input id="rTo" type="text" autocomplete="off" placeholder="Mumbai" value="${esc(S.rTo)}"><small id="rToSub">&nbsp;</small></label>
        <label class="mx-cell"><span>${esc(t('journeyDate'))}</span><input id="flightDate" type="date" min="${today}" value="${S.date}"><small id="flightDateSub">${esc(weekday(S.date))}</small></label>
        <label class="mx-cell"><span>${esc(t('returnDate'))}</span>${S.trip === 'round' ? `<input id="flightReturnDate" type="date" min="${S.date}" value="${esc(S.returnDate)}"><small>${esc(weekday(S.returnDate))}</small>` : `<small class="mx-tap" data-round="1">${lang() === 'hi' ? 'वापसी की तारीख जोड़ें' : 'Tap to add a return date'}</small>`}</label>
        <label class="mx-cell"><span>${esc(t('travellers'))}</span><select id="flightTravellers">${['1 Economy', '2 Economy', '1 Premium Economy', '1 Business'].map(v => `<option ${S.travellers === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      </div>
      <button class="mx-search" id="flightSearch">${esc(t('search'))}</button>
      <div id="routeOut"></div>
      ${portalLinks('flight', `Flights from ${S.rFrom} to ${S.rTo} on ${S.date}${S.trip === 'round' && S.returnDate ? ` returning ${S.returnDate}` : ''}`)}
      <p><a class="chip-clear" href="${inquiryUrl('Flight', S.rFrom, S.rTo)}">${esc(t('inquiry'))}</a></p>${disclaimer()}
    </section>
    ${partnerServices()}
    ${links(t('airlinesT'), AIRLINE_LINKS, t('fareNote'))}
    ${links(t('airportsT'), AIRPORT_LINKS)}
    ${links(t('travelT'), TRAVEL_LINKS)}`;
  renderRouteBox();
}

// ---------------- Typing suggestions (station / airport naam + code) ----------------
const SUG_IDS = { railFrom: 'rail', railTo: 'rail', rFrom: 'air', rTo: 'air' };
function suggestions(kind, q) {
  const n = norm(q); if (!n) return [];
  const starts = s => norm(s).split(' ').some(w => w.startsWith(n)) || norm(s).startsWith(n);
  if (kind === 'rail') {
    if (!RAIL_STATIONS) return [];
    const up = q.trim().toUpperCase();
    return RAIL_STATIONS.map(([code, name]) => ({ code, name, score: code === up ? 0 : code.startsWith(up) ? 1 : norm(name).startsWith(n) ? 2 : starts(name) ? 3 : 9 }))
      .filter(s => s.score < 9).sort((a, b) => a.score - b.score || a.name.length - b.name.length).slice(0, 8)
      .map(s => ({ value: `${s.name} (${s.code})`, main: s.name, code: s.code, sub: '' }));
  }
  if (!ROUTES) return [];
  const m = CITY_ALIAS[n] || n, up = q.trim().toUpperCase();
  return Object.values(ROUTES.airports).filter(a => a.i && /^[A-Z]{3}$/.test(a.i))
    .map(a => ({ a, score: a.i === up ? 0 : norm(a.c).startsWith(m) ? 1 : starts(a.c) ? 2 : starts(a.n) ? 3 : 9 }))
    .filter(s => s.score < 9).sort((x, y) => x.score - y.score || (/^V[AEIO]/.test(y.a.code || '') ? 1 : 0))
    .slice(0, 8).map(({ a }) => ({ value: `${a.c} (${a.i})`, main: a.c, code: a.i, sub: a.n }));
}
function showSug(input) {
  const kind = SUG_IDS[input.id]; if (!kind) return;
  const cell = input.closest('.mx-cell'); if (!cell) return;
  let box = cell.querySelector('.sug');
  if (!box) { box = document.createElement('div'); box.className = 'sug'; box.setAttribute('role', 'listbox'); cell.appendChild(box); }
  const list = suggestions(kind, input.value);
  if (kind === 'air' && !ROUTES) loadRoutes().then(() => showSug(input));
  if (kind === 'rail' && !RAIL_STATIONS) loadRailStations().then(() => showSug(input));
  box.innerHTML = list.map((s, i) => `<button type="button" class="sug-item ${i === 0 ? 'on' : ''}" data-sug="${esc(s.value)}" data-for="${input.id}"><b>${esc(s.main)}</b><span class="sug-code">${esc(s.code)}</span>${s.sub ? `<small>${esc(s.sub)}</small>` : ''}</button>`).join('');
  box.hidden = !list.length;
}
function pickSug(id, value) {
  const input = $(id); if (!input) return;
  input.value = value;
  input.closest('.mx-cell')?.querySelector('.sug')?.setAttribute('hidden', '');
  if (id === 'rFrom' || id === 'rTo') { S[id] = value; renderRouteBox(); }
}
root.addEventListener('keydown', e => {
  if (!SUG_IDS[e.target.id]) return;
  const box = e.target.closest('.mx-cell')?.querySelector('.sug'); if (!box || box.hidden) return;
  const items = [...box.querySelectorAll('.sug-item')]; const cur = items.findIndex(x => x.classList.contains('on'));
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); const next = (cur + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items.forEach((x, i) => x.classList.toggle('on', i === next));
  } else if (e.key === 'Enter' && items[cur]) { e.preventDefault(); pickSug(e.target.id, items[cur].dataset.sug); }
  else if (e.key === 'Escape') box.hidden = true;
});
document.addEventListener?.('click', e => { if (!e.target.closest('.mx-cell')) document.querySelectorAll('.sug').forEach(b => { b.hidden = true; }); });

// ---------------- Events ----------------
let rTimer;
root.addEventListener('input', e => {
  if (SUG_IDS[e.target.id]) showSug(e.target);
  if (e.target.id === 'flightDate') { S.date = e.target.value || today; renderRouteBox(); return; }
  if (e.target.id === 'flightReturnDate') { S.returnDate = e.target.value; renderRouteBox(); return; }
  if (e.target.id === 'flightTravellers') { S.travellers = e.target.value; renderRouteBox(); return; }
  if (e.target.id !== 'rFrom' && e.target.id !== 'rTo') return;
  S[e.target.id] = e.target.value; clearTimeout(rTimer); rTimer = setTimeout(renderRouteBox, 250);
});
root.addEventListener('click', e => {
  const sg = e.target.closest('[data-sug]'); if (sg) { e.preventDefault(); pickSug(sg.dataset.for, sg.dataset.sug); return; }
  if (e.target.name === 'trip') { S.trip = e.target.value; render(); return; }
  if (e.target.id === 'railSearch') { searchTrains(); return; }
  if (e.target.id === 'railSwap') { const a = $('railFrom').value; $('railFrom').value = $('railTo').value; $('railTo').value = a; return; }
  if (e.target.id === 'rSwap') { [S.rFrom, S.rTo] = [S.rTo, S.rFrom]; $('rFrom').value = S.rFrom; $('rTo').value = S.rTo; renderRouteBox(); return; }
  if (e.target.id === 'flightSearch') { S.rFrom = $('rFrom').value; S.rTo = $('rTo').value; renderRouteBox(); return; }
  const al = e.target.closest('[data-al]'); if (al) { S.airline = al.dataset.al; S.shown = 30; renderRouteBox(); return; }
  const so = e.target.closest('[data-sort]'); if (so) { S.sort = so.dataset.sort; renderRouteBox(); return; }
  const ds = e.target.closest('[data-dslot]'); if (ds) { S.dslot = ds.dataset.dslot; renderRouteBox(); return; }
  const rf = e.target.closest('[data-rf]'); if (rf) { RAIL.f[rf.dataset.rf] = rf.dataset.rv; renderTrains(); return; }
  const rs = e.target.closest('[data-rsort]'); if (rs) { RAIL.f.sort = rs.dataset.rsort; renderTrains(); return; }
  if (e.target.closest('[data-round]')) { S.trip = 'round'; render(); return; }
  const di = e.target.closest('[data-direct]'); if (di) { S.direct = !!di.dataset.direct; renderRouteBox(); return; }
  if (e.target.closest('[data-more]')) { S.shown += 30; render(); }
});
const render = () => PAGE === 'railway' ? renderRailway() : renderFlights();
// Bhasha badalne par (page.js html lang badalta hai) dobara banao
new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

(async () => {
  render();
  if (PAGE === 'flights') {
    try { FLIGHTS = await (await fetch('data/flights.json', { cache: 'no-cache' })).json(); } catch { /* data na ho to bhi page chale */ }
    render();
  }
})();
})();
