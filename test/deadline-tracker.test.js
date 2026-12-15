import assert from 'node:assert/strict';
import test from 'node:test';
import { upcomingDeadlines } from '../site/deadline-tracker.js';

test('deadline tracker keeps closing-day jobs and excludes expired, unknown and invalid dates', () => {
  const job = { id: 'abcd12345678', kind: 'job', title: 'Engineer', state: 'Delhi' };
  const records = [
    { ...job, title: 'Later', lastDate: '2026-12-24', state: 'Punjab', states: ['Delhi', 'Punjab'] },
    { ...job, title: 'Today', lastDate: '2026-12-15' },
    { ...job, lastDate: '2026-12-14' },
    { ...job, lastDate: '2026-02-30' },
    { ...job, lastDate: '2026-12-15', kind: 'result' },
    { ...job, lastDate: '2026-12-20', state: 'Punjab' },
    job,
  ];
  assert.deepEqual(upcomingDeadlines(records, '2026-12-15', 'Delhi').map(item => item.title),
    ['Today', 'Later']);
});
