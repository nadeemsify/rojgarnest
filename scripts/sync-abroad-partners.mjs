import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import '../site/abroad-jobs/js/job-policy.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'site/abroad-jobs/data/jobs.json');
const policy = globalThis.AbroadJobPolicy;
const countries = { ae: 'UAE', sa: 'Saudi Arabia', qa: 'Qatar', om: 'Oman', kw: 'Kuwait', bh: 'Bahrain', ca: 'Canada', gb: 'UK', de: 'Germany', us: 'US', au: 'Australia', nz: 'New Zealand', sg: 'Singapore', my: 'Malaysia' };
const text = html => { const dom = load(String(html || '')); dom('br').replaceWith(' '); dom('p,li,h1,h2,h3').append(' '); return dom.text().replace(/\s+/g, ' ').trim(); };
const pause = () => new Promise(resolve => setTimeout(resolve, 180));
let stopped = false;
async function json(url) {
  if (stopped) throw new Error('Source run stopped after rate limiting');
  const response = await fetch(url, { signal: AbortSignal.timeout(25000), headers: { Accept: 'application/json' } });
  if (response.status === 429) { stopped = true; throw new Error('HTTP 429: source rate limit respected; no further requests'); }
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return response.json();
}
const coverage = [], candidates = [], failures = [], excluded = [];
const selectedEmployer = process.argv.find(arg => arg.startsWith('--employer='))?.split('=')[1];
if (selectedEmployer && !policy.employers[selectedEmployer]) throw new Error('Unknown employer selection');
const searches = Object.entries(policy.employers).filter(([key]) => !selectedEmployer || key === selectedEmployer).flatMap(([key, employer]) => Object.keys(countries).map(code => ({ key, employer, code })));
let cursor = 0;
await Promise.all(Array.from({ length: 2 }, async () => {
  while (cursor < searches.length && !stopped) {
    const { key, employer, code } = searches[cursor++];
    const url = `https://api.smartrecruiters.com/v1/companies/${employer.board}/postings?country=${code}&language=en&limit=100`;
    try {
      const data = await json(url);
      if (!Array.isArray(data.content) || !Number.isInteger(data.totalFound)) throw new Error('Invalid official posting list');
      coverage.push({ employer: key, country: countries[code], totalFound: data.totalFound, sampled: data.content.length, checkedAt: new Date().toISOString(), listingUrl: url });
      for (const listed of data.content) {
        if (listed.location?.country?.toLowerCase() !== code || !/^\d+$/.test(listed.id || '') || !listed.name || listed.company?.identifier?.toLowerCase() !== employer.board.toLowerCase()) { excluded.push({ employer: key, id: listed.id, reason: 'Country or employer list mismatch' }); continue; }
        const context = [listed.function?.label, listed.industry?.label].filter(Boolean).join(' · ');
        const sector = policy.sectorFor(listed.name, key, context);
        if (!sector || policy.restricted(listed.name)) { excluded.push({ employer: key, id: listed.id, reason: 'Unsupported occupation or nationality restriction' }); continue; }
        candidates.push({ key, employer, listed, context, sector, country: countries[code] });
      }
    } catch (err) { failures.push({ employer: key, country: countries[code], reason: err.message }); }
    if (cursor % 20 === 0) console.log(`Official country searches: ${cursor}/${searches.length}`);
    await pause();
  }
}));
if (failures.length || stopped) {
  fs.mkdirSync(path.join(root, 'work'), { recursive: true });
  fs.writeFileSync(path.join(root, 'work/abroad-partner-sync-report.json'), JSON.stringify({ coverage, failures, excluded, preservedExisting: true }, null, 2));
  throw new Error(`Official source search failed (${failures.length}); existing snapshot was not overwritten`);
}
// Rotate employers within each country/sector; do not fill every slot with the first board.
const groups = new Map();
for (const candidate of candidates) { const group = `${candidate.country}|${candidate.sector}`; if (!groups.has(group)) groups.set(group, []); groups.get(group).push(candidate); }
const queue = [];
for (const group of groups.values()) {
  const employers = new Map(); for (const item of group) { if (!employers.has(item.key)) employers.set(item.key, []); employers.get(item.key).push(item); }
  let added = 0;
  for (let index = 0; index < 8 && added < 12; index++) for (const rows of employers.values()) if (rows[index] && added < 12) { queue.push(rows[index]); added++; }
}
const verified = [], counts = new Map();
let requested = 0;
cursor = 0;
await Promise.all(Array.from({ length: 2 }, async () => {
  while (cursor < queue.length && !stopped) {
    const item = queue[cursor++]; const { key, employer, listed, context } = item;
    const group = `${item.country}|${item.sector}`;
    if ((counts.get(group) || 0) >= 4) continue;
    const evidenceUrl = `https://api.smartrecruiters.com/v1/companies/${employer.board}/postings/${listed.id}`;
    try {
      requested++;
      const detail = await json(evidenceUrl);
      const sections = detail.jobAd?.sections;
      const description = text(sections?.jobDescription?.text);
      const requirements = text(sections?.qualifications?.text);
      const screeningText = [detail.name, description, requirements, text(sections?.additionalInformation?.text)].join(' ');
      if (detail.active !== true || detail.visibility !== 'PUBLIC' || detail.id !== listed.id || detail.name !== listed.name || detail.company?.identifier?.toLowerCase() !== employer.board.toLowerCase() || detail.company?.name !== employer.company || countries[detail.location?.country?.toLowerCase()] !== item.country || !detail.location.city || description.length < 80 || requirements.length < 30 || !/^\d{4}-\d{2}-\d{2}T/.test(detail.releasedDate || '') || Date.parse(detail.releasedDate) > Date.now()) throw new Error('Incomplete, unpublished or inconsistent individual vacancy');
      if (detail.unpublishOn && (!Number.isFinite(Date.parse(detail.unpublishOn)) || Date.parse(detail.unpublishOn) <= Date.now())) throw new Error('Employer closing date has passed or is invalid');
      if (policy.restricted(screeningText) || /\b(?:citizenship|security clearance|nationals? only|citizens? only|US person)\b/i.test(screeningText)) throw new Error('Citizenship, national-only or clearance restriction');
      const link = new URL(detail.postingUrl); link.search = ''; link.hash = '';
      const sector = policy.sectorFor(detail.name, key, context);
      const job = { id: `sr-${key}-${detail.id}`, title: detail.name.trim(), company: employer.company, country: item.country, city: detail.location.city.trim(), sector,
        type: detail.typeOfEmployment?.label || 'See official vacancy', education: 'See full employer requirements', experience: 'See employer requirements', salary: 'See salary details on employer website', source: `${employer.company} — official careers`, sourceUrl: link.href, applyUrl: link.href, applyType: 'direct', postedDate: detail.releasedDate.slice(0, 10),
        description: `${detail.name.trim()} at ${employer.company} in ${detail.location.city.trim()}. Read the employer’s complete requirements and work-authorisation conditions before applying.`, tags: [detail.location.city.trim()],
        verification: { employer: key, status: 'verified', checkedAt: new Date().toISOString(), evidenceUrl, vacancyReference: detail.id, sourceHash: createHash('sha256').update(JSON.stringify(detail)).digest('hex'), sourceActive: true, visibility: 'PUBLIC', expiresAt: detail.unpublishOn || null, method: 'Active employer posting list and matching individual public vacancy API record', nationalityScreened: true, requirementsChecked: true, classificationContext: context, workAuthorization: 'Not confirmed; employer requirements apply. Visa sponsorship is not guaranteed.', salaryDisclosed: 'see-source' } };
      const errors = policy.errors(job); if (errors.length) throw new Error(errors.join('; '));
      if ((counts.get(group) || 0) < 4) { verified.push(job); counts.set(group, (counts.get(group) || 0) + 1); }
    } catch (err) { excluded.push({ employer: key, id: listed.id, reason: err.message }); if (/HTTP (?:429|5\d\d)/.test(err.message)) failures.push({ employer: key, id: listed.id, reason: err.message }); }
    if (cursor % 40 === 0) console.log(`Candidate progress: ${cursor}/${queue.length}; detail requests ${requested}; accepted ${verified.length}`);
    await pause();
  }
}));
if (stopped || failures.length || !verified.length) {
  fs.writeFileSync(path.join(root, 'work/abroad-partner-sync-report.json'), JSON.stringify({ coverage, failures, excluded, preservedExisting: true }, null, 2));
  throw new Error('Individual source verification failed; existing snapshot was not overwritten');
}
const old = JSON.parse(fs.readFileSync(target));
const retained = old.jobs.filter(job => (!job.verification?.employer || selectedEmployer && job.verification.employer !== selectedEmployer) && policy.publishable(job));
const jobs = [...retained, ...verified].sort((a, b) => b.postedDate.localeCompare(a.postedDate) || a.id.localeCompare(b.id));
if (new Set(jobs.map(job => job.id)).size !== jobs.length) throw new Error('Duplicate job identifiers');
const output = { lastUpdated: new Date().toISOString(), totalJobs: jobs.length, verificationPolicy: old.verificationPolicy, jobs };
fs.writeFileSync(target + '.tmp', JSON.stringify(output, null, 2)); fs.renameSync(target + '.tmp', target);
const report = { checkedAt: output.lastUpdated, coverage, inspectedCandidates: candidates.length, individuallyInspected: requested, verified: verified.length, retained: retained.length, total: jobs.length, excluded, failures, countries: Object.fromEntries(Object.values(countries).map(country => [country, jobs.filter(job => job.country === country).length])), sectors: Object.fromEntries([...new Set(jobs.map(job => job.sector))].map(sector => [sector, jobs.filter(job => job.sector === sector).length])) };
fs.writeFileSync(path.join(root, 'work/abroad-partner-sync-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ total: jobs.length, addedFromPartners: verified.length, countries: report.countries, sectors: report.sectors }, null, 2));
