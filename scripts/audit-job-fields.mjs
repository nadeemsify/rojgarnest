import fs from 'node:fs';
import path from 'node:path';
import '../site/job-fields.js';
import { classify } from '../scraper/parse.js';
import { enrichWithPdf } from '../scraper/pdfinfo.js';
const root = path.resolve(import.meta.dirname, '..');
const file = path.join(root, 'site/data/jobs.json');
const data = JSON.parse(fs.readFileSync(file));
const before = structuredClone(data.items);
const f = globalThis.RnJobFields;
const apply = process.argv.includes('--apply');
let pdf = null;
if (process.argv.includes('--reparse')) {
  if (!apply) throw Error('--reparse requires --apply');
  pdf = await enrichWithPdf(data.items, { maxNew: data.items.length });
}
const fields = ['title', 'kind', 'location', 'vacancies', 'qual', 'minAge', 'maxAge', 'fees', 'salary', 'date', 'lastDate', 'url', 'apply', 'pdfInfo'];
const changes = [];
const errors = [];
data.items = data.items.map((item, index) => {
  const clean = f.sanitize(item);
  if (clean.kind === 'job' && /fake.{0,40}advertisement|fraudulent|recruitment rules|recruitment racket|culture at tata|employee volunteerism|भर्ती नियम/i.test(clean.title)) clean.kind = classify(clean.title);
  const old = before[index];
  const diff = fields.filter(key => JSON.stringify(old[key]) !== JSON.stringify(clean[key]));
  const oldPost = old.pdfInfo?.postName || old.title;
  const newPost = f.title(clean.title, clean.pdfInfo?.postName);
  if (oldPost !== newPost) diff.push('displayedPost');
  if (diff.length) changes.push({ id: clean.id, source: clean.source, fields: diff, oldPost, newPost });
  if (clean.kind === 'job' && /\bPI\s*:|\bDr\.?\s+[A-Z]|principal investigator|contact person|@|date of birth|copy of community certificate|further extension subject|^Hour(?:,|$)/i.test(newPost)) errors.push({ id: clean.id, field: 'post', value: newPost });
  for (const key of ['url', 'apply', 'pdf']) {
    if (!clean[key]) continue;
    try { const url = new URL(clean[key]); if (url.protocol !== 'https:' || /^(?:localhost|127\.)/.test(url.hostname)) throw Error('Unsafe URL'); }
    catch { errors.push({ id: clean.id, field: key }); }
  }
  for (const key of ['date', 'lastDate']) if (clean[key] && !f.date(clean[key])) errors.push({ id: clean.id, field: key });
  return clean;
});
data.summary = { ...data.summary, total: data.items.filter(i => i.kind === 'job').length, govt: data.items.filter(i => i.kind === 'job' && i.level !== 'private').length, private: data.items.filter(i => i.kind === 'job' && i.level === 'private').length };
const jobs = data.items.filter(i => i.kind === 'job');
const report = {
  auditedAt: new Date().toISOString(), records: data.items.length, jobs: jobs.length,
  sources: new Set(data.items.map(i => i.source)).size,
  fieldsChecked: fields, pdf, changedRecords: changes.length,
  changedFields: Object.fromEntries(fields.concat('displayedPost').map(k => [k, changes.filter(c => c.fields.includes(k)).length])),
  missing: Object.fromEntries(['vacancies', 'qual', 'salary', 'lastDate', 'district'].map(k => [k, jobs.filter(i => !i[k]).length])),
  errors, changes,
};
const reportIndex = process.argv.indexOf('--report');
if (reportIndex >= 0) { const target = path.resolve(process.argv[reportIndex + 1]); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, JSON.stringify(report, null, 2)); }
if (apply) fs.writeFileSync(file, JSON.stringify(data));
console.log(JSON.stringify({ ...report, changes: undefined }, null, 2));
if (errors.length) process.exitCode = 1;
