import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import '../site/abroad-jobs/js/job-policy.js';

const section = new URL('../site/abroad-jobs/', import.meta.url);
const read = relative => fs.readFileSync(new URL(relative, section), 'utf8');
const snapshot = JSON.parse(read('data/jobs.json'));
const policy = globalThis.AbroadJobPolicy;

test('overseas snapshot contains only individually verified employer vacancies', () => {
  assert.equal(snapshot.totalJobs, snapshot.jobs.length);
  assert.ok(snapshot.jobs.length > 0);
  for (const job of snapshot.jobs) assert.deepEqual(policy.errors(job), [], job.id);
});

test('publication fails closed for missing evidence, stale checks, unapproved URLs and national-only roles', () => {
  const valid = snapshot.jobs[0];
  assert.equal(policy.publishable(valid), true);
  for (const item of [
    { ...valid, verification: undefined },
    { ...valid, company: 'Via Approved Employer' },
    { ...valid, applyUrl: 'javascript:alert(1)' },
    { ...valid, applyUrl: `https://careers.rotana.com/j/${valid.verification.vacancyReference}/` },
    { ...valid, city: '' },
    { ...valid, country: 'India' },
    { ...valid, salary: 'AED 8000 - 12000' },
    { ...valid, title: 'Front Desk Agent - Emirati Talent' },
    { ...valid, verification: { ...valid.verification, checkedAt: '2020-01-01T00:00:00Z' } },
    { ...valid, verification: { ...valid.verification, nationalityScreened: false } },
  ]) assert.equal(policy.publishable(item), false, JSON.stringify(item));
});

test('Indian and international datasets remain separate in storage and publication', () => {
  const indian = JSON.parse(fs.readFileSync(new URL('../site/data/jobs.json', import.meta.url)));
  const internationalIds = new Set(snapshot.jobs.map(job => job.id));
  assert.equal(indian.items.some(item => internationalIds.has(item.id)), false);
  assert.equal(snapshot.jobs.some(job => job.country === 'India'), false);
  for (const item of snapshot.jobs) assert.match(item.verification.evidenceUrl, /^https:\/\/(?:apply\.workable\.com\/api\/v2\/accounts\/rotana-hotels\/jobs\/|api\.smartrecruiters\.com\/v1\/companies\/)/);
  assert.equal(fs.existsSync(new URL('../site/jobs/' + snapshot.jobs[0].id + '.html', import.meta.url)), false);
});

test('maintenance and safety role names do not create false IT or security classifications', () => {
  assert.equal(policy.sectorFor('Ken Fix It'), 'engineering');
  assert.equal(policy.sectorFor('BMS Operator'), 'engineering');
  assert.equal(policy.sectorFor('Lifeguard'), 'hospitality');
  assert.equal(policy.sectorFor('Learning & Development Officer'), 'education');
  assert.equal(policy.sectorFor('Materials Buyer'), 'shipping');
  assert.equal(policy.sectorFor('IT Manager'), 'it-software');
  assert.equal(policy.sectorFor('Account Manager', 'bosch'), null);
  assert.equal(policy.sectorFor('Microbiologist I (Food Testing)', 'sgs'), null);
  assert.equal(policy.sectorFor('Front Office Receptionist', 'radisson'), 'hospitality');
  assert.equal(policy.sectorFor('Software Engineer', 'bosch'), 'it-software');
  assert.equal(policy.sectorFor('Warehouse Operative', 'sgs'), 'shipping');
  for (const title of ['Waiter (Indonesian National)', 'Security Officer - Saudi only', 'Social Worker - UAEN', 'Tamheer - Procurement', 'Purchasing Supervisor (Saudi)']) assert.equal(policy.restricted(title), true, title);
});

test('partner publication requires a matching employer, active record, complete evidence and unexpired closing date', () => {
  const valid = snapshot.jobs.find(job => job.verification.employer);
  assert.ok(valid, 'At least one independently checked partner vacancy must be exercised');
  assert.equal(policy.publishable(valid), true);
  for (const verification of [
    { ...valid.verification, employer: 'unapproved-board' },
    { ...valid.verification, sourceActive: false },
    { ...valid.verification, visibility: 'PRIVATE' },
    { ...valid.verification, requirementsChecked: false },
    { ...valid.verification, expiresAt: '2020-01-01T00:00:00Z' },
    { ...valid.verification, evidenceUrl: valid.verification.evidenceUrl.replace('/companies/', '/wrong/') },
  ]) assert.equal(policy.publishable({ ...valid, verification }), false);
  assert.equal(policy.publishable({ ...valid, title: 'Engineer - US citizenship required' }), false);
});

test('homepage links and photo mappings work under the same-domain subdirectory', () => {
  const home = load(read('index.html'));
  const rootHome = fs.readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.match(rootHome, /href="\/abroad-jobs\/"/);
  assert.equal(home('meta[name="base-path"]').attr('content'), '/abroad-jobs');
  assert.equal(home('.country-photo').length, 14);
  assert.equal(home('.category-visual-photo img').length, 12);
  assert.equal(home('#verified-job-total').text(), String(snapshot.jobs.length));
  for (const card of home('.category-card,.country-card').toArray()) {
    const href = home(card).attr('href');
    const slug = path.basename(href, '.html');
    assert.ok(fs.existsSync(new URL(href, section)), href);
    assert.match(home(card).find('img').attr('src'), new RegExp('/' + slug + '\\.png'));
  }
  assert.doesNotMatch(read('index.html'), /500\+ Jobs|\d+\+ Jobs|global\.rojgarnest/);
});

function harness(jobs) {
  const elements = {
    'job-list': { innerHTML: '' },
    'job-count': { textContent: '' },
  };
  const calls = [];
  const context = {
    document: { addEventListener() {}, getElementById: id => elements[id], querySelector: () => ({ content: '/abroad-jobs' }) },
    fetch: async url => { calls.push(url); return { ok: true, json: async () => ({ jobs }) }; },
    URL, Date, setTimeout, clearTimeout, setInterval, clearInterval,
  };
  vm.createContext(context);
  vm.runInContext(read('js/job-policy.js'), context);
  vm.runInContext(read('js/main.js'), context);
  return { elements, context, calls };
}

test('actual job loader isolates data, filters country/sector/search and hides unsupported entries', async () => {
  const first = snapshot.jobs[0];
  const h = harness([...snapshot.jobs, { ...first, id: 'unverified-copy', verification: undefined, title: 'Never publish this sample' }]);
  await h.context.loadJobs({ country: first.country, sector: first.sector, search: first.title });
  assert.equal(h.calls[0], '/abroad-jobs/data/jobs.json');
  assert.match(h.elements['job-list'].innerHTML, /Apply Now/);
  assert.match(h.elements['job-list'].innerHTML, /Work authorisation:/);
  assert.ok(!h.elements['job-list'].innerHTML.includes('Never publish this sample'));
  await h.context.loadJobs({ country: 'No matching destination' });
  assert.match(h.elements['job-list'].innerHTML, /No currently verified vacancies/);
});

test('data fetch failure is shown instead of reusing a different jobs dataset', async () => {
  const h = harness([]);
  h.context.fetch = async () => ({ ok: false });
  await h.context.loadJobs();
  assert.match(h.elements['job-list'].innerHTML, /Unable to load jobs/);
  assert.equal(h.context.escapeHTML('"<tag>&'), '&quot;&lt;tag&gt;&amp;');
});

test('homepage limits the latest results without truncating country and sector browsing', async () => {
  const home = harness(snapshot.jobs);
  home.elements['job-list'].dataset = { limit: '12' };
  await home.context.loadJobs();
  assert.equal((home.elements['job-list'].innerHTML.match(/class="job-card"/g) || []).length, Math.min(12, snapshot.jobs.length));
  assert.match(home.elements['job-count'].textContent, /Showing 12 latest jobs/);
  const category = harness(snapshot.jobs);
  const country = snapshot.jobs[0].country;
  await category.context.loadJobs({ country });
  assert.equal((category.elements['job-list'].innerHTML.match(/class="job-card"/g) || []).length, snapshot.jobs.filter(job => job.country === country).length);
});

test('all HTML entry points load policy before main and scheduled deployments validate the snapshot', () => {
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const item = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(item);
      else if (item.endsWith('.html')) {
        const text = fs.readFileSync(item, 'utf8');
        assert.ok(text.indexOf('js/job-policy.js') < text.indexOf('js/main.js'), item);
      }
    }
  }
  walk(fileURLToPath(section));
  const workflow = fs.readFileSync(new URL('../.github/workflows/update-jobs.yml', import.meta.url), 'utf8');
  assert.ok(workflow.indexOf('node scripts/validate-abroad-jobs.mjs') < workflow.indexOf('actions/upload-pages-artifact'));
});
