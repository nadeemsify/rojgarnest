/* ================= JobSamaachaar — Railway & Flights pages =================
   Naukri wale home page se bilkul alag. <body data-page="railway"> ya data-page="flights". */
(() => {
'use strict';
const T = {
  hi: {
    open: 'खोलें →', more: n => `और देखें (${n})`,
    railT: '🚆 रेलवे सेवाएँ — आधिकारिक', railNote: 'ये सभी लिंक Indian Railways / IRCTC की आधिकारिक वेबसाइटों के हैं। ट्रेन की लाइव स्थिति, PNR और शेड्यूल वहीं पर खुलते हैं।',
    railJobs: '💼 रेलवे की नौकरियाँ देखनी हैं? नौकरी पेज पर “रेलवे” श्रेणी देखें →',
    rTitle: '🔎 रूट खोजें — दो शहरों के बीच कौन-सी फ़्लाइट चलती है', rFromPh: 'कहाँ से (जैसे Delhi या DEL)', rToPh: 'कहाँ तक (जैसे Patna या PAT)',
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
    railT: '🚆 Railway services — official', railNote: 'All links go to official Indian Railways / IRCTC websites. Live train status, PNR and schedules open there.',
    railJobs: '💼 Looking for railway jobs? See the “Railway” category on the jobs page →',
    rTitle: '🔎 Route finder — which flights fly between two cities', rFromPh: 'From (e.g. Delhi or DEL)', rToPh: 'To (e.g. Patna or PAT)',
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
const S = { airline: '', rFrom: '', rTo: '', shown: 30 };
let FLIGHTS = { live: [], airports: {}, airlines: {} }, ROUTES = null;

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
  root.innerHTML = links(t('railT'), RAIL_LINKS, t('railNote')) +
    `<p><a class="chip-clear" href="index.html#tab=job&ptag=railway">${t('railJobs')}</a></p>`;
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
  const res = routeResults();
  if (res === null) { box.innerHTML = `<div class="empty">${t('rNoCity')}</div>`; return; }
  if (!res.length) { box.innerHTML = `<div class="empty">${t('rNone')}</div>`; return; }
  box.innerHTML = `<p class="fl-note">${esc(t('rFound')(res.length))}</p><div class="route-grid">${res.slice(0, 150).map(([cs, legs]) =>
    `<div class="route"><b>${esc(flightNoOf(cs))}</b><small>${esc(airlineOf(cs))}</small><span>${legs.map(c => esc(apCity(c))).join(' → ')}</span></div>`).join('')}</div>`;
}
function renderFlights() {
  const list = flightList();
  const counts = {}; (FLIGHTS.live || []).forEach(f => { const p = f.cs.slice(0, 3); if (FLIGHTS.airlines?.[p]) counts[p] = (counts[p] || 0) + 1; });
  const als = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  const upd = FLIGHTS.updatedAt ? t('flUpdated')(new Date(FLIGHTS.updatedAt).toLocaleString(lang() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) : '';
  root.innerHTML = `
    <section class="group">${head(t('rTitle'))}
      <div class="route-form">
        <input id="rFrom" type="text" autocomplete="off" placeholder="${esc(t('rFromPh'))}" value="${esc(S.rFrom)}">
        <button class="route-swap" id="rSwap" aria-label="Swap">⇄</button>
        <input id="rTo" type="text" autocomplete="off" placeholder="${esc(t('rToPh'))}" value="${esc(S.rTo)}">
      </div>
      <div id="routeOut"></div>
    </section>
    <section class="group">${head(t('flLive'), list.length)}
      <p class="fl-note">${esc(t('flNote'))} <b>${esc(upd)}</b></p>
      <div class="chip-wrap">
        <button class="chip ${S.airline ? '' : 'active'}" data-al="">${t('allAirlines')}</button>
        ${als.map(p => `<button class="chip ${S.airline === p ? 'active' : ''}" data-al="${p}">${esc(FLIGHTS.airlines[p][0])} <small>${counts[p]}</small></button>`).join('')}
      </div>
      ${list.length ? `<div class="flights">${list.slice(0, S.shown).map(flightRow).join('')}</div>` : `<div class="empty">${t('flNone')}</div>`}
      ${list.length > S.shown ? `<button class="more" data-more>${t('more')(list.length - S.shown)}</button>` : ''}
      <p class="credit">${t('credit')}</p>
    </section>
    ${links(t('airlinesT'), AIRLINE_LINKS, t('fareNote'))}
    ${links(t('airportsT'), AIRPORT_LINKS)}
    ${links(t('travelT'), TRAVEL_LINKS)}`;
  renderRouteBox();
}

// ---------------- Events ----------------
let rTimer;
root.addEventListener('input', e => {
  if (e.target.id !== 'rFrom' && e.target.id !== 'rTo') return;
  S[e.target.id] = e.target.value; clearTimeout(rTimer); rTimer = setTimeout(renderRouteBox, 250);
});
root.addEventListener('click', e => {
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
