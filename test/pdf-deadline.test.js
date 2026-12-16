import test from 'node:test';
import assert from 'node:assert/strict';
import { extractInfo } from '../scraper/pdfinfo.js';
import { applyPdfDeadline, hasExpired } from '../scraper/deadlines.js';

test('PDF deadlines close vacancies after enrichment and preserve source extensions', () => {
  const info = extractInfo('Last date for submission of applications: 30.09.2026');
  assert.equal(info.lastDate, '2026-09-30');
  const vacancy = {};
  applyPdfDeadline(vacancy, info);
  assert.equal(hasExpired(vacancy, '2026-12-15'), true);
  const extended = { lastDate: '2026-12-15' };
  applyPdfDeadline(extended, info);
  assert.equal(extended.lastDate, '2026-12-15');
  assert.equal(hasExpired(extended, '2026-12-15'), false);
  assert.equal(hasExpired({}, '2026-12-15'), false);
});
