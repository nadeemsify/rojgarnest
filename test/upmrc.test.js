import assert from 'node:assert/strict';
import test from 'node:test';
import { parseUpmrcNotices, scrapeUpmrc } from '../scraper/upmrc.js';

test('UPMRC keeps recent official notices and separates deadline extensions', async () => {
  const current = {
    category: 'Notices', status: true, is_new: true,
    title: 'Requirement of Senior Section Engineer',
    document: 'https://upmrcl-media.s3.amazonaws.com/media/documents/notice.pdf',
  };
  const rows = [current, { ...current, title: 'Extension of last date for vacancy' },
    { ...current, is_new: false }, { ...current, document: 'https://example.com/notice.pdf' }];
  assert.throws(() => parseUpmrcNotices({}), /missing its notice list/);
  let requests = 0;
  const result = await scrapeUpmrc({ limit: 60 }, async url => {
    assert.match(url, /^https:\/\/portal\.upmetrorail\.com\//);
    requests++;
    return requests === 1 ? { results: rows, next: 'http://example.com/' } :
      { results: [{ ...current, is_new: false }], next: 'more' };
  });
  assert.equal(requests, 2);
  assert.deepEqual(result.map(item => item.kind), ['job', 'notice']);
});
