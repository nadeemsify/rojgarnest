import assert from 'node:assert/strict';
import test from 'node:test';
import { classify, cleanTitle } from '../scraper/parse.js';

test('recruitment updates do not become new vacancies', () => {
  assert.equal(classify('Information Handout (ENGLISH) for CBT for the Engagement of Young Professionals'), 'notice');
  assert.equal(classify('Notice to the candidates for provisional physical measurement test for Forest Guard recruitment'), 'notice');
  assert.equal(classify('Recommendation for appointment to the posts of Technical Officer'), 'notice');
  assert.equal(classify('Extension of last date to apply for the Project Director vacancy'), 'notice');
  assert.equal(classify('Applications are invited for the post of Project Director'), 'job');
});

test('large page containers are left for the title length filter', () => {
  const container = Array.from({ length: 20000 }, (_, i) => `Item ${i}`).join(' ');
  assert.equal(cleanTitle(container), container);
  assert.equal(cleanTitle('Applications invited for engineering posts Applications invited for engineering posts'),
    'Applications invited for engineering posts');
});
