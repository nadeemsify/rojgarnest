import { fetchJSON } from './fetch.js';

const endpoint = 'https://portal.upmetrorail.com/en/api/v2/notices_list/Notices/';

export function parseUpmrcNotices(rows) {
  if (!Array.isArray(rows)) throw new Error('UPMRC response is missing its notice list');
  return rows.flatMap(row => {
    const title = typeof row?.title === 'string' ? row.title.trim() : '';
    if (!row?.status || !row.is_new || row.category !== 'Notices' || !title) return [];
    let url;
    try { url = new URL(row.document); } catch { return []; }
    if (url.protocol !== 'https:' || url.hostname !== 'upmrcl-media.s3.amazonaws.com'
      || !/^\/media\/documents\/.+\.pdf$/i.test(url.pathname)) return [];
    const recruitment = /recruitment|requirement of|filling up|applications? invited|vacanc/i.test(title)
      && !/extension|corrigendum|cancell?ation|shortlist|result|interview schedule|admit card/i.test(title);
    return [{ title, url: url.href, kind: recruitment ? 'job' : 'notice', isPdf: true }];
  });
}

export async function scrapeUpmrc(src, fetchPage = fetchJSON) {
  const items = [];
  for (let page = 1; page <= 6 && items.length < src.limit; page++) {
    const data = await fetchPage(`${endpoint}?page=${page}`, { timeout: 15000 });
    const parsed = parseUpmrcNotices(data?.results);
    items.push(...parsed);
    if (!data.next || !data.results.some(row => row?.is_new === true)) break;
  }
  return items.slice(0, src.limit);
}
