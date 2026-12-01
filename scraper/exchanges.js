// Rajya ke rozgar / employment exchange portals ke parsers.
// Har parser poori jaankari laata hai taaki candidate ko RojgarNest par hi sab dikhe:
// post, padon ki sankhya, company, yogyata, salary, experience, jila (district), antim tithi.
import { load } from 'cheerio';
import { fetchText } from './fetch.js';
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
  const post = async body => JSON.parse(await (await fetch(api, { method: 'POST', headers: { 'user-agent': (await import('./fetch.js')).UA, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(45000) })).text()).data || [];
  const out = [];
  for (const j of await post({ job_type: '1' })) { // private
    const sal = j.salary_min ? `₹ ${(+j.salary_min).toLocaleString('en-IN')}${j.salary_max ? '–' + (+j.salary_max).toLocaleString('en-IN') : ''}${j.salary_type ? ' / ' + (j.salary_type === 'Monthly' ? 'month' : j.salary_type) : ''}` : null;
    out.push({
      title: `${clean(j.job_title)} — ${clean(j.org_name)}`, kind: 'job', level: 'private', state: 'Punjab',
      url: 'https://punjabrozgar.punjab.gov.in/search-results/', apply: 'https://punjabrozgar.punjab.gov.in/',
      company: clean(j.org_name), vacancies: parseInt(j.vacancies, 10) || null, salary: sal,
      exp: j.min_exp != null ? +j.min_exp : null, qual: clean(j.education_level || '') || null, desc: clean(j.description || '').slice(0, 600) || null,
      lastDate: findDate(j.expiring_on || ''), date: (j.created_at || '').slice(0, 10) || null, maxAge: j.age_preference || j.max_age || null,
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
