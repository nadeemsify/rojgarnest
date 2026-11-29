// =====================================================================
//  DATA SOURCES — yahan se scraper jobs uthata hai.
//  Naya source jodne ke liye neeche ek entry jodein.
//
//  type:  "html"       — official website ka notice/recruitment page
//         "ssc"        — SSC ka public notice-board API
//         "lever"      — company ka Lever career board (public JSON)
//         "greenhouse" — company ka Greenhouse career board (public JSON)
//         "amazon"     — amazon.jobs ki public search JSON
//  level: "central" | "state" | "private"
//  dept:  site/portals.js ki DEPTS keys mein se
// =====================================================================

// Sarkari notice pages par bharti se jude shabd
const GOVT = /recruit|vacanc|advertis|advt|notification|notice|engagement|appointment|posts?\b|exam|result|answer|admit|interview|merit|selection|walk.?in|apply|bharti|भर्ती|विज्ञापन|परीक्षा|परिणाम/i;
// Menu / navigation ke faltu links
const NOISE = /rules|act,|act \d|rti\b|tender|policy|faq|contact|about us|archive|question bank|mock test|citizen|gallery|annual report|right to information|disclaimer|sitemap|status of (lateral )?recruitment cases|kept on hold/i;

export const SOURCES = [
  // ------------------------- HOSPITAL / HEALTH (Kendra) -------------------------
  { id: 'aiims-delhi', type: 'html', level: 'central', dept: 'health',
    org: { en: 'AIIMS New Delhi', hi: 'एम्स नई दिल्ली' }, site: 'https://www.aiims.edu',
    url: 'https://www.aiims.edu/index.php/en/notices/recruitment/aiims-recruitment', include: /aiims-recruitment\?id=/i },
  { id: 'aiims-bhopal', type: 'html', level: 'central', dept: 'health',
    org: { en: 'AIIMS Bhopal', hi: 'एम्स भोपाल' }, site: 'https://aiimsbhopal.edu.in',
    url: 'https://aiimsbhopal.edu.in', include: /AIIMSFiles\/career/i },
  { id: 'aiims-bbsr', type: 'html', level: 'central', dept: 'health',
    org: { en: 'AIIMS Bhubaneswar', hi: 'एम्स भुवनेश्वर' }, site: 'https://aiimsbhubaneswar.nic.in',
    url: 'https://aiimsbhubaneswar.nic.in', include: /wp-content\/uploads.*\.pdf/i, exclude: NOISE },
  { id: 'esic', type: 'html', level: 'central', dept: 'health',
    org: { en: 'ESIC (Hospitals)', hi: 'कर्मचारी राज्य बीमा निगम (ESIC)' }, site: 'https://www.esic.gov.in/recruitments',
    url: 'https://www.esic.gov.in/recruitments', include: /recruitmentfile/i },

  // ------------------------- STUDY MATERIAL -------------------------
  { id: 'apsc-papers', type: 'html', level: 'state', state: 'Assam', dept: 'spsc', kind: 'material', rowTitle: true, limit: 60,
    org: { en: 'APSC Previous Question Papers', hi: 'APSC पिछले प्रश्न पत्र' }, site: 'https://apsc.nic.in/questions_2023.php',
    url: 'https://apsc.nic.in/questions_2023.php', include: /prev_qp\/.*\.pdf/i },

  // ------------------------- KENDRA SARKAR -------------------------
  { id: 'ssc', type: 'ssc', level: 'central', dept: 'ssc',
    org: { en: 'Staff Selection Commission (SSC)', hi: 'कर्मचारी चयन आयोग (SSC)' },
    site: 'https://ssc.gov.in' },
  { id: 'isro', type: 'html', level: 'central', dept: 'research',
    org: { en: 'ISRO', hi: 'इसरो (ISRO)' }, site: 'https://www.isro.gov.in/Careers.html',
    url: 'https://www.isro.gov.in/Careers.html', include: /advt|advertisement|recruitment|post of/i, exclude: NOISE },
  { id: 'bel', type: 'html', level: 'central', dept: 'psu',
    org: { en: 'Bharat Electronics Ltd (BEL)', hi: 'भारत इलेक्ट्रॉनिक्स लि. (BEL)' }, site: 'https://bel-india.in/job-notifications/',
    url: 'https://bel-india.in/job-notifications/', include: /\.pdf/i, titleSel: ['.career-result-box', 'h2'] },
  { id: 'bsf', type: 'html', level: 'central', dept: 'police',
    org: { en: 'Border Security Force (BSF)', hi: 'सीमा सुरक्षा बल (BSF)' }, site: 'https://rectt.bsf.gov.in', apply: 'https://rectt.bsf.gov.in',
    url: 'https://rectt.bsf.gov.in', include: /\.pdf|notification|corrigendum/i, exclude: /Border Security|Guarding the Frontier|Headquarters|Openings|dashboard|Merit lists|instructions|Last date\d|mock test|notice board/i },
  { id: 'navy', type: 'html', level: 'central', dept: 'defence',
    org: { en: 'Indian Navy', hi: 'भारतीय नौसेना' }, site: 'https://www.joinindiannavy.gov.in', apply: 'https://www.joinindiannavy.gov.in',
    url: 'https://www.joinindiannavy.gov.in', include: /online application|advertisement|recruit|entry|course/i, exclude: NOISE },
  { id: 'lic', type: 'html', level: 'central', dept: 'insurance',
    org: { en: 'Life Insurance Corporation (LIC)', hi: 'भारतीय जीवन बीमा निगम (LIC)' }, site: 'https://licindia.in/careers',
    url: 'https://licindia.in/careers', include: /recruit|engagement/i, exclude: NOISE },
  { id: 'ibps', type: 'html', level: 'central', dept: 'banking',
    org: { en: 'IBPS', hi: 'बैंकिंग कार्मिक चयन संस्थान (IBPS)' }, site: 'https://www.ibps.in',
    url: 'https://www.ibps.in', include: GOVT, exclude: NOISE },

  // ------------------------- RAJYA SARKAR -------------------------
  { id: 'bpsc', type: 'html', level: 'state', state: 'Bihar', dept: 'spsc',
    org: { en: 'Bihar Public Service Commission (BPSC)', hi: 'बिहार लोक सेवा आयोग (BPSC)' }, site: 'https://bpsc.bihar.gov.in',
    url: 'https://bpsc.bihar.gov.in', include: /BPSC_content\/(Notices|Advertisement)|advt/i, exclude: NOISE },
  { id: 'mppsc', type: 'html', level: 'state', state: 'Madhya Pradesh', dept: 'spsc',
    org: { en: 'MP Public Service Commission (MPPSC)', hi: 'मध्य प्रदेश लोक सेवा आयोग (MPPSC)' }, site: 'https://mppsc.mp.gov.in', apply: 'https://mppsc.mponline.gov.in',
    url: 'https://mppsc.mp.gov.in', include: /uploads\/(advertisement|files)/i, exclude: NOISE },
  { id: 'hssc', type: 'html', level: 'state', state: 'Haryana', dept: 'sssb',
    org: { en: 'Haryana Staff Selection Commission (HSSC)', hi: 'हरियाणा कर्मचारी चयन आयोग (HSSC)' }, site: 'https://hssc.gov.in',
    url: 'https://hssc.gov.in', include: /hssc\.gov\.in\/file|apply for advt|hryssc/i, exclude: NOISE },
  { id: 'apsc', type: 'html', level: 'state', state: 'Assam', dept: 'spsc',
    org: { en: 'Assam Public Service Commission (APSC)', hi: 'असम लोक सेवा आयोग (APSC)' }, site: 'https://apsc.nic.in', apply: 'https://apscrecruitment.in',
    url: 'https://apsc.nic.in', include: /\.pdf|admitcard/i, exclude: NOISE },
  { id: 'ppsc', type: 'html', level: 'state', state: 'Punjab', dept: 'spsc',
    org: { en: 'Punjab Public Service Commission (PPSC)', hi: 'पंजाब लोक सेवा आयोग (PPSC)' }, site: 'https://ppsc.gov.in',
    url: 'https://ppsc.gov.in', include: /tabid=10/i, exclude: NOISE, limit: 30 },
  { id: 'ukpsc', type: 'html', level: 'state', state: 'Uttarakhand', dept: 'spsc',
    org: { en: 'Uttarakhand Public Service Commission (UKPSC)', hi: 'उत्तराखंड लोक सेवा आयोग (UKPSC)' }, site: 'https://psc.uk.gov.in',
    url: 'https://psc.uk.gov.in', include: /candidate-corner\/(recruitment|answerkey|results|admitcards)/i, exclude: NOISE },
  { id: 'jpsc', type: 'html', level: 'state', state: 'Jharkhand', dept: 'spsc',
    org: { en: 'Jharkhand Public Service Commission (JPSC)', hi: 'झारखंड लोक सेवा आयोग (JPSC)' }, site: 'https://www.jpsc.gov.in',
    url: 'https://www.jpsc.gov.in', include: /data\/.*\.pdf/i, exclude: /gazette|email id|act,/i },
  { id: 'gpsc', type: 'html', level: 'state', state: 'Gujarat', dept: 'spsc',
    org: { en: 'Gujarat Public Service Commission (GPSC)', hi: 'गुजरात लोक सेवा आयोग (GPSC)' }, site: 'https://gpsc.gujarat.gov.in',
    url: 'https://gpsc.gujarat.gov.in', include: /newseventdetail/i, exclude: NOISE },
  { id: 'upsssc', type: 'html', level: 'state', state: 'Uttar Pradesh', dept: 'sssb',
    org: { en: 'UP Subordinate Services Selection Commission (UPSSSC)', hi: 'उ.प्र. अधीनस्थ सेवा चयन आयोग (UPSSSC)' }, site: 'https://upsssc.gov.in',
    url: 'https://upsssc.gov.in', include: /\.pdf/i, exclude: NOISE },
  { id: 'wbpsc', type: 'html', level: 'state', state: 'West Bengal', dept: 'spsc',
    org: { en: 'West Bengal Public Service Commission (WBPSC)', hi: 'पश्चिम बंगाल लोक सेवा आयोग (WBPSC)' }, site: 'https://psc.wb.gov.in',
    url: 'https://psc.wb.gov.in', include: GOVT, exclude: NOISE },
  { id: 'kpsc', type: 'html', level: 'state', state: 'Karnataka', dept: 'spsc',
    org: { en: 'Karnataka Public Service Commission (KPSC)', hi: 'कर्नाटक लोक सेवा आयोग (KPSC)' }, site: 'https://kpsc.kar.nic.in',
    url: 'https://kpsc.kar.nic.in', include: /\.pdf/i, requireYear: true, exclude: NOISE },

  // ------------------------- RAJYA ROZGAR PORTALS / EMPLOYMENT EXCHANGE -------------------------
  { id: 'jharniyojan', type: 'jharniyojan', level: 'private', state: 'Jharkhand', dept: 'exchange',
    org: { en: 'Jharniyojan (Jharkhand Employment)', hi: 'झारनियोजन (झारखंड रोज़गार)' }, site: 'https://jharniyojan.jharkhand.gov.in' },
  { id: 'wbbank', type: 'wbbank', level: 'private', state: 'West Bengal', dept: 'exchange',
    org: { en: 'Employment Bank, West Bengal', hi: 'एम्प्लॉयमेंट बैंक, पश्चिम बंगाल' }, site: 'https://employmentbankwb.gov.in' },
  { id: 'hrex', type: 'hrex', level: 'central', dept: 'exchange',
    org: { en: 'HREX — Haryana Employment Dept', hi: 'HREX — हरियाणा रोज़गार विभाग' }, site: 'https://hrex.gov.in' },
  { id: 'punjab', type: 'punjab', level: 'private', state: 'Punjab', dept: 'exchange',
    org: { en: 'Punjab Rozgar Portal', hi: 'पंजाब रोज़गार पोर्टल' }, site: 'https://punjabrozgar.punjab.gov.in' },
  { id: 'tnfair', type: 'tnfair', level: 'state', state: 'Tamil Nadu', dept: 'exchange',
    org: { en: 'Tamil Nadu Employment — Job Fairs', hi: 'तमिलनाडु रोज़गार — रोज़गार मेले' }, site: 'https://www.tnprivatejobs.tn.gov.in' },

  // ------------------------- PRIVATE COMPANIES -------------------------
  // `max`: is source se zyada se zyada kitni jobs rakhein
  { id: 'amazon', type: 'amazon', max: 200, level: 'private', dept: 'ecom', org: { en: 'Amazon', hi: 'Amazon' }, site: 'https://www.amazon.jobs' },
  { id: 'swiggy', type: 'smartrecruiters', board: 'swiggy', max: 300, level: 'private', dept: 'ecom', org: { en: 'Swiggy', hi: 'Swiggy' }, site: 'https://careers.swiggy.com' },
  { id: 'bosch', type: 'smartrecruiters', board: 'boschgroup', max: 120, level: 'private', dept: 'auto', org: { en: 'Bosch India', hi: 'Bosch India' }, site: 'https://www.bosch.in/careers/' },
  { id: 'freshworks', type: 'smartrecruiters', board: 'freshworks', level: 'private', dept: 'it', org: { en: 'Freshworks', hi: 'Freshworks' }, site: 'https://www.freshworks.com/company/careers/' },
  { id: 'continental', type: 'smartrecruiters', board: 'continental', level: 'private', dept: 'auto', org: { en: 'Continental', hi: 'Continental' }, site: 'https://www.continental.com/en/career/' },
  { id: 'narayana', type: 'smartrecruiters', board: 'narayanahealth', level: 'private', dept: 'startup', org: { en: 'Narayana Health', hi: 'नारायणा हेल्थ' }, site: 'https://www.narayanahealth.org/careers' },
  { id: 'inmobi', type: 'greenhouse', board: 'inmobi', level: 'private', dept: 'it', org: { en: 'InMobi', hi: 'InMobi' }, site: 'https://www.inmobi.com/company/careers' },
  { id: 'sigmoid', type: 'greenhouse', board: 'sigmoid', level: 'private', dept: 'it', org: { en: 'Sigmoid', hi: 'Sigmoid' }, site: 'https://www.sigmoid.com/careers/' },
  { id: 'glance', type: 'greenhouse', board: 'glance', level: 'private', dept: 'startup', org: { en: 'Glance', hi: 'Glance' }, site: 'https://glance.com/careers' },
  { id: 'airbnb', type: 'greenhouse', board: 'airbnb', level: 'private', dept: 'startup', org: { en: 'Airbnb India', hi: 'Airbnb India' }, site: 'https://careers.airbnb.com' },
  { id: 'cred', type: 'lever', board: 'cred', level: 'private', dept: 'startup', org: { en: 'CRED', hi: 'CRED' }, site: 'https://careers.cred.club' },
  { id: 'meesho', type: 'lever', board: 'meesho', level: 'private', dept: 'ecom', org: { en: 'Meesho', hi: 'Meesho' }, site: 'https://www.meesho.io/jobs' },
  { id: 'paytm', type: 'lever', board: 'paytm', level: 'private', dept: 'startup', org: { en: 'Paytm', hi: 'Paytm' }, site: 'https://paytm.com/careers' },
  { id: 'zeta', type: 'lever', board: 'zeta', level: 'private', dept: 'it', org: { en: 'Zeta', hi: 'Zeta' }, site: 'https://www.zeta.tech/careers' },
  { id: 'groww', type: 'greenhouse', board: 'groww', level: 'private', dept: 'startup', org: { en: 'Groww', hi: 'Groww' }, site: 'https://groww.in/careers' },
  { id: 'druva', type: 'greenhouse', board: 'druva', level: 'private', dept: 'it', org: { en: 'Druva', hi: 'Druva' }, site: 'https://www.druva.com/careers' },
];
