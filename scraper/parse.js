import { load } from 'cheerio';

export function isRecruitmentUpdate(text) {
  return /\b(?:information handout|physical measurement test|recommendation for appointment|program(?:me)? of (?:the )?(?:(?:final|main) )?written exam|extension of (?:the )?last date|corrigendum)\b/i.test(text || '');
}

// ---------- Notice ka prakar (kind) pehchanna ----------
// job = nayi bharti / vacancy, admit = admit card, result, answerkey, notice = baaki suchnayein
export function railwayVacancy(row) {
  if (!row.isPdf || !row.date || !row.lastDate || row.date >= row.lastDate ||
      !/^https:\/\/rb\.indianrailways\.gov\.in\/uploads\/directorate\/irpersonel\/Vacancy_Circular\//i.test(row.url) ||
      isRecruitmentUpdate(row.title) || /hindi version|addendum|withdraw|cancel|extension|amendment|result|shortlist/i.test(row.title)) return null;
  const m = row.title.match(/\s(\d{1,3})\s+\d{1,2}[./-]\d{1,2}[./-]\d{4}\s+\d{1,2}[./-]\d{1,2}[./-]\d{4}\s*$/);
  return m && Number(m[1]) > 0 ? {kind:'job', vacancies:Number(m[1])} : null;
}

export function classify(text) {
  const t = text.toLowerCase();
  if (isRecruitmentUpdate(t)) return 'notice';
  if (/answer ?key|key answer|उत्तर कुंजी|response sheet|submit objection|objection form|ಕೀ ಉತ್ತರ/.test(t)) return 'answerkey';
  // Padhai ki samagri: syllabus, purane question papers, exam plan
  if (/syllabus|question papers?|previous year|old question|exam plan|scheme of (the )?exam|पाठ्यक्रम|प्रश्न पत्र/.test(t)) return 'material';
  if (/\bresults?\b|merit list|waiting list|select(ion|ed) (list|candidates|panel)|candidates? selected|shortlisted|qualified candidates?|candidates? (?:who (?:have )?been )?qualified|disqualified|candidature cancelled|eligible candidates?|cut.?off|marks of|final selection|scores? of|परिणाम|चयन सूची/.test(t)) return 'result';
  // Explicit download actions win over generic phrases such as
  // "recruitment for the post" that may also appear in the same heading.
  if (/admit card|e-?admit|admission cert|call letter|hall ticket|exam city|city intimation|प्रवेश पत्र/.test(t)) return 'admit';
  // Walk-in interview / applications for vacant posts are recruitments, not
  // admit cards. Keep this before the interview/exam-action classifier.
  if (/walk.?in.?interview|applications? (?:are )?invited|vacant posts?|recruitment for (?:the )?posts?|filling up of .*posts?/i.test(t)) return 'job';
  if (/admit card|e-?admit|admission cert|call letter|interview|hall ticket|exam city|city of exam|city intimation|gps location|exam(?:ination)? (?:centre|center|venue)|\bpst\b|\bpet\b|physical (screening|standard|efficiency)|document verification|skill test|प्रवेश पत्र|साक्षात्‍?कार/.test(t)) return 'admit';
  if (/recruit|advertis|\badvt|vacanc|selection of|inviting|apply|application|engagement|walk.?in|notification|corrigendum|bharti|भर्ती|विज्ञापन|रिक्ति|online form|hiring|filling up|fill.?up (the |of )?(\d+ )?posts?|post of|deputation basis|on deputation|expressions? of interest/.test(t)) return 'job';
  return 'notice';
}

// Menu / navigation jaise chhote ya bekaar links hatana
const JUNK = /annual report|booklet|procedure|prescribed format|registration$|dashboard|^login|login at|tender|vendor|export|\brti\b|gallery|sitemap|disclaimer|faq|act,|recruitment rules|instructions to exam|explore recruitment|common mistakes|representation on question/i;
export function isQuality(title) {
  if (JUNK.test(title)) return false;
  const words = title.split(/\s+/).length;
  return words >= 7 || (words >= 4 && /20\d{2}|\d+\/\d+|advt/i.test(title));
}

// ---------- Text ya URL se tareekh nikalna ----------
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
function iso(d, m, y) {
  d = +d; m = +m; y = +y; if (y < 100) y += 2000;
  if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 2015 && y <= 2035)) return null;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
export function findDate(str = '') {
  let m = str.match(/\b(\d{1,2})[./_-](\d{1,2})[./_-](20\d{2})\b/);
  if (m) return iso(m[1], m[2], m[3]);
  m = str.match(/\b(20\d{2})-(\d{2})-(\d{2})(?=\D|$)/);
  if (m) return iso(m[3], m[2], m[1]);
  m = str.match(/\b(\d{1,2})(?:st|nd|rd|th)?[\s-]+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,'-]+(20\d{2}|\d{2})\b/i);
  if (m) return iso(m[1], MONTHS[m[2].toLowerCase()], m[3]);
  m = str.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2}),?\s+(20\d{2})\b/i); // "November 27, 2026"
  if (m) return iso(m[2], MONTHS[m[1].toLowerCase()], m[3]);
  m = str.match(/(?:^|[^\d])([0-3]\d)([01]\d)(20\d{2})(?:[^\d]|$)/); // 27112026 jaisa (file names mein)
  if (m) return iso(m[1], m[2], m[3]);
  return null;
}
// "last date ... 15/12/2026" jaisi lines se antim tithi
export function findLastDate(str = '') {
  const m = str.match(/(last date|closing date|till|upto|up to|अंतिम तिथि)[^0-9]{0,40}([^\n]{0,30})/i);
  return m ? findDate(m[2]) : null;
}
// Title ke andar likhi tareekhein (position ke saath). "08.12.26", "16th December 2026",
// "1st November, 2026", "3 Aug 2026" — sab ISO mein.
const DATE_RE = /\b(\d{1,2})[./-](\d{1,2})[./-](20\d{2}|\d{2})\b|\b(\d{1,2})(?:st|nd|rd|th)?[\s-]+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?[\s,'-]+(20\d{2})\b/gi;
function titleDates(str = '') {
  return [...str.matchAll(DATE_RE)].map(m => ({
    at: m.index,
    iso: m[1] ? iso(m[1], m[2], m[3]) : iso(m[4], MONTHS[m[5].toLowerCase()], m[6]),
  })).filter(d => d.iso);
}
// Title se antim tithi / event ki tareekh: "open from X to Y", "till Y", "last date Y",
// "walk-in interview on Y", "CBT to be held on Y". Publish date ("Date: X") ko deadline nahi maante.
export function titleDeadline(title = '') {
  const dates = titleDates(title);
  if (!dates.length) return { deadline: null, event: null, latest: null };
  const after = (re, gap) => {
    let best = null;
    for (const m of title.matchAll(re)) {
      const end = m.index + m[0].length;
      const d = dates.find(x => x.at >= end && x.at - end <= gap);
      if (d && (!best || d.iso > best)) best = d.iso;
    }
    return best;
  };
  // Result / merit list ki title mein interview ki tareekh deadline nahi hoti
  if (/\b(?:result|selected|shortlist|merit|marks)/i.test(title)) return { deadline: null, event: null, latest: dates.map(d => d.iso).sort().at(-1) };
  const deadline = [
    after(/\b(?:till|upto|up to|last date(?: of [a-z ]+)?|closing date|on or before)\b[\s:-]*/gi, 40),
    after(/\bto\s*/gi, 2), // "from X to Y" — Y turant "to" ke baad ho
  ].filter(Boolean).sort().at(-1) || null;
  const event = after(/\b(?:walk[\s-]*in(?:[\s-]*interview)?|interview|held|scheduled|conducted)\b[^.|]{0,60}?\bon\b[\s:-]*/gi, 3)
    || after(/\bwalk[\s-]*in[\s-]*interview\s+(?:on\s+)?/gi, 5);
  const latest = dates.map(d => d.iso).sort().at(-1);
  return { deadline, event, latest };
}
function findLastTableDate(str = '') {
  const dates = [...str.matchAll(/\b\d{1,2}[./_-]\d{1,2}[./_-]20\d{2}\b/g)]
    .map(m => findDate(m[0])).filter(Boolean);
  return dates.at(-1) || findLastDate(str);
}

// ---------- Title saaf karna ----------
const GENERIC = /^(click here|download|view|read more|details?|pdf|here|link|apply( online)?|notification|advertisement|detailed advertisement)\b/i;
export function cleanTitle(t) {
  const clean = t.replace(/&amp;(amp;)*/g, '&').replace(/&ndash;/g, '–').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\bread more\b/ig, '')
    .replace(/open_in_new/g, '')
    .replace(/\(opens in a new tab\)/ig, '')
    .replace(/-?\s*\[?pdf,?\s*[\d.]+\s*[kmg]b\]?/ig, '')
    .replace(/\bnew\b\s*$/i, '')
    .replace(/\s+[|:-]\s*$/, '')
    .trim();
  // Kuch sarkari CMS ek hi heading ko link aur card dono mein jod dete hain,
  // jisse title bilkul do baar aa jata hai. Sirf exact consecutive repeat hatao.
  // No repeat can turn more than 800 characters into a valid 400-character title.
  if (clean.length > 800) return clean;
  const words = clean.split(' ');
  for (let n = Math.floor(words.length / 2); n >= 5; n--) {
    if (words.slice(0, n).join(' ') === words.slice(n, n * 2).join(' ')) {
      return [...words.slice(0, n), ...words.slice(n * 2)].join(' ');
    }
  }
  return clean;
}

// Website par dikhne wala title: file ki meta jaankari hatao, jaise BECIL ka
// "04-12-2026 | 295.52 KB | Advt No. 570…" ya ESIC ka "…- PDF size:(865.45 KB) .".
// Tareekh parser pehle hi raw title se nikal chuka hota hai, aur record ID raw
// title se banti hai, isliye yeh sirf dikhawat badalta hai — links stable rehte hain.
export function displayTitle(t = '') {
  return String(t)
    .replace(/^\s*\d{1,2}[./-]\d{1,2}[./-]20\d{2}\s*\|\s*[\d.]+\s*[kmg]b\s*\|\s*/i, '')
    .replace(/\s*[-–]?\s*\(?\s*pdf\s*size\s*:?\s*\(?\s*[\d.]+\s*[kmg]b\s*\)?\s*\.?\s*$/i, '')
    .replace(/\s*[-–]?\s*\(?\s*pdf\s*size\s*:?\s*\(?\s*[\d.]*\s*[kmg]?b?\s*$/i, '') // 260 par kata hua adhoora suffix
    .replace(/\s+(?:apply now|apply online|apply here|job details|view details|click here|download|read more)\s*$/i, '')
    .replace(/\s+[|:.-]\s*$/, '')
    .trim();
}

// Form/format jaisi attachments naukri nahi hain — inhe card mat banao.
export function isAttachmentOnly(t = '') {
  return /^(?:application|prescribed|proforma|bio.?data)\s+(?:format|form|proforma)\b/i.test(t) && t.split(/\s+/).length < 6;
}

// ---------- Generic HTML notice extractor ----------
// cfg: { url, include?: RegExp (href ya text par), exclude?: RegExp, scope?: css, limit? }
export function extractLinks(html, cfg) {
  const $ = load(html);
  const root = cfg.scope ? $(cfg.scope) : $('body');
  const seen = new Set();
  const items = [];
  root.find('a').each((_, a) => {
    if (items.length >= (cfg.limit || 40)) return false;
    const $a = $(a);
    const href = ($a.attr('href') || '').trim();
    if (!href || href.startsWith('#') || href.startsWith('javascript') || href.startsWith('mailto')) return;
    let text = $a.text();
    const own = cleanTitle(text);
    if (cfg.ariaTitle && $a.attr('aria-label')) {
      // Link ka text sirf "Notification" ho to asli title aria-label mein hota hai (jaise Union Bank)
      text = $a.attr('aria-label').replace(/^\s*click (here )?(to |for )?(apply now )?/i, '').trim();
    } else if (cfg.rowTitle) {
      // Table row: exam ka naam (sabse lamba cell) + link ka text (jaise subject)
      const row = $a.closest('tr');
      if (!row.length) return;
      const cells = row.find('td').map((_, td) => { const c = $(td).clone(); c.find('a').remove(); return cleanTitle(c.text()); }).get();
      const exam = cells.sort((a, b) => b.length - a.length)[0] || '';
      text = `${exam.slice(0, 160)} — ${own}`;
    } else if (cfg.titleSel) {
      // Source batata hai ki title kis container ke heading mein hai (jaise BEL)
      const box = $a.closest(cfg.titleSel[0]);
      if (!box.length) return;
      text = box.find(cfg.titleSel[1]).first().text();
    } else if (own.length < 20 || GENERIC.test(own)) {
      // "Click here" jaisi link ho to upar ke container (row / card) ka text title banega
      if (cfg.linkTextOnly) {
        text = own;
      } else {
        let el = $a.parent();
        for (let i = 0; i < 5 && el.length; i++, el = el.parent()) {
          const t = cleanTitle(el.text());
          // Bahut lamba text matlab hum row/card se nikal kar poore page/menu
          // container tak pahunch gaye (jaise Railway Board ka header) — title nahi.
          if (t.length > 600) break;
          if (t.length > own.length + 25) { text = t.replace(own, '').slice(0, 300); break; }
        }
      }
    }
    const title = cleanTitle(text);
    if (title.length < 20 || title.length > 400 || (!cfg.rowTitle && !isQuality(title))) return;
    if (cfg.requireYear && !/20\d{2}/.test(title)) return;
    if (cfg.minYear && ![...title.matchAll(/20\d{2}/g)].some(m => Number(m[0]) >= cfg.minYear)) return;
    const probe = title + ' ' + href;
    if (cfg.include && !cfg.include.test(probe)) return;
    if (cfg.exclude && cfg.exclude.test(probe)) return;
    let url;
    try { url = new URL(href, cfg.url).href; } catch { return; }
    const key = cfg.titleSel ? title : url + title; // ek heading ke kai PDF ho to ek hi item
    if (seen.has(key)) return;
    seen.add(key);
    // Admit-card/result pages often expose a notification PDF and a separate
    // hall-ticket/apply link in the same table row. Preserve that second link.
    let apply = null;
    const box = $a.closest('tr').length ? $a.closest('tr') : $a.parent();
    box.find('a').each((__, link) => {
      if (apply) return;
      const lu = ($(link).attr('href') || '').trim();
      const lt = cleanTitle($(link).text());
      if (!lu || lu === href || /^javascript|^mailto|^#/.test(lu) || /\.pdf(?:\?|$)/i.test(lu)) return;
      // Bare "Download" links aksar answer key/result/menu hote hain. Sirf
      // explicit admit/apply/login action ko secondary CTA banao.
      if (/admit|hall ticket|call letter|admission cert|apply( online)?|online application|registration|candidate login|exam city|प्रवेश पत्र/i.test(`${lt} ${lu}`)) {
        try { apply = new URL(lu, cfg.url).href; } catch {}
      }
    });
    const lastDate = cfg.lastDateFromRow ? findLastTableDate(title) : findLastDate(title);
    let date = findDate(title) || findDate(decodeURIComponent(href));
    // Table rows normally end with the closing date. A malformed earlier column
    // must not turn into a future publication date after the vacancy has closed.
    if (date && lastDate && date > lastDate) date = null;
    items.push({
      title: title.slice(0, 260),
      url,
      apply,
      isPdf: /\.pdf(\?|$)/i.test(url),
      date,
      lastDate,
    });
  });
  return items.slice(0, cfg.limit || 40);
}


// Retain the source-based id while separating dates/counts from display text.
export function normalizeRailwayJobs(items) {
  const extensions = items.filter(i=>i.source==='upmrc' && i.kind==='notice' && i.isPdf && i.lastDate)
    .map(i=>[i.lastDate, i.title.match(/for the post of (.+?) on deputation basis/i)?.[1]])
    .filter(([,role])=>role);
  for (const i of items) {
    if (i.kind!=='job'||i.source!=='railway-board') continue;
    i.title=i.title.replace(/\s+\d{1,3}\s+\d{1,2}[./-]\d{1,2}[./-]\d{4}\s+\d{1,2}[./-]\d{1,2}[./-]\d{4}\s*$/,'').replace(/\s+AS PER (?:NOTIFICATION|ANNEXURE)\s+/ig,' ');
    const employer = i.title.match(/(?:^|\s)(IRCTC|Uttar Pradesh Metro Rail Corporation Limited|Rail Vikas Nigam Ltd\.|Container Corporation of India Limited|Konkan Railway Corporation Ltd\.|KOCHI METRO RAIL LIMITED|Mumbai Railway Vikas Corporation Ltd\.|RITES Ltd\.|DFCCIL)(?=\s)/i)?.[1];
    if (employer) i.company = employer;
    if (employer==='Uttar Pradesh Metro Rail Corporation Limited' &&
        extensions.some(([deadline,role])=>deadline===i.lastDate && i.title.endsWith(' '+role))) {
      i.team='Deputation';
    }
  }
}

