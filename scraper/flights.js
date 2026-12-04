// Flights data — adsb.lol (free, open data, ODbL license — credit dena zaroori, ads ya fees nahi)
//  1) Live: abhi Bharat ke upar ud rahe jahaz (callsign, route, unchai, speed) → site/data/flights.json
//  2) Routes: kaunsi flight kis route par chalti hai (Bharat se judi) → site/data/routes.json
// Chalane ke liye:  node scraper/flights.js   (npm run scrape ke saath apne aap bhi chalta hai)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { UA } from './fetch.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_LIVE = path.join(ROOT, 'site', 'data', 'flights.json');
const OUT_ROUTES = path.join(ROOT, 'site', 'data', 'routes.json');
const ROUTES_URL = 'https://vrs-standing-data.adsb.lol/routes.csv.gz';
const AIRPORTS_URL = 'https://vrs-standing-data.adsb.lol/airports.csv.gz';

// Bharat ke upar in jagahon ke 250 nautical mile ke ghere mein jahaz dhoondho (lagbhag poora desh)
const CENTERS = [
  [28.6, 77.1], [26.8, 75.8], [26.8, 80.9], [25.6, 85.1], [26.1, 91.6], [22.6, 88.4], [20.2, 85.8], [23.1, 72.6],
  [21.1, 79.0], [19.1, 72.9], [17.2, 78.4], [13.0, 80.2], [13.2, 77.7], [10.1, 76.4], [32.7, 75.0],
];
// Callsign ka prefix → airline aur flight number code
export const AIRLINES = {
  IGO: ['IndiGo', '6E'], AIC: ['Air India', 'AI'], AXB: ['Air India Express', 'IX'], AKJ: ['Akasa Air', 'QP'], SEJ: ['SpiceJet', 'SG'], LLR: ['Alliance Air', '9I'],
  FBL: ['Fly91', 'IC'], SDG: ['Star Air', 'S5'], UAE: ['Emirates', 'EK'], QTR: ['Qatar Airways', 'QR'], ETD: ['Etihad', 'EY'], FDB: ['flydubai', 'FZ'], ABY: ['Air Arabia', 'G9'],
  SVA: ['Saudia', 'SV'], OMA: ['Oman Air', 'WY'], GFA: ['Gulf Air', 'GF'], KAC: ['Kuwait Airways', 'KU'], SIA: ['Singapore Airlines', 'SQ'], THA: ['Thai Airways', 'TG'],
  MAS: ['Malaysia Airlines', 'MH'], ALK: ['SriLankan', 'UL'], BBC: ['Biman', 'BG'], UBG: ['US-Bangla', 'BS'], BAW: ['British Airways', 'BA'], DLH: ['Lufthansa', 'LH'],
  AFR: ['Air France', 'AF'], KLM: ['KLM', 'KL'], CPA: ['Cathay Pacific', 'CX'], HVN: ['Vietnam Airlines', 'VN'], CSN: ['China Southern', 'CZ'], RJA: ['Royal Jordanian', 'RJ'],
  THY: ['Turkish Airlines', 'TK'], AFL: ['Aeroflot', 'SU'], VIR: ['Virgin Atlantic', 'VS'], UAL: ['United', 'UA'], AAL: ['American', 'AA'], ACA: ['Air Canada', 'AC'],
};
const isIndia = code => /^V[AEIO][A-Z]{2}$/.test(code || '');

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJSON(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
async function getGzCsv(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(120000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const text = zlib.gunzipSync(Buffer.from(await r.arrayBuffer())).toString('utf8').replace(/^﻿/, '');
  return text.split(/\r?\n/).filter(Boolean).map(parseCsvLine);
}
function parseCsvLine(line) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur); return out;
}
const OUT_HIST = path.join(ROOT, 'site', 'data', 'flight-history.json');
const NUMBERED = /^[A-Z]{3}\d{1,4}$/;
const KEEP_DAYS = 45;
const CRUISE_KMH = 780;      // jet ki aam cruising speed — andaaza lagane ke liye
const TAXI_MIN = 12;         // gate se takeoff / landing se gate tak lagbhag samay

const rad = d => d * Math.PI / 180;
const R_KM = 6371;
function distKm(a, b) {
  const dLa = rad(b.la - a.la), dLo = rad(b.lo - a.lo);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(rad(a.la)) * Math.cos(rad(b.la)) * Math.sin(dLo / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.sqrt(h));
}
function bearing(a, b) {
  const y = Math.sin(rad(b.lo - a.lo)) * Math.cos(rad(b.la));
  const x = Math.cos(rad(a.la)) * Math.sin(rad(b.la)) - Math.sin(rad(a.la)) * Math.cos(rad(b.la)) * Math.cos(rad(b.lo - a.lo));
  return Math.atan2(y, x);
}
// Jahaz A→B ki seedhi (great-circle) line par hai ya nahi: line se doori aur kitna safar ho chuka
export function onLeg(p, a, b) {
  const total = distKm(a, b);
  const dAP = distKm(a, p) / R_KM;
  const xt = Math.asin(Math.sin(dAP) * Math.sin(bearing(a, p) - bearing(a, b))) * R_KM;
  const along = Math.acos(Math.max(-1, Math.min(1, Math.cos(dAP) / Math.cos(xt / R_KM)))) * R_KM;
  const ok = total > 50 && Math.abs(xt) <= Math.max(70, total * 0.12) && along <= total * 1.05 && distKm(p, b) <= total * 1.05;
  return { ok, along: Math.min(along, total), total };
}
const istMinutes = date => (date.getUTCHours() * 60 + date.getUTCMinutes() + 330) % 1440;
const median = list => { const s = [...list].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };

// Har run mein dikhe jahazon se "kaunsi flight sach mein kis route par chal rahi hai" ka record.
// Route database purana ho sakta hai (jaise IGO6304 ka route badal gaya) — isliye sirf wahi
// flight "confirmed" maani jaati hai jo udte waqt database wale route ki line par mili.
export function updateHistory(samples, routes, airports, now = new Date()) {
  let hist = { flights: {} };
  try { hist = JSON.parse(fs.readFileSync(OUT_HIST, 'utf8')); } catch { /* pehli baar */ }
  const today = now.toISOString().slice(0, 10);
  const weekday = (new Date(now.getTime() + 330 * 60000).getUTCDay() + 6) % 7; // IST, Mon=0
  const nowMin = istMinutes(now);
  for (const s of samples) {
    if (!NUMBERED.test(s.cs) || !s.route || s.alt === 'ground' || !(s.alt > 3000)) continue;
    const legs = s.route.split('-');
    const pts = legs.map(c => airports[c]);
    if (pts.some(p => !p || !Number.isFinite(p.la))) continue;
    const rec = hist.flights[s.cs] && hist.flights[s.cs].r === s.route ? hist.flights[s.cs] : { r: s.route, n: 0, bad: 0, days: [0, 0, 0, 0, 0, 0, 0], dep: [], arr: [] };
    let hit = -1, pos = null;
    for (let k = 0; k < pts.length - 1 && hit < 0; k++) { const m = onLeg({ la: s.lat, lo: s.lon }, pts[k], pts[k + 1]); if (m.ok) { hit = k; pos = m; } }
    if (hit < 0) { rec.bad++; hist.flights[s.cs] = rec; continue; }
    rec.n++; rec.last = today; rec.days[weekday]++;
    const flown = pos.along / CRUISE_KMH * 60, left = (pos.total - pos.along) / CRUISE_KMH * 60;
    if (hit === 0) rec.dep = [...rec.dep, Math.round((nowMin - flown - TAXI_MIN + 1440) % 1440)].slice(-9);
    if (hit === pts.length - 2) rec.arr = [...rec.arr, Math.round((nowMin + left + TAXI_MIN) % 1440)].slice(-9);
    if (pts.length === 2) rec.mins = Math.round(pos.total / CRUISE_KMH * 60 + 2 * TAXI_MIN + 5);
    hist.flights[s.cs] = rec;
  }
  const cutoff = new Date(now.getTime() - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
  for (const [cs, r] of Object.entries(hist.flights)) {
    if (r.last ? r.last < cutoff : r.bad >= 3 || !routes[cs]) delete hist.flights[cs];
    else { r.t = median(r.dep); r.a = median(r.arr); }
  }
  hist.updatedAt = now.toISOString();
  fs.writeFileSync(OUT_HIST, JSON.stringify(hist));
  const confirmed = Object.values(hist.flights).filter(r => r.n > 0).length;
  console.log(`✈ History: ${confirmed} flights route par confirmed → ${path.relative(ROOT, OUT_HIST)}`);
  return hist;
}

const flightNo = cs => { const a = AIRLINES[cs.slice(0, 3)]; return a ? a[1] + ' ' + cs.slice(3).replace(/^0+/, '') : cs; };

export async function scrapeFlights() {
  // ---- 1) Routes + airports ----
  let routes = {}, airportsAll = {};
  // Route database din mein 1–2 baar hi badalta hai — 12 ghante se nayi copy ho to dobara download mat karo
  let cached = null;
  try { cached = JSON.parse(fs.readFileSync(OUT_ROUTES, 'utf8')); } catch { /* pehli baar */ }
  const fresh = cached?.updatedAt && Date.now() - Date.parse(cached.updatedAt) < 12 * 3600e3 && Object.values(cached.airports || {}).some(a => Number.isFinite(a.la));
  if (fresh) { routes = cached.routes; airportsAll = cached.airports; console.log(`✈ Routes: ${Object.keys(routes).length} (cache se)`); }
  else try {
    const rows = await getGzCsv(ROUTES_URL);
    for (const [cs, , , , codes] of rows.slice(1)) {
      if (codes && codes.split('-').some(isIndia)) routes[cs] = codes;
    }
    const ap = await getGzCsv(AIRPORTS_URL);
    for (const r of ap.slice(1)) airportsAll[r[0]] = { n: r[1], i: r[3], c: r[4] || r[1], la: +r[6], lo: +r[7] };
    console.log(`✈ Routes: ${Object.keys(routes).length} (Bharat se jude)`);
  } catch (e) {
    console.log('✘ routes', e.message);
    try { const old = JSON.parse(fs.readFileSync(OUT_ROUTES, 'utf8')); routes = old.routes; airportsAll = old.airports; } catch { /* pehli baar */ }
  }

  // ---- 2) Live jahaz ----
  const seen = new Map();
  const samples = [];
  let ok = 0;
  for (const [lat, lon] of CENTERS) {
    try {
      const url = `https://api.adsb.lol/v2/point/${lat}/${lon}/250`;
      // 429 = zyada jaldi maanga; thoda ruk kar ek baar dobara
      const j = await getJSON(url).catch(async e => { if (!/429/.test(e.message)) throw e; await sleep(10000); return getJSON(url); });
      ok++;
      for (const a of j.ac || []) {
        const cs = (a.flight || '').trim();
        if (!cs || seen.has(a.hex)) continue;
        const route = routes[cs];
        if (!AIRLINES[cs.slice(0, 3)] && !route) continue; // sirf passenger airlines / jaane-pehchane route
        const legs = route ? route.split('-') : [];
        seen.set(a.hex, {
          cs, no: flightNo(cs), al: AIRLINES[cs.slice(0, 3)]?.[0] || cs.slice(0, 3),
          from: legs[0] || null, to: legs[legs.length - 1] || null, via: legs.slice(1, -1),
          alt: a.alt_baro === 'ground' ? 0 : (a.alt_baro || null), gs: a.gs ? Math.round(a.gs * 1.852) : null,
          reg: a.r || null, type: a.t || null,
        });
        if (Number.isFinite(a.lat) && Number.isFinite(a.lon)) samples.push({ cs, lat: a.lat, lon: a.lon, alt: a.alt_baro, route });
      }
    } catch (e) { console.log('✘ adsb.lol', lat, lon, e.message); }
    await sleep(4000);
  }
  const live = [...seen.values()].sort((a, b) => (b.alt || 0) - (a.alt || 0));

  // Sirf kaam ke airports (file chhoti rahe)
  const pick = codes => { const o = {}; for (const c of codes) if (airportsAll[c]) o[c] = airportsAll[c]; return o; };
  const liveCodes = new Set(); live.forEach(f => [f.from, f.to, ...f.via].forEach(c => c && liveCodes.add(c)));
  const routeCodes = new Set(); Object.values(routes).forEach(r => r.split('-').forEach(c => routeCodes.add(c)));

  fs.mkdirSync(path.dirname(OUT_LIVE), { recursive: true });
  if (ok) {
    fs.writeFileSync(OUT_LIVE, JSON.stringify({
      updatedAt: new Date().toISOString(), source: 'adsb.lol (ODbL)', areasOk: ok, areas: CENTERS.length,
      airlines: Object.fromEntries(Object.entries(AIRLINES).map(([k, v]) => [k, v])), live, airports: pick(liveCodes),
    }));
  }
  // Search sirf asli flight number wale callsign par (IGO2769 = 6E 2769). "AIC1KP" jaise
  // alphanumeric callsign flight number nahi hote — unhe route search mein mat dikhao.
  const numbered = Object.fromEntries(Object.entries(routes).filter(([cs]) => NUMBERED.test(cs)));
  if (!fresh && Object.keys(routes).length) fs.writeFileSync(OUT_ROUTES, JSON.stringify({ updatedAt: new Date().toISOString(), routes: numbered, airports: pick(routeCodes) }));
  if (ok) updateHistory(samples, routes, airportsAll);
  console.log(`✈ Live: ${live.length} jahaz (${ok}/${CENTERS.length} areas) → ${path.relative(ROOT, OUT_LIVE)}`);
}

// Seedha chalane par
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await scrapeFlights();
