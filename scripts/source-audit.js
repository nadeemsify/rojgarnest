import fs from 'node:fs';
import { SOURCES } from '../scraper/sources.js';

const feed = JSON.parse(fs.readFileSync(new URL('../site/data/jobs.json', import.meta.url), 'utf8'));
const statuses = new Map(feed.sources.map(status => [status.id, status]));
const counters = new Map();
for (const item of feed.items) {
  if (item.kind !== 'job') continue;
  const count = counters.get(item.source) ?? { jobs: 0, unknownDeadline: 0, missingApply: 0 };
  count.jobs++;
  if (!item.lastDate) count.unknownDeadline++;
  if (!item.apply) count.missingApply++;
  counters.set(item.source, count);
}

function failureGroup(error = '') {
  if (/\b403\b/.test(error)) return 'HTTP 403';
  if (/\b404\b/.test(error)) return 'HTTP 404';
  if (/certificate|curl: \(60\)/i.test(error)) return 'TLS';
  if (/timed out|timeout/i.test(error)) return 'Timeout';
  return 'Other';
}

const csv = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
console.log('source,connector,status,failure,published_jobs,unknown_deadline,missing_apply');
for (const source of SOURCES) {
  const status = statuses.get(source.id);
  const count = counters.get(source.id) ?? { jobs: 0, unknownDeadline: 0, missingApply: 0 };
  const result = !status ? 'unrecorded' : status.ok ? 'success' : 'failed';
  const failure = result === 'failed' ? failureGroup(status.error) : '';
  console.log([source.id, source.type, result, failure, count.jobs, count.unknownDeadline, count.missingApply].map(csv).join(','));
}
