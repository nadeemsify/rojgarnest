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
let FLIGHTS = { live: [], airports: {}, airlines: {} }, ROUTES = null;
let RAIL_STATIONS = null;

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
    <div class="route-form rail-route-form">
      <label><span>${esc(t('railFrom'))}</span><input id="railFrom" list="railStations" autocomplete="off" placeholder="${esc(t('railFrom'))}"></label>
      <button class="route-swap" id="railSwap" aria-label="Swap">⇄</button>
      <label><span>${esc(t('railTo'))}</span><input id="railTo" list="railStations" autocomplete="off" placeholder="${esc(t('railTo'))}"></label>
      <label><span>${esc(t('journeyDate'))}</span><input id="railDate" type="date" min="${today}" value="${S.date}"></label>
      <label class="return-field" ${S.trip === 'round' ? '' : 'hidden'}><span>${esc(t('returnDate'))}</span><input id="railReturnDate" type="date" min="${S.date}" value="${esc(S.returnDate)}"></label>
      <label><span>${esc(t('railClass'))}</span><select id="railClass"><option value="ALL">All Classes</option><option>SL</option><option>3A</option><option>2A</option><option>1A</option></select></label>
      <label><span>${esc(t('quota'))}</span><select id="railQuota"><option value="GN">General</option><option value="TQ">Tatkal</option></select></label>
      <button class="more" id="railSearch">${esc(t('search'))}</button>
    </div><datalist id="railStations"></datalist><div id="railOut"></div>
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
  const n = norm(value); return RAIL_STATIONS.find(([, name]) => norm(name) === n)?.[0] || null;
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
    out.innerHTML = journeys.map(j => j.trains.length ? `<p class="fl-note"><b>${esc(t('railFound')(j.trains.length))}</b> · ${esc(j.from)} → ${esc(j.to)} · ${esc(j.date)}</p><div class="flights">${j.trains.map(f => `<div class="flight train-result">
      <span class="fl-no"><b>${esc(f[0])}</b><small>${esc(f[1])}</small></span>
      <span class="fl-route"><b>${esc(f[6] || from)}</b><small>${esc(f[10])}</small><span class="fl-line"><i>🚆</i></span><b>${esc(f[8] || to)}</b><small>${esc(f[11])}</small></span>
      <span class="fl-time">${esc(f[12] || '')}<small><a href="https://www.indianrail.gov.in/enquiry/SEAT/SeatAvailability.html?locale=en" target="_blank" rel="noopener noreferrer">${esc(t('seatsFare'))}</a> · <a href="https://www.irctc.co.in/nget/train-search" target="_blank" rel="noopener noreferrer">${esc(t('bookIrctc'))}</a></small></span>
    </div>`).join('')}</div>` : `<div class="empty">${esc(j.from)} → ${esc(j.to)} · ${esc(t('railNone'))}</div>`).join('') + `<p class="credit">${esc(t('railCredit'))}</p>`;
  } catch { out.innerHTML = `<div class="empty">${esc(t('railNone'))}</div>`; }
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
  if (!ROUTES) { try { ROUTES = await (await fetch('data/routes.json', { cache: 'no-cache' })).json(); } catch { ROUTES = { routes: {}, airports: {} }; } }
  return ROUTES;
}
function findAirports(q) {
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
function routeResults() {
  const from = new Set(findAirports(S.rFrom)), to = new Set(findAirports(S.rTo));
  if (!from.size || !to.size) return null;
  const out = [];
  for (const [cs, r] of Object.entries(ROUTES.routes)) {
    const legs = r.split('-'); const i = legs.findIndex(c => from.has(c));
    const j = i >= 0 ? legs.findIndex((c, index) => index > i && to.has(c)) : -1;
    if (i >= 0 && j > i) out.push({ cs, legs: legs.slice(i, j + 1), direct: j === i + 1 });
  }
  return out.sort((a, b) => Number(b.direct) - Number(a.direct) || a.cs.localeCompare(b.cs));
}
function routeRow(result) {
  const stops = result.legs.slice(1, -1).map(apCity).filter(Boolean);
  return `<div class="flight route-result">
    <span class="fl-no"><b>${esc(flightNoOf(result.cs))}</b><small>${esc(airlineOf(result.cs))}</small></span>
    <span class="fl-route"><b>${esc(apCity(result.legs[0]))}</b><span class="fl-line"><i>✈</i></span><b>${esc(apCity(result.legs.at(-1)))}</b></span>
    <span class="fl-time">${stops.length ? `${stops.length} stop${stops.length > 1 ? 's' : ''}` : (lang() === 'hi' ? 'सीधी' : 'Direct')}<small>${stops.length ? esc(stops.join(' · ')) : `${esc(apIata(result.legs[0]))} → ${esc(apIata(result.legs.at(-1)))}`}</small></span>
  </div>`;
}
function renderRouteBox() {
  const box = $('routeOut'); if (!box) return;
  if (!S.rFrom.trim() || !S.rTo.trim()) { box.innerHTML = `<p class="fl-note">${t('rHint')}</p>`; return; }
  if (!ROUTES) { box.innerHTML = '<div class="skel" style="height:70px"></div>'; loadRoutes().then(renderRouteBox); return; }
  const from = findAirports(S.rFrom), to = findAirports(S.rTo);
  if (!from.length || !to.length) { box.innerHTML = `<div class="empty">${t('rNoCity')}</div>`; return; }
  const results = routeResults() || [];
  if (!results.length) { box.innerHTML = `<div class="empty">${esc(t('rNone'))}</div>`; return; }
  const returnPart = S.trip === 'round' && S.returnDate ? ` returning ${S.returnDate}` : '';
  const query = encodeURIComponent(`Flights from ${S.rFrom} to ${S.rTo} on ${S.date}${returnPart} for ${S.travellers}`);
  const visible = results.slice(0, 150);
  box.innerHTML = `<p class="fl-note"><b>${esc(t('rFound')(results.length))}</b> · ${esc(S.date)}${S.trip === 'round' && S.returnDate ? ` → ${esc(S.returnDate)}` : ''}</p>
    <p class="fl-note">${esc(t('flightScheduleNote'))}</p>
    <div class="flights">${visible.map(routeRow).join('')}</div>
    ${results.length > visible.length ? `<p class="fl-note">${esc(t('more')(results.length - visible.length))}</p>` : ''}
    <p><a class="more" target="_blank" rel="noopener noreferrer" href="https://www.google.com/travel/flights?q=${query}">${esc(t('seatsFare'))}</a> <a class="chip-clear" target="_blank" rel="noopener noreferrer" href="https://www.air.irctc.co.in/">IRCTC Air</a></p>`;
}
function tripPicker() {
  return `<div class="trip-picker" role="radiogroup" aria-label="Journey type"><label><input type="radio" name="trip" value="one" ${S.trip === 'one' ? 'checked' : ''}> ${esc(t('oneWay'))}</label><label><input type="radio" name="trip" value="round" ${S.trip === 'round' ? 'checked' : ''}> ${esc(t('roundTrip'))}</label></div>`;
}
function renderFlights() {
  root.innerHTML = `
    <section class="group travel-search"><div class="compact-page-title"><h1 data-title-hi="फ़्लाइट इंक्वायरी" data-title-en="Flight Enquiry">✈️ ${esc(t('rTitle'))}</h1></div>
      ${tripPicker()}
      <div class="route-form">
        <label><span>${esc(t('railFrom'))}</span><input id="rFrom" type="text" autocomplete="off" placeholder="${esc(t('rFromPh'))}" value="${esc(S.rFrom)}"></label>
        <button class="route-swap" id="rSwap" aria-label="Swap">⇄</button>
        <label><span>${esc(t('railTo'))}</span><input id="rTo" type="text" autocomplete="off" placeholder="${esc(t('rToPh'))}" value="${esc(S.rTo)}"></label>
        <label><span>${esc(t('journeyDate'))}</span><input id="flightDate" type="date" min="${today}" value="${S.date}"></label>
        <label class="return-field" ${S.trip === 'round' ? '' : 'hidden'}><span>${esc(t('returnDate'))}</span><input id="flightReturnDate" type="date" min="${S.date}" value="${esc(S.returnDate)}"></label>
        <label><span>${esc(t('travellers'))}</span><select id="flightTravellers"><option>1 Economy</option><option>2 Economy</option><option>1 Premium Economy</option><option>1 Business</option></select></label>
        <button class="more" id="flightSearch">${esc(t('search'))}</button>
      </div>
      <div id="routeOut"></div>
      ${portalLinks('flight', `Flights from ${S.rFrom} to ${S.rTo} on ${S.date}${S.trip === 'round' && S.returnDate ? ` returning ${S.returnDate}` : ''}`)}
      <p><a class="chip-clear" href="${inquiryUrl('Flight', S.rFrom, S.rTo)}">${esc(t('inquiry'))}</a></p>${disclaimer()}
    </section>
    ${links(t('airlinesT'), AIRLINE_LINKS, t('fareNote'))}
    ${links(t('airportsT'), AIRPORT_LINKS)}
    ${links(t('travelT'), TRAVEL_LINKS)}`;
  renderRouteBox();
}

// ---------------- Events ----------------
let rTimer;
root.addEventListener('input', e => {
  if (e.target.id === 'flightDate') { S.date = e.target.value || today; renderRouteBox(); return; }
  if (e.target.id === 'flightReturnDate') { S.returnDate = e.target.value; renderRouteBox(); return; }
  if (e.target.id === 'flightTravellers') { S.travellers = e.target.value; renderRouteBox(); return; }
  if (e.target.id !== 'rFrom' && e.target.id !== 'rTo') return;
  S[e.target.id] = e.target.value; clearTimeout(rTimer); rTimer = setTimeout(renderRouteBox, 250);
});
root.addEventListener('click', e => {
  if (e.target.name === 'trip') { S.trip = e.target.value; render(); return; }
  if (e.target.id === 'railSearch') { searchTrains(); return; }
  if (e.target.id === 'railSwap') { const a = $('railFrom').value; $('railFrom').value = $('railTo').value; $('railTo').value = a; return; }
  if (e.target.id === 'rSwap') { [S.rFrom, S.rTo] = [S.rTo, S.rFrom]; $('rFrom').value = S.rFrom; $('rTo').value = S.rTo; renderRouteBox(); return; }
  if (e.target.id === 'flightSearch') { S.rFrom = $('rFrom').value; S.rTo = $('rTo').value; renderRouteBox(); return; }
  const al = e.target.closest('[data-al]'); if (al) { S.airline = al.dataset.al; S.shown = 30; render(); return; }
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
