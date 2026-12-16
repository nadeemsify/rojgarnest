import { load } from 'cheerio';
import { findDate } from './parse.js';

export function parseRoorkee(html, base) {
  const $ = load(html);
  const rows = new Map();
  for (const link of $('a[href*="Project_Jobs/"]')) {
    const url = new URL($(link).attr('href'), base);
    if (url.origin !== 'https://iitr.ac.in' ||
        !/^\/Careers\/static\/Project_Jobs\/(?:[\w-]+\/)?20\d\d\/.+\.pdf$/i.test(url.pathname)) continue;
    const text = $(link).parent().find('.intro-text').first().text().replace(/\s+/g, ' ').trim();
    const match = text.match(/^Advertisement dated ([^:]+):\s*(.+?)\s*\((Last date to apply|Date (?:and time )?for walk-in interview):\s*(.+)\)$/i);
    if (!match) continue;
    const date = findDate(match[1]);
    const lastDate = findDate(match[4]);
    if (!date || !lastDate || lastDate < date) continue;
    rows.set(url.href, {
      kind: 'job', title: match[2] + ' (' + match[3] + ': ' + match[4] + ')',
      date, lastDate, url: url.href, isPdf: true,
    });
  }
  if (!rows.size) throw new Error('IIT Roorkee returned no dated project advertisements');
  return [...rows.values()];
}
