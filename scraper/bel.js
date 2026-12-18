import { load } from 'cheerio';
import { findDate } from './parse.js';

// BEL groups each vacancy with its own advertisement, application link and deadline.
// Reading unrelated certificate/payment PDFs as vacancies would create false jobs.
export function parseBelJobs(html, today) {
  const $ = load(html);
  return $('.career-result-box').map((_, element) => {
    const card = $(element);
    const title = card.find('h2').first().text().replace(/\s+/g, ' ').trim();
    const lastDate = findDate(card.find('.jon-lastdate').first().text());
    if (!title || !lastDate || lastDate < today) return null;

    const links = card.find('.advertisements a[href]').toArray().map(a => ({
      text: $(a).text().replace(/\s+/g, ' ').trim(),
      href: $(a).attr('href') || '',
    }));
    const notice = links.find(link => /detailed advertisement/i.test(link.text) && /\.pdf(?:[?#]|$)/i.test(link.href));
    if (!notice) return null;
    let url;
    try {
      url = new URL(notice.href, 'https://bel-india.in').href;
      if (!/^https:\/\/(?:www\.)?bel-india\.in\//i.test(url)) return null;
    } catch { return null; }

    const application = links.find(link => /(?:online application|link (?:for|to) (?:online )?appl|pre-registration)/i.test(link.text) && !/fee|payment/i.test(link.text));
    let apply;
    try {
      if (application) {
        const target = new URL(application.href, 'https://bel-india.in');
        if (target.protocol === 'https:') apply = target.href;
      }
    } catch { /* No verified online application link. */ }

    const location = card.find('.loaction-job').first().text().replace(/^\s*Location\s*:\s*/i, '').trim();
    return { title, url, apply, lastDate, location: location || null, isPdf: true, kind: 'job' };
  }).get();
}
