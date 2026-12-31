import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import { postJSON } from '../scraper/fetch.js';
import { SOURCES } from '../scraper/sources.js';
import { extractLinks, classify, findDate, displayTitle, isAttachmentOnly } from '../scraper/parse.js';
import { tagItem } from '../scraper/tags.js';
import { onLeg } from '../scraper/flights.js';
import { extractInfo } from '../scraper/pdfinfo.js';
import { injectAdsense } from '../scraper/adsense-deploy.js';
import { injectAnalytics, MEASUREMENT_ID } from '../scraper/analytics-deploy.js';
import { parseOpscPage } from '../scraper/opsc.js';
import { parseSuccessFactorsPage, parseJioPage, parseOracleJobs } from '../scraper/corporate.js';
import { inferDistrict, stateNames, statesIn } from '../scraper/district.js';
import { categorize } from '../scraper/category.js';

const root = path.resolve(import.meta.dirname, '..');
const site = path.join(root, 'site');
const read = file => fs.readFileSync(path.join(site, file), 'utf8');

test('GA4 deploy injection is valid, idempotent and privacy-safe', () => {
  const source = '<html><head><title>Test</title></head><body></body></html>';
  const output = injectAnalytics(source);
  assert.match(output, new RegExp(MEASUREMENT_ID));
  assert.match(output, /analytics\.js/);
  assert.equal(injectAnalytics(output), output);
  assert.throws(() => injectAnalytics(source, 'invalid'));
  const tracker = read('analytics.js');
  for (const event of ['service_view', 'study_material_download', 'official_link_click']) assert.match(tracker, new RegExp(event));
  assert.doesNotMatch(tracker, /localStorage|sessionStorage|textContent\s*:/);
  assert.match(fs.readFileSync(path.join(root, 'scraper', 'analytics-deploy.js'), 'utf8'), /entry\.isDirectory\(\)/);
});

test('official source IDs are unique', () => {
  const ids = SOURCES.map(source => source.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('shipyard PSUs do not contaminate the Police / Defence category', () => {
  const shipyards = ['mazagon-dock', 'cochin-shipyard', 'goa-shipyard', 'hsl-visakhapatnam'];
  for (const id of shipyards) {
    assert.equal(SOURCES.find(source => source.id === id)?.dept, 'psu', id);
  }
  assert.equal(SOURCES.find(source => source.id === 'indian-coast-guard')?.dept, 'defence');
  const data = JSON.parse(read(path.join('data', 'jobs.json')));
  assert.equal(data.items.some(item => shipyards.includes(item.source) && item.cat === 'defence'), false);
});

test('field categories reject common cross-sector false matches', () => {
  assert.equal(categorize({ title: 'Assistant Manager - Fire & Safety', dept: 'infra' }), 'operations');
  assert.equal(categorize({ title: 'Cyber Defense IDAM SME', dept: 'it' }), 'it');
  assert.notEqual(categorize({ title: 'Sub-Inspector of Fisheries', dept: 'civil' }), 'defence');
  assert.equal(categorize({ title: 'Post-Doctoral Fellowship', dept: 'education' }), 'research');
  assert.equal(categorize({ title: 'Project Research Scientist (Non-Medical)', dept: 'education' }), 'research');
  assert.equal(categorize({ title: 'Project Research Scientist-I (Non-Medical)', dept: 'health' }), 'research');
  assert.equal(categorize({ title: 'Principal Solution Architect', dept: 'it' }), 'it');
  assert.equal(categorize({ title: 'Finance Treasury Front Office', dept: 'auto' }), 'finance');
});

test('sitemap index and sub-sitemaps contain canonical live URLs', () => {
  const index = read('sitemap.xml');
  assert.match(index, /sitemap-pages\.xml/);
  assert.match(index, /sitemap-jobs\.xml/);
  const pages = read('sitemap-pages.xml');
  const jobs = read('sitemap-jobs.xml');
  assert.match(pages, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  assert.doesNotMatch(pages, /affiliate-disclosure/);
  assert.match(jobs, /<changefreq>daily<\/changefreq>/);
  const jobUrls = [...jobs.matchAll(/<loc>https:\/\/www\.rojgarnest\.in\/jobs\//g)].length;
  const indexableJobFiles = fs.readdirSync(path.join(site, 'jobs')).filter(f => f.endsWith('.html') && /<meta name="robots" content="index, follow, max-image-preview:large">/.test(read(path.join('jobs', f)))).length;
  assert.equal(jobUrls, indexableJobFiles, `sitemap must contain only indexable job pages: ${jobUrls} urls vs ${indexableJobFiles} files`);
  assert.ok(jobUrls > 20);
});

test('every sitemap URL has unique metadata, one H1, social preview and matching canonical', () => {
  const sitemapXml = read('sitemap-pages.xml') + read('sitemap-jobs.xml');
  const urls = [...sitemapXml.matchAll(/<loc>(https:\/\/www\.rojgarnest\.in\/[^<]*)<\/loc>/g)].map(match => match[1]);
  const titles = new Set();
  for (const url of urls) {
    const pathname = new URL(url).pathname;
    const relative = pathname === '/' ? 'index.html' : pathname.endsWith('/') ? `${pathname.slice(1)}index.html` : pathname.slice(1);
    const html = read(relative);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title, relative);
    assert.equal(titles.has(title), false, `duplicate title: ${title}`);
    titles.add(title);
    assert.match(html, /<meta name="description" content="[^"]+">/, relative);
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, relative);
    assert.match(html, new RegExp(`<link rel="canonical" href="${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`), relative);
    assert.match(html, /<meta property="og:title" content="[^"]+">/, relative);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image">/, relative);
    assert.doesNotMatch(html, /<meta\s+name=["']keywords/i, relative);
  }
});

test('state pages map full-name and abbreviation job searches to one canonical URL', () => {
  for (const [file, state, abbreviation] of [
    ['himachal-pradesh-sarkari-naukri.html', 'Himachal Pradesh', 'HP jobs'],
    ['uttar-pradesh-sarkari-naukri.html', 'Uttar Pradesh', 'U.P. jobs'],
    ['bihar-sarkari-naukri.html', 'Bihar', 'BR jobs'],
  ]) {
    const html = read(path.join('naukri', file));
    assert.match(html, new RegExp(`<title>${state} Jobs ${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`));
    assert.match(html, new RegExp(`<h1>Jobs in ${state} ${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`));
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.ok(data.alternateName.includes(abbreviation), file);
    assert.match(html, new RegExp(`canonical" href="https://www\\.rojgarnest\\.in/naukri/${file}`));
  }
});

test('private and deputation audiences have separate indexable landing pages', () => {
  const privateJobs = read('naukri/private-jobs.html');
  const deputationJobs = read('naukri/deputation-jobs.html');
  assert.match(privateJobs, /<link rel="canonical" href="https:\/\/www\.rojgarnest\.in\/naukri\/private-jobs\.html">/);
  assert.match(privateJobs, /Private Jobs/);
  assert.match(deputationJobs, /<link rel="canonical" href="https:\/\/www\.rojgarnest\.in\/naukri\/deputation-jobs\.html">/);
  assert.match(deputationJobs, /Government Deputation Jobs/);
  assert.match(read('sitemap-pages.xml'), /naukri\/private-jobs\.html/);
  assert.match(read('sitemap-pages.xml'), /naukri\/deputation-jobs\.html/);
});

test('repaired university feeds retain current official vacancy records', () => {
  const data = JSON.parse(read(path.join('data', 'jobs.json')));
  const repaired = ['bhu', 'iit-madras', 'iit-jodhpur', 'iit-ropar', 'iit-goa', 'iim-lucknow'];
  const today = new Date().toISOString().slice(0, 10);
  for (const id of repaired) {
    const records = data.items.filter(item => item.source === id);
    assert.ok(records.length > 0, `${id} has no retained record`);
    assert.ok(records.every(item => !item.lastDate || item.lastDate >= today), `${id} retained an expired record`);
    assert.ok(records.every(item => /^https:\/\//.test(item.url)), `${id} has a non-HTTPS destination`);
  }
});

test('state affairs and district coverage are wired without guessed placeholders', () => {
  const affairs = read('study.js');
  assert.match(affairs, /id="affairsState"/);
  const data = JSON.parse(read(path.join('data', 'jobs.json')));
  const jobs = data.items.filter(item => item.kind === 'job');
  // Source counts change on every crawl; validate actual location evidence instead of a frozen volume.
  const districts = JSON.parse(read('districts.js').match(/const DISTRICTS = (\{.*\});?\s*$/s)[1]);
  for (const item of jobs.filter(i => i.district)) assert.ok(districts[item.state]?.includes(item.district), item.id + ': district must belong to its stated state');
  assert.equal(jobs.some(item => /not stated|unknown district/i.test(item.district || '')), false);
});

test('affiliate programme and disclosure are absent from the public site', () => {
  assert.equal(fs.existsSync(path.join(site, 'affiliate-disclosure.html')), false);
  for (const file of ['site-config.js', 'sitemap.html', 'editorial-policy.html']) {
    assert.doesNotMatch(read(file), /affiliate/i, file);
  }
  assert.doesNotMatch(read('site-config.js'), /do not run any donation|run no funding campaigns|कोई फ़ंडिंग अभियान नहीं/i);
});

test('DaniyalTech advertisement is absent from the public site', () => {
  const ads = read('partner-ads.js');
  assert.doesNotMatch(ads, /DaniyalTech|daniyaltech|dt-ad|video-ad/i);
  assert.match(read('index.html'), /<script src="partner-ads\.js/);
  for (const file of ['about.html', 'contact.html', 'flights.html', 'railway.html']) {
    assert.doesNotMatch(read(file), /DaniyalTech|daniyaltech|partner-ads\.js/i, file);
  }
});

test('partner ribbons avoid oversized remote logo downloads', () => {
  const ads = read('partner-ads.js');
  assert.doesNotMatch(ads, /<img[^>]+https?:\/\//i);
  assert.doesNotMatch(ads, /EizyTrips|eizytrips|eizytrips\.com/i);
  assert.match(ads, /icon: '🛺'/);
});

test('canonical homepage refreshes through a root-scope worker without changing its visible URL', () => {
  const home = read('index.html');
  const worker = read('sw.js');
  assert.match(home, /<link rel="canonical" href="https:\/\/www\.rojgarnest\.in\/">/);
  assert.match(home, /serviceWorker\.register\('\/sw\.js', \{ scope: '\/'/);
  assert.match(home, /updateViaCache: 'none'/);
  assert.match(worker, /request\.mode === 'navigate'/);
  assert.match(worker, /url\.searchParams\.set\(NAVIGATION_CACHE_BUSTER/);
  assert.match(worker, /cache: 'no-store'/);
  assert.doesNotMatch(home, /[?&]__rn_fresh=/);
});

test('dynamic public data and deployment verification bypass stale caches', () => {
  for (const file of ['app.js', 'study.js', 'admissions.js', 'travel.js']) {
    const source = read(file);
    assert.doesNotMatch(source, /data\/(?:jobs|affairs|admissions|routes|flight-history|flights)\.json', \{ cache: 'no-cache' \}/, file);
  }
  assert.match(read('app.js'), /jobs\.json\?fresh=\$\{Date\.now\(\)\}.*cache: 'no-store'/s);
  const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'update-jobs.yml'), 'utf8');
  assert.match(workflow, /site\/deploy-version\.txt/);
  assert.match(workflow, /Verify revision on canonical live domain/);
  assert.match(workflow, /www\.rojgarnest\.in\/deploy-version\.txt/);
});

test('job pages expose only complete, current vacancies as JobPosting rich results', () => {
  const files = fs.readdirSync(path.join(site, 'jobs')).filter(f => f.endsWith('.html'));
  for (const file of files) {
    const html = read(path.join('jobs', file));
    assert.match(html, /Department \/ Company Name/, file);
    const card = html.match(/<div class="sn-card">[\s\S]*?<\/table>/)?.[0];
    assert.equal((card?.match(/<tr>/g) || []).length, 8, file);
    for (const label of ['Post Name', 'Government / Private', 'Total Vacancies', 'Age Limit', 'Eligibility', 'Application Fees', 'Mode of Application']) assert.ok(card.includes(label), file + ': ' + label);
    assert.match(html, /<h2>Important Links<\/h2>/, file);
    assert.doesNotMatch(html, /<tbody>\s*<\/tbody>/, file);
    assert.match(html, /<link rel="canonical" href="https:\/\/www\.rojgarnest\.in\/jobs\//, file);
    const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(raw, file);
    const graph = JSON.parse(raw)['@graph'];
    const job = graph.find(x => x['@type'] === 'JobPosting');
    if (job) {
      assert.ok(job.title && job.description && job.url, file);
      assert.ok(job.hiringOrganization?.name, file);
      assert.ok(job.datePosted && job.jobLocation?.address?.addressCountry, file);
      if (job.validThrough) assert.match(job.validThrough, /^\d{4}-\d{2}-\d{2}T/);
      assert.match(html, /<meta name="robots" content="index, follow, max-image-preview:large">/, file);
    } else {
      assert.ok(graph.some(x => x['@type'] === 'BreadcrumbList'), file);
    }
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
  for (const file of fs.readdirSync(site).filter(file => file.endsWith('.html'))) {
    const html = read(file);
    if (html.includes('index, follow')) assert.match(html, /application\/rss\+xml/, file);
  }
});

test('homepage preserves the current compact design after the documented footer removal', () => {
  const home = read('index.html');
  assert.doesNotMatch(home, /class="site-share"|class="wrap seo-guide"/);
  assert.match(home, /id="jobDirectory"/);
  assert.match(home, /id="serviceCards"/);
  assert.match(home, /id="siteFooter"/);
});

test('homepage primary heading and search are useful before JavaScript data loads', () => {
  const home = read('index.html');
  assert.match(home, /<h1[^>]+data-t-html="heroTitle">[^<]*<span class="grad">[^<]+<\/span>[^<]+<\/h1>/);
  assert.match(home, /<input id="q"[^>]+placeholder="[^"]+"/);
  assert.match(home, /<button class="go"[^>]*>[^<]+<\/button>/);
});

test('no backup artifacts are tracked in production source', () => {
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  const production = ['scraper', 'site', '.github'].flatMap(dir => walk(path.join(root, dir)));
  assert.equal(production.filter(f => /(?:\.bak|~|\.backup)$/i.test(f)).length, 0);
});

test('admit-card actions use one direct button and do not duplicate its label', () => {
  const app = read('app.js');
  // Non-job cards (admit/result/answerkey/notice/...) render a single
  // direct action button pointing at the item's own URL.
  assert.match(app, /const directUrl = esc\(safeUrl\(it\.url\)\);/);
  assert.match(app, /class="sn-btn">\$\{hi \? 'देखें \/ डाउनलोड करें' : 'View \/ Download'\}<\/a>/);
  // applicationUrl() suppresses admit-card / call-letter links, so an
  // admit card never gets a second "Apply" button duplicating the action.
  assert.match(app, /\/admitcard\|callletter\/i\.test\(destination\.pathname\)\)\s*return '';/);
});

test('official source fallbacks point to current canonical endpoints', () => {
  const byId = Object.fromEntries(SOURCES.map(source => [source.id, source]));
  assert.equal(byId.ppsc.url, 'https://ppsc.gov.in/Advertisement/openadv.aspx');
  assert.equal(byId.kpsc.url, 'https://kpsc.kar.nic.in/notification.html');
  assert.match(byId.hppsc.url, /ViewContinuousLinkPage/);
  assert.equal(byId['nagaland-desd'].url, 'https://ipr.nagaland.gov.in/advertisements');
  assert.equal(byId['dor-vacancies'].url, 'https://dor.gov.in/vacancies');
  assert.equal(byId['ed-vacancies'].url, 'https://dor.gov.in/vacancies');
  assert.match(byId['income-tax-vacancies'].url, /incometaxindia\.gov\.in/);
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

test('railway cards reject navigation and keep closing-date column order', () => {
  const html = `<nav><a href="/ministry/about-us">Railway Hospital Recruitment Navigation</a></nav>
    <div class="org_main_bx"><h4>Vacancy Notice 45/2026 issued 05.11.2027 closing 04.12.2026</h4>
    <a href="/offerings/vacancies/preview/45">Preview</a></div>`;
  const items = extractLinks(html, {
    url: 'https://rail.example/offerings/vacancies',
    scope: '.org_main_bx', titleSel: ['.org_main_bx', 'h4'], requireYear: true,
    include: /vacanc|recruit/i, lastDateFromRow: true,
  });
  assert.equal(items.length, 1);
  assert.equal(items[0].lastDate, '2026-12-04');
  assert.equal(items[0].date, null);
  const stale = extractLinks(`<div class="org_main_bx"><h4>Contractual JE engagement 2023 vacancy notice</h4><a href="/preview/1">Preview</a></div>`, {
    url: 'https://rail.example/offerings/vacancies', scope: '.org_main_bx',
    titleSel: ['.org_main_bx', 'h4'], requireYear: true, minYear: 2026, include: /vacanc/i,
  });
  assert.equal(stale.length, 0);
});

test('public dates stay ISO and non-vacancy actions are not classified as jobs', () => {
  assert.equal(findDate('Published On: 04.12.2026'), '2026-12-04');
  assert.equal(findDate('2026-12-04T08:30:00Z'), '2026-12-04');
  assert.equal(classify('List of candidates qualified for document verification'), 'result');
  assert.equal(classify('Answer key and objection form for written examination'), 'answerkey');
  assert.equal(classify('Download e-admit card for the examination'), 'admit');
  assert.equal(classify('List of candidates who have been qualified for document verification'), 'result');
  assert.equal(classify('Allocation of Region to the Candidates Selected to the post of Stenographer'), 'result');
  assert.equal(inferDistrict('Himachal Pradesh', 'Employment Office Pooh'), 'Kinnaur');
  assert.equal(inferDistrict('Himachal Pradesh', 'Sub Employment Exchange Theog'), 'Shimla');
  assert.equal(inferDistrict('Karnataka', 'Bengaluru, KA'), 'Bengaluru Urban');
  assert.equal(stateNames().length, 36);
  assert.deepEqual(statesIn('The project opened in Shimla, Himachal Pradesh'), ['Himachal Pradesh']);
});

test('current affairs supports every state and UT without fabricating local news', () => {
  const study = read('study.js');
  assert.match(study, /id="affairsState"/);
  assert.match(study, /\(e\.states \|\| \[\]\)\.includes\(A\.state\)/);
  assert.match(study, /No current item is available for this filter/);
});

test('flight search renders route cards and passes trip details to authorised search', () => {
  const travel = read('travel.js');
  assert.match(travel, /routeResults\(a, b\) \|\| \[\]/);
  assert.match(travel, /pairs\.map\(flightCard\)/);
  assert.match(travel, /pics\.avs\.io\/80\/80\//);
  assert.match(travel, /google\.com\/travel\/flights/);
  assert.doesNotMatch(travel, /eizytrips|EIZY_/i);
  assert.match(travel, /S\.travellers/);
});

test('Delhi to Mumbai flight search executes and renders actual route results', async () => {
  const elements = {
    travelRoot: { innerHTML: '', addEventListener() {} },
    routeOut: { innerHTML: '' },
  };
  const context = vm.createContext({
    console, URL, URLSearchParams, setTimeout, clearTimeout,
    location: { search: '?from=Delhi&to=Mumbai&date=2026-12-10' },
    document: {
      body: { dataset: { page: 'flights' } },
      documentElement: { lang: 'en' },
      getElementById: id => elements[id] || null,
    },
    MutationObserver: class { observe() {} },
    fetch: async url => ({
      ok: true,
      json: async () => JSON.parse(read(String(url).replace(/[?#].*$/, '').replace(/^\.\//, ''))),
    }),
  });
  context.window = context;
  for (const script of ['travel-data.js', 'redirect-config.js', 'travel.js']) {
    vm.runInContext(read(script), context, { filename: script });
  }
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.match(elements.routeOut.innerHTML, /class="fx-card confirmed"/);
  assert.match(elements.routeOut.innerHTML, /DEL/);
  assert.match(elements.routeOut.innerHTML, /BOM|NMI/);
  assert.match(elements.routeOut.innerHTML, /google\.com\/travel\/flights/);
  assert.match(elements.routeOut.innerHTML, /air\.irctc\.co\.in/);
});

test('category and qualification filters render as accessible working cards', () => {
  const app = fs.readFileSync(path.join(site, 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(site, 'styles.css'), 'utf8');
  assert.match(app, /filter-card \$\{css\}/);
  assert.match(app, /aria-pressed=/);
  assert.match(app, /tagRows[\s\S]*addEventListener\('click'[\s\S]*dataset\.tk/);
  assert.match(app, /aria-pressed[\s\S]*filter-card-icon[\s\S]*category-icons\.svg/);
  assert.match(app, /startFilterCarousels[\s\S]*setTimeout\(step, 2000\)[\s\S]*duration = 1600/);
  assert.match(app, /renderTabs\(\)[\s\S]*requestAnimationFrame\(hsRefresh\)/);
  assert.match(app, /tag-section:not\(\.qualification-section\)/);
  assert.match(app, /filter-card-pinned[\s\S]*filter-card-grid/);
  assert.match(app, /qualification-hs[\s\S]*hs-btn l[\s\S]*hs-track[\s\S]*hs-btn r/);
  assert.match(app, /markCentered[\s\S]*is-centered/);
  assert.match(app, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.qualification-section \.filter-card\s*\{[^}]*flex-basis: auto;[^}]*min-height: 38px/);
  assert.match(css, /@keyframes categoryFlash/);
  assert.match(css, /\.filter-card\s*\{/);
  assert.match(css, /\.tone-blue\s*\{/);
});

test('PDF parser extracts structured deputation and category details without guessing', () => {
  const info = extractInfo(`VACANCY CIRCULAR DETAILS — DEPUTY DIRECTOR
Name of Post : Deputy Director
Number of Post : 01 (One)
Pay Band : Level 13-A of the Pay Matrix
Age - Limit : The maximum age - limit shall not exceed 56 years.
Essential:
Master's Degree in Computer Applications from a recognised University.
Application Fee: General / UR Rs. 1000/-; OBC Rs. 1000/-; SC exempted; ST Nil
UR OBC EWS SC ST Total
4 3 2 1 1 11`);
  assert.equal(info.posts, 1);
  assert.equal(info.age, '≤ 56');
  assert.match(info.qual, /Master's Degree/);
  assert.match(info.pay, /Level 13-A/);
  assert.equal(info.fees.SC, 'Exempt / Nil');
  assert.deepEqual(info.categories, { UR: 4, OBC: 3, EWS: 2, SC: 1, ST: 1 });
});

test('AdSense deployment keeps publisher data out of source and injects only the artifact', t => {
  const dir = fs.mkdtempSync(path.join(root, 'work-adsense-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'index.html'), '<html><head><title>x</title></head><body></body></html>');
  fs.writeFileSync(path.join(dir, 'google-verification.html'), 'google-site-verification: token');
  fs.mkdirSync(path.join(dir, 'jobs'));
  const vacancyFile = path.join(dir, 'jobs', 'vacancy.html');
  const excludedFile = path.join(dir, 'empty.html');
  fs.writeFileSync(vacancyFile, '<html><head><title>Vacancy</title></head></html>');
  fs.writeFileSync(excludedFile, '<html><head><meta name="robots" content="noindex, follow"></head></html>');
  const code = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456" crossorigin="anonymous"></script>';
  assert.equal(injectAdsense(dir, code), 1);
  assert.doesNotMatch(fs.readFileSync(vacancyFile, 'utf8'), /adsbygoogle\.js/);
  assert.doesNotMatch(fs.readFileSync(excludedFile, 'utf8'), /adsbygoogle\.js/);
  assert.match(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), /adsbygoogle\.js/);
  assert.equal(fs.readFileSync(path.join(dir, 'google-verification.html'), 'utf8'), 'google-site-verification: token');
  assert.match(fs.readFileSync(path.join(dir, 'ads.txt'), 'utf8'), /^google\.com, pub-\d{16}, DIRECT/);
});

test('OPSC postback listings produce current official notice records', () => {
  const html = `<div id="div_all_data"><ul><li>
    <div class="listing_date"><span class="month">01</span><span class="Date">Dec</span><span class="year">2026</span></div>
    <div class="listing_content"><span class="content_title">Insurance Medical Officer (Advt. No. 16 of 2026-27) - Advertisement Notice</span></div>
    <div class="listing_action"><a href="javascript:__doPostBack('ctl00$generic_masterpage1$ctl29','')">View Pdf</a></div>
  </li></ul></div>`;
  const rows = parseOpscPage(html, 'https://opsc.gov.in/Public/OPSC/Default.aspx');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].kind, 'job');
  assert.equal(rows[0].date, '2026-12-01');
  assert.match(rows[0].title, /Insurance Medical Officer/);
  assert.equal(rows[0].url, 'https://opsc.gov.in/Public/OPSC/Default.aspx');
});

test('public job UI hides internal telemetry and repeated warning clutter', () => {
  const app = fs.readFileSync(path.join(site, 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(site, 'styles.css'), 'utf8');
  assert.doesNotMatch(app, /sources read successfully today/i);
  assert.doesNotMatch(app, /स्रोत आज सफलतापूर्वक पढ़े गए/i);
  assert.doesNotMatch(app, /This information is collected automatically from the official website/i);
  assert.match(css, /\.coverage:empty\s*\{\s*display:none;\s*\}/);
});

test('global search provides accessible live suggestions and keyboard selection', () => {
  const html = read('index.html');
  const app = read('app.js');
  assert.match(html, /role="combobox"[^>]+aria-controls="searchSuggestions"/);
  assert.match(html, /id="searchSuggestions" role="listbox"/);
  assert.match(app, /function suggestionPool\(query\)/);
  assert.match(app, /e\.key === 'ArrowDown'/);
  assert.match(app, /chooseSuggestion\(activeSuggestion\)/);
});

test('official corporate career parsers preserve job, location and direct URL', () => {
  const sf = parseSuccessFactorsPage('<table><tr><td><a class="jobTitle-link" href="/job/Test/1/">Senior Engineer</a></td><td><span class="jobLocation">Pune, MH, IN</span><span class="jobDate">4 Dec 2026</span></td></tr></table>', 'https://careers.example.com/search/');
  assert.equal(sf.length, 1); assert.equal(sf[0].state, 'Maharashtra'); assert.equal(sf[0].date, '2026-12-04');
  const tile = parseSuccessFactorsPage('<ul><li class="job-tile"><a class="jobTitle-link" href="/job/Test/2/">Team Member</a><div>Posting Date 26 Nov 2026 Country India State Maharashtra Location Kurkumbh Req Id 108469</div></li></ul>', 'https://careers.example.com/search/');
  assert.equal(tile[0].location, 'Kurkumbh, Maharashtra, India'); assert.equal(tile[0].date, '2026-11-26');
  const jio = parseJioPage('<h2><a href="frmjobdescription.aspx?id=1">Engineer Tech Operations ( 123 )</a></h2><p><span>Delhi</span> | <span>IT &amp; Systems</span> | Posted <span>03 Dec 2026</span></p>', 'https://careers.jio.com/list');
  assert.equal(jio[0].title, 'Engineer Tech Operations'); assert.equal(jio[0].state, 'Delhi');
  const adani = parseOracleJobs({ items: [{ requisitionList: [{ Id: '10', Title: 'Project Manager', PostedDate: '2026-12-01', PrimaryLocationCountry: 'IN', PrimaryLocation: 'Ahmedabad, Gujarat, India' }] }] }, 'CX_1', 'https://www.adani.com/opportunity/');
  assert.equal(adani[0].state, 'Gujarat'); assert.match(adani[0].url, /CX_1/);
});

test('job titles drop file metadata, attachments and English "be" B.Tech false positives', () => {
  assert.equal(displayTitle('04-12-2026 | 295.52 KB | Advt No. 570: Applications are invited for deployment.'), 'Advt No. 570: Applications are invited for deployment.');
  assert.equal(displayTitle('Walk In Interview for Senior Resident in ESI Society Hospital, Mulund.- PDF size:(865.45 KB) .'), 'Walk In Interview for Senior Resident in ESI Society Hospital, Mulund.');
  assert.equal(displayTitle('Eligibility criteria for the post of Specialist-Dental Department- PDF size:(281.90 KB'), 'Eligibility criteria for the post of Specialist-Dental Department');
  assert.equal(displayTitle('MGR (R&D)'), 'MGR (R&D)');
  assert.ok(isAttachmentOnly('application format'));
  assert.ok(!isAttachmentOnly('Application form for the post of Junior Engineer (Civil) 2026'));
  const doctor = tagItem({ title: 'Walk in interview for Senior Resident to be held on 08.12.2026', cat: 'medical', qual: 'Degree/DNB or Diploma in concerned specialty. Candidate must be registered with Medical Council.' });
  assert.ok(doctor.includes('mbbs'));
  for (const t of ['btech', 'diploma', 'grad']) assert.ok(!doctor.includes(t), t);
  assert.ok(!tagItem({ title: 'Five posts of Upper Division Clerk to be filled on deputation', cat: 'other' }).includes('btech'));
  assert.ok(tagItem({ title: 'Assistant Engineer, qualification B.E./B.Tech Civil', cat: 'engineering' }).includes('btech'));
});

test('exam-wise tags cover requested UPSC, SSC, Railway and banking categories', () => {
  assert.ok(tagItem({ title: 'UPSC Combined Defence Services Examination CDS 2026', cat: 'civil' }).includes('upscCds'));
  assert.ok(tagItem({ title: 'SSC Combined Graduate Level CGL Examination 2026', cat: 'civil' }).includes('sscCgl'));
  assert.ok(tagItem({ title: 'RRB NTPC Graduate Level Recruitment 2026', cat: 'railway' }).includes('rrbNtpc'));
  assert.ok(tagItem({ title: 'IBPS Probationary Officer PO Recruitment 2026', cat: 'banking' }).includes('ibpsPo'));
  assert.ok(tagItem({ title: 'KVS Post Graduate Teacher PGT Recruitment 2026', cat: 'teaching' }).includes('kvsPgt'));
});

test('link extractor does not turn a whole page container into a title', () => {
  const header = 'Indian Railway Board Lifeline to the Nation '.repeat(20);
  const html = `<body><div>${header}<p><a href="/show-irPersonnel/list">Vacancy Circulars</a></p></div></body>`;
  assert.equal(extractLinks(html, { url: 'https://rb.indianrailways.gov.in/', include: /vacancy/i }).length, 0);
});

test('flight route check accepts aircraft on the route line and rejects off-route ones', () => {
  const del = { la: 28.5665, lo: 77.1031 }, pat = { la: 25.5913, lo: 85.088 };
  const mid = onLeg({ la: 27.2, lo: 81.0 }, del, pat);
  assert.ok(mid.ok); assert.ok(mid.along > 300 && mid.along < 600);
  assert.ok(!onLeg({ la: 19.1, lo: 72.9 }, del, pat).ok); // Mumbai ke upar = Delhi–Patna route nahi
});

test('basic resume stays free while premium downloads require server-verified PayU checkout', () => {
  const html = read('resume-builder.html');
  assert.match(html, /data-tpl="basic"[^>]*>Basic · Free/);
  assert.match(html, /data-tpl="ats"[^>]*>ATS · ₹499/);
  assert.match(html, /data-tpl="pro"[^>]*>Professional · ₹299/);
  assert.match(html, /data-tpl="intl"[^>]*>International · ₹399/);
  assert.match(html, /id="rbPaywall"[^>]+role="dialog"/);
  assert.match(html, /PAYU_UNLOCK_KEY/);
  assert.match(html, /\/api\/payu\/order/);
  assert.match(html, /\/api\/payu\/status\?txnid=/);
  assert.match(html, /resume_payment_verified/);
  assert.match(html, /form-action 'self' https:\/\/secure\.payu\.in https:\/\/test\.payu\.in/);
  assert.match(html, /isPremiumTemplate\(\) && !isDownloadUnlocked\(\)/);
  assert.doesNotMatch(html, /id="rbPaidConfirm"/);
  assert.doesNotMatch(html, /resume_payment_self_confirmed/);
  assert.doesNotMatch(html, /Automatic payment verification अभी उपलब्ध नहीं है/);
});
