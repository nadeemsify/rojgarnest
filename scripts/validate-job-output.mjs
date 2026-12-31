import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import '../site/job-fields.js';
const f = globalThis.RnJobFields;
const root = path.resolve(import.meta.dirname, '..');
export function validateJobOutput(data, readHtml) {
  const errors = [], seen = new Set();
  const labels = ['Department / Company Name', 'Post Name', 'Sector / Type', 'Total Vacancies', 'Eligibility / Qualification', 'Age Limit', 'Application Fee', 'Application Mode'];
  for (const it of data.items || []) {
    const fail = message => errors.push(`${it.id}: ${message}`);
    if (!it.id || seen.has(it.id)) fail('missing or duplicate ID');
    seen.add(it.id);
    for (const key of ['url', 'apply', 'pdf']) {
      if (!it[key]) continue;
      try { const u = new URL(it[key]); if (u.protocol !== 'https:' || /^(localhost|127\.)/.test(u.hostname)) fail(`invalid ${key}`); }
      catch { fail(`malformed ${key}`); }
    }
    for (const key of ['date', 'lastDate']) if (it[key] && f.date(it[key]) !== it[key]) fail(`invalid ${key}`);
    if (it.kind !== 'job') continue;
    if (/fraudulent|fake.{0,40}advertisement|recruitment rules|recruitment racket|culture at tata|employee volunteerism/i.test(it.title)) fail('non-vacancy classified as job');
    const rows = f.cardFields(it, data.orgs?.[it.source]?.org?.en || it.source);
    if (JSON.stringify(rows.map(r => r[0])) !== JSON.stringify(labels)) fail('wrong field order');
    const post = rows[1][1];
    if (/\bPI\s*:|principal investigator|\bDr\.?\s+[A-Z]|contact person|date of birth|community certificate|@|^Hour(?:,|$)/i.test(post)) fail('unrelated content in post');
    if (rows.some(([, value]) => !value || /undefined|\[object Object\]|NaN/.test(value))) fail('invalid displayed value');
    if (it.qual && f.qualification(it.qual) !== it.qual) fail('unclean eligibility');
    if (it.pdfInfo?.mode && !['online', 'offline', 'walkin', 'email'].includes(it.pdfInfo.mode)) fail('unrecognized application mode');
    if (readHtml) {
      let html;
      try { html = readHtml(it.id); } catch { fail('missing generated page'); continue; }
      const $ = load(html);
      const actual = $('.sn-card').first().find('table').first().find('tr').map((_, tr) => [[$(tr).children().first().text().trim(), $(tr).children().last().text().trim()]]).get();
      if (JSON.stringify(actual) !== JSON.stringify(rows)) fail('generated card differs from validated source fields');
      try {
        const graph = JSON.parse($('script[type="application/ld+json"]').first().text())['@graph'] || [];
        const job = graph.find(x => x['@type'] === 'JobPosting');
        if (job && job.title !== post) fail('schema title differs from displayed post');
      } catch { fail('invalid structured data'); }
    }
  }
  const jobs = data.items.filter(i => i.kind === 'job');
  if (data.summary?.total !== jobs.length) errors.push('summary total differs from actual jobs');
  return { records: data.items.length, jobs: jobs.length, errors };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'site/data/jobs.json')));
  const report = validateJobOutput(data, id => fs.readFileSync(path.join(root, 'site/jobs', `${id}.html`), 'utf8'));
  console.log(JSON.stringify({ ...report, errors: report.errors.slice(0, 30), errorCount: report.errors.length }, null, 2));
  if (report.errors.length) process.exitCode = 1;
}
