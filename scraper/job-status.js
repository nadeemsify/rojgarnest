import { load } from 'cheerio';
import { lookup } from 'node:dns/promises';

const blocked = /^(?:0\.|10\.|127\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|(?:22[4-9]|23\d|24\d|25\d)\.)/;
export async function inspectLink(url, request = fetch, hops = 0) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || u.username || u.password || u.port || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname)
        || /(^|\.)freejobalert\.com$/.test(u.hostname)) return 'untrusted';
    if (request === fetch && (await lookup(u.hostname,{family:4,all:true})).some(a=>blocked.test(a.address))) return 'untrusted';
    const r = await request(url,{redirect:'manual', signal:AbortSignal.timeout(18000)});
    if ([301,302,307,308].includes(r.status) && hops < 2 && r.headers.get('location')) {
      await r.body?.cancel();
      const next = new URL(r.headers.get('location'),u);
      if (next.origin === u.origin && next.pathname.replace(/\/$/,'') === u.pathname.replace(/\/$/,'') && next.search === u.search)
        return inspectLink(next.href, request, hops+1);
      return 'redirected';
    }
    if (!r.ok) { await r.body?.cancel(); return 'http-'+r.status; }
    const reader = r.body.getReader();
    const first = await reader.read();
    if (!first.value) return 'empty';
    if (Buffer.from(first.value).subarray(0,5).toString()==='%PDF-') { await reader.cancel(); return 'pdf'; }
    const chunks=[first.value];
    let size=first.value.length;
    while (size < 3000000) {
      const part=await reader.read();
      if (part.done) break;
      chunks.push(part.value);
      size+=part.value.length;
    }
    await reader.cancel();
    const $=load(Buffer.concat(chunks).toString());
    $('script,style,template,noscript').remove();
    const text=$.root().text().replace(/\s+/g,' ').trim();
    if (/\b(?:job|position|vacancy|posting|opening|role)\b.{0,36}\b(?:has been filled|is filled|is closed|has expired|no longer|is unavailable|not found)|no longer accepting applications|page not found|access denied|verify you are human|sorry, this job/i.test(text)) return 'closed';
    if (/\.pdf$/i.test(u.pathname)) return 'invalid-pdf';
    return text.length>25 ? 'html' : 'shell';
  } catch (e) { return e.name==='TimeoutError'?'timeout':'unreachable'; }
}

export async function inspectLinks(rows) {
  const groups=new Map(), results=new Map();
  for (const row of rows) {
    for (const link of [row.url,row.apply]) {
      if (!link || !URL.canParse(link)) continue;
      const u=new URL(link);
      u.hash='';
      if (!groups.has(u.host)) groups.set(u.host,new Set());
      groups.get(u.host).add(u.href);
    }
  }
  const queue=[...groups.values()].sort((a,b)=>b.size-a.size);
  async function hostWorker() {
    while(queue.length) {
      const urls=[...queue.shift()];
      async function worker(){
        while(urls.length){
          const url=urls.shift(), verdict=await inspectLink(url);
          results.set(url,verdict);
          if(verdict==='http-429') urls.length=0;
        }
      }
      await Promise.all([worker(),worker()]);
    }
  }
  await Promise.all(Array.from({length:8},hostWorker));
  return results;
}

const isSF = s => ['successFactors','successFactorsApi'].includes(s?.type);
const updateOnly = /^(?:online interviews? for|download advertisement|result (?:of|for)|shortlist(?:ed|ing)|individual score)|\ballotted by IBPS\b/i;
export function reviewCandidates(items, sources) {
  return items.filter(i => i.kind === 'job' && !isSF(sources.get(i.source)) &&
    (i.lastDate || i.level === 'private' || (i.dept === 'education' && /^Advertisement for/i.test(i.title) && !i.isPdf)));
}

export function reviewedRecords(items, sources, links, checkedAt) {
  const status = url => url && URL.canParse(url) && links.get(new URL(url).href.split('#')[0]);
  const seen = new Set();
  return items.filter(i => {
    if (i.kind !== 'job') return true;
    const src = sources.get(i.source);
    const detail = isSF(src) ? 'active' : status(i.url);
    const apiListing = ['adani','punjab','jharniyojan'].includes(src?.type);
    if (!['active','html','pdf'].includes(detail) && !(apiListing && detail === 'shell')) return false;
    if (i.level !== 'private' && !i.lastDate || updateOnly.test(i.title)) {
      i.kind = 'notice';
      delete i.apply;
      return true;
    }
    if (i.isPdf && detail !== 'pdf') return false;
    if (detail === 'pdf') i.isPdf = true;
    // An exchange can pair a notice with an unrelated recruitment form.
    if (i.source === 'punjab' && i.level !== 'private' && i.apply &&
        URL.canParse(i.apply) && new URL(i.apply).hostname !== new URL(i.url).hostname) return false;
    if (i.apply) {
      const u = URL.canParse(i.apply) && new URL(i.apply);
      if (!u || (u.pathname === '/' && !u.search) || i.apply === src?.apply || i.apply === src?.site ||
          /\/(?:notices|careers|exam-notification|Recruitments\.aspx|candidateLogin|Site\/TempVacancyDetail|api\/v2\/files\/download)(?:\/|$)/i.test(u.pathname) && (i.level !== 'private' || i.source === 'jharniyojan') ||
          ['offline','walkin'].includes(i.pdfInfo?.mode) ||
          (i.apply !== i.url || detail !== 'active') && status(i.apply) !== 'html' && !(apiListing && i.apply === i.url && detail === 'shell')) delete i.apply;
    }
    const key = i.url + '|' + i.title.toLowerCase().replace(/^\d+\s+/,'').trim();
    if (seen.has(key)) return false;
    seen.add(key);
    if (!isSF(src) || !i.checkedAt) i.checkedAt = checkedAt;
    return true;
  });
}

export function detailStatus(html, url, finalUrl, title, row = {}) {
  const expected = new URL(url);
  const actual = new URL(finalUrl);
  if (actual.origin !== expected.origin || actual.pathname.replace(/\/$/, '') !== expected.pathname.replace(/\/$/, '')) return 'redirected';
  const $ = load(html);
  $('script,style,template,noscript').remove();
  $('div,p,h1,h2,button,a,br').before(' ').after(' ');
  const text = $('body').text().replace(/\s+/g, ' ');
  if (/\b(?:job|vacancy|position|posting|requisition|role|opening)\b.{0,45}\b(?:filled|closed|expired|no longer|unavailable|not available|removed|not found)|no longer accepting applications|applications (?:are |have )?closed/i.test(text)) return 'closed';
  const clean = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  if (!clean(title) || !clean($('h1').text() + ' ' + $('title').text()).includes(clean(title))) return 'unmatched';
  if (!$('.jobdescription,[itemprop="description"],.job-description,[data-careersite-propertyid="description"]').text().trim()
      && !/job description.{0,80}role purpose/i.test(text)) return 'no-description';
  if (!/\bapply (?:now|for this job|online)\b/i.test(text)) return 'no-application';
  $('.jobdescription h1,.jobdescription h2,.jobdescription h3,.jobdescription strong').each((_, el) => {
    const label = $(el).text().trim().replace(/:$/, '');
    const value = ($(el).nextUntil('h1,h2,h3,strong').text().trim() || $(el).parent().next().not(':has(h1,h2,h3,strong)').text()).replace(/\s+/g,' ').trim();
    if (!value || value.length > 220 || /responsibilities|industry preferred|general requirements/i.test(value)) return;
    if (/^(?:educational? )?qualifications?$/i.test(label) && /degree|diploma|graduate|master|bachelor|engineering|mba|b\.?tech|b\.?e\b|phd/i.test(value)) row.qual ||= value;
    if (/^experience$/i.test(label) && /\d.*(?:years?|yrs?)/i.test(value)) row.exp ||= value;
    if (/^age (?:limit|criteria)$/i.test(label) && /^\d{2}\s*(?:to|[-–])\s*\d{2} years?$/i.test(value)) {
      const [min,max] = value.match(/\d+/g).map(Number);
      if (min >= 14 && min < max && max < 100) { row.minAge ||= min; row.maxAge ||= max; }
    }
  });
  return 'active';
}

export function publicationIssue(item, source, today) {
  if (item.kind !== 'job') return '';
  if (!source?.ok || !source.count || item.lastSeen !== today) return 'unconfirmed-source';
  if (!item.title?.trim() || !/^https:\/\/[^/]+\/.+/i.test(item.url)) return 'missing-detail';
  if (item.lastDate && (item.lastDate < today || !/^\d{4}-\d\d-\d\d$/.test(item.lastDate))) return 'expired';
  if (item.date && item.date > today) return 'future';
  if (item.level === 'private' && /^(?:tata-steel|british-airways|emirates|oman-air|gulf-air)-careers$/.test(item.source)
      && !item.lastDate && !item.vacancies && !item.isPdf && !/\/jobs?\/[^/]+\/\d+/.test(item.url)) return 'career-directory';
  if (/\b(?:position has been filled|no longer accepting applications|applications closed|vacancy withdrawn)\b/i.test(item.title)) return 'closed';
  return '';
}

export async function verifyDetails(rows, source, request = fetch) {
  const origin = new URL(source.type === 'successFactorsApi' ? source.site : source.url).origin;
  const results = [];
  let cursor = 0;
  async function worker() {
    while (cursor < rows.length) {
      const index = cursor++;
      const row = rows[index];
      try {
        if (new URL(row.url).origin !== origin) { results[index] = 'offsite'; continue; }
        const response = await request(row.url, { redirect: 'manual', signal: AbortSignal.timeout(12000) });
        results[index] = response.ok ? detailStatus(await response.text(), row.url, response.url, row.title, row) : 'http-' + response.status;
        if (response.status === 429) { cursor = rows.length; return; }
      } catch (error) {
        results[index] = error.name === 'TimeoutError' ? 'timeout' : 'unreachable';
      }
    }
  }
  await Promise.all(Array.from({length: Math.min(rows.length, 3)}, worker));
  return rows.map((row, index) => ({row, status: results[index] || 'rate-limited'}));
}
