/* ================= RojgarNest — Railway & Flights pages =================
   Naukri wale home page se bilkul alag. <body data-page="railway"> ya data-page="flights". */
(() => {
'use strict';
const T = {
  hi: {
    open: 'खोलें →', more: n => `और देखें (${n})`,
    railSearchT: '🔎 स्टेशन और तारीख से ट्रेन खोजें', railFrom: 'कहाँ से स्टेशन', railTo: 'कहाँ तक स्टेशन', journeyDate: 'यात्रा की तारीख', search: 'खोजें',
    railPick: 'सूची से सही स्टेशन चुनें।', railLoading: 'ट्रेनें खोजी जा रही हैं…', railNone: 'इस तारीख को इस रूट पर कोई ट्रेन नहीं मिली।',
    railFound: n => `${n} ट्रेन मिलीं`, seatsFare: 'सीट और किराया देखें', bookIrctc: 'IRCTC पर टिकट बुक करें', railCredit: 'ट्रेन सूची eRail के Indian Railways data-source से; सीट और किराया आधिकारिक Indian Railways/IRCTC पर जाँचें।',
    flightReady: 'इस तारीख की फ़्लाइट, समय, उपलब्धता और किराया देखें:',
    railT: '🚆 रेलवे सेवाएँ — आधिकारिक', railNote: 'ये सभी लिंक Indian Railways / IRCTC की आधिकारिक वेबसाइटों के हैं। ट्रेन की लाइव स्थिति, PNR और शेड्यूल वहीं पर खुलते हैं।',
    railJobs: '💼 रेलवे की नौकरियाँ देखनी हैं? नौकरी पेज पर “रेलवे” श्रेणी देखें →',
    rTitle: '🔎 शहर और तारीख से फ़्लाइट खोजें', rFromPh: 'कहाँ से (जैसे Delhi या DEL)', rToPh: 'कहाँ तक (जैसे Patna या PAT)',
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
    railSearchT: '🔎 Find trains by stations and date', railFrom: 'From station', railTo: 'To station', journeyDate: 'Journey date', search: 'Search',
    railPick: 'Choose a valid station from the list.', railLoading: 'Finding trains…', railNone: 'No train was found on this route for this date.',
    railFound: n => `${n} trains found`, seatsFare: 'Check seats & fare', bookIrctc: 'Book on IRCTC', railCredit: 'Train list uses eRail’s Indian Railways data-source; verify live seats and fares on official Indian Railways/IRCTC.',
    flightReady: 'View flights, timings, availability and fares for this date:',
    railT: '🚆 Railway services — official', railNote: 'All links go to official Indian Railways / IRCTC websites. Live train status, PNR and schedules open there.',
    railJobs: '💼 Looking for railway jobs? See the “Railway” category on the jobs page →',
    rTitle: '🔎 Find flights by cities and date', rFromPh: 'From (e.g. Delhi or DEL)', rToPh: 'To (e.g. Patna or PAT)',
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
const S = { airline: '', rFrom: Q.get('from') || '', rTo: Q.get('to') || '', railFrom: Q.get('from') || '', railTo: Q.get('to') || '', date: Q.get('date') || today, shown: 30 };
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

// ---------------- Railway ----------------
function renderRailway() {
  root.innerHTML = `<section class="group">${head(t('railSearchT'))}
    <div class="route-form rail-route-form">
      <input id="railFrom" list="railStations" autocomplete="off" placeholder="${esc(t('railFrom'))}">
      <button class="route-swap" id="railSwap" aria-label="Swap">⇄</button>
      <input id="railTo" list="railStations" autocomplete="off" placeholder="${esc(t('railTo'))}">
      <input id="railDate" type="date" min="${today}" value="${S.date}">
      <button class="more" id="railSearch">${esc(t('search'))}</button>
    </div><datalist id="railStations"></datalist><div id="railOut"></div>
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
  S.date = $('railDate').value || today;
  const from = stationCode($('railFrom').value), to = stationCode($('railTo').value);
  if (!from || !to || from === to) { out.innerHTML = `<div class="empty">${esc(t('railPick'))}</div>`; return; }
  out.innerHTML = `<div class="empty">${esc(t('railLoading'))}</div>`;
  try {
    const url = `https://erail.in/rail/getTrains.aspx?Station_From=${encodeURIComponent(from)}&Station_To=${encodeURIComponent(to)}&DataSource=0&Language=0&Cache=true`;
    const raw = await (await fetch(url)).text();
    const day = (new Date(`${S.date}T12:00:00`).getDay() + 6) % 7;
    const trains = raw.split('^').slice(1).map(row => row.split('~')).filter(f => /^\d{5}$/.test(f[0] || '') && (!/^[01]{7}$/.test(f[13] || '') || f[13][day] === '1'));
    if (!trains.length) { out.innerHTML = `<div class="empty">${esc(t('railNone'))}</div>`; return; }
    out.innerHTML = `<p class="fl-note"><b>${esc(t('railFound')(trains.length))}</b> · ${esc(S.date)}</p><div class="flights">${trains.map(f => `<div class="flight train-result">
      <span class="fl-no"><b>${esc(f[0])}</b><small>${esc(f[1])}</small></span>
      <span class="fl-route"><b>${esc(f[6] || from)}</b><small>${esc(f[10])}</small><span class="fl-line"><i>🚆</i></span><b>${esc(f[8] || to)}</b><small>${esc(f[11])}</small></span>
      <span class="fl-time">${esc(f[12] || '')}<small><a href="https://www.indianrail.gov.in/enquiry/SEAT/SeatAvailability.html?locale=en" target="_blank" rel="noopener noreferrer">${esc(t('seatsFare'))}</a> · <a href="https://www.irctc.co.in/nget/train-search" target="_blank" rel="noopener noreferrer">${esc(t('bookIrctc'))}</a></small></span>
    </div>`).join('')}</div><p class="credit">${esc(t('railCredit'))}</p>`;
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
    if (i >= 0 && legs.slice(i + 1).some(c => to.has(c))) out.push([cs, legs]);
  }
  return out.sort((a, b) => a[0].localeCompare(b[0]));
}
function renderRouteBox() {
  const box = $('routeOut'); if (!box) return;
  if (!S.rFrom.trim() || !S.rTo.trim()) { box.innerHTML = `<p class="fl-note">${t('rHint')}</p>`; return; }
  if (!ROUTES) { box.innerHTML = '<div class="skel" style="height:70px"></div>'; loadRoutes().then(renderRouteBox); return; }
  const from = findAirports(S.rFrom), to = findAirports(S.rTo);
  if (!from.length || !to.length) { box.innerHTML = `<div class="empty">${t('rNoCity')}</div>`; return; }
  const query = encodeURIComponent(`Flights from ${S.rFrom} to ${S.rTo} on ${S.date}`);
  box.innerHTML = `<p class="fl-note">${esc(t('flightReady'))} <b>${esc(S.date)}</b></p><p><a class="more" target="_blank" rel="noopener noreferrer" href="https://www.google.com/travel/flights?q=${query}">${esc(t('seatsFare'))}</a> <a class="chip-clear" target="_blank" rel="noopener noreferrer" href="https://www.air.irctc.co.in/">IRCTC Air</a></p>`;
}
function renderFlights() {
  root.innerHTML = `
    <section class="group">${head(t('rTitle'))}
      <div class="route-form">
        <input id="rFrom" type="text" autocomplete="off" placeholder="${esc(t('rFromPh'))}" value="${esc(S.rFrom)}">
        <button class="route-swap" id="rSwap" aria-label="Swap">⇄</button>
        <input id="rTo" type="text" autocomplete="off" placeholder="${esc(t('rToPh'))}" value="${esc(S.rTo)}">
        <input id="flightDate" type="date" min="${today}" value="${S.date}">
      </div>
      <div id="routeOut"></div>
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
  if (e.target.id !== 'rFrom' && e.target.id !== 'rTo') return;
  S[e.target.id] = e.target.value; clearTimeout(rTimer); rTimer = setTimeout(renderRouteBox, 250);
});
root.addEventListener('click', e => {
  if (e.target.id === 'railSearch') { searchTrains(); return; }
  if (e.target.id === 'railSwap') { const a = $('railFrom').value; $('railFrom').value = $('railTo').value; $('railTo').value = a; return; }
  if (e.target.id === 'rSwap') { [S.rFrom, S.rTo] = [S.rTo, S.rFrom]; $('rFrom').value = S.rFrom; $('rTo').value = S.rTo; renderRouteBox(); return; }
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
