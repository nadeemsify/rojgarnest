import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateJobOutput } from '../scripts/validate-job-output.mjs';
const record = { id: 'fixture', source: 'example', kind: 'job', level: 'central', title: 'Junior Research Fellow', url: 'https://example.org/notice.pdf', date: '2027-01-01', qual: 'M.Sc. in Chemistry', pdfInfo: { mode: 'online' } };
const data = item => ({ items: [item], orgs: { example: { org: { en: 'Example Institute' } } }, summary: { total: 1 } });
test('publish gate accepts complete clean records and rejects malicious or mixed field data', () => {
  assert.deepEqual(validateJobOutput(data(record)).errors, []);
  for (const bad of [
    { ...record, lastDate: '2027-02-31' },
    { ...record, title: 'Notification for Fake & Fraudulent Advertisement' },
    { ...record, apply: 'javascript:alert(1)' },
    { ...record, qual: 'Degree certificate, Date of birth and proof must be submitted' },
    { ...record, pdfInfo: { mode: 'interview online/offline' } },
  ]) assert.ok(validateJobOutput(data(bad)).errors.length, JSON.stringify(bad));
  assert.ok(validateJobOutput(data(record), () => '<div>stale or broken generated card</div>').errors.length);
});
test('scheduled and local-data deployments cannot skip parser or output checks', () => {
  const workflow = fs.readFileSync(new URL('../.github/workflows/update-jobs.yml', import.meta.url), 'utf8');
  const parser = workflow.indexOf('run: npm run test:parser');
  const audit = workflow.indexOf('npm run audit:jobs');
  const upload = workflow.indexOf('actions/upload-pages-artifact');
  assert.ok(parser > 0 && audit > parser && upload > audit);
  assert.doesNotMatch(workflow.slice(workflow.lastIndexOf('- name:', parser), workflow.indexOf('- run: npm run scrape', parser)), /if:|continue-on-error/);
  assert.doesNotMatch(workflow.slice(workflow.lastIndexOf('- name:', audit), workflow.indexOf('- name: Naya', audit)), /if:|continue-on-error/);
});
