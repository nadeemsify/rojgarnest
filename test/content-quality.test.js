import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { injectAdsense } from '../scraper/adsense-deploy.js';
import { verifiedPayText } from '../scraper/pdfinfo.js';

const site = new URL('../site/', import.meta.url);
const read = file => fs.readFileSync(new URL(file, site), 'utf8');
const items = new Map(JSON.parse(read('data/jobs.json')).items.map(i => [i.id, i]));

test('collection headlines have working job pages or valid feed entries and correct sectors', () => {
  for (const file of fs.readdirSync(new URL('naukri/', site))) {
    const html = read('naukri/' + file);
    for (const [, route, id] of html.matchAll(/<h3><a href="\.\.\/(jobs\/|#job=)([a-f0-9]+)/g)) {
      const item = items.get(id);
      assert.ok(item, file + ' ' + id);
      assert.equal(route === 'jobs/', item.kind === 'job', id);
      if (item.kind === 'job') assert.ok(fs.existsSync(new URL('jobs/' + id + '.html', site)), id);
      if (file === 'latest-govt-jobs.html') assert.notEqual(item.level, 'private');
      if (file === 'private-jobs.html') assert.equal(item.level, 'private');
    }
  }
});

test('a vacancy omits share and report actions and does not publish broken OCR pay', () => {
  assert.doesNotMatch(read('app.js'), /data-share|Report an error|wa\.me\/|t\.me\/share|navigator\.share/i);
  for (const item of items.values()) {
    if (item.kind !== 'job') continue;
    const page = read('jobs/' + item.id + '.html');
    assert.doesNotMatch(page, /subject=Correction|Report an error|data-share|wa\.me\/|t\.me\/share/i, item.id);
    if (item.pdfInfo?.pay) assert.ok(verifiedPayText(item.pdfInfo.pay), item.id);
    if (item.level === 'private') assert.ok(page.includes('../naukri/private-jobs.html'));
  }
  assert.equal(verifiedPayText('Pay Band-z ({9,300-t34,800/-)'), null);
  assert.equal(verifiedPayText('Consolidated Remuneration Rs.2,00,000/- per'), null);
});

test('auto ad inventory excludes utility pages, directories and excluded home pages', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rn-ad-check-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const code = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-' + '0'.repeat(16) + '"></script>';
  fs.mkdirSync(path.join(dir, 'naukri'));
  for (const page of ['index.html', 'contact.html', 'resume-builder.html', 'privacy.html', 'naukri/index.html']) {
    fs.writeFileSync(path.join(dir, page), read(page));
  }
  assert.equal(injectAdsense(dir, code), 1);
  assert.match(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), /adsbygoogle\.js/);
  fs.writeFileSync(path.join(dir, 'index.html'), '<head><meta content="noindex" name="robots"></head>');
  assert.equal(injectAdsense(dir, code), 0);
});

test('reported category URLs provide persistent guidance and use canonical links',()=>{
  for (const f of ['index.html','site-config.js']) assert.doesNotMatch(read(f),/href="naukri\/index\.html"/);
  for(const name of ['arunachal-pradesh-sarkari-naukri','mizoram-sarkari-naukri','senior-resident-jobs','ladakh-sarkari-naukri','lakshadweep-sarkari-naukri']){
    const path='naukri/'+name+'.html';
    const html=read(path);
    assert.match(html,/name="robots" content="index, follow/);
    assert.ok(read('sitemap-pages.xml').includes('/'+path));
    assert.match(html,/href="https:\/\/(?:apssb\.nic\.in|mpsc\.mizoram\.gov\.in|www\.aiimsexams\.ac\.in|leh\.nic\.in|lakshadweep\.gov\.in)\//);
  }
});

test('privacy disclosure matches the live enquiry path', () => {
  const contact = read('contact.html');
  const privacy = read('privacy.html');
  const refund = read('refund-policy.html');
  assert.match(contact, /fetch\('https:\/\/api\.web3forms\.com\/submit'/);
  assert.match(privacy, /Web3Forms delivers the name, email, subject, message and optional attachment/);
  assert.doesNotMatch(privacy, /email app opens a draft|ईमेल ऐप में खुलते हैं/);
  assert.match(refund, /contact\.html\?topic=payment-refund/);
});

test('payment copy separates failed reversals from approved refunds', () => {
  const policy = read('refund-policy.html');
  const builder = read('resume-builder.html');
  assert.match(policy, /approved refund is returned through PayU/);
  assert.match(builder, /approved merchant refund is returned to the original source account/);
  assert.doesNotMatch(builder, /you do not need to request it|UPI by the next working day/);
  assert.doesNotMatch(read('site-config.js'), /100% free, honest and safe/);
});

test('study guidance links to official sources without claiming papers require login', () => {
  const html = read('study-material.html');
  for (const host of ['ssc.gov.in', 'nta.ac.in', 'ctet.nic.in']) {
    assert.ok(html.includes('https://' + host) || html.includes('https://www.' + host), host);
  }
  assert.doesNotMatch(html, /papers only to their own candidates after login|प्रश्न पत्र सिर्फ़ लॉगिन/);
  assert.match(html, /not a current application deadline/);
});

test('visitor counter hides animation digits from assistive text and keeps the restored floor', () => {
  const counter = read('counter.js');
  assert.match(counter, /const RESTORED_TOTAL = 5504/);
  assert.match(counter, /class="vc-d" aria-hidden="true"/);
  assert.match(counter, /box\.setAttribute\('aria-label', String\(value\)\)/);
  assert.match(read('study-material.html'), /counter\.js\?v=20261218a/);
});
