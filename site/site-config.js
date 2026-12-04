// ===================================================================
//  Website ki basic jaankari — yahan badlein, har page par apne aap lagu hogi
// ===================================================================
const SITE = {
  name: 'RojgarNest',
  tagline: { hi: 'सरकारी + प्राइवेट नौकरी की हर ख़बर', en: 'Sarkari + Private Jobs' },
  startYear: 2026,
};

// Header ka main menu — teen alag hisse: Naukriyan / Railway / Flights
const MAIN_NAV = [
  { href: './', icon: '💼', hi: 'नौकरियाँ', en: 'Jobs' },
  { href: 'railway.html', icon: '🚆', hi: 'रेलवे', en: 'Railway' },
  { href: 'flights.html', icon: '✈️', hi: 'फ़्लाइट', en: 'Flights' },
];
function mainNavHtml() {
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  return `<nav class="main-nav" aria-label="Main">${MAIN_NAV.map(l => `<a href="${l.href}" class="${here === (l.href === './' ? 'index.html' : l.href) ? 'active' : ''}"><span>${l.icon}</span><span class="only-hi">${l.hi}</span><span class="only-en">${l.en}</span></a>`).join('')}</nav>`;
}

// Travel partner EizyTrips ki services — har link par RojgarNest ka tag
const EIZY_REF = 'utm_source=rojgarnest&utm_medium=referral&ref=rojgarnest';
const EIZY_SERVICES = [
  { href: `https://www.eizytrips.com/hotel?${EIZY_REF}&utm_campaign=rojgarnest_hotels`, cls: 'hotel', icon: '🏨', hi: ['होटल बुकिंग', 'देश-विदेश के होटल · EizyTrips पर'], en: ['Hotel Booking', 'Hotels in India & abroad · on EizyTrips'] },
  { href: `https://www.eizytrips.com/bus?${EIZY_REF}&utm_campaign=rojgarnest_bus`, cls: 'bus', icon: '🚌', hi: ['बस टिकट', 'शहरों के बीच बस बुकिंग · EizyTrips पर'], en: ['Bus Tickets', 'Intercity bus booking · on EizyTrips'] },
  { href: `https://www.eizytrips.com/visa?${EIZY_REF}&utm_campaign=rojgarnest_visa`, cls: 'visa', icon: '🛂', hi: ['वीज़ा सेवाएँ', 'टूरिस्ट · बिज़नेस · मेडिकल वीज़ा · EizyTrips पर'], en: ['Visa Services', 'Tourist · Business · Medical visas · on EizyTrips'] },
  { href: `https://www.eizytrips.com/visa?${EIZY_REF}&utm_campaign=rojgarnest_student_visa`, cls: 'svisa', icon: '🎓', hi: ['स्टूडेंट वीज़ा', 'हम केवल जानकारी देते हैं — वीज़ा में RojgarNest की कोई भूमिका या सहायता नहीं है। वीज़ा के लिए सीधे EizyTrips से संपर्क करें; आगे की पूरी प्रक्रिया EizyTrips ही देखेगा।'], en: ['Student Visa', 'We only provide information — RojgarNest has no role in or help with visas. Contact EizyTrips directly; EizyTrips alone handles the entire process.'] },
];
// Admissions page ke liye sirf student visa card
function studentVisaCardHtml() {
  const s = EIZY_SERVICES.find(x => x.cls === 'svisa');
  return `<a class="svc ${s.cls}" href="${s.href}" target="_blank" rel="noopener sponsored"><span class="svc-icon">${s.icon}</span>
    <span class="svc-text"><b><span class="only-hi">${s.hi[0]}</span><span class="only-en">${s.en[0]}</span></b>
    <small><span class="only-hi">${s.hi[1]}</span><span class="only-en">${s.en[1]}</span></small></span><span class="svc-go">→</span></a>`;
}

// Home page par bade service cards (Railway / Flights / Study)
function serviceCardsHtml() {
  const cards = [
    { href: 'current-affairs.html', cls: 'news', icon: '📰', hi: ['डेली करेंट अफेयर्स', 'आज की देश-दुनिया की मुख्य ख़बरें · श्रेणी के हिसाब से'], en: ['Daily Current Affairs', 'National & world events of the day · category-wise'] },
    { href: 'mock-test.html', cls: 'mock', icon: '📝', hi: ['फ्री मॉक टेस्ट', 'GK · संविधान · विज्ञान · गणित — उत्तर व व्याख्या के साथ'], en: ['Free Mock Tests', 'GK · Polity · Science · Maths — with answers'] },
    { href: './#tab=material', cls: 'study', icon: '📚', hi: ['स्टडी मटेरियल', 'NCERT · सिलेबस · पिछले प्रश्न पत्र · मुफ़्त कोर्स'], en: ['Study Material', 'NCERT · Syllabus · Previous papers · Free courses'] },
    { href: './#tab=deputation', cls: 'news', icon: '📄', hi: ['Deputation Vacancies', 'केंद्र व राज्य सरकार के विभागों की प्रतिनियुक्ति भर्तियाँ'], en: ['Deputation Vacancies', 'Central and State government department openings'] },
    { href: 'admissions.html', cls: 'adm', icon: '🎓', hi: ['एडमिशन अपडेट', 'स्कूल · कॉलेज · CUET · JEE · NEET · काउंसलिंग'], en: ['Admissions', 'School · College · CUET · JEE · NEET · Counselling'] },
    // Travel enquiry naukri site ka mukhya hissa nahi — isliye sabse aakhir mein
    { href: 'railway.html', cls: 'rail', icon: '🚆', hi: ['रेलवे इंक्वायरी', 'स्टेशन व तारीख से ट्रेनें · समय · आधिकारिक सीट/किराया'], en: ['Railway Enquiry', 'Trains by stations and date · timings · official seats/fares'] },
    { href: 'flights.html', cls: 'air', icon: '✈️', hi: ['फ़्लाइट इंक्वायरी', 'शहर व तारीख से फ़्लाइट · समय · किराया व बुकिंग'], en: ['Flight Enquiry', 'Flights by cities and date · timings · fares & booking'] },
    // Travel partner EizyTrips ki services (RojgarNest tag ke saath — booking ka credit hamein)
    ...EIZY_SERVICES.map(s => ({ ...s, ext: true })),
  ];
  return cards.map(c => `<a class="svc ${c.cls}" href="${c.href}"${c.ext ? ' target="_blank" rel="noopener sponsored"' : ''}>
    <span class="svc-icon">${c.icon}</span>
    <span class="svc-text"><b><span class="only-hi">${c.hi[0]}</span><span class="only-en">${c.en[0]}</span></b>
    <small><span class="only-hi">${c.hi[1]}</span><span class="only-en">${c.en[1]}</span></small></span>
    <span class="svc-go">→</span></a>`).join('');
}

// ===================================================================
//  Why RojgarNest — hamari khaasiyat (home page + About page)
// ===================================================================
const WHY_POINTS = [
  { icon: '🏛️🏢', en: ['Government + Private jobs, together', 'Most job sites show only sarkari jobs or only private jobs. RojgarNest brings both — Central & State Government, PSUs, banks, hospitals, and openings from top private companies — on one page.'],
    hi: ['सरकारी + प्राइवेट नौकरियाँ, एक साथ', 'ज़्यादातर साइटें या तो सिर्फ़ सरकारी या सिर्फ़ प्राइवेट नौकरी दिखाती हैं। RojgarNest पर केंद्र व राज्य सरकार, PSU, बैंक, अस्पताल और बड़ी प्राइवेट कंपनियों की भर्तियाँ — सब एक जगह।'] },
  { icon: '📍', en: ['State & district-wise', 'Pick your state — and even your district — to see only what matters to you: state government jobs, Central jobs open to all, private openings near you, and Rozgar Melas from District Employment Exchanges.'],
    hi: ['राज्य और ज़िले के हिसाब से', 'अपना राज्य — और ज़िला भी — चुनें: राज्य सरकार की नौकरियाँ, सभी के लिए खुली केंद्र सरकार की भर्तियाँ, आपके पास की प्राइवेट नौकरियाँ और ज़िला रोज़गार कार्यालयों के रोज़गार मेले।'] },
  { icon: '✅', en: ['Straight from official sources', 'Every update is collected automatically from official commission, department, employment-exchange and company career websites — with the official notification and apply link. No rumours, no copy-paste.'],
    hi: ['सीधे आधिकारिक स्रोतों से', 'हर जानकारी आयोगों, विभागों, रोज़गार कार्यालयों और कंपनियों की आधिकारिक वेबसाइटों से अपने आप ली जाती है — आधिकारिक नोटिफ़िकेशन और आवेदन लिंक के साथ। कोई अफ़वाह नहीं।'] },
  { icon: '🔄', en: ['Updated daily, expired jobs removed', 'Our system checks sources every day. Jobs whose last date has passed or that companies have closed are removed automatically — so you never waste time on an old vacancy.'],
    hi: ['रोज़ अपडेट, पुरानी नौकरियाँ अपने आप हटें', 'हमारा सिस्टम हर दिन स्रोत जाँचता है। जिनकी अंतिम तिथि निकल गई या जो बंद हो गईं, वे अपने आप हट जाती हैं — पुरानी भर्ती पर समय बर्बाद नहीं।'] },
  { icon: '📄', en: ['Key details without opening the PDF', 'We read the notification PDF for you and show posts, age limit, application fee, qualification, salary and selection process right on the job card.'],
    hi: ['PDF खोले बिना मुख्य जानकारी', 'हम आपके लिए नोटिफ़िकेशन PDF पढ़कर पद, आयु सीमा, आवेदन शुल्क, योग्यता, वेतन और चयन प्रक्रिया सीधे दिखाते हैं।'] },
  { icon: '🎓', en: ['Find jobs by your qualification', 'Filter by 10th, 12th, ITI, Diploma, Graduate, B.Tech, MBA, CA, PhD, MBBS or Nursing — and by category like Bank, Railway, Police, Teacher, Hospital or IT.'],
    hi: ['अपनी योग्यता से नौकरी खोजें', '10वीं, 12वीं, ITI, डिप्लोमा, ग्रेजुएट, B.Tech, MBA, CA, PhD, MBBS या नर्सिंग — और बैंक, रेलवे, पुलिस, शिक्षक, अस्पताल, IT जैसी श्रेणियों से छाँटें।'] },
  { icon: '📚', en: ['More than jobs', 'Admit cards, results, answer keys, syllabus and previous papers, free official study platforms — plus Railway and Flight enquiry for your exam travel.'],
    hi: ['नौकरी से भी ज़्यादा', 'एडमिट कार्ड, रिजल्ट, आंसर की, सिलेबस और पिछले प्रश्न पत्र, मुफ़्त आधिकारिक पढ़ाई प्लेटफ़ॉर्म — साथ में परीक्षा यात्रा के लिए रेलवे और फ़्लाइट इंक्वायरी।'] },
  { icon: '🆓', en: ['100% free, honest and safe', 'No registration, no fees, no agents, no "guaranteed job" promises. Available in Hindi and English. We only share information — you always apply on the official website.'],
    hi: ['100% मुफ़्त, ईमानदार और सुरक्षित', 'न रजिस्ट्रेशन, न फ़ीस, न एजेंट, न "पक्की नौकरी" का वादा। हिंदी और अंग्रेज़ी दोनों में। हम सिर्फ़ जानकारी देते हैं — आवेदन हमेशा आधिकारिक वेबसाइट पर।'] },
];
function whyHtml() {
  return `<div class="why-head"><h2><span class="only-en">Why RojgarNest? What makes us different</span><span class="only-hi">RojgarNest क्यों? हम दूसरों से अलग कैसे हैं</span></h2>
    <p><span class="only-en">One place for every job seeker in India — government and private, from your state to your district.</span><span class="only-hi">भारत के हर नौकरी खोजने वाले के लिए एक जगह — सरकारी और प्राइवेट, आपके राज्य से आपके ज़िले तक।</span></p></div>
    <div class="why-grid">${WHY_POINTS.map(p => `<div class="why-card"><span class="why-icon">${p.icon}</span>
      <h3><span class="only-en">${p.en[0]}</span><span class="only-hi">${p.hi[0]}</span></h3>
      <p><span class="only-en">${p.en[1]}</span><span class="only-hi">${p.hi[1]}</span></p></div>`).join('')}</div>`;
}

// Home page: state / category ke SEO pages ke links (Google ke liye andar ke links)
const BROWSE = {
  states: ['Uttar Pradesh', 'Bihar', 'Rajasthan', 'Madhya Pradesh', 'Maharashtra', 'Haryana', 'Punjab', 'Delhi', 'Gujarat', 'West Bengal', 'Jharkhand', 'Odisha', 'Tamil Nadu', 'Karnataka', 'Telangana', 'Andhra Pradesh', 'Kerala', 'Assam', 'Uttarakhand', 'Himachal Pradesh', 'Chhattisgarh', 'Jammu & Kashmir'],
  cats: [['10th-pass-jobs', '10th Pass'], ['12th-pass-jobs', '12th Pass'], ['graduate-jobs', 'Graduate'], ['btech-engineering-jobs', 'B.Tech / Engineering'], ['iti-jobs', 'ITI'], ['diploma-jobs', 'Diploma'],
    ['bank-jobs', 'Bank'], ['railway-jobs', 'Railway'], ['police-defence-jobs', 'Police & Defence'], ['teacher-jobs', 'Teacher'], ['hospital-medical-jobs', 'Hospital & Medical'], ['it-software-jobs', 'IT & Software'],
    ['ssc-jobs', 'SSC'], ['admit-card', 'Admit Card'], ['result', 'Result'], ['answer-key', 'Answer Key'], ['rozgar-mela', 'Rozgar Mela']],
};
const stSlug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function browseHtml() {
  return `<h2><span class="only-en">Browse jobs by state & category</span><span class="only-hi">राज्य और श्रेणी के हिसाब से नौकरियाँ</span></h2>
    <p class="seo-chips">${BROWSE.states.map(s => `<a href="naukri/${stSlug(s)}-sarkari-naukri.html">${s} Sarkari Naukri</a>`).join(' ')}</p>
    <p class="seo-chips">${BROWSE.cats.map(([f, l]) => `<a href="naukri/${f}.html">${l} Jobs</a>`).join(' ')}</p>
    <p><a class="chip-clear" href="naukri/index.html"><span class="only-en">All states & categories →</span><span class="only-hi">सभी राज्य और श्रेणियाँ →</span></a></p>`;
}

// ===================================================================
//  Advertisement — yahan ad jodein. Har ad par "विज्ञापन / Advertisement" label apne aap lagta hai.
//  slot: 'home' (home page, cards ke neeche) | 'page' (Current Affairs, Mock Test, About... pages)
//  until: is tareekh ke baad ad apne aap hat jayega (YYYY-MM-DD)
//  Udaharan:
//  { slot: 'home', img: 'assets/ads/abc-coaching.jpg', url: 'https://example.com', alt: { en: 'ABC Coaching — SSC batch', hi: 'ABC कोचिंग — SSC बैच' }, until: '2027-01-31' },
// ===================================================================
const ADS = [];

// Site ka rule: betting / gambling / casino jaise ads kabhi nahi chalenge — ADS list mein galti se aa jayen to bhi yahin ruk jayenge
const BANNED_AD = /bet|gambl|casino|satta|matka|rumm?y|poker|teen ?patti|lotter|jackpot|fantasy|1xbet|dafa|parimatch|aviator|जुआ|सट्टा|कसीनो|लॉटरी/i;
function adHtml(slot) {
  const today = new Date().toISOString().slice(0, 10);
  const list = ADS.filter(a => a.slot === slot && (!a.until || a.until >= today) && !BANNED_AD.test([a.url, a.alt, a.title, a.img].join(' ')));
  const label = '<span class="ad-label"><span class="only-hi">विज्ञापन</span><span class="only-en">Advertisement</span></span>';
  if (list.length) {
    const a = list[Math.floor(Math.random() * list.length)]; // kai ads hon to baari-baari
    return `<div class="ad-box">${label}<a href="${a.url}" target="_blank" rel="sponsored noopener noreferrer">
      <img src="${a.img}" alt="${(a.alt && (a.alt.en || a.alt.hi)) || 'Advertisement'}" loading="lazy"></a></div>`;
  }
  // Koi ad nahi: advertisers ke liye chhota sa box
  return `<a class="ad-house" href="advertise.html">📣 <span class="only-hi">अपनी कोचिंग, किताबें या कोर्स लाखों नौकरी खोजने वालों तक पहुँचाएँ — <b>यहाँ विज्ञापन दें →</b></span><span class="only-en">Reach job seekers across India with your coaching, books or courses — <b>Advertise here →</b></span></a>`;
}
function renderAds() { document.querySelectorAll('[data-ad-slot]').forEach(el => { el.innerHTML = adHtml(el.dataset.adSlot); }); }

// Footer — home page aur baaki sab pages par ek jaisa
const FOOTER_LINKS = [
  { href: 'about.html', hi: 'हमारे बारे में', en: 'About Us' },
  { href: 'disclaimer.html', hi: 'अस्वीकरण', en: 'Disclaimer' },
  { href: 'terms.html', hi: 'नियम और शर्तें', en: 'Terms and Conditions' },
  { href: 'privacy.html', hi: 'गोपनीयता नीति', en: 'Privacy Policy' },
  { href: 'editorial-policy.html', hi: 'संपादकीय नीति', en: 'Editorial Policy' },
  { href: 'contact.html', hi: 'संपर्क करें', en: 'Contact Us' },
  { href: 'advertise.html', hi: 'विज्ञापन दें', en: 'Advertise with us' },
  { href: 'sitemap.html', hi: 'साइटमैप', en: 'Sitemap' },
];

// ===================================================================
//  Fraud alert — About, Disclaimer, Contact aur home page par ek jaisa
// ===================================================================
const FRAUD_NOTICE = {
  hi: `
    <h2 id="fraud">⚠️ महत्वपूर्ण सूचना: धोखाधड़ी से सावधान रहें</h2>
    <p>${SITE.name} एक <b>पूरी तरह निःशुल्क सूचना सेवा</b> है। उपयोगकर्ताओं की सुरक्षा के लिए हम स्पष्ट करते हैं कि:</p>
    <ul>
      <li>हम किसी भी जानकारी, सेवा, आवेदन, एडमिट कार्ड, रिजल्ट या नौकरी के लिए <b>कोई अनिवार्य शुल्क, फ़ीस या भुगतान नहीं लेते</b>।</li>
      <li>RojgarNest साइट संचालन के लिए <b>स्वैच्छिक सहयोग या डोनेशन</b> स्वीकार कर सकता है। इससे किसी नौकरी, चयन या सेवा की गारंटी नहीं मिलती। केवल हमारी आधिकारिक वेबसाइट पर प्रकाशित भुगतान विवरण का उपयोग करें।</li>
      <li>${SITE.name} का <b>कोई एजेंट, प्रतिनिधि, कर्मचारी या फ़्रेंचाइज़ी नहीं है</b>। किसी भी व्यक्ति या संस्था को हमारी ओर से संपर्क करने या पैसे लेने के लिए अधिकृत नहीं किया गया है।</li>
      <li>हम फ़ोन, WhatsApp, SMS, सोशल मीडिया या ईमेल के माध्यम से नौकरी का प्रस्ताव, "पक्की नौकरी", "सीट" या "सेटिंग" का कोई वादा नहीं करते।</li>
    </ul>
    <p><b>यदि कोई व्यक्ति ${SITE.name} के नाम पर आपसे पैसे की माँग करता है, तो:</b></p>
    <ol>
      <li>कोई भुगतान न करें, और अपना OTP, बैंक विवरण, आधार या पासवर्ड किसी से साझा न करें।</li>
      <li>तुरंत नज़दीकी पुलिस स्टेशन में, या राष्ट्रीय साइबर अपराध पोर्टल <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a> पर शिकायत दर्ज करें, अथवा साइबर हेल्पलाइन <b>1930</b> पर कॉल करें।</li>
      <li>कृपया हमें भी <a href="contact.html">संपर्क पेज</a> के माध्यम से सूचित करें, ताकि हम अन्य उपयोगकर्ताओं को सतर्क कर सकें।</li>
    </ol>`,
  en: `
    <h2 id="fraud">⚠️ Important Notice: Beware of Fraud</h2>
    <p>${SITE.name} is a <b>completely free information service</b>. For the safety of our users, we clearly state that:</p>
    <ul>
      <li>We <b>do not charge or require any payment</b> for information, services, applications, admit cards, results or jobs.</li>
      <li>RojgarNest may accept <b>voluntary support or donations</b> to operate the site. A donation never guarantees a job, selection or service. Use only payment details published on our official website.</li>
      <li>${SITE.name} has <b>no agents, representatives, employees or franchisees</b>. No person or organisation is authorised to contact you or collect money on our behalf.</li>
      <li>We never offer jobs, "guaranteed selection", "seats" or "settings" through phone calls, WhatsApp, SMS, social media or email.</li>
    </ul>
    <p><b>If anyone demands money from you in the name of ${SITE.name}:</b></p>
    <ol>
      <li>Do not make any payment, and never share your OTP, bank details, Aadhaar or passwords.</li>
      <li>Report it immediately at your nearest police station or on the National Cyber Crime Reporting Portal <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a>, or call the cyber crime helpline <b>1930</b>.</li>
      <li>Please also inform us through our <a href="contact.html">Contact page</a> so that we can alert other users.</li>
    </ol>`,
};
function renderFraud(el) {
  el.innerHTML = `<div class="fraud-box"><div class="only-hi">${FRAUD_NOTICE.hi}</div><div class="only-en">${FRAUD_NOTICE.en}</div></div>`;
}

function renderSiteFooter(el) {
  const year = new Date().getFullYear();
  const yr = year > SITE.startYear ? `${SITE.startYear} - ${year}` : `${year}`;
  el.innerHTML = `
    <div class="wrap foot-note">
      <p class="only-hi">ℹ️ ${SITE.name} केवल मुफ़्त जानकारी देता है। हम नौकरी की कोई गारंटी नहीं देते और किसी भर्ती या परीक्षा से हमारा कोई संबंध नहीं है। आवेदन से पहले आधिकारिक वेबसाइट पर जानकारी ज़रूर जाँचें।</p>
      <p class="only-en">ℹ️ ${SITE.name} only provides free information. We do not guarantee any job and have no role in any recruitment or exam. Always verify details on the official website before applying.</p>
      <p class="only-hi fraud-line">⚠️ हम भर्ती के लिए कोई शुल्क नहीं लेते और हमारा कोई एजेंट या कर्मचारी नहीं है। स्वैच्छिक सहयोग केवल इसी आधिकारिक वेबसाइट पर प्रकाशित भुगतान विवरण से दें। नौकरी का वादा करके पैसे माँगने वाले की शिकायत पुलिस, <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a> या हेल्पलाइन 1930 पर करें और <a href="contact.html">हमें बताएँ</a>। <a href="disclaimer.html#fraud">पूरी सूचना →</a></p>
      <p class="only-en fraud-line">⚠️ We charge no recruitment fees and have no agents or employees. Voluntary support, if offered, must use only payment details published on this official website. Report anyone promising a job for money to the police, <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a> or helpline 1930, and <a href="contact.html">let us know</a>. <a href="disclaimer.html#fraud">Full notice →</a></p>
    </div>
    <div class="wrap foot-bar">
      <div class="foot-left"><div class="copy"><img src="assets/logo-icon-t.webp?v=4" width="256" height="256" alt="" class="foot-logo">© ${yr} ${SITE.name}. <span class="only-hi">सर्वाधिकार सुरक्षित।</span><span class="only-en">All Rights Reserved.</span></div>
      <nav class="foot-links" aria-label="Footer">${FOOTER_LINKS.map(l => `<a href="${l.href}"><span class="only-hi">${l.hi}</span><span class="only-en">${l.en}</span></a>`).join('')}</nav></div>
      <div class="visits" data-visits hidden></div>
    </div>`;
}
