import assert from 'node:assert/strict';
import test from 'node:test';
import { runSourceBatch } from '../scraper/source-batch.js';

test('source fetches have bounded concurrency and every connector runs once', async () => {
  const sources = Array.from({ length: 19 }, (_, index) => index);
  const completed = [];
  let active = 0;
  let peak = 0;
  await runSourceBatch(sources, async source => {
    peak = Math.max(peak, ++active);
    await Promise.resolve();
    completed.push(source);
    active--;
  });
  assert.equal(peak, 8);
  assert.deepEqual(completed, sources);
});

test('a slow connector does not stall the next available worker',async()=>{
  const order=[];
  await runSourceBatch([0,1,2], async n=>{
    if (!n) await new Promise(resolve=>setImmediate(resolve));
    order.push(n);
  },2);
  assert.deepEqual(order,[1,2,0]);
  await assert.rejects(runSourceBatch([],async()=>{},0),RangeError);
});
