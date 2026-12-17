export async function runSourceBatch(sources, run, concurrency = 8) {
  if (!Number.isInteger(concurrency) || concurrency < 1) throw new RangeError('Invalid source concurrency');
  let next = 0;
  async function worker() {
    while (next < sources.length) await run(sources[next++]);
  }
  await Promise.all(Array.from({length: Math.min(concurrency, sources.length)}, worker));
}
