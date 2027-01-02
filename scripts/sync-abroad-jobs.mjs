import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import '../site/abroad-jobs/js/job-policy.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'site/abroad-jobs/data/jobs.json');
const listingUrl = 'https://apply.workable.com/api/v3/accounts/rotana-hotels/jobs';
const countries = { AE: 'UAE', SA: 'Saudi Arabia', QA: 'Qatar', OM: 'Oman', KW: 'Kuwait', BH: 'Bahrain', CA: 'Canada', GB: 'UK', DE: 'Germany', US: 'US', AU: 'Australia', NZ: 'New Zealand', SG: 'Singapore', MY: 'Malaysia' };
const text = html => { const dom = load(String(html || '')); dom('br').replaceWith(' '); dom('p,li,h1,h2,h3').append(' '); return dom.text().replace(/\s+/g, ' ').trim(); };
let rateLimited = false;
async function json(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20000) });
  if (response.status === 429) { rateLimited = true; throw new Error('Employer requested rate limiting; no further requests will be made in this run'); }
  if (!response.ok) throw new Error(`Official source returned HTTP ${response.status}: ${url}`);
  return response.json();
}
const listings = new Map();
let nextPage;
for (let page = 0; page < 10; page++) {
  const result = await json(listingUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: '', location: [], department: [], worktype: [], remote: [], ...(nextPage ? { token: nextPage } : {}) }) });
  if (!Array.isArray(result.results)) throw new Error('Official job listing response has changed');
  let added = 0;
  for (const item of result.results) if (item.state === 'published' && !item.isInternal && countries[item.location?.countryCode] && !listings.has(item.shortcode)) { listings.set(item.shortcode, item); added++; }
  if (!result.nextPage || !added) break;
  nextPage = result.nextPage;
}
if (!listings.size) throw new Error('No independently identifiable overseas vacancies returned; existing verified data was not overwritten');
const queue = [...listings.values()];
const verified = [], rejected = [];
let cursor = 0;
await Promise.all(Array.from({ length: 2 }, async () => {
  while (cursor < queue.length && !rateLimited) {
    const listed = queue[cursor++];
    const evidenceUrl = `https://apply.workable.com/api/v2/accounts/rotana-hotels/jobs/${listed.shortcode}`;
    try {
      const detail = await json(evidenceUrl);
      const requirements = text(detail.requirements);
      const country = countries[detail.location?.countryCode];
      if (detail.state !== 'published' || detail.isInternal || detail.shortcode !== listed.shortcode || detail.title !== listed.title || !country || !detail.location.city || !requirements || !text(detail.description) || !/^\d{4}-\d{2}-\d{2}T/.test(detail.published)) throw new Error('Missing or inconsistent official vacancy details');
      if (globalThis.AbroadJobPolicy.restricted(`${detail.title} ${requirements} ${text(detail.description)}`)) throw new Error('Nationality-restricted vacancy excluded from international audience');
      const applyUrl = `https://careers.rotana.com/_/j/${detail.shortcode}/`;
      const sector = globalThis.AbroadJobPolicy.sectorFor(detail.title);
      verified.push({
        id: `rotana-${detail.shortcode}`, title: detail.title, company: 'Rotana Hotels', property: detail.department?.join(', ') || '',
        country, city: detail.location.city, sector, type: detail.type === 'full' ? 'Full-time' : detail.type === 'part' ? 'Part-time' : 'See official vacancy',
        education: 'See full employer requirements', experience: 'See employer requirements', salary: 'Salary not disclosed in the source feed',
        source: 'Rotana Hotels — official careers', sourceUrl: applyUrl, applyUrl, applyType: 'direct', postedDate: detail.published.slice(0, 10),
        description: `${detail.title} at ${detail.department?.[0] || 'Rotana Hotels'} in ${detail.location.city}. Read the employer’s complete requirements and work-authorisation conditions before applying.`,
        tags: [detail.location.city], verification: { status: 'verified', checkedAt: new Date().toISOString(), evidenceUrl, vacancyReference: detail.shortcode, sourceHash: createHash('sha256').update(JSON.stringify(detail)).digest('hex'), method: 'Published employer listing and matching individual vacancy API record', nationalityScreened: true, requirementsChecked: true, workAuthorization: 'Not confirmed; employer requirements apply. Visa sponsorship is not guaranteed.', salaryDisclosed: false },
      });
    } catch (error) { rejected.push({ reference: listed.shortcode, reason: error.message }); }
    if (!rateLimited) await new Promise(resolve => setTimeout(resolve, 300));
  }
}));
if (rateLimited || !verified.length) {
  console.error(JSON.stringify({ inspected: queue.length, rejected: rejected.slice(0, 8) }, null, 2));
  throw new Error('No vacancy passed evidence checks; existing verified data was not overwritten');
}
for (const job of verified) if (!globalThis.AbroadJobPolicy.publishable(job)) throw new Error(`Generated vacancy failed publication rules: ${job.id}`);
verified.sort((a, b) => b.postedDate.localeCompare(a.postedDate) || a.id.localeCompare(b.id));
const partners = JSON.parse(fs.readFileSync(target)).jobs.filter(job => job.verification?.employer && globalThis.AbroadJobPolicy.publishable(job));
const combined = [...verified, ...partners].sort((a, b) => b.postedDate.localeCompare(a.postedDate) || a.id.localeCompare(b.id));
const output = { lastUpdated: new Date().toISOString(), totalJobs: combined.length, verificationPolicy: 'Only published, individually checked employer vacancies. No salary, nationality eligibility or visa guarantee is inferred.', jobs: combined };
const tmp = target + '.tmp';
fs.writeFileSync(tmp, JSON.stringify(output, null, 2));
fs.renameSync(tmp, target);
fs.mkdirSync(path.join(root, 'work'), { recursive: true });
fs.writeFileSync(path.join(root, 'work/abroad-sync-report.json'), JSON.stringify({ checkedAt: output.lastUpdated, officialListing: listingUrl, inspected: queue.length, published: verified.length, rejected }, null, 2));
console.log(JSON.stringify({ inspected: queue.length, verified: verified.length, excluded: rejected.length }, null, 2));
