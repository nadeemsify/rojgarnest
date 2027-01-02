import fs from 'node:fs';
import '../site/abroad-jobs/js/job-policy.js';
const data = JSON.parse(fs.readFileSync(new URL('../site/abroad-jobs/data/jobs.json', import.meta.url)));
const ids = new Set();
const errors = [];
for (const job of data.jobs || []) {
  if (ids.has(job.id)) errors.push(`${job.id}: duplicate reference`);
  ids.add(job.id);
  errors.push(...globalThis.AbroadJobPolicy.errors(job).map(error => `${job.id}: ${error}`));
}
if (!ids.size || data.totalJobs !== ids.size) errors.push('Vacancy count is empty or inconsistent');
console.log(JSON.stringify({ vacancies: ids.size, errors: errors.slice(0, 20), errorCount: errors.length }, null, 2));
if (errors.length) process.exitCode = 1;
