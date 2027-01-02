import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';

const root = fileURLToPath(new URL('../site/abroad-jobs/', import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const snapshot = JSON.parse(read('data/jobs.json'));
const sitemap = load(read('sitemap.xml'), { xmlMode: true });
const urls = sitemap('loc').map((i, el) => sitemap(el).text()).get();

test('header stays compact, support links are in the footer and contact styling bypasses stale caches', () => {
  for (const file of ['index.html', 'pages/contact.html', 'pages/advertise.html', 'pages/free-courses.html']) {
    const dom = load(read(file));
    assert.deepEqual(dom('.nav a').map((i, el) => dom(el).text()).get(), ['Home', 'Countries', 'Sectors', 'Jobs', 'Free Courses', 'Resume Builder']);
    for (const label of ['Contact Us', 'Scam Alert', 'RojgarNest Home']) assert.ok(dom('footer a').toArray().some(el => dom(el).text() === label), `${file}: ${label}`);
    assert.match(dom('link[href*="css/style.css"]').attr('href'), /\?v=[a-f0-9]{12}$/);
    assert.equal(dom('.nav-toggle').length, 1);
    assert.match(dom('header .logo-img').attr('src'), /logo-globaly-sharp\.png\?v=20270102-compact-header/);
  }
  const contact = load(read('pages/contact.html'));
  assert.notEqual(contact('input[name="_honey"]').attr('hidden'), undefined);
  assert.equal(contact('.contact-form-grid label').length, 4);
  const home = load(read('index.html'));
  assert.equal(home('#resume-builder a').attr('href'), 'https://www.rojgarnest.in/resume-builder.html');
  assert.equal(home('footer a[href="https://www.rojgarnest.in/resume-builder.html"]').length, 1);
});

test('international sitemap contains only useful canonical pages and all listings are crawlable without JavaScript', () => {
  assert.ok(urls.includes('https://www.rojgarnest.in/abroad-jobs/'));
  assert.ok(urls.includes('https://www.rojgarnest.in/abroad-jobs/pages/advertise.html'));
  assert.equal(new Set(urls).size, urls.length);
  const titles = new Set();
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) { walk(file); continue; }
      if (!file.endsWith('.html')) continue;
      const dom = load(fs.readFileSync(file, 'utf8'));
      const canonical = dom('link[rel="canonical"]').attr('href');
      const title = dom('title').text();
      assert.ok(!titles.has(title), 'Duplicate international title'); titles.add(title);
      assert.equal(dom('h1').length, 1, file);
      assert.ok(dom('meta[name=description]').attr('content'), file);
      assert.ok(canonical.startsWith('https://www.rojgarnest.in/abroad-jobs/'));
      assert.equal(dom('meta[property="og:url"]').attr('content'), canonical);
      assert.equal(urls.includes(canonical), !dom('meta[name=robots]').attr('content').includes('noindex'), canonical);
      const graph = JSON.parse(dom('script[data-abroad-seo]').text())['@graph'];
      assert.equal(graph.some(node => node['@type'] === 'JobPosting'), false, 'Collection pages must not impersonate individual job pages');
      if (dom('#job-list').length) {
        assert.equal(graph[0].mainEntity.numberOfItems, dom('.job-card').length, file);
        assert.equal(dom('.job-card a[href^="https://careers.rotana.com/_/j/"], .job-card a[href^="https://jobs.smartrecruiters.com/"]').length, dom('.job-card').length * 2, file);
      }
    }
  }
  walk(root);
  const home = load(read('index.html'));
  assert.equal(home('.job-card').length, Math.min(12, snapshot.jobs.length));
  assert.equal(home('#job-list').attr('data-limit'), '12');
  assert.match(home('h1').text(), /International Jobs.*Abroad/);
  assert.match(fs.readFileSync(new URL('../site/sitemap.xml', import.meta.url), 'utf8'), /abroad-jobs\/sitemap\.xml/);
  assert.match(fs.readFileSync(new URL('../site/robots.txt', import.meta.url), 'utf8'), /Sitemap: https:\/\/www\.rojgarnest\.in\/abroad-jobs\/sitemap\.xml/);
});

test('contact form uses the existing RojgarNest destination and accurately discloses voluntary contact data', () => {
  const dom = load(read('pages/contact.html'));
  const existing = load(fs.readFileSync(new URL('../site/contact.html', import.meta.url), 'utf8'));
  assert.ok(dom('input[name=access_key]').attr('value') === existing('input[name=access_key]').attr('value'), 'Must reuse the configured public contact-form destination');
  assert.equal(dom('#contactForm').attr('action'), 'https://api.web3forms.com/submit');
  assert.equal(dom('a[href="mailto:contact@rojgarnest.in"]').length, 1);
  for (const field of ['name', 'email', 'purpose', 'subject', 'message']) assert.ok(dom(`[name=${field}]`).attr('required') !== undefined, field);
  const privacy = load(read('pages/privacy-policy.html'))('.legal-content').text();
  assert.match(privacy, /Contact form/);
  assert.match(privacy, /Web3Forms/);
  assert.doesNotMatch(privacy, /\b(?:aapka|bhejte|maangte|zaroori|padhein|hota hai)\b/i, 'Public privacy copy must be English');
  assert.doesNotMatch(privacy, /Hum is section mein aapka naam.*collect nahi karte/);
});

function contactHarness({ accepted = true, honey = '', valid = true } = {}) {
  let submit;
  let reset = false;
  const calls = [];
  const status = { textContent: '' };
  const button = { disabled: false };
  const form = {
    elements: { _honey: { value: honey }, purpose: { value: '', options: [] } },
    querySelector: () => button, reportValidity: () => valid,
    addEventListener: (event, fn) => { if (event === 'submit') submit = fn; },
    reset: () => { reset = true; },
  };
  class FakeFormData extends Map {
    constructor() { super([['name', 'Contact test fixture'], ['email', 'fixture@example.invalid'], ['purpose', 'Technical issue or feedback'], ['subject', 'Local test only'], ['message', 'Synthetic test, never transmitted'], ['_honey', honey]]); }
  }
  const context = {
    document: { addEventListener: (_, fn) => fn(), getElementById: id => id === 'contactForm' ? form : status },
    location: { search: '' }, URLSearchParams, AbortController, FormData: FakeFormData, setTimeout, clearTimeout,
    fetch: async (url, options) => { calls.push({ url, options }); return { ok: accepted, json: async () => ({ success: accepted }) }; },
  };
  vm.createContext(context); vm.runInContext(read('js/contact.js'), context);
  return { calls, status, button, run: () => submit({ preventDefault() {} }), wasReset: () => reset };
}

test('contact submission handles provider acceptance without sending any real email', async () => {
  const h = contactHarness();
  await h.run();
  assert.equal(h.calls.length, 1);
  assert.equal(h.calls[0].url, 'https://api.web3forms.com/submit');
  assert.equal(h.calls[0].options.body.get('subject'), 'Globally Approach — International Jobs: Technical issue or feedback');
  assert.equal(h.calls[0].options.body.has('_honey'), false);
  assert.match(h.status.textContent, /accepted by the email service/);
  assert.equal(h.button.disabled, false);
  assert.equal(h.wasReset(), true);
});

test('failed, invalid and honeypot submissions never display a false success', async () => {
  const failed = contactHarness({ accepted: false }); await failed.run();
  assert.match(failed.status.textContent, /could not be sent/); assert.equal(failed.wasReset(), false);
  for (const config of [{ honey: 'bot' }, { valid: false }]) {
    const h = contactHarness(config); await h.run(); assert.equal(h.calls.length, 0); assert.equal(h.wasReset(), false);
  }
});

test('advertiser invitation covers both markets without claiming paid placements are verified vacancies', () => {
  const dom = load(read('pages/advertise.html'));
  const text = dom('.legal-content').text();
  assert.match(text, /Businesses in India and overseas/);
  assert.match(text, /Advertisement.*Sponsored/s);
  assert.match(text, /Rates on request/);
  assert.match(text, /separate from vacancy records/);
  const enquiry = dom('a').filter((i, el) => dom(el).text().includes('Send an advertising enquiry')).attr('href');
  assert.equal(new URL(enquiry, 'https://www.rojgarnest.in/abroad-jobs/pages/').searchParams.get('purpose'), 'Advertisement or partnership');
});
