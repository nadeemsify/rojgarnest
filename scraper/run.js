// RojgarNest scraper — sabhi sources se jobs/notices uthakar site/data/jobs.json banata hai,
// aur purani / expired / band ho chuki jobs apne aap hata deta hai.
// Chalane ke liye:  npm run scrape        (sirf kuch sources:  node scraper/run.js ssc swiggy)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { load } from 'cheerio';
import { fileURLToPath } from 'node:url';
import { SOURCES } from './sources.js';
import { hasExpired } from './deadlines.js';
import { applyOfficialCorrections, publicationIssue, verifyDetails, inspectLinks, reviewCandidates, reviewedRecords, hasOpeningEvidence, matchApplications, screenUpdates } from './job-status.js';
import { scrapeUpmrc } from './upmrc.js';
import { parseUpsc } from './upsc.js';
import { parseRoorkee } from './roorkee.js';
import { parseBankOfBaroda } from './bob.js';
import { parseBelJobs } from './bel.js';
import { sscAttachmentKind, sscHeadline } from './ssc.js';
import { isRecruitmentUpdate } from './parse.js';
import { runSourceBatch } from './source-batch.js';
import { dedupeListings } from './dedupe.js';
import { fetchText, fetchJSON, postJSON } from './fetch.js';
import { extractLinks, normalizeRailwayJobs, railwayVacancy, classify, findDate, displayTitle, isAttachmentOnly, titleDeadline } from './parse.js';
import { stateFromLocation, isIndia } from './geo.js';
import { categorize } from './category.js';
import { tagItem } from './tags.js';
import { placeOf } from './place.js';
import { inferDistrict } from './district.js';
import { scrapeFlights } from './flights.js';
import { enrichWithPdf } from './pdfinfo.js';
import { buildSeo } from './seo.js';
import { scrapeAffairs } from './affairs.js';
import { scrapeAdmissions } from './admissions.js';
import { jharniyojan, wbEmploymentBank, tnJobFairs, hrex, punjabRozgar, hpEmployment, hppscAdvertisements, ndmcVacancies, negdCareers } from './exchanges.js';
import { scrapeHprca } from './hprca.js';
import { scrapeOpsc } from './opsc.js';
import { scrapeSuccessFactors, scrapeSuccessFactorsApi, scrapeJio, scrapeAdani, scrapeNtpc } from './corporate.js';

// ---------------- Safai ke niyam (cleanup rules) ----------------
const RULES = {
  maxAgeDays: { job: 90, admit: 45, result: 45, answerkey: 30, notice: 30, material: 400, news: 15, fair: 60 }, // isse purani sarkari suchna hata do
  govtMissingDays: 21,     // sarkari item site se hat gaya ho to itne din baad hata do
  privateMissingDays: 2,   // private job API mein na mile (band ho gayi) — source fail ho to bhi 2 din se zyada nahi
  maxPerSource: 150,       // ek source se zyada se zyada items
};

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'site', 'data', 'jobs.json');
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
const daysAhead = n => new Date(Date.parse(today) + n * 864e5).toISOString().slice(0, 10);
const daysAgo = n => daysAhead(-n);
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const only = args.filter(arg => arg !== '--dry-run');
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
const securePublicUrl = value => {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return null;
    if (url.protocol === 'http:') url.protocol = 'https:';
    return url.protocol === 'https:' ? url.href : null;
  } catch { return null; }
};
const listingDate = value => value ? findDate(String(value)) : null;
const allListingDates = value => {
  const text = String(value || '');
  const patterns = [
    /\b\d{1,2}[./_-]\d{1,2}[./_-]20\d{2}\b/g,
    /\b20\d{2}-\d{2}-\d{2}\b/g,
    /\b\d{1,2}(?:st|nd|rd|th)?[\s-]+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,'-]+(?:20\d{2}|\d{2})\b/gi,
    /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+20\d{2}\b/gi,
  ];
  return [...new Set(patterns.flatMap(pattern => [...text.matchAll(pattern)].map(match => findDate(match[0]))).filter(Boolean))].sort();
};

// ---------------- Har source type ka parser ----------------
const PARSERS = {
  async bel(src) {
    return parseBelJobs(await fetchText(src.url), today);
  },
  upmrc: scrapeUpmrc,
  async iitRoorkee(src) {
    return parseRoorkee(await fetchText(src.url), src.url);
  },
  async bankOfBaroda(src) {
    return parseBankOfBaroda(await fetchText(src.url, { timeout: 45000 }), today);
  },
  async upsc(src) {
    return parseUpsc(await fetchText(src.url), src.id);
  },
  hprca: scrapeHprca,
  opsc: scrapeOpsc,
  successFactors: scrapeSuccessFactors,
  successFactorsApi: scrapeSuccessFactorsApi,
  async strictHtml(src) {
    const $ = load(await fetchText(src.url, { timeout: 90000 }));
    const items = [];
    $('a[href]').each((_, anchor) => {
      const a = $(anchor);
      const href = a.attr('href') || '';
      if (!href || /^(?:#|javascript:|mailto:|tel:)/i.test(href)) return;
      if (src.hrefInclude && !src.hrefInclude.test(href)) return;
      const rawTitle = (a.attr('title') || a.text()).replace(/\s+/g, ' ').trim();
      const container = a.closest('tr,li,article,.card,.job-item,.views-row,.career-item,.title-bar,.publicationListItem');
      const context = container.text().replace(/\s+/g, ' ').trim();
      const haystack = `${rawTitle} ${href} ${context}`;
      if (src.include && !src.include.test(haystack)) return;
      if (src.exclude && src.exclude.test(haystack)) return;
      const currentYear = today.slice(0, 4);
      if (src.requireYear && !new RegExp(`(?:${currentYear}|${currentYear.slice(-2)})(?:\\D|$)`).test(haystack)) return;
      let title = rawTitle;
      if (!title || /^(?:apply(?: now| online)?|click here|view|details|more details|know more|download(?: details)?|detailed notification)$/i.test(title)) {
        const contextTitle = context.replace(/\b(?:Click Here|View|Details|More Details|Know More|Download)\b/gi, '').replace(/\s+/g, ' ').trim();
        const fileTitle = decodeURIComponent(new URL(href, src.url).pathname.split('/').pop() || '')
          .replace(/\.(?:pdf|docx?|html?)$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
        title = contextTitle.length >= 5 && contextTitle.length <= 260 && !/^detailed notification$/i.test(contextTitle) ? contextTitle : fileTitle;
      }
      if (!title || title.length < 5 || title.length > 260) return;
      if (src.titleInclude && !src.titleInclude.test(title)) return;
      if (src.titleExclude && src.titleExclude.test(title)) return;
      let url;
      try { url = new URL(href, src.url).href; } catch { return; }
      const kind = /result|selected candidate|selection list|final list/i.test(title) ? 'result'
        : /admit card|call letter/i.test(title) ? 'admit'
          : /syllabus|answer key|question paper/i.test(title) ? 'material'
            : /JRF|SRF|research (?:assistant|associate|scientist)|project (?:assistant|associate|engineer|officer)|trainee|faculty position|recruitment of|applications? invited|vacanc/i.test(title) ? 'job'
            : /shortlist|eligible|notice|corrigendum|addendum|extension|schedule|interview|test/i.test(title) ? 'notice'
              : classify(title, url);
      const datedText = `${title} ${context}`;
      const closingAt = datedText.search(/(?:last|closing|deadline|end)\s*(?:date)?/i);
      const dates = allListingDates(datedText);
      let date = dates[0] || findDate(context);
      let lastDate = closingAt >= 0 ? findDate(datedText.slice(closingAt, closingAt + 160)) : null;
      if (!lastDate && dates.length > 1) lastDate = dates.at(-1);
      if (!lastDate && date && date > today) { lastDate = date; date = null; }
      items.push({ title, url, apply: src.apply || url, kind, date, lastDate });
    });
    return [...new Map(items.map(item => [item.url, item])).values()].slice(0, src.limit || 100);
  },
  async iitPatna() {
    const payload = await fetchJSON('https://www.iitp.ac.in/cms-api/v1/public/notices');
    return (payload?.data || []).filter(row => row.status === 'PUBLISHED' && row.type === 'RECRUITMENT').map(row => ({
      title: row.title, url: row.websiteUrl || `https://www.iitp.ac.in/notices/${row.id}`,
      apply: row.websiteUrl || `https://www.iitp.ac.in/notices/${row.id}`,
      kind: /result|selected|shortlist|eligible|interview|test/i.test(row.title) ? 'notice' : 'job',
      date: listingDate(row.publishAt), lastDate: listingDate(row.closeAt),
      location: 'Patna, Bihar', state: 'Bihar', description: row.description || '',
    }));
  },
  async iitMadras() {
    const payload = await postJSON('https://icandsr.iitm.ac.in/careers_api/getHomePageAnnounceList', { status: 1, active_only: true });
    return (payload?.data || []).filter(row => row.tbl_status_id === 1 && listingDate(row.announce_enddate) >= today).map(row => ({
      title: `${row.announce_title} (${row.announce_no})`,
      url: row.announce_file_url || row.announce_link,
      apply: row.announce_link || 'https://icandsr.iitm.ac.in/careers_api/current-openings',
      kind: 'job', date: listingDate(row.announce_startdate), lastDate: listingDate(row.announce_enddate),
      location: 'Chennai, Tamil Nadu', state: 'Tamil Nadu', team: row.DepartmentName || '',
      vacancies: row.no_of_vacancy || null, exp: row.exp_required || null,
    }));
  },
  async iitRopar() {
    const payload = await fetchJSON('https://www.iitrpr.ac.in/api/v2/public/advertisements?status=1');
    return (payload?.advertisements || []).filter(row => row.status === 1 && row.closing_date >= today).map(row => {
      const fileId = row.adLevelFiles?.find(file => file.file_category === 'NOTICE')?.id || row.adLevelFiles?.[0]?.id;
      const url = fileId ? `https://www.iitrpr.ac.in/api/v2/files/download/${fileId}` : 'https://www.iitrpr.ac.in/careers';
      return {
        title: row.title, url, apply: row.apply_link || url, kind: 'job',
        date: listingDate(row.created_at), lastDate: listingDate(row.closing_date),
        location: 'Rupnagar, Punjab', state: 'Punjab', team: row.ad_sub_type || '',
      };
    });
  },
  async bhuTempVacancies() {
    const listingUrl = 'https://bhu.ac.in/Site/TempVacancy/1_2_16';
    const page = await fetch(listingUrl, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(90000) });
    if (!page.ok) throw new Error(`BHU vacancies: HTTP ${page.status}`);
    const html = await page.text();
    const token = html.match(/antiForgeryToken='([^']+)/)?.[1];
    if (!token) throw new Error('BHU vacancies: verification token missing');
    const response = await fetch('https://bhu.ac.in/Homepage/GetTempVacancy', {
      method: 'POST', signal: AbortSignal.timeout(90000),
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Requested-With': 'XMLHttpRequest', RequestVerificationToken: token },
      body: '{obj:{"Action":5}}',
    });
    if (!response.ok) throw new Error(`BHU vacancies API: HTTP ${response.status}`);
    const rows = JSON.parse(await response.text());
    return rows.filter(row => listingDate(row.LastDate) >= today).map(row => {
      const detail = `https://bhu.ac.in/Site/TempVacancyDetail/1_2_16?${row.TempVacancyId}`;
      const descriptionLink = load(row.JobDescription || '')('a[href]').first().attr('href');
      const attachment = row.Attachment || descriptionLink;
      let url = detail;
      try { if (attachment) url = new URL(attachment, listingUrl).href; } catch {}
      return {
        title: row.PostName, url, apply: detail, kind: 'job',
        date: listingDate(row.FromDate), lastDate: listingDate(row.LastDate),
        location: row.Location || 'Varanasi, Uttar Pradesh', state: 'Uttar Pradesh',
        desc: String(row.JobDescription || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      };
    });
  },
  async iitKgpProjects(src) {
    const $ = load(await fetchText(src.url, { timeout: 90000 }));
    const items = [];
    $('a[onclick^="advView("]').each((_, anchor) => {
      const a = $(anchor);
      const match = (a.attr('onclick') || '').match(/advView\((\d+)\)/);
      if (!match) return;
      const row = a.closest('tr');
      const cells = row.find('td').map((__, cell) => $(cell).text().replace(/\s+/g, ' ').trim()).get();
      const title = row.prev('tr').find('td').first().text().replace(/\s+/g, ' ').trim() || a.text().trim();
      const url = new URL(`AdvertiseView.jsp?serial_no=${match[1]}`, src.url).href;
      items.push({ title, url, apply: url, kind: 'job', lastDate: findDate(cells.at(-1) || ''), team: cells[0] || '' });
    });
    return [...new Map(items.map(item => [item.url, item])).values()].slice(0, src.limit || 120);
  },
  async bemlCareers(src) {
    const $ = load(await fetchText(src.url, { timeout: 90000 }));
    const items = [];
    $('a[href]').each((_, anchor) => {
      const a = $(anchor);
      const title = a.text().replace(/\s+/g, ' ').trim();
      const href = a.attr('href') || '';
      if (!title || !/\/career\//i.test(href) || !/2026|26(?:\D|$)/i.test(`${title} ${href}`)) return;
      if (!/recruit|advert|apprentice|walk.?in|engagement|shortlist|selected|result|test|interview|corrigendum|addendum|extension/i.test(title)) return;
      const url = new URL(href, src.url).href;
      const kind = /selected|shortlist|result/i.test(title) ? 'result' : /test|interview|schedule/i.test(title) ? 'notice' : /corrigendum|addendum|extension|cancellation/i.test(title) ? 'notice' : 'job';
      items.push({ title, url, apply: src.apply, kind, date: findDate(a.closest('div,li,tr,section').text()) });
    });
    return [...new Map(items.map(item => [item.url, item])).values()].slice(0, src.limit || 100);
  },
  async cochinCareers(src) {
    const $ = load(await fetchText(src.url, { timeout: 90000 }));
    const items = [];
    $('a[href*="/uploads/career/"]').each((_, anchor) => {
      const a = $(anchor);
      const title = a.text().replace(/\s+/g, ' ').trim();
      if (!title || /user manual|FAQ|format|scheme/i.test(title)) return;
      if (!/vacanc|recruit|selection|result|shortlist|schedule|corrigendum|extension|apprentice|executive|trainee/i.test(title)) return;
      const url = new URL(a.attr('href'), src.url).href;
      const kind = /selected|shortlist|result/i.test(title) ? 'result' : /schedule|corrigendum|extension|circular/i.test(title) ? 'notice' : 'job';
      items.push({ title, url, apply: src.apply, kind, date: findDate(a.closest('tr,li,div,section').text()) });
    });
    return [...new Map(items.map(item => [item.url, item])).values()].slice(0, src.limit || 100);
  },
  jio: scrapeJio,
  adani: scrapeAdani,
  ntpc: scrapeNtpc,
  // Rajya ke rozgar portals (scraper/exchanges.js)
  jharniyojan, wbbank: wbEmploymentBank, tnfair: tnJobFairs, hrex, punjab: punjabRozgar, hpEmployment, hppscAdvertisements, ndmcVacancies, negdCareers,

  async ncsFairs() {
    const end = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
    const api = `https://api.ncs.gov.in/api/v1/job-fairs?startDateFrom=${today}&startDateTo=${end}&page=0&size=100`;
    const encrypted = (await fetchText(api)).trim();
    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      Buffer.from('NcsSecureKey2024NcsSecureKey2024'),
      Buffer.from('NcsInitVector123'),
    );
    const decoded = decipher.update(encrypted, 'base64', 'utf8') + decipher.final('utf8');
    const payload = JSON.parse(decoded);
    if (payload.status !== 'SUCCESS' || !Array.isArray(payload.data?.content)) {
      throw new Error(`NCS job-fair API returned ${payload.status || 'an invalid response'}`);
    }
    return payload.data.content.map(fair => ({
      title: fair.fairName?.trim() || 'NCS Job Fair',
      kind: 'fair',
      // NCS detail routes return HTTP 404 when opened directly; the public list is
      // the stable shareable page where candidates can find and register for fairs.
      url: 'https://ncs.gov.in/job-fair-list',
      apply: 'https://ncs.gov.in/job-fair-list',
      date: fair.startDate?.slice(0, 10) || null,
      lastDate: fair.endDate?.slice(0, 10) || null,
      state: fair.state || null,
      district: fair.district || null,
      location: [fair.venue, fair.district, fair.state].filter(Boolean).join(', '),
      venue: fair.venue || null,
      vacancies: fair.jobCount || null,
      company: fair.organizationCount ? `${fair.organizationCount} participating organisation${fair.organizationCount === 1 ? '' : 's'}` : null,
      desc: [fair.description?.trim(), `NCS event ID: ${fair.eventId}`].filter(Boolean).join(' · '),
    }));
  },

  async html(src) {
    const html = await fetchText(src.url, { timeout: src.timeout || 30000 });
    const rows = extractLinks(html, src);
    if (src.requireListings && !rows.length) throw new Error('Public career page contains no parseable recruitment notices');
    return rows.map(x => ({ ...x, kind: src.kind || classify(x.title) }));
  },

  // IDBI keeps each recruitment heading in an accordion and labels the useful
  // links only as "Detailed Advertisement" / "Apply Online". Pair those links
  // with their accordion heading so cards contain a real vacancy title.
  async idbiCareers(src) {
    const html = await fetchText(src.url, { timeout: 45000 });
    const $ = load(html);
    const rows = [];
    $('.card-body').each((_, body) => {
      const box = $(body);
      const heading = box.prev().text().replace(/\s+/g, ' ').replace(/\s*\(New\)\s*$/i, '').trim();
      const notice = box.find('a[href]').filter((__, a) => /detailed advertisement/i.test($(a).text())).first();
      if (heading.length < 20 || !notice.length) return;
      let url;
      try { url = new URL(notice.attr('href'), src.url).href; } catch { return; }
      const applyLink = box.find('a[href]').filter((__, a) => /apply online|reprint.*application/i.test($(a).text())).first();
      let apply = null;
      if (applyLink.length) {
        try { apply = new URL(applyLink.attr('href'), src.url).href; } catch {}
      }
      rows.push({ title: heading, url, apply, isPdf: /\.pdf(?:\?|$)/i.test(url), date: findDate(heading), kind: 'job' });
    });
    return rows.slice(0, src.limit || 40);
  },

  // PNB uses ASP.NET postbacks for its PDF attachments, so there is no stable
  // public PDF URL to expose. Parse each official recruitment block and link
  // to the canonical listing with a stable fragment; dates remain source data.
  async pnbRecruitments(src) {
    const html = await fetchText(src.url, { timeout: 45000 });
    const $ = load(html);
    const rows = [];
    $('[id*="rptGrid_lblName_"]').each((_, label) => {
      const node = $(label);
      const match = (node.attr('id') || '').match(/lblName_(\d+)$/);
      const title = node.text().replace(/\s+/g, ' ').trim();
      if (!match || title.length < 20) return;
      const index = match[1];
      const attachments = $(`#ContentPlaceHolder1_rptGrid_lbtnrTitle1_${index}`);
      const blockText = attachments.text().replace(/\s+/g, ' ');
      const endText = (blockText.match(/End Date\s*-:\s*([^F]{4,35})/i) || [])[1] || '';
      const publishText = $(`#ContentPlaceHolder1_rptGrid_Label4_${index}`).text();
      rows.push({
        title,
        url: `${src.url}#recruitment-${index}`,
        apply: src.url,
        date: findDate(publishText),
        lastDate: findDate(endText),
        kind: 'job',
      });
    });
    return rows.slice(0, src.limit || 40);
  },

  // Workline exposes the bank's current openings through the same public JSON
  // service used by its career page. This avoids scraping the empty JS shell.
  async workline(src) {
    const payload = await postJSON(
      src.url,
      { JDFileName: '', OrgCode: '', KeyName: '', Type: 'D', StateCode: '' },
      { timeout: 45000 },
    );
    const jobs = JSON.parse(payload?.d?.obj1 || '[]');
    return jobs.map(job => {
      const location = [job.City_Name, job.State_Name].filter(Boolean).join(', ');
      const url = `https://app1100.workline.hr/CandidatePortal/${job.TrackToken}/${encodeURIComponent(job.SearchKeyWord || job.Position_Name)}`;
      return {
        title: `${job.Position_Name} — ${job.Req_No}`,
        url,
        apply: url,
        kind: 'job',
        date: findDate(job.PublishDate || ''),
        location,
        state: job.State_Name || stateFromLocation(location),
        team: job.FunName || job.Field1 || null,
        exp: job.Experience || null,
        company: job.Company_Name || null,
      };
    }).slice(0, src.limit || 100);
  },

  // HAL's public career page is an Angular shell. Its own WordPress API exposes
  // the current list and stable official PDF files used by the detail screen.
  async halCareers(src) {
    const listing = await postJSON(src.url, {}, { timeout: 45000 });
    const rows = await Promise.all((listing.career || []).slice(0, src.limit || 60).map(async item => {
      const form = new FormData();
      form.append('id', item.id);
      const response = await fetch('https://hal-india.co.in/backend/wp-json/hal/v1/career_detail', {
        method: 'POST', body: form, signal: AbortSignal.timeout(45000), redirect: 'follow',
      });
      if (!response.ok) throw new Error(`HAL career detail ${item.id}: HTTP ${response.status}`);
      const detail = (await response.json()).career?.[0] || item;
      const file = detail.file?.file?.[0]?.filename;
      const url = file || detail.job_url || `${src.site}#career-${item.id}`;
      return {
        title: detail.title || item.title,
        url,
        apply: detail.job_url && !/\/career\/?$/i.test(detail.job_url) ? detail.job_url : src.apply,
        isPdf: /\.pdf(?:\?|$)/i.test(url),
        kind: classify(detail.title || item.title),
        date: findDate(detail.floated_date || item.floated_date || ''),
        lastDate: findDate(detail.activeupto || item.activeupto || ''),
        location: detail.division || item.division || null,
        desc: detail.description || null,
      };
    }));
    return rows;
  },

  // Zonal railway sites: /offerings/vacancies par sirf cards hote hain ("News & Recruitment
  // Info", "Recruitment Results"); asli notice table har card ke /preview/<n> page par hai.
  async railZone(src) {
    const html = await fetchText(src.url, { timeout: src.timeout || 45000 });
    const $ = load(html);
    const pages = [...new Set($('a[href*="/preview/"]').map((_, a) => {
      try { return new URL($(a).attr('href'), src.url).href; } catch { return null; }
    }).get().filter(Boolean))].slice(0, 8);
    const cfg = { ...src, scope: undefined, titleSel: undefined, lastDateFromRow: true };
    const lists = pages.length
      ? await Promise.all(pages.map(async url => extractLinks(await fetchText(url, { timeout: src.timeout || 45000 }), { ...cfg, url })))
      : [extractLinks(html, cfg)];
    const seen = new Set();
    return lists.flat().filter(x => !seen.has(x.url + x.title) && seen.add(x.url + x.title))
      .slice(0, src.limit || 50).map(x => ({ ...x, kind: src.kind || classify(x.title) }));
  },

  async htmlPages(src) {
    const rows = await Promise.all(src.urls.map(async url => {
      const html = await fetchText(url, { timeout: src.timeout || 30000 });
      return extractLinks(html, { ...src, url });
    }));
    const seen = new Set();
    return rows.flat().filter(x => {
      if (!src.dedupeTitle) return true;
      const key = x.title.toLowerCase().replace(/^\d+\s+/, '').replace(/\b\d{1,2}[./-]\d{1,2}[./-]20\d{2}\b/g, '').replace(/\([\d.]+\s*[kmg]b\)/g, '').replace(/\breg(?:arding)?\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
      if (seen.has(key)) return false;
      seen.add(key); return true;
    }).map(x => ({ ...x, kind: src.kind || classify(x.title) }));
  },

  // RSS feed (jaise PIB) — sirf filter se match karne wali khabrein
  async rss(src) {
    const xml = await fetchText(src.url, { timeout: src.timeout || 30000, userAgent: src.userAgent });
    const pick = (b, tag) => (b.match(new RegExp('<' + tag + '>\\s*(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?\\s*</' + tag + '>')) || [])[1]?.trim() || '';
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1])
      .map(b => ({ title: pick(b, 'title').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'"), url: pick(b, 'link'), date: (() => { const d = new Date(pick(b, 'pubDate')); return isNaN(d) ? null : d.toISOString().slice(0, 10); })() }))
      .filter(x => x.title && x.url && (!src.filter || src.filter.test(x.title)))
      .map(x => ({ ...x, kind: src.kind || classify(x.title) }));
  },

  async ssc() {
    const api = 'https://ssc.gov.in/api/general-website/portal/notice-boards?page=1&limit=40&contentType=notice-boards&order=DESC&isAttachment=true&language=english&attributes=id,headline,examId,contentType,redirectUrl,startDate,endDate,language,createdAt';
    const j = await fetchJSON(api);
    return (j.data || []).map(n => {
      const att = (n.attachments || [])[0];
      const url = att ? 'https://ssc.gov.in/api/attachment/' + att.path.replace(/\\/g, '/').split('/').map(encodeURIComponent).join('/')
                      : (n.redirectUrl || 'https://ssc.gov.in');
      const title = sscHeadline(n.headline);
      return { title, url, isPdf: !!att, kind: sscAttachmentKind(title, att?.path), date: n.createdAt?.slice(0, 10), lastDate: n.endDate || null };
    });
  },

  async lever(src) {
    // Large Lever boards can exceed the default timeout even though the API is
    // healthy. Allow the response to finish so live jobs do not silently fall
    // back to an older cached snapshot.
    const list = await fetchJSON(`https://api.lever.co/v0/postings/${src.board}?mode=json`, { timeout: src.timeout || 90000 });
    return list.filter(p => isIndia(p.categories?.location || '') || isIndia((p.categories?.allLocations || []).join(' ')))
      .map(p => {
        const loc = p.categories?.location || '';
        return { title: p.text, url: p.hostedUrl, apply: p.applyUrl || p.hostedUrl, kind: 'job', date: new Date(p.createdAt).toISOString().slice(0, 10),
          location: loc, state: stateFromLocation(loc), team: p.categories?.team || p.categories?.department || '' };
      });
  },

  async greenhouse(src) {
    const j = await fetchJSON(`https://boards-api.greenhouse.io/v1/boards/${src.board}/jobs`);
    return (j.jobs || []).filter(p => isIndia(p.location?.name || ''))
      .map(p => ({ title: p.title, url: p.absolute_url, apply: p.absolute_url, kind: 'job',
        date: (p.first_published || p.updated_at || '').slice(0, 10) || null, location: p.location?.name || '', state: stateFromLocation(p.location?.name || '') }));
  },

  // SmartRecruiters public postings API (Swiggy, Bosch, Freshworks...) — state code bhi deta hai
  async smartrecruiters(src) {
    const all = [];
    for (let off = 0; off < (src.max || 300); off += 100) {
      const j = await fetchJSON(`https://api.smartrecruiters.com/v1/companies/${src.board}/postings?country=in&limit=100&offset=${off}`);
      all.push(...(j.content || []));
      if ((j.content || []).length < 100) break;
    }
    return all.map(p => {
      const l = p.location || {};
      const loc = [l.city, l.region].filter(Boolean).join(', ');
      const url = `https://jobs.smartrecruiters.com/${p.company?.identifier || src.board}/${p.id}`;
      return { title: p.name, url, apply: url, kind: 'job', date: (p.releasedDate || '').slice(0, 10) || null,
        location: l.remote ? `${loc} (Remote)` : loc, state: stateFromLocation(l.city || '', l.region), team: p.function?.label || p.department?.label || '' };
    });
  },

  async amazon(src) {
    const all = [];
    for (let off = 0; off < (src.max || 300); off += 100) {
      const j = await fetchJSON(`https://www.amazon.jobs/en/search.json?normalized_country_code%5B%5D=IND&result_limit=100&sort=recent&offset=${off}`, { timeout: 90000 });
      all.push(...(j.jobs || []));
      if ((j.jobs || []).length < 100) break;
    }
    return all.filter(p => p.country_code === 'IND').map(p => {
      const loc = (p.city || '') + (p.state ? ', ' + p.state : '');
      return { title: p.title, url: 'https://www.amazon.jobs' + p.job_path, apply: 'https://www.amazon.jobs' + p.job_path, kind: 'job',
        date: findDate(p.posted_date), location: p.normalized_location || loc, state: stateFromLocation(p.city || '', p.state), team: p.job_category || '' };
    });
  },
};


// ---------------- Chalao ----------------
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { items: [] };
const prevById = new Map(prev.items.map(i => [i.id, i]));
// Keep bookmarks when replacing UPSC's shared portal links with the actual PDFs.
const upscIds = new Map();
for (const item of prev.items) {
  if (item.source !== 'upsc') continue;
  const number = item.title.match(/^Advertisement No\. - \d+ - \d{4}/)?.[0];
  if (number) upscIds.set(number, upscIds.has(number) ? null : item.id);
}
const sources = only.length ? SOURCES.filter(s => only.includes(s.id)) : SOURCES;
const SRC = new Map(SOURCES.map(s => [s.id, s]));
const unknownSources = only.filter(id => id !== 'flights' && !SRC.has(id));
if (unknownSources.length) throw new Error(`Unknown source IDs: ${unknownSources.join(', ')}`);

const status = [];
const fresh = [];
await runSourceBatch(sources, async src => {
  const t0 = Date.now();
  try {
    let raw = await PARSERS[src.type](src);
    if (['successFactors','successFactorsApi'].includes(src.type) && raw.length) {
      const checks = await verifyDetails(raw, src);
      raw = checks.filter(check => check.status === 'active').map(check => check.row);
      const counts = {};
      for (const {status} of checks) counts[status] = (counts[status] || 0) + 1;
      console.log('Detail checks', src.id, counts);
      if (!raw.length && checks.some(c => c.status !== 'closed')) throw new Error('No verifiable job detail pages');
    }
    const sourceItems = [];
    const seen = new Set();
    for (const r of raw) {
      if (src.id === "railway-board") Object.assign(r, railwayVacancy(r));
      const priorId = src.id === 'upsc' && upscIds.get(r.title);
      const id = priorId || hash(src.id + '|' + r.url + '|' + r.title);
      if (seen.has(id)) continue; seen.add(id);
      const old = prevById.get(id);
      const place = placeOf(src, r);
      sourceItems.push({
        // Parser khud level/state bata sakta hai (jaise HREX mein kendra + rajya dono jobs)
        id, source: src.id, level: place.level, dept: src.dept,
        state: place.state, states: place.states,
        kind: r.kind, title: r.title, url: r.url, isPdf: !!r.isPdf || /\.pdf(?:[?#]|$)/i.test(r.url) || undefined,
        // Agar notice ka link khud online form / registration portal hai, wahi "Apply" link banega
        apply: r.apply || (!r.isPdf && /ibpsreg|apply|registration|onlineform|online-application|recruitment\.|hryssc|mponline|ojas|apscrecruitment|pscwbapplication|\/login/i.test(r.url) ? r.url : null) || src.apply || null,
        date: listingDate(r.date), lastDate: listingDate(r.lastDate),
        location: r.location || null, team: r.team || null,
        // Poori jaankari (jahan source deta hai)
        district: r.district || inferDistrict(place.state, r.location, r.title), company: r.company || null, vacancies: r.vacancies || null, salary: r.salary || null,
        exp: r.exp ?? null, qual: r.qual || null, maxAge: r.maxAge || null, minAge: r.minAge || null, desc: r.desc || null, venue: r.venue || null, pdf: r.pdf || null,
        // Private job jiski location "India"/remote/kai shehar ho — wo har state mein dikhegi
        panIndia: src.level === 'private' && !r.state && (!r.location || /^\s*india\s*$|remote|virtual|multiple|anywhere|pan.?india/i.test(r.location)) || undefined,
        agePreference: r.agePreference || null,
        firstSeen: old?.firstSeen || today, lastSeen: today,
      });
    }
    fresh.push(...sourceItems);
    const checkedAt = new Date().toISOString();
    status.push({ id: src.id, ok: true, count: seen.size, ms: Date.now() - t0, checkedAt, lastSuccess: checkedAt });
    console.log(`✔ ${src.id.padEnd(14)} ${String(seen.size).padStart(4)} items`);
  } catch (e) {
    const prior = prev.sources?.find(s => s.id === src.id);
    status.push({ id: src.id, ok: false, error: String(e.message).slice(0, 200),
      checkedAt: new Date().toISOString(), lastSuccess: prior?.lastSuccess });
    console.log(`✘ ${src.id.padEnd(14)} ${e.message.slice(0, 120)}`);
  }
});

// ---------------- Safai: expired / band / purani jobs hatao ----------------
const freshIds = new Set(fresh.map(i => i.id));
const removed = { expired: 0, closed: 0, old: 0, gone: 0, refreshed: 0, cap: 0 };
// Jo source is run mein safalta se non-empty mila, uski current listing hi sach hai:
// purane missing records ko carry karke stale/duplicate cards mat rakho. Zero-result
// source ko preserve karte hain, kyunki kabhi-kabhi official page temporary blank hota hai.
// clearOnEmpty sirf un official listings ke liye hai jahan blank ka matlab sach mein
// koi current vacancy nahi hai (aur purana/junk card carry nahi hona chahiye).
const attempted = new Set(status.map(s => s.id));
const checks = new Map([...(prev.sources || []), ...status].map(s => [s.id, s]));
removed.unverified = 0;
const refreshed = new Set(status.filter(s => s.ok && (s.count > 0 || SRC.get(s.id)?.clearOnEmpty)).map(s => s.id));
const carried = prev.items.filter(i => {
  if (freshIds.has(i.id) || !SRC.has(i.source)) return false;
  if (i.kind === 'job' && (attempted.has(i.source) || !(Date.parse(i.checkedAt) >= Date.now()-86400000))) { removed.unverified++; return false; }
  if (refreshed.has(i.source)) { removed.refreshed++; return false; }
  return true;
});
// Kai sources antim tithi alag column mein nahi dete, title mein likhte hain
// ("portal open from X to Y", "walk-in interview on Y"). Wahan se lastDate bharo
// taaki tareekh nikalte hi card apne aap hat jaaye.
const withTitleDates = it => {
  if (it.lastDate) return it;
  const { deadline, event, latest } = titleDeadline(it.title);
  const last = [deadline, event].filter(Boolean).sort().at(-1);
  if (last) return { ...it, lastDate: last };
  // Bina date wale card ki title mein sirf saal-bhar purani tareekhein = purani suchna
  if (!it.date && latest && latest < daysAgo(365)) return { ...it, date: latest };
  return it;
};
const WALKIN = /walk[\s-]*in/i;
const keep = it => {
  // 1) Antim tithi nikal gayi
  if (hasExpired(it, today)) { removed.expired++; return false; }
  if (attempted.has(it.source) && publicationIssue(it, checks.get(it.source), today)) { removed.unverified++; return false; }
  // Walk-in bina tareekh ke: notice ke 30 din baad interview ho chuka hota hai
  if (!it.lastDate && WALKIN.test(it.title) && (it.date || it.firstSeen) < daysAgo(30)) { removed.expired++; return false; }
  // Galat table column ko closing date samajhkar 2029 jaisi stale cards ko
  // saalon tak open mat rakho. Genuine current recruitments ka window 2 saal
  // se chhota hota hai; longer values source parsing errors hain.
  if (it.lastDate && it.lastDate > daysAhead(730)) { removed.old++; return false; }
  const missing = attempted.has(it.source) && !freshIds.has(it.id) && it.lastSeen !== today;
  // 2) Private job ab company ki site par nahi hai = band ho gayi
  if (it.level === 'private') {
    if (!it.lastDate && (it.date || it.firstSeen) < daysAgo(30)) { removed.old++; return false; }
    if (missing && it.lastSeen < daysAgo(RULES.privateMissingDays)) { removed.closed++; return false; }
    return true;
  }
  // 3) Sarkari suchna bahut purani
  const d = it.date || it.firstSeen;
  // Future closing date di ho to publish date purani hone par bhi vacancy current hai.
  if ((!it.lastDate && d < daysAgo(RULES.maxAgeDays[it.kind] ?? 60)) || (it.kind === 'job' && d < daysAgo(730))) { removed.old++; return false; }
  // 4) Sarkari site se kaafi din pehle hat chuki
  if (missing && it.lastSeen < daysAgo(RULES.govtMissingDays)) { removed.gone++; return false; }
  return true;
};
let items = [...fresh, ...carried].map(withTitleDates).filter(keep);

// Dikhne wala title saaf karo (ID raw title se bani rehti hai, isliye links nahi tootte)
// aur "application format" jaisi attachments hatao.
items = items.map(it => ({ ...it, title: displayTitle(it.title) || it.title }))
  .filter(it => !isAttachmentOnly(it.title));

items = dedupeListings(items, SRC);

// Public cards must never retain a source page's accidental localhost URL or
// an insecure HTTP variant. Invalid primary destinations are removed instead
// of exposing a broken/misleading action to users.
items = items.map(i => ({
  ...i,
  url: securePublicUrl(i.url),
  apply: securePublicUrl(i.apply),
  pdf: securePublicUrl(i.pdf),
})).filter(i => i.url);

// Ek hi listing page ka URL kai alag notices share karte hain (NDMC, NCS fair waghera).
// Aise har card ko apna link dene ke liye URL ke aage title ka chhota hash jodte hain;
// PDF links ko chhoote nahi.
const urlCount = new Map();
for (const i of items) urlCount.set(i.url, (urlCount.get(i.url) || 0) + 1);
for (const i of items) {
  if (urlCount.get(i.url) > 1 && !i.isPdf && !/\.pdf(\?|$)/i.test(i.url)) {
    const h = crypto.createHash('sha1').update(i.title).digest('hex').slice(0, 8);
    i.url = i.url.split('#')[0] + '#n-' + h;
  }
}

// Action tabs mein sirf wahi record rakho jo sach mein us action tak le jaye.
// Generic navigation/notification pages ko Admit Card / Result / Answer Key
// bolna misleading hai.
const actionRecord = it => {
  const title = String(it.title || '');
  const url = String(it.url || '');
  if (it.kind === 'admit') {
    const named = /admit card|e-?admit|hall ticket|admission cert|call letter/i.test(title);
    const direct = it.isPdf || /admit|hall.?ticket|download.*document|inptprmtr=ac|candidate.?login/i.test(url);
    return named && direct;
  }
  if (it.kind === 'result') {
    const named = /\bresult\b|merit list|selection list|selected candidates|candidates? selected|marks(?:heet)?|score.?card|final selection|shortlisted/i.test(title);
    const direct = it.isPdf || /result|merit|marks|score|selection|selected|allocation-of-region|downloader/i.test(url);
    return named && direct;
  }
  if (it.kind === 'answerkey') {
    const named = /answer ?key|response sheet|omr/i.test(title);
    const direct = it.isPdf || /answer.?key|answerkey|response.?sheet|omr|challenge|downloader/i.test(url);
    return named && direct;
  }
  return true;
};
let movedToNotices = 0;
for (const item of items) {
  if (item.kind === 'job' && isRecruitmentUpdate(item.title)) {
    item.kind = 'notice';
    item.apply = null;
    movedToNotices++;
  }
}
items = items.filter(actionRecord);

// 5) Har source se sirf sabse naye N items
const sortKey = i => i.date || i.firstSeen;
items.sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
const perSrc = {};
items = items.filter(i => { perSrc[i.source] = (perSrc[i.source] || 0) + 1; if (perSrc[i.source] > (SRC.get(i.source).max || RULES.maxPerSource)) { removed.cap++; return false; } return true; });

if (dryRun) {
  const previousIds = new Set(prev.items.map(item => item.id));
  const proposedIds = new Set(items.map(item => item.id));
  console.log(JSON.stringify({
    before: prev.items.length, proposed: items.length,
    added: items.filter(item => !previousIds.has(item.id)).length,
    removed: prev.items.filter(item => !proposedIds.has(item.id)).length,
    movedToNotices, removals: removed,
    sources: status.map(({ id, ok, count }) => ({ id, ok, count })),
    excludedStages: ['PDF enrichment', 'SEO generation', 'travel and admissions refresh'],
  }, null, 2));
  if (status.some(source => !source.ok)) process.exitCode = 1;
}

// Notification PDF se poori jaankari (pad, tareekh, umar, fees, yogyata, vetan) — cache ke saath
if (!dryRun) {
try { await enrichWithPdf(items); } catch (e) { console.log('✘ pdf', e.message); }
// A closing date discovered in a PDF must also pass the publication cutoff.
items = items.filter(item => {
  if (!hasExpired(item, today)) return true;
  removed.expired++;
  return false;
});

items.forEach(applyOfficialCorrections);
await matchApplications(items.filter(i => attempted.has(i.source)));
const candidates = reviewCandidates(items.filter(i => attempted.has(i.source)), SRC);
for (const item of items) {
  if (item.kind === 'job' || !attempted.has(item.source)) continue;
  if (item.source === 'esic') item.url = item.url.replace('https://www.esic.gov.in/', 'https://esic.gov.in/');
  candidates.push(item);
}
const links = await inspectLinks(candidates);
console.log('Link checks', [...links.values()].reduce((m,v) => (m[v]=(m[v]||0)+1,m),{}));
const beforeReview = items.length;
const checkedUpdates = new Set(screenUpdates(candidates,links));
items = items.filter(item => item.kind === 'job' || !attempted.has(item.source) || checkedUpdates.has(item));
// Scoped refreshes must not renew timestamps for untouched sources.
const reviewed = new Set(reviewedRecords(items.filter(i => attempted.has(i.source)), SRC, links, new Date().toISOString()));
items = items.filter(i => (!attempted.has(i.source) || reviewed.has(i)) && hasOpeningEvidence(i,SRC.get(i.source)));
removed.unverified += beforeReview - items.length;

// Har item ki field category (medical, engineering, teaching...) — har run par dobara, taaki niyam badlein to sab par lagu ho
normalizeRailwayJobs(items);
for (const i of items) { i.cat = categorize(i); i.tags = tagItem(i); if (i.kind === "job" && i.level !== "private" && i.pdfInfo?.deputation) i.tags.push("deputation"); if (!i.tags.length) delete i.tags; }

// Khaali fields hata do (file chhoti rahe)
items = items.map(i => Object.fromEntries(Object.entries(i).filter(([, v]) => v !== null && v !== undefined && v !== '')));

const prevStatus = new Map((prev.sources || []).map(s => [s.id, s]));
for (const s of status) prevStatus.set(s.id, s);
for (const id of prevStatus.keys()) if (!SRC.has(id)) prevStatus.delete(id);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
const out = {
  updatedAt: new Date().toISOString(), firstRun: prev.firstRun || today,
  sources: [...prevStatus.values()],
  orgs: Object.fromEntries(SOURCES.map(s => [s.id, { org: s.org, site: s.site, level: s.level, state: s.state || null }])),
  // UI mein state/district/sector/field breakdown isi canonical snapshot se banta hai.
  summary: { scope: 'job', total: items.filter(i => i.kind === 'job').length, govt: items.filter(i => i.kind === 'job' && i.level !== 'private').length, private: items.filter(i => i.kind === 'job' && i.level === 'private').length },
  items,
};
fs.writeFileSync(OUT, JSON.stringify(out)); // minified — website jaldi load ho

const by = k => items.reduce((m, i) => (m[i[k]] = (m[i[k]] || 0) + 1, m), {});
console.log(`\nKul ${items.length} items →`, by('kind'), by('level'));
console.log('Hataye gaye:', removed);
console.log(`Saved: ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);

// Google ke liye state/category pages + sitemap.xml
buildSeo(out);

// Flights (OpenSky) — sirf poore run mein, ya `node scraper/run.js flights` se
if (!only.length || only.includes('flights')) {
  try { await scrapeFlights(); } catch (e) { console.log('✘ flights', e.message); }
  try { await scrapeAffairs(); } catch (e) { console.log('✘ affairs', e.message); }
  try { await scrapeAdmissions(); } catch (e) { console.log('✘ admissions', e.message); }
}
}
