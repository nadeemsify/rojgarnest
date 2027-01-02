import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { load } from 'cheerio';
import '../site/abroad-jobs/js/job-policy.js';
const policy = globalThis.AbroadJobPolicy;
const target = new URL('../site/abroad-jobs/data/jobs.json', import.meta.url);
const data = JSON.parse(fs.readFileSync(target));
const selected = process.argv.find(arg => arg.startsWith('--employer='))?.split('=')[1];
if (selected && !policy.employers[selected]) throw new Error('Unknown employer');
const pending = data.jobs.filter(job => job.verification?.employer && (!selected || job.verification.employer === selected));
const jobs = data.jobs.filter(job => (!job.verification?.employer || selected && job.verification.employer !== selected) && policy.publishable(job));
const countries = { ae: 'UAE', sa: 'Saudi Arabia', qa: 'Qatar', om: 'Oman', kw: 'Kuwait', bh: 'Bahrain', ca: 'Canada', gb: 'UK', de: 'Germany', us: 'US', au: 'Australia', nz: 'New Zealand', sg: 'Singapore', my: 'Malaysia' };
const rejected = [], failures = [];
let cursor = 0, stopped = false;
fs.mkdirSync(new URL('../work/abroad-evidence/', import.meta.url), { recursive: true });
const text = html => load(String(html || '')).text().replace(/\s+/g, ' ').trim();
await Promise.all(Array.from({ length: 2 }, async () => {
 while (cursor < pending.length && !stopped) {
  const job = structuredClone(pending[cursor++]); const v = job.verification; const employer = policy.employers[v.employer];
  const url = `https://api.smartrecruiters.com/v1/companies/${employer.board}/postings/${v.vacancyReference}`;
  try {
   const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
   if (response.status === 429) { stopped = true; throw new Error('HTTP 429: source limit respected'); }
   if (!response.ok) throw new Error('HTTP ' + response.status);
   const detail = await response.json(); const sections = detail.jobAd?.sections;
   if (detail.active !== true || detail.visibility !== 'PUBLIC' || detail.id !== v.vacancyReference || detail.name?.trim() !== job.title || detail.company?.name !== employer.company || detail.company?.identifier?.toLowerCase() !== employer.board.toLowerCase() || countries[detail.location?.country?.toLowerCase()] !== job.country || detail.location.city?.trim() !== job.city || text(sections?.qualifications?.text).length < 30 || text(sections?.jobDescription?.text).length < 80) throw new Error('Individual vacancy no longer matches publication');
   if (policy.restricted([detail.name, text(sections?.qualifications?.text), text(sections?.jobDescription?.text), text(sections?.additionalInformation?.text)].join(' '))) throw new Error('Restricted nationality or clearance condition');
   v.sourceActive = true; v.visibility = detail.visibility; v.expiresAt = detail.unpublishOn || null;
   v.classificationContext = [detail.function?.label, detail.industry?.label].filter(Boolean).join(' · ');
   job.sector = policy.sectorFor(job.title, v.employer, v.classificationContext);
   v.sourceHash = createHash('sha256').update(JSON.stringify(detail)).digest('hex'); v.checkedAt = new Date().toISOString();
   const errors = policy.errors(job); if (errors.length) throw new Error(errors.join('; '));
   fs.writeFileSync(new URL(`../work/abroad-evidence/${job.id}.json`, import.meta.url), JSON.stringify(detail, null, 2)); jobs.push(job);
  } catch (error) { rejected.push({ id: job.id, title: job.title, reason: error.message }); if (/HTTP (?:429|5\d\d)|fetch failed|timed out/i.test(error.message)) failures.push(error.message); }
  if (cursor % 60 === 0) console.log(`Final evidence/expiry review: ${cursor}/${pending.length}`);
  await new Promise(resolve => setTimeout(resolve, 200));
 }
}));
const report = { checkedAt: new Date().toISOString(), inspected: pending.length, retained: jobs.length, rejected, failures };
fs.writeFileSync(new URL('../work/abroad-final-source-audit.json', import.meta.url), JSON.stringify(report, null, 2));
if (stopped || failures.length) throw new Error('Official source unavailable; snapshot not overwritten');
jobs.sort((a,b) => b.postedDate.localeCompare(a.postedDate) || a.id.localeCompare(b.id)); data.jobs = jobs; data.totalJobs = jobs.length; data.lastUpdated = report.checkedAt;
fs.writeFileSync(new URL('../site/abroad-jobs/data/jobs.json.tmp', import.meta.url), JSON.stringify(data, null, 2)); fs.renameSync(new URL('../site/abroad-jobs/data/jobs.json.tmp', import.meta.url), target);
console.log(JSON.stringify({ inspected: report.inspected, retained: jobs.length, excluded: rejected.length }, null, 2));
