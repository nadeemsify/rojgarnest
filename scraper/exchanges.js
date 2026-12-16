// Rajya ke rozgar / employment exchange portals ke parsers.
// Har parser poori jaankari laata hai taaki candidate ko RojgarNest par hi sab dikhe:
// post, padon ki sankhya, company, yogyata, salary, experience, jila (district), antim tithi.
import { load } from 'cheerio';
import { fetchText, postJSON } from './fetch.js';
import { findDate, cleanTitle } from './parse.js';

const clean = s => cleanTitle(String(s || ''));

// ---- Jharkhand: Jharniyojan "Live Vacancy" cards ----
export async function jharniyojan(src) {
  const url = 'https://jharniyojan.jharkhand.gov.in/live-vacancy';
  const $ = load(await fetchText(url));
  const out = [];
  $('.card').each((_, c) => {
    const $c = $(c);
    const headEl = $c.find('.card-header').first();
    const vacancies = parseInt(headEl.find('b').last().text().replace(/\D/g, ''), 10) || null;
    const post = clean(headEl.clone().children().remove().end().text());
    if (!post) return;
    const company = clean($c.find('.card-title').first().text());
    const qual = $c.find('tbody tr').map((i, r) => $(r).find('td').map((j, td) => clean($(td).text())).get().filter(Boolean).slice(1).filter((v, k, a) => a.indexOf(v) === k).join(' ')).get();
    const txt = $c.text().replace(/\s+/g, ' ');
    const salary = (txt.match(/Salary\s*:-\s*([^E]*?Rs\.?)/i) || [])[1]?.trim() || null;
    const exp = (txt.match(/Experience\s*-\s*(\d+)\s*Years?/i) || [])[1];
    const district = clean((txt.match(/Location\s*:-\s*(.+?)\s*Last Date/i) || [])[1] || '') || null;
    const lastDate = findDate((txt.match(/Last Date\s*:-\s*([\d/.-]+)/i) || [])[1] || '');
    out.push({
      title: `${post}${company ? ' — ' + company : ''}`, kind: 'job', url, apply: 'https://jharniyojan.jharkhand.gov.in/candidateLogin',
      company, vacancies, salary: salary ? '₹ ' + salary.replace(/\s*Rs\.?$/i, '') : null, exp: exp != null ? +exp : null,
      qual: [...new Set(qual)].join(', ') || null, district, state: 'Jharkhand', lastDate, location: district,
    });
  });
  return out;
}

// ---- West Bengal: Employment Bank job advertisements ----
export async function wbEmploymentBank(src) {
  const url = 'https://employmentbankwb.gov.in/advertisements';
  const $ = load(await fetchText(url));
  const out = [];
  $('li[id^="advertisement_li_"]').each((_, li) => {
    const $l = $(li);
    const a = $l.find('h3 a').first();
    const title = clean(a.text()); if (!title) return;
    const meta = $l.find('p').first().text();
    const company = clean($l.find('.companyName a').first().text());
    const pdf = $l.find('a[href$=".pdf"]').attr('href') || null;
    const desc = clean($l.find('p').eq(1).text()).slice(0, 500) || null;
    out.push({
      title: `${title}${company ? ' — ' + company : ''}`, kind: 'job', url: a.attr('href'), apply: a.attr('href'),
      company, vacancies: parseInt((meta.match(/Vacancies:\s*(\d+)/i) || [])[1], 10) || null,
      date: findDate((meta.match(/Date:\s*([\d-]+)/i) || [])[1] || ''), pdf, desc, state: 'West Bengal',
    });
  });
  return out;
}

// ---- Tamil Nadu: rozgar mele (Job Fairs), jile ke hisaab se ----
// Tamil Nadu ke 38 zile
const TN_DISTRICTS = ["Ariyalur","Chengalpattu","Chennai","Coimbatore","Cuddalore","Dharmapuri","Dindigul","Erode","Kallakurichi","Kancheepuram","Kanniyakumari","Karur","Krishnagiri","Madurai","Mayiladuthurai","Nagapattinam","Namakkal","Nilgiris","Perambalur","Pudukkottai","Ramanathapuram","Ranipet","Salem","Sivaganga","Tenkasi","Thanjavur","Theni","Thoothukudi","Tiruchirappalli","Tirunelveli","Tirupathur","Tiruppur","Tiruvallur","Tiruvannamalai","Tiruvarur","Vellore","Viluppuram","Virudhunagar"];

export async function tnJobFairs(src) {
  const url = 'https://www.tnprivatejobs.tn.gov.in/Home/job_mela';
  const $ = load(await fetchText(url));
  const seen = new Set(); const out = [];
  $('a[href*="ca_jobfairlist_single"]').each((_, a) => {
    const href = $(a).attr('href'); if (seen.has(href)) return; seen.add(href);
    const name = clean($(a).text()); if (!name || /read more/i.test(name)) return;
    const box = clean($(a).closest('div').text()).replace(name, '').replace(/Read more\s*\.*/gi, '').trim();
    // Jile ka naam: venue mein ", Dindigul ," jaisa, warna title ka pehla shabd
    // Jile ka naam: mele ke naam ka pehla shabd ("DINDIGUL MEGA JOB FAIR" → Dindigul)
    // Sirf asli TN zila maano ("MEGA JOB FAIR" jaise naam mein zila nahi hota)
    const district = TN_DISTRICTS.find(d => new RegExp('\\b' + d.replace(/ /g, '\\s*') + '\\b', 'i').test(name))
      || TN_DISTRICTS.find(d => new RegExp('\\b' + d.replace(/ /g, '\\s*') + '\\b', 'i').test(box)) || null;
    out.push({
      title: name, kind: 'fair', url: new URL(href, url).href, apply: 'https://www.tnprivatejobs.tn.gov.in/Auth/Auth/ca_login',
      venue: box.slice(0, 240) || null, district, state: 'Tamil Nadu', date: findDate(name) || findDate(box),
      lastDate: findDate(name) || findDate(box), // mela ki tareekh nikal jaane par apne aap hat jayega
    });
  });
  return out;
}

// ---- Himachal Pradesh: Labour & Employment Department upcoming vacancies ----
const HP_DISTRICTS = ['Bilaspur', 'Chamba', 'Hamirpur', 'Kangra', 'Kinnaur', 'Kullu', 'Lahaul and Spiti', 'Mandi', 'Shimla', 'Sirmaur', 'Solan', 'Una'];
const HP_PLACE_DISTRICT = { sundla: 'Chamba', chowari: 'Chamba', dehra: 'Kangra', baijnath: 'Kangra', nagrota: 'Kangra', suriya: 'Kangra', fatepur: 'Kangra', nurpur: 'Kangra' };
const hpDistrict = text => HP_DISTRICTS.find(d => new RegExp(`\\b${d.replace(/ and /i, '(?: and | &)')}\\b`, 'i').test(text))
  || Object.entries(HP_PLACE_DISTRICT).find(([place]) => new RegExp(`\\b${place}\\b`, 'i').test(text))?.[1] || null;

export async function hpEmployment(src) {
  const url = 'https://eemis.hp.gov.in/';
  const $ = load(await fetchText(url));
  const out = [];
  $('.card.mb-3').each((_, card) => {
    const $c = $(card);
    const heading = clean($c.find('h4').first().clone().children().remove().end().text());
    if (!/^\d+\/\d{4}\s*\[/.test(heading)) return;
    const ref = clean((heading.match(/^(\d+\/\d{4})/) || [])[1] || '');
    const title = clean((heading.match(/\[([^\]]+)\]/) || [])[1] || heading);
    const company = clean((heading.match(/\]\s*\(([^)]+)\)/) || [])[1] || '');
    const text = clean($c.text());
    const range = text.match(/(\d{2}\.\d{2}\.\d{4})\s+TO\s+(\d{2}\.\d{2}\.\d{4})/i);
    const venue = clean(range ? text.slice(text.indexOf(range[0]) + range[0].length).split(/Salary:/i)[0] : '');
    const vacancies = parseInt((text.match(/Posts:\s*(\d+)/i) || [])[1], 10) || null;
    const salary = clean((text.match(/Salary:\s*([^A-Za-z]*\d[\d,]*)/i) || [])[1] || '') || null;
    const date = findDate((text.match(/Published On:\s*([\d.]+)/i) || [])[1] || '');
    const lastDate = findDate(range?.[2] || '');
    const district = hpDistrict(`${venue} ${text}`);
    const qs = $c.find('[data-formqs]').attr('data-formqs') || '';
    const isFair = /job fair|rojgar mela|रोजगार मेला/i.test(`${title} ${heading}`);
    out.push({
      title: `${ref ? ref + ' ' : ''}${title}${company ? ' — ' + company : ''}`, kind: isFair ? 'fair' : 'job',
      url: `${url}?vacancy=${encodeURIComponent(ref)}`,
      apply: url, company: company || null, vacancies, salary: salary ? `₹ ${salary}` : null,
      date, lastDate, district, state: 'Himachal Pradesh', location: venue || district,
      venue: venue || null, desc: qs ? 'Details are available on the official Himachal Employment Exchange portal.' : null,
    });
  });
  return out;
}

// ---- Himachal Pradesh Public Service Commission advertisements ----
export async function hppscAdvertisements(src) {
  let html = await fetchText(src.url);
  let $ = load(html);
  if (!$('table tbody tr').length) {
    const partial = (html.match(/BindFileFolderGrid_ContinuousPage\(['"]([^'"]+)/) || [])[1];
    if (partial) {
      html = await fetchText(new URL(partial, src.url).href);
      $ = load(html);
    }
  }
  const out = [];
  const cutoff = new Date(Date.now() - 95 * 864e5);
  $('table tbody tr').each((_, row) => {
    const cells = $(row).find('td');
    const a = cells.eq(1).find('a[href]').first();
    const title = clean(a.text());
    if (!title || !/advertisement/i.test(title)) return;
    const href = a.attr('href');
    const date = findDate(cells.eq(2).text());
    if (!date && !new RegExp(`(?:/|-)${new Date().getFullYear()}\\b`).test(title)) return;
    if (date && new Date(`${date}T00:00:00Z`) < cutoff) return;
    out.push({
      title, kind: 'job', url: new URL(href, src.url).href, isPdf: true,
      apply: 'https://hppsconline.hp.gov.in/HPPSC/ApplicantRegistration/Home/Login',
      date, state: 'Himachal Pradesh',
    });
  });
  return out;
}

// ---- Delhi NCR: NDMC vacancy table (official page uses ASP.NET postbacks) ----
export async function ndmcVacancies() {
  const url = 'https://www.ndmc.gov.in/vacancy_new.aspx';
  const $ = load(await fetchText(url));
  const out = [];
  $('table.rwd-table tr').each((_, row) => {
    const cells = $(row).find('td').map((__, td) => clean($(td).text())).get();
    if (cells.length < 5) return;
    const [department, notice, noticeDate, subject] = cells;
    if (!subject || !/vacanc|recruit|deputation|appointment|engagement|post of/i.test(subject)) return;
    out.push({
      title: `${subject}${department ? ` — ${department}` : ''}`,
      kind: 'job', url, apply: url, company: department || 'New Delhi Municipal Council',
      date: findDate(noticeDate), state: 'Delhi', location: 'New Delhi',
      desc: notice ? `Official NDMC notice: ${notice}` : null,
    });
  });
  return out;
}

// ---- Delhi NCR: NeGD / Digital India current careers ----
export async function negdCareers() {
  const url = 'https://negd.gov.in/careers/';
  const $ = load(await fetchText(url));
  const out = [];
  $('a[href*="wp-content/uploads"][href$=".pdf"]').each((_, a) => {
    const $a = $(a);
    const box = $a.closest('li, article, .elementor-element, .wp-block-group, div');
    const raw = clean($a.text()) || clean(box.text());
    const title = clean(raw.replace(/^\d{1,2}[./-]\d{1,2}[./-]20\d{2}\s*/, ''));
    if (!title || title.length < 8) return;
    const href = new URL($a.attr('href'), url).href;
    const location = /delhi.?ncr/i.test(raw) ? 'Delhi NCR' : /\bnoida\b/i.test(raw) ? 'Noida, Uttar Pradesh' : /\bdelhi\b/i.test(raw) ? 'Delhi' : null;
    out.push({
      title, kind: 'job', url: href, isPdf: true, apply: url,
      lastDate: findDate(raw), location, state: stateIn(location || ''),
    });
  });
  return out;
}

// ---- Haryana: HREX (Rozgar Vibhag) "Upcoming Vacancies" — official JSON API ----
// Title jaisa: "Haryana Fisheries Department, Post Name - Clerk 20 Posts, Qualification - 12TH, 10TH"
const STATE_NAMES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
const stateIn = s => { const m = STATE_NAMES.find(n => new RegExp('\\b' + n + '\\b', 'i').test(s)); return m === 'Jammu' ? 'Jammu & Kashmir' : m || null; };
export async function hrex(src) {
  const list = JSON.parse(await fetchText('https://hrex.gov.in/api/getAllActiveLatestJobs'));
  return list.filter(j => j.flagActive !== false).map(j => {
    const t = clean(j.jobTitle);
    const org = clean(t.split(/,\s*Post Name/i)[0]);
    const post = clean((t.match(/Post Name\s*-\s*(.+?)(?:,\s*Qualification|$)/i) || [])[1] || t);
    const vac = parseInt((post.match(/(\d+)\s*Posts?\b/i) || [])[1], 10) || null;
    const qual = clean((t.match(/Qualification\s*-\s*(.+)$/i) || [])[1] || '') || null;
    const st = stateIn(org);
    return {
      title: `${post.replace(/\s*\d+\s*Posts?\b/i, '')} — ${org}`, kind: 'job', url: j.jobUrl, isPdf: /\.pdf(\?|$)/i.test(j.jobUrl || ''),
      apply: j.jobUrl, company: org, vacancies: vac, qual, lastDate: j.validityDate || null, date: (j.uploadDate || '').slice(0, 10) || null,
      // Haryana ka vibhag ho to Haryana, warna title mein jis rajya ka naam ho; nahi to kendra sarkar
      level: st ? 'state' : 'central', state: st,
    };
  });
}

// ---- Punjab: Punjab Rozgar portal — private (job_type 1) aur sarkari (job_type 2) jobs ----
export async function punjabRozgar(src) {
  const api = 'https://punjabrozgar.punjab.gov.in/admin/m_api/v1/index.php/search-job/index';
  const post = async body => (await postJSON(api, body, { timeout: 90000 })).data || [];
  const out = [];
  for (const j of await post({ job_type: '1' })) { // private
    const sal = j.salary_min ? `₹ ${(+j.salary_min).toLocaleString('en-IN')}${j.salary_max ? '–' + (+j.salary_max).toLocaleString('en-IN') : ''}${j.salary_type ? ' / ' + (j.salary_type === 'Monthly' ? 'month' : j.salary_type) : ''}` : null;
    out.push({
      title: `${clean(j.job_title)} — ${clean(j.org_name)}`, kind: 'job', level: 'private', state: 'Punjab',
      url: 'https://punjabrozgar.punjab.gov.in/search-results/', apply: 'https://punjabrozgar.punjab.gov.in/',
      company: clean(j.org_name), vacancies: parseInt(j.vacancies, 10) || null, salary: sal,
      exp: j.min_exp != null ? +j.min_exp : null, qual: clean(j.education_level || '') || null, desc: clean(j.description || '').slice(0, 600) || null,
      lastDate: findDate(j.expiring_on || ''), date: (j.created_at || '').slice(0, 10) || null,
      agePreference: j.age_preference || null, maxAge: j.max_age || null, minAge: j.min_age || null,
    });
  }
  for (const j of await post({ job_type: '2' })) { // sarkari
    const st = /punjab/i.test(j.govt || '') ? 'Punjab' : stateIn(j.location || '') || null;
    out.push({
      title: `${clean(j.job_title)} — ${clean(j.company_name)}`, kind: 'job', level: st ? 'state' : 'central', state: st,
      url: j.pdf_link || 'https://punjabrozgar.punjab.gov.in/search-results/', isPdf: /\.pdf(\?|$)/i.test(j.pdf_link || ''),
      apply: j.apply_link || j.pdf_link || 'https://punjabrozgar.punjab.gov.in/', company: clean(j.company_name),
      vacancies: parseInt(j.vacancy || j.vacancies, 10) || null, salary: j.salary ? clean(j.salary) : null,
      exp: j.min_exp != null ? +j.min_exp : null, qual: clean(j.display_qualification || '').slice(0, 300) || null,
      lastDate: j.last_date || findDate(j.expiring_on || ''), date: j.posted_on || null, maxAge: j.max_age || null, minAge: j.min_age || null,
    });
  }
  return out;
}
