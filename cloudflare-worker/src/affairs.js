const MODEL_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
const FEEDS = [
  { name: 'PIB', url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1&reg=1', host: 'pib.gov.in', undated: true },
  { name: 'RBI', url: 'https://www.rbi.org.in/pressreleases_rss.xml', host: 'rbi.org.in' },
  { name: 'The Indian Express', url: 'https://indianexpress.com/section/india/feed/', host: 'indianexpress.com' },
  { name: 'The Hindu', url: 'https://www.thehindu.com/news/national/feeder/default.rss', host: 'thehindu.com' },
  { name: 'Hindustan Times', url: 'https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml', host: 'hindustantimes.com' },
  { name: 'Hindustan Times', url: 'https://www.hindustantimes.com/feeds/rss/world-news/rssfeed.xml', host: 'hindustantimes.com' }
];
export const CATEGORIES = Object.freeze(['national_polity', 'schemes_policies', 'economy_banking', 'international', 'appointments_awards', 'sports', 'defence_science_space', 'environment_indices', 'important_days']);
const EXAMS = new Set(['SSC', 'Banking', 'Railway', 'UPSC', 'State PSC']);
const BLOCK = /\b(murder|rape|assault|stabb(?:ed|ing)|robbery|theft|kidnapp(?:ed|ing)|suicide|hit.and.run|domestic violence|FIR|bail|trial|bollywood|celebrity|viral video|influencer|horoscope|flight delay|airline delay|gaming award|zoo chick|local lawsuit|road accident)\b|हत्या|बलात्कार|(?<![\p{L}\p{M}])रेप(?![\p{L}\p{M}])|चाकू|चोरी|लूट|आत्महत्या|राशिफल|बॉलीवुड/iu;
const TOPIC_SIGNAL = /\b(constitution|parliament|lok sabha|rajya sabha|supreme court|cabinet|scheme|policy|yojana|rbi|repo|gdp|inflation|budget|sebi|trade deal|free trade agreement|g20|brics|united nations|bilateral|treaty|mou|appoint|award|nobel|padma|olympic|asian games|commonwealth|icc|grand slam|chess championship|isro|drdo|nasa|satellite|missile|military exercise|climate|environment|ramsar|tiger reserve|cop\d+|index|report|world day|national day|pollution control vessel|gi-tagged|naf(ed)?|naksha)\b/i;
const NON_EXAM = /\b(congress raises|opposition|sensex|nifty|treasury yields|trump|pentagon|us air force|u\.s\. air force|white house|sentinel nuclear|viral|what gets|stands to gain|signals strategic|calls for deeper|very pleased|says misri|lauds|soon|in ten days|political rally|stock market|monetary penalty|variable rate repo)\b/i;
const decode = s => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/&#(x[0-9a-f]+|\d+);/gi, (_, code) => String.fromCodePoint(code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code))).replace(/&(?:amp|lt|gt|quot|apos|nbsp);/gi, x => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&nbsp;': ' ' }[x.toLowerCase()] || x)).replace(/\s+/g, ' ').trim();
const field = (xml, tag) => decode(xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'))?.[1]);
const todayIst = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export function readFeed(xml, feed, now = Date.now()) {
  const items = [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)];
  return items.map(([, item]) => {
    const headline = field(item, 'title');
    const sourceUrl = field(item, 'link');
    const published = new Date(field(item, 'pubDate')).getTime();
    let validUrl = false;
    try { const u = new URL(sourceUrl); validUrl = u.protocol === 'https:' && (u.hostname === feed.host || u.hostname.endsWith(`.${feed.host}`)); } catch {}
    return { headline, sourceUrl, published, sourceName: feed.name, validUrl };
  }).filter(item => item.validUrl && item.headline.length > 25 && item.headline.length < 180 && (feed.undated || (Number.isFinite(item.published) && item.published <= now + 3600000 && item.published >= now - 36 * 3600000)) && !BLOCK.test(item.headline) && !NON_EXAM.test(item.headline) && (feed.undated || TOPIC_SIGNAL.test(item.headline)));
}

export function pibPublicationDate(html) {
  const match = html.match(/\b(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{4})\s+(\d{1,2}):(\d{2})\s*(AM|PM)\b/i);
  if (!match) return NaN;
  const month = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'].indexOf(match[2].toUpperCase());
  const hour = Number(match[4]) % 12 + (match[6].toUpperCase() === 'PM' ? 12 : 0);
  return Date.UTC(Number(match[3]), month, Number(match[1]), hour, Number(match[5])) - 330 * 60000;
}

const PROMPT = `You are a strict Indian competitive exam Current Affairs editor (SSC, Banking, Railway, UPSC, State PSC).
Evaluate each supplied trusted-source news headline and decide if it is STRICTLY exam-worthy. Prioritize new Indian government schemes, state budgets, official agreements, nationally relevant appointments, major sports achievements and official science/defence milestones. Reject crime, murder, assault, rape, local FIR, bail, road accidents, sensational policing, political rally statements, party mudslinging, airline delays, celebrity gossip, video games, clickbait, foreign domestic lawsuits, foreign-only military spending, routine stock movements, routine bank penalties and repo auctions, zoo trivia, local municipal stories and rumours. A legal monetary award is NOT an honours award. Use EXACTLY ONE of: national_polity, schemes_policies, economy_banking, international, appointments_awards, sports, defence_science_space, environment_indices, important_days. If there is no clear exam category, reject it. Return JSON only: {"items":[{"id":number,"keep":boolean,"category":string|null,"exam_level":string[],"headline_hi":string,"summary_en":string,"summary_hi":string,"static_gk_en":string,"static_gk_hi":string}]}. All text must be factual and supported by the provided headline. Translate faithfully; do not add names, numbers, dates, claims or background facts absent from the headline. Leave static GK empty unless it is directly explicit in the headline. Summaries must be one concise sentence. No speculation.`;

export function validateCards(candidates, answer, date = todayIst()) {
  const byId = new Map(candidates.map((item, i) => [i + 1, item]));
  const used = new Set();
  const events = new Set();
  const cards = [];
  for (const entry of answer?.items || []) {
    if (!entry?.keep || !CATEGORIES.includes(entry.category) || used.has(entry.id)) continue;
    const item = byId.get(entry.id);
    if (!item || BLOCK.test([item.headline, entry.headline_hi, entry.summary_en, entry.summary_hi].join(' ')) || NON_EXAM.test(item.headline)) continue;
    const hi = String(entry.headline_hi || '').trim(), enSummary = String(entry.summary_en || '').trim(), hiSummary = String(entry.summary_hi || '').trim();
    if (!/[\u0900-\u097f]/.test(hi) || !/[\u0900-\u097f]/.test(hiSummary) || !enSummary || hi.length > 180 || enSummary.length > 280 || hiSummary.length > 280) continue;
    const sourceNumbers = item.headline.match(/\d+(?:[.,]\d+)*/g) || [];
    const outputNumbers = [hi, enSummary, hiSummary].join(' ').match(/\d+(?:[.,]\d+)*/g) || [];
    if (outputNumbers.some(n => !sourceNumbers.includes(n))) continue;
    const levels = [...new Set((entry.exam_level || []).filter(x => EXAMS.has(x)))];
    if (!levels.length) continue;
    const event = /(?:india[-–]eu|eu[-–]india|india[-–]european union|european union free trade agreement|trade deal with india)/i.test(item.headline) ? 'india-eu-trade' : '';
    if (event && events.has(event)) continue;
    if (event) events.add(event);
    used.add(entry.id);
    cards.push({ id: `ca-${date}-${String(cards.length + 1).padStart(3, '0')}`, date, category: entry.category, exam_level: levels, headline_en: item.headline, headline_hi: hi, summary_en: enSummary, summary_hi: hiSummary, static_gk_link: { en: '', hi: '' }, source_name: item.sourceName, source_url: item.sourceUrl, verified: true });
    if (cards.length === 15) break;
  }
  return cards;
}

export async function updateAffairs(env, fetchImpl = fetch) {
  if (!env.AFFAIRS || (!env.GEMINI_API_KEY && !env.AI)) throw new Error('Current affairs bindings are missing');
  const results = await Promise.allSettled(FEEDS.map(async feed => {
    const response = await fetchImpl(feed.url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`Feed HTTP ${response.status}`);
    const items = readFeed(await response.text(), feed);
    if (!feed.undated) return items;
    const checked = await Promise.allSettled(items.filter(item => TOPIC_SIGNAL.test(item.headline)).slice(0, 10).map(async item => {
      const article = await fetchImpl(item.sourceUrl, { signal: AbortSignal.timeout(12000) });
      if (!article.ok) return null;
      const published = pibPublicationDate(await article.text());
      return published >= Date.now() - 36 * 3600000 && published <= Date.now() + 3600000 ? { ...item, published } : null;
    }));
    return checked.filter(x => x.status === 'fulfilled' && x.value).map(x => x.value);
  }));
  const seen = new Set();
  const candidates = results.flatMap(result => result.status === 'fulfilled' ? result.value : []).filter(item => {
    const key = item.headline.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seen.has(key)) return false;
    seen.add(key); return true;
  }).sort((a, b) => (a.sourceName === 'PIB' ? -1 : 0) - (b.sourceName === 'PIB' ? -1 : 0) || b.published - a.published).slice(0, 45);
  if (!candidates.length) throw new Error('No recent eligible source headlines');
  const input = JSON.stringify(candidates.map((x, i) => ({ id: i + 1, headline: x.headline, source: x.sourceName })));
  let raw = '';
  if (env.GEMINI_API_KEY) {
    try {
      const response = await fetchImpl(MODEL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body: JSON.stringify({ systemInstruction: { parts: [{ text: PROMPT }] }, contents: [{ parts: [{ text: input }] }], generationConfig: { thinkingConfig: { thinkingLevel: 'LOW' }, maxOutputTokens: 9000, responseMimeType: 'application/json' } }), signal: AbortSignal.timeout(45000) });
      if (response.ok) {
        const model = await response.json();
        raw = model?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
      }
    } catch (error) { console.warn('Current affairs primary classifier unavailable', error.message); }
  }
  if (!raw && env.AI) {
    const model = await env.AI.run('@cf/google/gemma-4-26b-a4b-it', {
      messages: [{ role: 'system', content: PROMPT }, { role: 'user', content: input }],
      response_format: { type: 'json_object' }, max_tokens: 7500, temperature: 0,
      chat_template_kwargs: { enable_thinking: false }
    });
    raw = model?.choices?.[0]?.message?.content || model?.response || '';
  }
  if (!raw) throw new Error('Current affairs classifiers unavailable');
  raw = raw.replace(/^```(?:json)?\s*|\s*```$/gi, '').trim();
  let answer; try { answer = JSON.parse(raw); } catch { throw new Error('Current affairs classifier returned invalid JSON'); }
  const date = todayIst(), classified = validateCards(candidates, answer, date);
  const checked = await Promise.allSettled(classified.map(async card => {
    const response = await fetchImpl(card.source_url, { signal: AbortSignal.timeout(12000) });
    await response.body?.cancel();
    return response.ok ? card : null;
  }));
  const cards = checked.filter(result => result.status === 'fulfilled' && result.value).map(result => result.value);
  if (cards.length < 5) throw new Error(`Only ${cards.length} current affairs cards passed verification; previous digest retained`);
  const payload = { date, updatedAt: new Date().toISOString(), cards, sourceCount: results.filter(r => r.status === 'fulfilled').length };
  await env.AFFAIRS.put('latest', JSON.stringify(payload));
  await env.AFFAIRS.put(`day:${date}`, JSON.stringify(payload), { expirationTtl: 90 * 86400 });
  return payload;
}
