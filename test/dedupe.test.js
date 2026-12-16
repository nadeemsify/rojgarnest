import assert from 'node:assert/strict';
import test from 'node:test';
import { dedupeListings } from '../scraper/dedupe.js';

test('deduplication preserves distinct notices, locations and record types', () => {
  const original = { id: 'original', kind: 'job', title: 'Field Officer', source: 'board', url: 'https://example.org/post/1', state: 'Punjab', lastDate: '2026-12-31' };
  const items = [
    original,
    { ...original, id: 'copy', title: ' FIELD  OFFICER ' },
    { ...original, id: 'other-notice', url: 'https://example.org/post/2' },
    { ...original, id: 'other-state', state: 'Haryana' },
    { ...original, id: 'result', kind: 'result' },
  ];
  assert.deepEqual(dedupeListings(items, new Map()).map(item => item.id),
    ['original', 'other-notice', 'other-state', 'result']);
});
