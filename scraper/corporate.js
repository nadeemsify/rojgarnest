import { load } from 'cheerio';
import { fetchText, postJSON } from './fetch.js';
import { findDate } from './parse.js';
import { stateFromLocation } from './geo.js';

const uniqueByUrl = items => [...new Map(items.map(item => [item.url, item])).values()];

export function parseSuccessFactorsPage(html, url) {
  const $ = load(html);
  const items = [];
  $('a.jobTitle-link[href*="/job/"]').each((_, anchor) => {
    const a = $(anchor);
    const row = a.closest('tr, li.job-tile');
    const title = a.text().replace(/\s+/g, ' ').trim();
    let jobUrl;
    try { jobUrl = new URL(a.attr('href'), url).href; } catch { return; }
    const rowText = row.text().replace(/\s+/g, ' ').trim();
    const city = rowText.match(/\bLocation\s+(.+?)(?=\s+Req(?:uisition)?\s+Id\b|$)/i)?.[1]?.trim() || '';
    const state = rowText.match(/\bState\s+(.+?)(?=\s+Location\b|$)/i)?.[1]?.trim() || '';
    const country = rowText.match(/\bCountry\s+(.+?)(?=\s+State\b|$)/i)?.[1]?.trim() || '';
    const location = row.find('.jobLocation').first().text().replace(/\s+/g, ' ').trim()
      || [city, state, country].filter(Boolean).join(', ');
    const dateText = row.find('.jobDate').first().text().replace(/\s+/g, ' ').trim()
      || rowText.match(/Posting Date\s+(.+?)(?=\s+Country\b|$)/i)?.[1]?.trim() || '';
    const team = row.find('.jobFacility').first().text().replace(/\s+/g, ' ').trim();
    if (!title || !location) return;
    items.push({ title, url: jobUrl, apply: jobUrl, kind: 'job', date: findDate(dateText), location, state: stateFromLocation(location), team });
  });
  return uniqueByUrl(items);
}

export async function scrapeSuccessFactors(src) {
  const items = [];
  for (let start = 0; start < (src.max || 150); start += 25) {
    const separator = src.url.includes('?') ? '&' : '?';
    const url = `${src.url}${separator}startrow=${start}`;
    const html = await fetchText(url, { timeout: 90000 });
    const page = parseSuccessFactorsPage(html, url);
    if (start === 0 && !page.length && src.expectedEmpty && !src.expectedEmpty.test(load(html)('body').text())) {
      throw new Error('Career portal returned no parseable listings or explicit empty result');
    }
    const before = uniqueByUrl(items).length;
    items.push(...page);
    if (!page.length || uniqueByUrl(items).length === before) break;
  }
  return uniqueByUrl(items).slice(0, src.max || 150);
}

export async function scrapeSuccessFactorsApi(src) {
  const items = [];
  const max = src.max || 150;
  for (let pageNumber = 0; items.length < max; pageNumber += 1) {
    const payload = await postJSON(src.api, {
      keywords: '', locale: src.locale || 'en_US', location: src.location || 'India', pageNumber, sortBy: 'recent',
    });
    const rows = payload?.jobSearchResult || [];
    for (const row of rows) {
      const job = row?.response || {};
      const title = job.unifiedStandardTitle || job.urlTitle;
      if (!title || !job.id) continue;
      const location = (job.jobLocationShort || job.sfstd_jobLocation_obj || []).map(value => String(value).replace(/<[^>]+>/g, '').trim()).filter(Boolean).join('; ');
      const slug = encodeURIComponent(job.unifiedUrlTitle || job.urlTitle || title);
      const url = new URL(`/job/${slug}/${job.id}-${src.locale || 'en_US'}`, src.site).href;
      items.push({
        title, url, apply: url, kind: 'job', location,
        state: stateFromLocation(location), date: findDate(job.unifiedStandardStart),
        lastDate: findDate(job.unifiedStandardEnd), team: job.custRMKMappingPicklist || '',
      });
    }
    if (!rows.length || items.length >= Number(payload?.totalJobs || 0)) break;
  }
  return uniqueByUrl(items).slice(0, max);
}

export function parseJioPage(html, url) {
  const $ = load(html);
  return $('a[href*="frmjobdescription.aspx"]').map((_, anchor) => {
    const a = $(anchor);
    const title = a.text().replace(/\s*\(\s*\d+\s*\)\s*$/, '').replace(/\s+/g, ' ').trim();
    const details = a.closest('h2').next('p');
    const spans = details.find('span').map((__, span) => $(span).text().replace(/\s+/g, ' ').trim()).get();
    let jobUrl;
    try { jobUrl = new URL(a.attr('href'), url).href; } catch { return null; }
    const location = spans[0] || '';
    return title && location ? { title, url: jobUrl, apply: jobUrl, kind: 'job', date: findDate(spans.at(-1) || ''), location, state: stateFromLocation(location), team: spans[1] || '' } : null;
  }).get().filter(Boolean);
}

export async function scrapeJio(src) {
  const [home, categories] = await Promise.all([
    fetchText(src.site, { timeout: 90000 }),
    fetchText(new URL('frmJobCategories.aspx', src.site).href, { timeout: 90000 }),
  ]);
  const $ = load(home + categories);
  const paths = new Set([src.url]);
  $('a[href*="frmfuncwisejob.aspx"]').each((_, anchor) => {
    try { paths.add(new URL($(anchor).attr('href'), src.site).href); } catch {}
  });
  const pages = await Promise.all([...paths].slice(0, 40).map(async url => parseJioPage(await fetchText(url, { timeout: 90000 }), url)));
  return uniqueByUrl(pages.flat()).slice(0, src.max || 200);
}

export function parseOracleJobs(payload, site, publicBase) {
  const rows = payload?.items?.[0]?.requisitionList || [];
  return rows.filter(job => job.PrimaryLocationCountry === 'IN').map(job => {
    const route = publicBase.endsWith('/CandidateExperience/') ? 'en/sites/' + site + '/job/' : '#en/sites/' + site + '/requisitions/job/';
    const url = publicBase + route + encodeURIComponent(job.Id);
    return { title: job.Title, url, apply: url, kind: 'job', date: job.PostedDate || null, lastDate: job.PostingEndDate || null,
      location: job.PrimaryLocation || '', state: stateFromLocation(job.PrimaryLocation || ''), team: job.Organization || job.JobFunction || '', desc: job.ShortDescriptionStr || '' };
  });
}

export async function scrapeAdani(src) {
  // Oracle Recruiting Cloud: site number config mein diya ho (jaise Aster "CX"), warna careers page se
  const sites = src.oracleSites || [...new Set([...(await fetchText(src.site, { timeout: 90000 })).matchAll(/sites\/(CX_\d+)/g)].map(match => match[1]))];
  const headers = { Accept: 'application/json', 'ora-irc-vanity-domain': 'Y', 'User-Agent': 'Mozilla/5.0' };
  // src.oracleFilter (jaise ",location=India") se sirf Bharat ki jobs; API ek baar mein 25 deta hai — page-by-page lao
  const pages = await Promise.all(sites.map(async site => {
    const out = [];
    for (let offset = 0; offset < (src.max || 300); offset += 25) {
      const endpoint = `${src.api}/hcmRestApi/resources/latest/recruitingCEJobRequisitions?onlyData=true&expand=requisitionList&finder=findReqs;siteNumber=${site}${src.oracleFilter || ''},limit=25,offset=${offset}`;
      const response = await fetch(endpoint, { headers, signal: AbortSignal.timeout(90000) });
      if (!response.ok) throw new Error(`${src.id} ${site}: HTTP ${response.status}`);
      const payload = await response.json();
      const rows = parseOracleJobs(payload, site, src.publicBase);
      out.push(...rows);
      if ((payload?.items?.[0]?.requisitionList || []).length < 25) break;
    }
    return out;
  }));
  return uniqueByUrl(pages.flat()).slice(0, src.max || 300);
}

// NTPC careers portal: har advertisement ka text div.job-post-info mein hai, aur PDF links
// usi ke parent (d-flex) block mein. Sirf vyavastha wale (2026) notices lo.
export async function scrapeNtpc(src) {
  const { findDate } = await import('./parse.js');
  const $ = load(await fetchText(src.url, { timeout: 90000 }));
  const items = [];
  $('div.job-post-info').each((_, el) => {
    const title = $(el).text().replace(/\s+/g, ' ').trim().slice(0, 260);
    const link = $(el).parent().find('a[href*="pdf_viewer"]').first().attr('href');
    if (!title || !link) return;
    let url;
    try { url = new URL(link, src.url).href; } catch { return; }
    const dates = [...title.matchAll(/\b\d{2}\.\d{2}\.\d{4}\b/g)].map(m => m[0]);
    items.push({
      title, url, apply: src.apply, kind: 'job', isPdf: false,
      date: null, lastDate: dates.length ? findDate(dates.at(-1)) : null,
    });
  });
  return uniqueByUrl(items).slice(0, src.max || 60);
}
