import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFeed, validateCards, pibPublicationDate } from '../cloudflare-worker/src/affairs.js';
import worker from '../cloudflare-worker/src/index.js';

const feed = { name: 'The Hindu', host: 'thehindu.com' };
const now = Date.parse('2026-12-17T07:00:00Z');
const item = (title, link = 'https://www.thehindu.com/news/national/story/article1.ece') => `<item><title><![CDATA[${title}]]></title><link>${link}</link><pubDate>Thu, 17 Dec 2026 06:00:00 GMT</pubDate></item>`;

test('current affairs intake accepts a recent trusted policy headline and rejects crime or unrelated hosts', () => {
  const news = readFeed(`<rss>${item('Union Cabinet approves a new national climate policy')}${item('Police investigate murder in city centre')}${item('RBI raises repo rate', 'https://example.com/story')}</rss>`, feed, now);
  assert.equal(news.length, 1);
  assert.match(news[0].headline, /Cabinet/);
});

test('current affairs cards require the nine approved categories and supported numbers', () => {
  const candidates = [{ headline: 'RBI keeps repo rate at 5 percent', sourceName: 'The Hindu', sourceUrl: 'https://www.thehindu.com/a', published: now }];
  const make = category => ({ id: 1, keep: true, category, exam_level: ['Banking'], headline_hi: 'आरबीआई ने रेपो दर 5 प्रतिशत रखी', summary_en: 'RBI kept the repo rate at 5 percent.', summary_hi: 'आरबीआई ने रेपो दर 5 प्रतिशत पर रखी।' });
  assert.equal(validateCards(candidates, { items: [make('general')] }, '2026-12-17').length, 0);
  assert.equal(validateCards(candidates, { items: [{ ...make('economy_banking'), summary_en: 'RBI kept the repo rate at 9 percent.' }] }, '2026-12-17').length, 0);
  const cards = validateCards(candidates, { items: [make('economy_banking')] }, '2026-12-17');
  assert.equal(cards.length, 1);
  assert.equal(cards[0].source_url, candidates[0].sourceUrl);
  assert.equal(cards[0].headline_en, candidates[0].headline);
});

test('PIB publication date is read as IST and undated releases are not assumed current', () => {
  assert.equal(new Date(pibPublicationDate('Posted On: 17 DEC 2026 7:29PM by PIB Delhi')).toISOString(), '2026-12-17T13:59:00.000Z');
  assert.ok(Number.isNaN(pibPublicationDate('<html>undated</html>')));
});

test('routine RBI auctions and political commentary are excluded before classification', () => {
  const xml = `<rss>${item('Result of the 14-day Variable Rate Repo auction held on December 17, 2026')}${item('Congress raises concerns over India-EU trade deal, flags impact on industries')}${item('Union Cabinet approves a new national climate policy')}</rss>`;
  assert.deepEqual(readFeed(xml, feed, now).map(x => x.headline), ['Union Cabinet approves a new national climate policy']);
});

test('public current affairs feed allows read-only browser access without widening payment CORS', async () => {
  const request = new Request('https://worker.example/api/affairs', { headers: { Origin: 'http://localhost:8766' } });
  const response = await worker.fetch(request, { AFFAIRS: { get: async () => ({ date: '2026-12-17', cards: [] }) } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.equal((await response.json()).date, '2026-12-17');
});
