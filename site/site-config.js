// ===================================================================
//  Website ki basic jaankari — yahan badlein, har page par apne aap lagu hogi
// ===================================================================
const SITE = {
  name: 'NaukriNest',
  tagline: { hi: 'आपका अपना जॉब पोर्टल', en: 'Aapka Apna Job Portal' },
  startYear: 2026,
  // Contact page par dikhne wala email. Khaali ho to "jald update hoga" dikhega.
  contactEmail: '',
};

// Header ka main menu — teen alag hisse: Naukriyan / Railway / Flights
const MAIN_NAV = [
  { href: 'index.html', icon: '💼', hi: 'नौकरियाँ', en: 'Jobs' },
  { href: 'railway.html', icon: '🚆', hi: 'रेलवे', en: 'Railway' },
  { href: 'flights.html', icon: '✈️', hi: 'फ़्लाइट', en: 'Flights' },
];
function mainNavHtml() {
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  return `<nav class="main-nav" aria-label="Main">${MAIN_NAV.map(l => `<a href="${l.href}" class="${here === l.href ? 'active' : ''}"><span>${l.icon}</span><span class="only-hi">${l.hi}</span><span class="only-en">${l.en}</span></a>`).join('')}</nav>`;
}

// Home page par bade service cards (Railway / Flights / Study)
function serviceCardsHtml() {
  const cards = [
    { href: 'railway.html', cls: 'rail', icon: '🚆', hi: ['रेलवे इंक्वायरी', 'लाइव ट्रेन स्थिति · PNR · ट्रेन शेड्यूल · IRCTC बुकिंग'], en: ['Railway Enquiry', 'Live train status · PNR · Train schedule · IRCTC booking'] },
    { href: 'flights.html', cls: 'air', icon: '✈️', hi: ['फ़्लाइट इंक्वायरी', 'रूट खोजें · अभी उड़ रही फ़्लाइट · एयरलाइन ऑफ़र'], en: ['Flight Enquiry', 'Route finder · Flights in the air now · Airline offers'] },
    { href: 'index.html#tab=material', cls: 'study', icon: '📚', hi: ['स्टडी मटेरियल', 'NCERT · सिलेबस · पिछले प्रश्न पत्र · मुफ़्त कोर्स'], en: ['Study Material', 'NCERT · Syllabus · Previous papers · Free courses'] },
  ];
  return cards.map(c => `<a class="svc ${c.cls}" href="${c.href}">
    <span class="svc-icon">${c.icon}</span>
    <span class="svc-text"><b><span class="only-hi">${c.hi[0]}</span><span class="only-en">${c.en[0]}</span></b>
    <small><span class="only-hi">${c.hi[1]}</span><span class="only-en">${c.en[1]}</span></small></span>
    <span class="svc-go">→</span></a>`).join('');
}

// Footer — home page aur baaki sab pages par ek jaisa
const FOOTER_LINKS = [
  { href: 'about.html', hi: 'हमारे बारे में', en: 'About Us' },
  { href: 'disclaimer.html', hi: 'अस्वीकरण', en: 'Disclaimer' },
  { href: 'terms.html', hi: 'नियम और शर्तें', en: 'Terms and Conditions' },
  { href: 'privacy.html', hi: 'गोपनीयता नीति', en: 'Privacy Policy' },
  { href: 'contact.html', hi: 'संपर्क करें', en: 'Contact Us' },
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
      <li>हम किसी भी जानकारी, सेवा, आवेदन, एडमिट कार्ड, रिजल्ट या नौकरी के लिए <b>कोई शुल्क, फ़ीस या भुगतान नहीं लेते</b>।</li>
      <li>हम किसी भी प्रकार का <b>डोनेशन, चंदा या फ़ंडिंग अभियान (funding campaign) नहीं चलाते</b>।</li>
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
      <li>We <b>do not charge any fee or accept any payment</b> for any information, service, application, admit card, result or job.</li>
      <li>We <b>do not run any donation, contribution or funding campaign</b> of any kind.</li>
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
      <p class="only-hi fraud-line">⚠️ हम कोई शुल्क नहीं लेते, कोई फ़ंडिंग अभियान नहीं चलाते और हमारा कोई एजेंट या कर्मचारी नहीं है। हमारे नाम पर पैसे माँगने वाले की शिकायत पुलिस, <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a> या हेल्पलाइन 1930 पर करें और <a href="contact.html">हमें बताएँ</a>। <a href="disclaimer.html#fraud">पूरी सूचना →</a></p>
      <p class="only-en fraud-line">⚠️ We charge no fees, run no funding campaigns and have no agents or employees. Report anyone demanding money in our name to the police, <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a> or helpline 1930, and <a href="contact.html">let us know</a>. <a href="disclaimer.html#fraud">Full notice →</a></p>
    </div>
    <div class="wrap foot-bar">
      <div class="copy"><img src="assets/logo-icon-t.png" alt="" class="foot-logo">© ${yr} ${SITE.name}. <span class="only-hi">सर्वाधिकार सुरक्षित।</span><span class="only-en">All Rights Reserved.</span></div>
      <nav class="foot-links" aria-label="Footer">${FOOTER_LINKS.map(l => `<a href="${l.href}"><span class="only-hi">${l.hi}</span><span class="only-en">${l.en}</span></a>`).join('')}</nav>
    </div>`;
}
