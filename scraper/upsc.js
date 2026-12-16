import { load } from 'cheerio';

// The public table's View buttons have no href. Read the matching public
// document data without evaluating any JavaScript from the source.
function documentRows(value, key) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value[key])) return value[key];
  for (const child of Object.values(value)) {
    const rows = documentRows(child, key);
    if (rows) return rows;
  }
}

export function parseUpsc(html, source) {
  const $ = load(html);
  const notice = source === 'upsc-notices';
  const field = notice ? 'documentEnglishUrl' : 'pdfEnglishUrl';
  for (const script of $('script')) {
    const raw = $(script).html().trim();
    if (!raw.startsWith('self.__next_f.push(') || !raw.includes(field)) continue;
    const [, payload] = JSON.parse(raw.slice(raw.indexOf('(') + 1, raw.lastIndexOf(')')));
    const page = JSON.parse(payload.slice(payload.indexOf(':') + 1));
    const rows = documentRows(page, notice ? 'items' : 'advertisements');
    if (!rows?.length || rows.length !== $('main tbody tr').length) {
      throw new Error('UPSC document and table counts disagree');
    }
    return rows.map(row => {
      const url = new URL(row[field]);
      const date = notice ? row.documentDate : row.postingDate;
      const title = (notice ? row.postName : row.displayTitle)?.trim();
      if (!/^https:\/\/(?:www\.|cms\.)?upsc\.gov\.in\/uploads\/.+\.pdf$/i.test(url.href) ||
          !title || !/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
        throw new Error('Invalid UPSC document metadata');
      }
      const result = { date, url: url.href, isPdf: true };
      if (notice) {
        const label = /cancel|cncl|cancnoti/i.test(url.pathname) ? 'Cancellation notice' : 'Recruitment notice';
        return { ...result, kind: 'notice', title: label + ' — ' + title, desc: row.vacancyNumber ? 'UPSC vacancy ' + row.vacancyNumber : null };
      }
      const apply = /^https:\/\/upsconline\.nic\.in\//i.test(row.applyOnline) ? row.applyOnline : null;
      return { ...result, kind: 'job', title, apply };
    });
  }
  throw new Error('UPSC public document data unavailable');
}
