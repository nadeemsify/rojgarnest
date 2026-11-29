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
const flightNo = cs => { const a = AIRLINES[cs.slice(0, 3)]; return a ? a[1] + ' ' + cs.slice(3).replace(/^0+/, '') : cs; };

export async function scrapeFlights() {
  // ---- 1) Routes + airports ----
  let routes = {}, airportsAll = {};
  try {
    const rows = await getGzCsv(ROUTES_URL);
    for (const [cs, , , , codes] of rows.slice(1)) {
      if (codes && codes.split('-').some(isIndia)) routes[cs] = codes;
    }
    const ap = await getGzCsv(AIRPORTS_URL);
    for (const r of ap.slice(1)) airportsAll[r[0]] = { n: r[1], i: r[3], c: r[4] || r[1] };
    console.log(`✈ Routes: ${Object.keys(routes).length} (Bharat se jude)`);
  } catch (e) {
    console.log('✘ routes', e.message);
    try { const old = JSON.parse(fs.readFileSync(OUT_ROUTES, 'utf8')); routes = old.routes; airportsAll = old.airports; } catch { /* pehli baar */ }
  }

  // ---- 2) Live jahaz ----
  const seen = new Map();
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
  if (Object.keys(routes).length) fs.writeFileSync(OUT_ROUTES, JSON.stringify({ updatedAt: new Date().toISOString(), routes, airports: pick(routeCodes) }));
  console.log(`✈ Live: ${live.length} jahaz (${ok}/${CENTERS.length} areas) → ${path.relative(ROOT, OUT_LIVE)}`);
}

// Seedha chalane par
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await scrapeFlights();
