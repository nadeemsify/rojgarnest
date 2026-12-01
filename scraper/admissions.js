// School + college admissions: official websites se roz taaza admission notice / schedule / counselling update
// → site/data/admissions.json  (run.js isse roz chalata hai; akela bhi chala sakte hain: node scraper/admissions.js)
// Sirf official sites; bot ka naam (UA) saaf bataya jaata hai, koi block todne ki koshish nahi.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { fetchText } from './fetch.js';
import { findDate } from './parse.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'site', 'data', 'admissions.json');
const PER_SOURCE = 12;
const MAX_AGE_DAYS = 150;

// level: school | college ; sector: govt | private
export const ADM_SOURCES = [
  // ----- Kendra sarkar: college / university / entrance -----
  { id: 'cuet-ug', name: 'CUET (UG) — NTA', level: 'college', sector: 'govt', url: 'https://cuet.nta.nic.in/' },
  { id: 'nta', name: 'National Testing Agency (NTA)', level: 'college', sector: 'govt', url: 'https://nta.ac.in/', include: /.pdf|uploads|notice|corrigendum/i },
  { id: 'cmat', name: 'CMAT — NTA', level: 'college', sector: 'govt', url: 'https://cmat.nta.nic.in/' },
  { id: 'josaa', name: 'JoSAA (IIT / NIT counselling)', level: 'college', sector: 'govt', url: 'https://josaa.nic.in/' },
  { id: 'csab', name: 'CSAB (NIT+ counselling)', level: 'college', sector: 'govt', url: 'https://csab.nic.in/' },
  { id: 'du', name: 'University of Delhi — Admissions', level: 'college', sector: 'govt', url: 'https://admission.uod.ac.in/' },
  { id: 'ignou', name: 'IGNOU Admissions', level: 'college', sector: 'govt', url: 'https://ignouadmission.samarth.edu.in/' },
  // ----- School -----
  { id: 'nios', name: 'NIOS (Open Schooling)', level: 'school', sector: 'govt', url: 'https://www.nios.ac.in/' },
  // ----- Private universities -----
  { id: 'vit', name: 'VIT (VITEEE)', level: 'college', sector: 'private', url: 'https://vit.ac.in/admissions' },
  { id: 'srm', name: 'SRM Institute (SRMJEEE)', level: 'college', sector: 'private', url: 'https://www.srmist.edu.in/admission-india/', include: /important dates|application|admit|result|.pdf|schedule|counsel|srmjeee|apply/i, exclude: /international|accreditation|ranking|student counselling/i },
  { id: 'symbiosis', name: 'Symbiosis (SET)', level: 'college', sector: 'private', url: 'https://www.set-test.org/', include: /.pdf|important|dates?|result|admit|notice|registration|schedule|slot|test/i, exclude: /honours|b.b.a|b.c.a|b.sc|b.a.|ll.b|b.des|b.tech|bachelor/i },
  { id: 'bits', name: 'BITS Pilani (BITSAT)', level: 'college', sector: 'private', url: 'https://www.bitsadmission.com/' },
];

const KEEP = /admission|admit card|counsel|registration|apply|application|seat|allot|merit|round|result|answer key|entrance|exam city|prospectus|bulletin|schedule|date sheet|cut.?off|choice filling|reporting|spot round|scholarship|eligib|information brochure|notice|important dates?|last date|extension|re-?open|walk.?in|syllabus|mock test|rank|vacant|withdrawal|refund|fee/i;
const DROP = /feedback|suggestion|analytics|dashboard|resend|grievance|previous (year|admission)|accreditation|ranking|international|schedule of imc|services for session|20(1d|2[0-4])|^(home|about|contact|login|sign ?in|register now|apply now|faq|sitemap|privacy|disclaimer|feedback|screen reader|skip to|read more|click here|view all|more|download)$|copyright|terms of use|hyperlink policy|accessibility|website policies|help ?desk|sandes|google play|app store/i;

const hash = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 12);
const clean = s => String(s || '').replace(/\s+/g, ' ').trim();

// s3waas sarkari sites PDF ke path mein tareekh rakhti hain: /uploads/2026/07/20260720xxxx.pdf
function dateFromUrl(u) {
  const m = u.match(/\/(20\d\d)(\d\d)(\d\d)\d{3,}\.(pdf|jpg|png)/i) || u.match(/\/uploads\/(20\d\d)\/(\d\d)\//);
  if (!m) return null;
  return `${m[1]}-${m[2]}-${m[3] && m[3].length === 2 && +m[3] <= 31 ? m[3] : '01'}`;
}

async function scrape(src) {
  const html = await fetchText(src.url);
  const $ = load(html);
  const base = src.url;
  const host = new URL(base).hostname.replace(/^www\./, '');
  const seen = new Set(); const out = [];
  $('a[href]').each((_, a) => {
    let href = $(a).attr('href') || '';
    if (/^(javascript|mailto|tel|#)/i.test(href)) return;
    let url; try { url = new URL(href, base).href; } catch { return; }
    let title = clean($(a).attr('title') && clean($(a).text()).length < 12 ? $(a).attr('title') : $(a).text());
    if (title.length < 18 || title.length > 240 || DROP.test(title) || !KEEP.test(title)) return;
    if (src.include && !src.include.test(title + ' ' + href)) return;
    if (src.exclude && src.exclude.test(title)) return;
    if (/programme eligibility|procedure & videos/i.test(title)) return;
    // Bahar ki social / app links nahi
    if (/facebook|twitter|x\.com|instagram|youtube|linkedin|whatsapp|play\.google|apple\.com/i.test(url)) return;
    const key = title.toLowerCase(); // ek hi naam ka link dobara nahi
    if (seen.has(key)) return; seen.add(key);
    const date = findDate(title) || dateFromUrl(url) || null;
    out.push({ id: hash(src.id + '|' + url + '|' + title), title, url, date, isPdf: /\.pdf(\?|$)/i.test(url) || undefined, sameSite: url.includes(host) || undefined });
  });
  // Pehle tareekh wali nayi, phir baaki
  out.sort((x, y) => (y.date || '').localeCompare(x.date || ''));
  const cutoff = new Date(Date.now() - MAX_AGE_DAYS * 864e5).toISOString().slice(0, 10);
  return out.filter(i => !i.date || i.date >= cutoff).slice(0, PER_SOURCE);
}

export async function scrapeAdmissions() {
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { items: [] };
  const prevById = new Map(prev.items.map(i => [i.id, i]));
  const today = new Date().toISOString().slice(0, 10);
  const items = []; const sources = [];
  await Promise.all(ADM_SOURCES.map(async src => {
    try {
      const list = await scrape(src);
      for (const i of list) items.push({ ...i, src: src.id, srcName: src.name, level: src.level, sector: src.sector, home: src.url, firstSeen: prevById.get(i.id)?.firstSeen || today });
      sources.push({ id: src.id, name: src.name, level: src.level, sector: src.sector, url: src.url, ok: true, count: list.length });
    } catch (e) {
      // Site band ho to pichhle din ka data rakh lo (purana na ho to)
      const old = prev.items.filter(i => i.src === src.id);
      items.push(...old);
      sources.push({ id: src.id, name: src.name, level: src.level, sector: src.sector, url: src.url, ok: false, count: old.length, error: String(e.message).slice(0, 120) });
    }
  }));
  // Tareekh wali khabrein pehle (nayi upar); bina tareekh wali har site se baari-baari, taaki ek hi site na chhaa jaye
  const dated = items.filter(i => i.date).sort((a, b) => b.date.localeCompare(a.date));
  const bySrc = new Map();
  for (const i of items.filter(i => !i.date)) { if (!bySrc.has(i.src)) bySrc.set(i.src, []); bySrc.get(i.src).push(i); }
  const undated = [];
  for (let k = 0; [...bySrc.values()].some(l => l.length > k); k++) for (const l of bySrc.values()) if (l[k]) undated.push(l[k]);
  items.length = 0; items.push(...dated, ...undated);
  fs.writeFileSync(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), items, sources }));
  const ok = sources.filter(s => s.ok).length;
  console.log(`🎓 Admissions: ${items.length} updates, ${ok}/${sources.length} sites`);
  for (const s of sources.sort((a, b) => a.id.localeCompare(b.id))) console.log(`   ${s.ok ? '✔' : '✘'} ${s.id.padEnd(10)} ${String(s.count).padStart(3)}${s.error ? '  ' + s.error : ''}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await scrapeAdmissions();
