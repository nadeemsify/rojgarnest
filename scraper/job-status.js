import { load } from 'cheerio';
import { lookup } from 'node:dns/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const runFile = promisify(execFile);

// Match the employer's exact circular to the application page. A registration
// site can stay online after one of its recruitment windows closes.
const forms = new Map([
  ['https://ippbonline.bank.in/documents/20133/133019/1796453898725.pdf',
    ['https://ibpsreg.ibps.in/ippbcsenov26/', /Cyber Security Experts/i, /25\/12\/2026/]],
  ['https://www.nhpcindia.com/assests/pzi_public/job/details_1795520940_9576.pdf',
    ['https://intranet.nhpc.in/recruitapp2026/', /Talent Acquisition\/07\/2026/i, /TE\(CIVIL\/ELECT\/MECH\)/i]],
  ['https://www.nhpcindia.com/assests/pzi_public/job/details_1797243920_8498.pdf',
    ['https://intranet.nhpc.in/recruitapp/', /Engagement of Apprentices/i, /06\/2026/]]
]);
export async function matchApplications(items, request = fetch) {
  for (const item of items) {
    if (item.kind !== 'job' || !forms.has(item.url)) continue;
    const [url,role,ref] = forms.get(item.url);
    delete item.apply;
    try {
      const response = await request(url, { redirect:'manual', signal:AbortSignal.timeout(12000) });
      if (!response.ok) { await response.body?.cancel(); continue; }
      const $ = load(await response.text());
      $('script,style').remove();
      const text = $('body').text().replace(/\s+/g,' ');
      if (role.test(text) && ref.test(text) && !/registration (?:has )?closed|applications? (?:are )?closed|no longer accepting/i.test(text)) item.apply=url;
    } catch (error) { console.warn('Application unavailable', item.id, error.name); }
  }
}

const blocked = /^(?:0\.|10\.|127\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|(?:22[4-9]|23\d|24\d|25\d)\.)/;
function expiredPosting($) {
  const posts = [];
  for (const el of $('script[type="application/ld+json"]').toArray()) {
    let data;
    try { data = JSON.parse($(el).html()); }
    catch (error) { if (error instanceof SyntaxError) continue; throw error; }
    for (const item of [].concat(data?.['@graph'] || data)) {
      if (item?.['@type'] === 'JobPosting') posts.push(item);
    }
  }
  if (posts.length !== 1 || !posts[0].validThrough) return false;
  const expiry = String(posts[0].validThrough);
  if (/^\d{4}-\d{2}-\d{2}$/.test(expiry))
    return expiry < new Date(Date.now()+19800000).toISOString().slice(0,10);
  return /(?:Z|[+-]\d\d:?\d\d)$/i.test(expiry) && Date.parse(expiry) < Date.now();
}
export function extractCriteria($, row) {
  $('br,li,p,h1,h2,h3,b,strong,h4,div,tr,td').before('\n').after('\n');
  const lines = $('body').text().split('\n').map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean);
  for (const [n,line] of lines.entries()) {
    const label = line.match(/^((?:(?:minimum|basic|required|academic|education(?:al)?) )?qualifications?(?: & experience)?|education(?: requirement)?|(?:work |minimum |relevant )?experience(?: requirement)?|age (?:limit|criteria))\s*(?:[:–-]\s*(.*))?$/i);
    if (!label) continue;
    const value = (label[2] || lines[n+1] || '').replace(/^[:•-]\s*/, '');
    if (!value || value.length>220 || /(?:\bor|\band|[,/:])$|responsibilities|job description|equal opportunity|discrimination/i.test(value)) continue;
    if (/qualifications?|education/i.test(label[1]) && /\b(?:diploma|graduate|graduation|postgraduate|bachelor|master|degree|chartered accountant|ph\.?d|mba|mca|[bm]\.?\s?(?:tech|sc|pharma?|com|engg)|BE|ME|B\.E|M\.E|iti|10th|12th)\b/i.test(value)
        && !/\b(?:be|me)\b/i.test(value.replace(/^(?:BE|ME)(?=\s*[-,(\/]| in |$)/,''))) row.qual ||= value;
    if (/experience/i.test(label[1]) && /\d.{0,18}(?:years?|yrs?)\b/i.test(value)) row.exp ??= value;
    if (/^age/i.test(label[1]) && /^\d{2}\s*(?:to|[-–])\s*\d{2} years?$/i.test(value)) {
      const [min,max]=value.match(/\d+/g).map(Number);
      if (min>=14 && min<max && max<100) {row.minAge ||= min; row.maxAge ||= max;}
    }
  }
}

export async function inspectLink(url, request = fetch, hops = 0, row) {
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
        return inspectLink(next.href, request, hops+1, row);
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
    if (expiredPosting($)) return 'closed';
    $('script,style,template,noscript').remove();
    const text=$.root().text().replace(/\s+/g,' ').trim();
    if (/\b(?:job|position|vacancy|posting|opening|role)\b.{0,36}\b(?:has been filled|is filled|is closed|has expired|no longer|is unavailable|not found)|no longer accepting applications|applications? (?:are |have )?(?:closed|ended)|this (?:job|position) (?:is )?no longer available|this vacancy has been withdrawn|page not found|access denied|verify you are human|sorry, this job/i.test(text)) return 'closed';
    if (/\.pdf$/i.test(u.pathname)) return 'invalid-pdf';
    if (row?.level === 'private') extractCriteria($, row);
    return text.length>25 ? 'html' : 'shell';
  } catch (e) {
    // BEL's official server omits an intermediate CA in some TLS handshakes.
    // System curl can validate it through the OS trust store. Never disable TLS verification.
    if (request === fetch && /^(?:www\.)?bel-india\.in$/i.test(new URL(url).hostname) && /\.pdf$/i.test(new URL(url).pathname)) {
      try {
        const { stdout } = await runFile('curl', [
          '--proto', '=https', '--proto-redir', '=https', '-fsSL', '--range', '0-4',
          '--max-time', '15', '--max-filesize', '1048576', '--', url,
        ], { maxBuffer: 1048576 });
        if (stdout.startsWith('%PDF-')) return 'pdf';
      } catch { /* A failed TLS-checked probe remains unreachable. */ }
    }
    return e.name==='TimeoutError'?'timeout':'unreachable';
  }
}

export async function inspectLinks(rows) {
  const groups=new Map(), results=new Map(), details=new Map();
  for (const row of rows) {
    if (URL.canParse(row.url) && !new URL(row.url).hash) details.set(new URL(row.url).href,row);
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
          const url=urls.shift(), verdict=await inspectLink(url,fetch,0,details.get(url));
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

export function screenUpdates(items, links) {
  const check = url => URL.canParse(url) && links.get(new URL(url).href.split('#')[0]);
  return items.filter(i => {
    if (i.kind === 'job') return true;
    const type = check(i.url);
    if (type !== 'pdf' && (type !== 'html' || i.isPdf)) return false;
    if (type === 'pdf') i.isPdf = true;
    if (i.apply && (check(i.apply) !== 'html' || (i.kind === 'admit' && i.isPdf))) delete i.apply;
    if (i.pdf && check(i.pdf) !== 'pdf') delete i.pdf;
    return true;
  });
}

const isSF = s => ['successFactors','successFactorsApi'].includes(s?.type);
const activeFeeds = new Set(['successFactors','successFactorsApi','smartrecruiters','adani','jio','amazon','greenhouse','lever','workline']);
export function hasOpeningEvidence(i, src) {
  if (i.kind !== 'job') return true;
  if (!i.lastDate && !(i.level === 'private' && activeFeeds.has(src?.type))) return false;
  if (/NCSPortalVacancyIntegration|#recruitment-\d+$/i.test(i.url)) return false;
  return true;
}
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
    if (!hasOpeningEvidence(i,src) || updateOnly.test(i.title)) {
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
          ['email','offline','walkin'].includes(i.pdfInfo?.mode) ||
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
  if (expiredPosting($)) return 'closed';
  $('script,style,template,noscript').remove();
  $('div,p,h1,h2,button,a,br').before(' ').after(' ');
  const text = $('body').text().replace(/\s+/g, ' ');
  if (/\b(?:job|vacancy|position|posting|requisition|role|opening)\b.{0,45}\b(?:filled|closed|expired|no longer|unavailable|not available|removed|not found)|no longer accepting applications|applications (?:are |have )?closed/i.test(text)) return 'closed';
  const clean = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  if (!clean(title) || !clean($('h1').text() + ' ' + $('title').text()).includes(clean(title))) return 'unmatched';
  if (!$('.jobdescription,[itemprop="description"],.job-description,[data-careersite-propertyid="description"]').text().trim()
      && !/job description.{0,80}role purpose/i.test(text)) return 'no-description';
  if (!/\bapply (?:now|for this job|online)\b/i.test(text)) return 'no-application';
  const stamp = $('[data-careersite-propertyid="date"]').first().text().trim();
  const us = $('.joblayouttoken-label').filter((_,el)=>/^Posting Start Date:/i.test($(el).text().trim())).next('[lang="en-US"]').first().text().trim();
  const m = us.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  const candidate = m ? [m[3].length===2?'20'+m[3]:m[3],m[1].padStart(2,'0'),m[2].padStart(2,'0')].join('-')
    : /^\d{1,2} [A-Za-z]{3} \d{4}$/.test(stamp) && Number.isFinite(Date.parse(stamp+' UTC')) ? new Date(stamp+' UTC').toISOString().slice(0,10) : '';
  if (candidate && Number.isFinite(Date.parse(candidate)) && new Date(candidate).toISOString().startsWith(candidate)) row.date=candidate;
  extractCriteria($, row);
  return 'active';
}

export function publicationIssue(item, source, today) {
  if (item.kind !== 'job') return '';
  if (!source?.ok || !source.count || item.lastSeen !== today) return 'unconfirmed-source';
  if (!item.title?.trim() || !/^https:\/\/[^/]+\/.+/i.test(item.url)) return 'missing-detail';
  if (item.lastDate && (item.lastDate < today || !/^\d{4}-\d\d-\d\d$/.test(item.lastDate))) return 'expired';
  if (item.date && item.date > today) return 'future';
  if (item.level === 'private' && !item.lastDate) {
    const published = Date.parse(item.date || item.firstSeen);
    if (!Number.isFinite(published) || Date.parse(today)-published > 30*86400000) return 'stale';
  }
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


// The exchange republishes this departmental exam with generic education tags.
// Match the precise notice, never other years or the public Stenographer exam.
export function applyOfficialCorrections(item) {
  if (item.url !== 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_STENO-LDC_2026.pdf') return;
  Object.assign(item, {
    title: 'SSC Grade C Stenographers Limited Departmental Competitive Examination 2026',
    company: 'Staff Selection Commission (SSC)', employerSite: 'https://ssc.gov.in/',
    date: '2026-11-17', startDate: '2026-11-17', lastDate: '2026-12-22',
    corrigendum: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Corrigendum_English_04122026.pdf',
    vacancies: 320, departmentalOnly: true,
    categories: {UR:231, SC:69, ST:20, 'PwBD (included)':11},
    postCounts: [['Central Secretariat',287],['Railway Board',8],['Armed Forces Headquarters',14],['Indian Foreign Service Branch B',8],['Election Commission',1],['Central Vigilance Commission',2]],
    qual: 'Serving staff in the specified cadres only. Check service and grade requirements in Annexure I. AFHQ qualifying service is counted on 1 July 2026.',
    selection: 'Computer-based examination (Feb–Mar 2027, Delhi NCR), stenography skill test and evaluation of service records.',
    howToApply: 'Apply through ssc.gov.in by 22 Dec 2026, 23:00. Send a printed application through the proper channel for receipt by 5 Jan 2027, 18:00 (12 Jan 2027, 18:00 for residents abroad, in Andaman & Nicobar Islands or Lakshadweep).',
    pdfInfo: { ...item.pdfInfo, mode: 'online', ref: '4/12/2026-CONF-5' }
  });
}
