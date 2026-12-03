import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { postJSON } from '../scraper/fetch.js';
import { SOURCES } from '../scraper/sources.js';

const root = path.resolve(import.meta.dirname, '..');
const site = path.join(root, 'site');
const read = file => fs.readFileSync(path.join(site, file), 'utf8');

test('sitemap index and sub-sitemaps contain canonical live URLs', () => {
  const index = read('sitemap.xml');
  assert.match(index, /sitemap-pages\.xml/);
  assert.match(index, /sitemap-jobs\.xml/);
  const pages = read('sitemap-pages.xml');
  const jobs = read('sitemap-jobs.xml');
  assert.match(pages, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  assert.match(jobs, /<changefreq>daily<\/changefreq>/);
  const jobUrls = [...jobs.matchAll(/<loc>https:\/\/www\.rojgarnest\.in\/jobs\//g)].length;
  const jobFiles = fs.readdirSync(path.join(site, 'jobs')).filter(f => f.endsWith('.html')).length;
  assert.equal(jobUrls, jobFiles);
  assert.ok(jobUrls > 100);
});

test('every generated job page has four tables and valid JobPosting schema', () => {
  const files = fs.readdirSync(path.join(site, 'jobs')).filter(f => f.endsWith('.html'));
  for (const file of files) {
    const html = read(path.join('jobs', file));
    assert.equal((html.match(/<table class="adv-table">/g) || []).length, 4, file);
    assert.match(html, /<link rel="canonical" href="https:\/\/www\.rojgarnest\.in\/jobs\//, file);
    const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(raw, file);
    const graph = JSON.parse(raw)['@graph'];
    const job = graph.find(x => x['@type'] === 'JobPosting');
    assert.ok(job?.title && job?.description && job?.url, file);
    assert.ok(job?.hiringOrganization?.name, file);
  }
});

test('RSS aliases match, contain 50 items, and deprecated SEO text is absent', () => {
  const feed = read('feed.xml');
  assert.equal(feed, read('rss.xml'));
  assert.equal((feed.match(/<item>/g) || []).length, 50);
  const htmlFiles = ['index.html', 'current-affairs.html', 'mock-test.html', 'admissions.html'];
  for (const file of htmlFiles) {
    const html = read(file);
    assert.doesNotMatch(html, /<meta\s+name=["']keywords/i, file);
    assert.doesNotMatch(html, /Latest Latest/i, file);
  }
});

test('no backup artifacts are tracked in production source', () => {
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  const production = ['scraper', 'site', '.github'].flatMap(dir => walk(path.join(root, dir)));
  assert.equal(production.filter(f => /(?:\.bak|~|\.backup)$/i.test(f)).length, 0);
});

test('admit-card actions use one direct button and do not duplicate its label', () => {
  const app = read('app.js');
  assert.match(app, /const admitDirect = it\.kind === 'admit'/);
  assert.match(app, /admitDirect \? t\('qNotice'\) : t\('qAdmit'\)/);
  assert.match(app, /const direct = it\.apply && it\.apply !== it\.url/);
});

test('official source fallbacks point to current canonical endpoints', () => {
  const byId = Object.fromEntries(SOURCES.map(source => [source.id, source]));
  assert.equal(byId.ppsc.url, 'https://ppsc.gov.in/Advertisement/openadv.aspx');
  assert.equal(byId.kpsc.url, 'https://kpsc.kar.nic.in/notification.html');
  assert.match(byId.hppsc.url, /ViewContinuousLinkPage/);
  assert.equal(byId['nagaland-desd'].url, 'https://ipr.nagaland.gov.in/advertisements');
  assert.equal(byId['dor-vacancies'].url, 'https://www.dor.gov.in/vacancies');
  assert.equal(byId['ed-vacancies'].url, 'https://www.dor.gov.in/vacancies');
});

test('postJSON sends JSON and parses the response', async t => {
  const server = http.createServer((req, res) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      assert.equal(req.method, 'POST');
      assert.equal(req.headers['content-type'], 'application/json');
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ received: JSON.parse(raw) }));
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const { port } = server.address();
  const result = await postJSON(`http://127.0.0.1:${port}`, { state: 'Punjab' }, { timeout: 5000 });
  assert.deepEqual(result, { received: { state: 'Punjab' } });
});
