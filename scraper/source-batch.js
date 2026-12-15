export async function runSourceBatch(sources, run, concurrency = 8) {
  for (let first = 0; first < sources.length; first += concurrency) {
    await Promise.all(sources.slice(first, first + concurrency).map(run));
  }
}

