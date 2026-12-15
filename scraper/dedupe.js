const normalize = value => String(value ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

export function dedupeListings(items, sources) {
  const seen = new Set();
  return items.filter(item => {
    const organization = item.company || sources.get(item.source)?.org?.en || item.source;
    // A title and a common deadline are not evidence of an identical posting.
    // Keep distinct locations, notices and recruitment cycles for review.
    const key = JSON.stringify([
      item.kind, item.title, organization, item.state, item.district,
      item.location, item.lastDate, item.date,
    ].map(normalize).concat(item.url || item.id));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
