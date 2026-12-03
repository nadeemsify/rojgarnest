import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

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
