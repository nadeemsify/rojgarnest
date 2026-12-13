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

// ---------------- Akhbaaron ki taaza surkhiyan (public RSS feeds) ----------------
// Sirf headline + akhbaar ka naam + original article ka link dikhate hain — poori khabar,
// photo ya summary copy nahi karte. Har run par taaza; 48 ghante se purani surkhi hata di jaati hai.
const FEEDS = [
  { src: 'The Times of India', lang: 'en', region: 'india', url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms' },
  { src: 'The Times of India', lang: 'en', region: 'world', url: 'https://timesofindia.indiatimes.com/rssfeeds/296589292.cms' },
  { src: 'The Indian Express', lang: 'en', region: 'india', url: 'https://indianexpress.com/section/india/feed/' },
  { src: 'The Indian Express', lang: 'en', region: 'world', url: 'https://indianexpress.com/section/world/feed/' },
  { src: 'The Hindu', lang: 'en', region: 'india', url: 'https://www.thehindu.com/news/national/feeder/default.rss' },
  { src: 'The Hindu', lang: 'en', region: 'world', url: 'https://www.thehindu.com/news/international/feeder/default.rss' },
  { src: 'Hindustan Times', lang: 'en', region: 'india', url: 'https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml' },
  { src: 'Hindustan Times', lang: 'en', region: 'world', url: 'https://www.hindustantimes.com/feeds/rss/world-news/rssfeed.xml' },
  { src: 'NDTV', lang: 'en', region: 'india', url: 'https://feeds.feedburner.com/ndtvnews-india-news' },
  { src: 'NDTV', lang: 'en', region: 'world', url: 'https://feeds.feedburner.com/ndtvnews-world-news' },
  { src: 'अमर उजाला', lang: 'hi', region: 'india', url: 'https://www.amarujala.com/rss/india-news.xml' },
  { src: 'अमर उजाला', lang: 'hi', region: 'world', url: 'https://www.amarujala.com/rss/world.xml' },
  { src: 'दैनिक भास्कर', lang: 'hi', region: 'india', url: 'https://www.bhaskar.com/rss-v1--category-1061.xml' },
  // Dainik Jagran ka public RSS abhi band hai (404); ANI bots ko block karta hai (403);
  // PTI ka public RSS nahi hai — inki wire khabrein upar ke akhbaaron mein aa jaati hain.
  { src: 'UN News', lang: 'en', region: 'world', url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml' },
];
const PER_FEED = 12;
// RojgarNest desk ki apni chhantai: har surkhi ko pariksha ke vishay mein daalo.
// Pehla match jeetta hai, isliye zyada khaas vishay upar hain.
const TOPICS = [
  ['appoint', /\b(appointed|appoints|sworn in|takes charge|named (?:as )?(?:new )?(?:chief|head|ceo|chairman|governor|ambassador)|new (?:chief|governor|ceo|chairman)|award(?:s|ed)?|prize|honou?red|padma|bharat ratna|nobel|oscar)\b|नियुक्त|शपथ|पुरस्कार|सम्मान|अवॉर्ड/i],
  ['space', /\b(isro|nasa|space|satellite|rocket|launch(?:es|ed)? (?:of )?(?:mission|satellite)|gaganyaan|chandrayaan|moon|mars|\bai\b|artificial intelligence|semiconductor|quantum|research|scientists?|vaccine|technology)\b|इसरो|अंतरिक्ष|उपग्रह|सैटेलाइट|वैज्ञानिक|तकनीक/i],
  ['defence', /\b(army|navy|air force|iaf|defen[cs]e|military|missile|drdo|troops|border|terror(?:ist|ism)?|naxal|maoist|ceasefire|war|(?:air|drone|missile) ?strikes?|attack|security forces)\b|सेना|नौसेना|वायुसेना|रक्षा|मिसाइल|आतंक|सीमा|युद्ध|हमला/i],
  ['economy', /\b(rbi|repo rate|gdp|inflation|economy|economic|budget|tax|gst|sebi|bank(?:s|ing)?|rupee|trade (?:deal|pact|talks)|exports?|imports?|stock market|sensex|nifty|investment|fdi|fiscal|imf|world bank)\b|अर्थव्यवस्था|महंगाई|बजट|टैक्स|जीएसटी|बैंक|रुपया|व्यापार|निवेश|आरबीआई/i],
  ['scheme', /\b(scheme|yojana|mission|programme|policy|launches|initiative|portal|cabinet approves|subsidy)\b|योजना|मिशन|नीति|कैबिनेट|अभियान/i],
  ['env', /\b(climate|environment|pollution|aqi|forest|wildlife|tiger|cyclone|flood|earthquake|heatwave|cold wave|monsoon|water|cop\d+|emission|renewable|solar)\b|जलवायु|पर्यावरण|प्रदूषण|चक्रवात|बाढ़|भूकंप|मौसम|वन्यजीव/i],
  ['sports', /\b(cricket|bcci|icc|olympics?|hockey|football|fifa|tennis|badminton|chess|athlete|medal|tournament|world cup|test match|odi|t20|ipl|neeraj|wins (?:gold|silver|bronze))\b|क्रिकेट|ओलंपिक|हॉकी|फुटबॉल|पदक|टूर्नामेंट|मैच/i],
  ['intl', /\b(un|united nations|g20|g7|brics|sco|quad|asean|nato|summit|bilateral|ambassador|foreign minister|mea|jaishankar|visa|diplomat(?:ic)?|treaty|talks with)\b|संयुक्त राष्ट्र|शिखर सम्मेलन|विदेश मंत्री|द्विपक्षीय|समझौता|दौरा/i],
  ['polity', /\b(supreme court|high court|sc |parliament|lok sabha|rajya sabha|bill|act|constitution|election commission|elections?|assembly|cabinet|minister|governor|president murmu|chief justice|ordinance|amendment|verdict)\b|सुप्रीम कोर्ट|हाईकोर्ट|संसद|लोकसभा|राज्यसभा|विधेयक|बिल|संविधान|चुनाव|विधानसभा|मंत्री|राज्यपाल|फैसला/i],
];
// Pariksha ke liye khaas: niyukti, puraskar, yojana, antariksh, RBI, shikhar sammelan, sandhi
const EXAM_IMP = /\b(appointed|award|prize|scheme|yojana|isro|rbi|repo|gdp|summit|treaty|pact|agreement|mou|launch(?:ed|es)?|first(?: ever)?|record|index|ranking|report|bill passed|passes .*bill|census|g20|brics|un )\b|नियुक्त|पुरस्कार|योजना|इसरो|आरबीआई|समझौता|शिखर सम्मेलन|पहली बार|रिकॉर्ड|रैंकिंग|विधेयक पारित/i;
const topicOf = t => (TOPICS.find(([, re]) => re.test(t)) || ['general'])[0];
// Pariksha ke liye bekaar: apradh, gossip, rashifal, live blog
const NOT_CA = /\b(rape|raped|murder(?:ed)?|molest|stabbed|lynch|horoscope|rashifal|bollywood|celebrity|actress|dating|affair with|wedding|viral video|live updates?|live:|photos?:|watch:|video:)\b|राशिफल|हत्या|दुष्कर्म|बलात्कार|लाइव|वीडियो/i;
const safeHttp = u => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href.replace(/^http:/, 'https:') : null; } catch { return null; } };
async function feedHeadlines(f) {
  const r = await fetch(f.url, { headers: { 'user-agent': WIKI_UA, accept: 'application/rss+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const $ = load(await r.text(), { xmlMode: true });
  const cutoff = Date.now() - 48 * 36e5;
  return $('item').map((_, it) => {
    const $i = $(it);
    const t = load($i.find('title').first().text(), null, false).text().replace(/\s+/g, ' ').trim();
    const u = safeHttp($i.find('link').first().text().trim() || $i.find('guid').first().text().trim());
    const at = new Date($i.find('pubDate').first().text().trim() || Date.now());
    const img = safeHttp($i.find('media\\:content, media\\:thumbnail').first().attr('url') || $i.find('enclosure[type^="image"]').first().attr('url') || '') || null;
    return { t, u, at: isNaN(at) ? null : at.toISOString(), img };
  }).get()
    .filter(h => h.t.length > 20 && h.u && !NOT_CA.test(h.t) && (!h.at || Date.parse(h.at) >= cutoff))
    .slice(0, PER_FEED)
    .map(h => ({ ...h, src: f.src, lang: f.lang, region: f.region, topic: topicOf(h.t), imp: EXAM_IMP.test(h.t) }));
}
async function scrapeHeadlines() {
  const results = await Promise.allSettled(FEEDS.map(feedHeadlines));
  const seen = new Set(); const out = [];
  results.forEach((res, i) => {
    if (res.status === 'rejected') return console.log(`✘ headlines ${FEEDS[i].src} (${FEEDS[i].region}): ${res.reason?.message}`);
    for (const h of res.value) {
      const key = h.t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().slice(0, 80);
      if (seen.has(key) || seen.has(h.u)) continue;
      seen.add(key); seen.add(h.u); out.push(h);
    }
  });
  return out.sort((a, b) => (b.at || '').localeCompare(a.at || ''));
}

export async function scrapeAffairs() {
  let prev = {};
  try { prev = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch {}
  let headlines = [];
  try { headlines = await scrapeHeadlines(); } catch (e) { console.log('✘ headlines', e.message); }
  const days = [];
  for (let i = 0; i < DAYS; i++) {
    const d = new Date(Date.now() - i * 864e5);
    try {
      const events = await dayEvents(d);
      if (events.length) days.push({ date: d.toISOString().slice(0, 10), page: `https://en.wikipedia.org/wiki/Portal:Current_events/${d.getUTCFullYear()}_${d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })}_${d.getUTCDate()}`, events });
    } catch (e) { console.log('✘ affairs', d.toISOString().slice(0, 10), e.message); }
  }
  // Ek source fail ho to dusre ka purana data rakho — page kabhi khaali na ho
  if (!days.length && !headlines.length) return console.log('✘ affairs: kuch nahi mila, purana data rakha');
  const keptDays = days.length ? days : (prev.days || []);
  const keptHeadlines = headlines.length >= 10 ? headlines : (prev.headlines || headlines);
  fs.writeFileSync(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), source: 'Wikipedia — Portal:Current events', license: 'CC BY-SA 4.0', states: stateNames(), headlines: keptHeadlines, days: keptDays }));
  console.log(`📰 Current affairs: ${keptHeadlines.length} surkhiyan (${keptHeadlines.filter(h => h.region === 'india').length} Bharat, ${keptHeadlines.filter(h => h.region === 'world').length} duniya), ${keptDays.length} din Wikipedia (${keptDays.reduce((a, d) => a + d.events.filter(e => e.india).length, 0)} Bharat se judi)`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await scrapeAffairs();
