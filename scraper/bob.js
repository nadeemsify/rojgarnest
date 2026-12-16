import { load } from 'cheerio';

function validDate(value) {
  const day = value?.split(' ')[0];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const parsed = new Date(day);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(day);
}

export function parseBankOfBaroda(html, today) {
  const match = html.match(/\bvar\s+glblMasterCareerDetails\s*=\s*(\[[^\r\n]*?\])\s*;/);
  if (!match) throw new Error('Bank of Baroda career dataset unavailable');
  const listings = JSON.parse(match[1]);
  if (!listings.length) throw new Error('Empty Bank of Baroda dataset requires review');
  const jobs = [];
  for (const row of listings) {
    if (!row.lDate && validDate(row.eDate) && row.eDate.slice(0, 10) < today.slice(0, 4) + '-01-01') continue;
    if (!validDate(row.lDate)) throw new Error('Unverified Bank of Baroda closing date');
    const lastDate = row.lDate.slice(0, 10);
    if (lastDate < today) continue;
    const title = row.prfile?.trim().replace(/\s+/g, ' ');
    const url = new URL(row.cta);
    if (!title || url.origin !== 'https://bankofbaroda.bank.in' || !url.pathname.startsWith('/career/current-opportunities/')) {
      throw new Error('Unverified Bank of Baroda listing');
    }
    const apply = load(row.apCta || '')('a[href]').attr('href');
    jobs.push({
      kind: 'job', title, url: url.href, lastDate,
      location: row.city || null,
      vacancies: /^\d+$/.test(row.vacan) ? Number(row.vacan) : null,
      apply: /^https:\/\/bankappsweb\.bankofbaroda\.bank\.in\//i.test(apply) ? apply : null,
    });
  }
  return jobs;
}
