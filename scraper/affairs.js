// Daily current affairs — Wikipedia "Portal:Current events" (CC BY-SA 4.0 — credit aur same license zaroori).
// Pichhle 7 din ki ghatnayein category ke saath → site/data/affairs.json
// (Sarkari news feeds — PIB, AIR, DD News — bots ko block karti hain, isliye ye open source use kiya hai.)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { stateNames, statesIn } from './district.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'site', 'data', 'affairs.json');
// Wikimedia ki policy: bot apna naam aur contact link bataye
const WIKI_UA = 'RojgarNestBot/1.0 (https://www.rojgarnest.in/contact.html)';
const DAYS = 7;

const CAT_HI = {
  'Armed conflicts and attacks': 'संघर्ष और हमले', 'Arts and culture': 'कला और संस्कृति', 'Business and economy': 'व्यापार और अर्थव्यवस्था',
  'Disasters and accidents': 'आपदा और दुर्घटना', 'Health and environment': 'स्वास्थ्य और पर्यावरण', 'International relations': 'अंतरराष्ट्रीय संबंध',
  'Law and crime': 'कानून और अपराध', 'Politics and elections': 'राजनीति और चुनाव', 'Science and technology': 'विज्ञान और तकनीक', 'Sports': 'खेल',
};

async function dayEvents(d) {
  const name = `${d.getUTCFullYear()}_${d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })}_${d.getUTCDate()}`;
  const url = `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent('Portal:Current_events/' + name)}&prop=text&format=json&formatversion=2&redirects=1`;
  const r = await fetch(url, { headers: { 'user-agent': WIKI_UA }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json(); if (!j.parse) return [];
  const $ = load(j.parse.text);
  const out = []; let cat = '';
  const text = el => $(el).clone().find('sup, .mw-ref, style').remove().end().text().replace(/\s+/g, ' ').trim();
  const links = el => $(el).find('a.external').map((_, a) => ({ t: $(a).text().replace(/[()]/g, '').trim(), u: $(a).attr('href') })).get().filter(l => /^https?:/.test(l.u)).slice(0, 2);
  $('.current-events-content').children().each((_, el) => {
    const $e = $(el);
    if ($e.is('p') || $e.is('div[role=heading]') || $e.find('b').length && !$e.is('ul')) { const c = $e.text().trim(); if (c && c.length < 60) cat = c; return; }
    if (!$e.is('ul')) return;
    $e.children('li').each((__, li) => {
      const $li = $(li);
      if ($li.children('ul').length) {
        const topic = text($li.clone().children('ul').remove().end());
        $li.find('li').filter((___, x) => !$(x).children('ul').length).each((___, x) => out.push({ cat, topic, text: text(x), src: links(x) }));
      } else out.push({ cat, topic: '', text: text(li), src: links(li) });
    });
  });
  return out.filter(e => e.text.length > 25).map(e => {
    const states = statesIn(e.text, e.topic);
    return { ...e, text: e.text.slice(0, 500), states, india: states.length > 0 || /\bindia|indian|new delhi|modi|lok sabha|rajya sabha|isro|rbi\b/i.test(e.text + ' ' + e.topic), catHi: CAT_HI[e.cat] || null };
  });
}

export async function scrapeAffairs() {
  const days = [];
  for (let i = 0; i < DAYS; i++) {
    const d = new Date(Date.now() - i * 864e5);
    try {
      const events = await dayEvents(d);
      if (events.length) days.push({ date: d.toISOString().slice(0, 10), page: `https://en.wikipedia.org/wiki/Portal:Current_events/${d.getUTCFullYear()}_${d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })}_${d.getUTCDate()}`, events });
    } catch (e) { console.log('✘ affairs', d.toISOString().slice(0, 10), e.message); }
  }
  if (!days.length) return console.log('✘ affairs: koi din nahi mila, purana data rakha');
  fs.writeFileSync(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), source: 'Wikipedia — Portal:Current events', license: 'CC BY-SA 4.0', states: stateNames(), days }));
  console.log(`📰 Current affairs: ${days.length} din, ${days.reduce((a, d) => a + d.events.length, 0)} khabrein (${days.reduce((a, d) => a + d.events.filter(e => e.india).length, 0)} Bharat se judi)`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await scrapeAffairs();
