import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBelJobs } from '../scraper/bel.js';

const card = (title, deadline, links, location = '') => `
  <div class="career-result-box">
    <h2>${title}</h2>
    <div class="advertisements">${links.map(([text, href]) => `<a href="${href}">${text}</a>`).join('')}</div>
    <div class="bottom-text"><div class="loaction-job"><p><b>Location:</b> ${location}</p></div>
    <div class="jon-lastdate"><p><b>Last Date to Apply:</b> ${deadline}</p></div></div>
  </div>`;

test('BEL parser pairs each current vacancy with its official notice and application', () => {
  const html = card('Trainee Engineer-I, Ghaziabad', '20-12-2026', [
    ['SC/ST certificate format', 'https://bel-india.in/certificate.pdf'],
    ['Click here to view detailed advertisement', 'https://bel-india.in/notice.pdf'],
    ['Link for online Application', 'https://jobapply.in/bel2026/'],
  ], 'BEL-GHAZIABAD');
  assert.deepEqual(parseBelJobs(html, '2026-12-18'), [{
    title: 'Trainee Engineer-I, Ghaziabad', url: 'https://bel-india.in/notice.pdf',
    apply: 'https://jobapply.in/bel2026/', lastDate: '2026-12-20',
    location: 'BEL-GHAZIABAD', isPdf: true, kind: 'job',
  }]);
});

test('BEL parser excludes expired, undated and non-notification cards', () => {
  const notice = [['Detailed Advertisement', 'https://bel-india.in/notice.pdf']];
  const html = card('Expired engineer', '10-12-2026', notice) +
    card('Undated walk-in', '', notice) +
    card('Certificate only', '29-12-2026', [['SC/ST certificate', 'https://bel-india.in/certificate.pdf']]);
  assert.deepEqual(parseBelJobs(html, '2026-12-18'), []);
});
