import assert from 'node:assert/strict';
import test from 'node:test';
import { ageOnCutoff } from '../site/age-check.js';

test('age uses completed years on the official cutoff', () => {
  assert.equal(ageOnCutoff('2000-12-15', '2026-12-14'), 25);
  assert.equal(ageOnCutoff('2000-12-15', '2026-12-15'), 26);
  assert.equal(ageOnCutoff('2000-02-29', '2026-02-28'), 25);
  assert.equal(ageOnCutoff('2000-02-29', '2026-03-01'), 26);
  assert.equal(ageOnCutoff('2001-02-29', '2026-03-01'), null);
  assert.equal(ageOnCutoff('2000-12-15', '2000-12-14'), null);
});
