import { load } from 'cheerio';
import { classify, cleanTitle, findDate } from './parse.js';
import { fetchText } from './fetch.js';

export function parseOpscPage(html, url) {
  const $ = load(html);
  const rows = [];
  $('#div_all_data li').each((_, li) => {
    const row = $(li);
    const title = cleanTitle(row.find('.content_title').text());
    if (title.length < 20) return;
    const day = cleanTitle(row.find('.month').first().text());
    const month = cleanTitle(row.find('.Date').first().text());
    const year = cleanTitle(row.find('.year').first().text());
    rows.push({
      title: title.slice(0, 260),
      // OPSC serves PDFs through ASP.NET POST actions, so there is no stable
      // public GET URL for an individual file. Keep the official live listing
      // as the destination instead of fabricating or mirroring a PDF URL.
      url,
      apply: url,
      date: findDate(`${day} ${month} ${year}`),
      kind: classify(title),
    });
  });
  return rows;
}

export async function scrapeOpsc(src) {
  return parseOpscPage(await fetchText(src.url, { timeout: src.timeout || 30000 }), src.url)
    .slice(0, src.limit || 60);
}
