import test from 'node:test';
import assert from 'node:assert/strict';
import { parseUpsc } from '../scraper/upsc.js';
import { parseBankOfBaroda } from '../scraper/bob.js';
import { officialApplication } from '../scraper/seo.js';
import { parseRoorkee } from '../scraper/roorkee.js';
import { verifiedPayText } from '../scraper/pdfinfo.js';

test('IIT Roorkee uses the department-specific PDF and separates publication and closing dates', () => {
  const html = '<div><div class="intro-text">Advertisement dated December 14, 2026: Advertisement for the position(s) of Junior Research Fellow (JRF) in Dept. of Hydrology (Last date to apply: January 15, 2027 by 03:00 PM)</div><a href="/Careers/static/Project_Jobs/HY/2026/adv16122026.pdf">view</a></div>';
  const [record] = parseRoorkee(html, 'https://iitr.ac.in');
  assert.equal(record.date, '2026-12-14');
  assert.equal(record.lastDate, '2027-01-15');
  assert.equal(record.isPdf, true);
  assert.match(record.title, /Hydrology/);
  assert.equal(verifiedPayText('Emoluments : ₹ 3 7 000.00 per month +'), null);
  assert.equal(verifiedPayText('Emoluments : Rs. 40000 - Rs.'), null);
  assert.equal(verifiedPayText('Emoluments : Rs. 40000 - Rs. 10'), null);
  assert.equal(verifiedPayText('₹37,000 per month'), '₹37,000 per month');
});

test('generated pages exclude misleading application destinations', () => {
  const site = 'https://example.org/careers/';
  for (const apply of [site + '#notice', 'https://example.org', 'https://example.org/ad.pdf?version=1',
    'https://example.org/admitcard', 'http://example.org/apply', 'invalid']) {
    assert.equal(officialApplication({ apply }, site), '');
  }
  const apply = site + 'apply/123';
  assert.equal(officialApplication({ apply, pdfInfo: { mode: 'walkin' } }, site), '');
  assert.equal(officialApplication({ apply }, site), apply);
});

test('UPSC cancellation links to its original PDF without an Apply action', () => {
  const notice = {
    postName: '186 Posts of Drugs Inspector, M/o Health & Family Welfare',
    documentDate: '25/11/2026',
    documentEnglishUrl: 'https://www.upsc.gov.in/uploads/2026/11/CancellationNotice-186-DrgInspctr-Engl-25112026.pdf',
  };
  const payload = '7:' + JSON.stringify(['$', '$L28', null, { items: [notice] }]);
  const html = '<main><table><tbody><tr><td>186 Posts</td></tr></tbody></table></main>' +
    '<script>self.__next_f.push(' + JSON.stringify([1, payload]) + ')</script>';
  const [row] = parseUpsc(html, 'upsc-notices');
  assert.equal(row.kind, 'notice');
  assert.match(row.title, /^Cancellation notice/);
  assert.equal(row.url, notice.documentEnglishUrl);
  assert.equal(row.apply, undefined);
  assert.throws(() => parseUpsc(html.replace('www.upsc.gov.in', 'example.org'), 'upsc-notices'), /Invalid UPSC/);
  assert.throws(() => parseUpsc('<main></main>', 'upsc'), /unavailable/);
});

test('Bank of Baroda uses official closing dates, skips archived posts and rejects page drift', () => {
  const post = {
    prfile: 'Recruitment of Financial Literacy Counselor on contractual basis',
    cta: 'https://bankofbaroda.bank.in/career/current-opportunities/recruitment-of-financial-literacy-counselor-on-contractual-basis-27-12',
    city: 'Jorhat', vacan: '1', lDate: '2026-12-27 23:30:00', apCta: '',
  };
  const html = 'var glblMasterCareerDetails = ' + JSON.stringify([post]) + ';';
  const [job] = parseBankOfBaroda(html, '2026-12-27');
  assert.equal(job.location, 'Jorhat');
  assert.equal(job.vacancies, 1);
  assert.equal(job.apply, null);
  assert.equal(job.lastDate, '2026-12-27');
  assert.deepEqual(parseBankOfBaroda(html, '2026-12-28'), []);
  assert.throws(() => parseBankOfBaroda(html.replace('2026-12-27', '2026-02-30'), '2026-12-15'), /closing date/);
  assert.throws(() => parseBankOfBaroda('', '2026-12-15'), /unavailable/);
});
