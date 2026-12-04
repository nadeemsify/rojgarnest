/* Admissions page: school + college admission ki taaza khabar (roz official sites se) + official admission portals.
   Data: data/admissions.json (scraper/admissions.js roz banata hai). Bhasha page.js badalta hai (html lang). */
(function () {
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'hi';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = {
    hi: { live: '🔴 ताज़ा एडमिशन अपडेट', liveNote: 'आधिकारिक वेबसाइटों से रोज़ अपने-आप अपडेट', portals: '🏛️ आधिकारिक एडमिशन पोर्टल', all: 'सभी', school: '🏫 स्कूल', college: '🎓 कॉलेज / यूनिवर्सिटी', govt: 'सरकारी', private: 'प्राइवेट', search: 'खोजें: CUET, JoSAA, NIOS, VIT...', open: 'खोलें →', seen: 'जुड़ा', updated: d => `अपडेट: ${d}`, empty: 'इस फ़िल्टर में अभी कोई अपडेट नहीं — नीचे पोर्टल देखें।', pdf: 'PDF', sites: (ok, n) => `${ok}/${n} वेबसाइटें जाँची गईं`, note: 'ℹ️ RojgarNest सिर्फ़ जानकारी देता है। एडमिशन, फ़ीस और तारीख़ हमेशा संस्था की आधिकारिक वेबसाइट पर ही जाँचें। किसी एजेंट को "पक्की सीट" के लिए पैसे न दें।', more: n => `और ${n} अपडेट दिखाएँ` },
    en: { live: '🔴 Latest admission updates', liveNote: 'Auto-updated daily from official websites', portals: '🏛️ Official admission portals', all: 'All', school: '🏫 School', college: '🎓 College / University', govt: 'Government', private: 'Private', search: 'Search: CUET, JoSAA, NIOS, VIT...', open: 'Open →', seen: 'Added', updated: d => `Updated: ${d}`, empty: 'No updates for this filter right now — see the portals below.', pdf: 'PDF', sites: (ok, n) => `${ok}/${n} websites checked`, note: 'ℹ️ RojgarNest only shares information. Always confirm admission, fees and dates on the institution\'s official website. Never pay an agent for a "confirmed seat".', more: n => `Show ${n} more updates` },
  };
  const t = k => T[lang()][k];

  // Official portals (roz badalte nahi, isliye yahin rakhe)
  const PORTALS = [
    // School: sarkari
    { level: 'school', sector: 'govt', icon: '🌳', name: 'Navodaya Vidyalaya (JNVST)', hi: 'नवोदय विद्यालय — कक्षा 6 व 9 प्रवेश परीक्षा', en: 'Class 6 & 9 entrance test (JNVST)', url: 'https://navodaya.gov.in/nvs/en/Admission-JNVST/' },
    { level: 'school', sector: 'govt', icon: '🏫', name: 'Kendriya Vidyalaya', hi: 'केंद्रीय विद्यालय — कक्षा 1 और अन्य कक्षाओं में प्रवेश', en: 'Admission to Class 1 and other classes', url: 'https://kvsangathan.nic.in/' },
    { level: 'school', sector: 'govt', icon: '🎖️', name: 'Sainik School (AISSEE)', hi: 'सैनिक स्कूल — कक्षा 6 व 9 प्रवेश परीक्षा (NTA)', en: 'Class 6 & 9 entrance exam by NTA', url: 'https://exams.nta.nic.in/sainik-school-society/' },
    { level: 'school', sector: 'govt', icon: '🪖', name: 'Rashtriya Military School (RMS CET)', hi: 'राष्ट्रीय मिलिट्री स्कूल प्रवेश परीक्षा', en: 'Rashtriya Military School entrance test', url: 'https://exams.nta.nic.in/rmscet/' },
    { level: 'school', sector: 'govt', icon: '📘', name: 'NIOS — Open Schooling', hi: '10वीं/12वीं ओपन स्कूल में प्रवेश', en: 'Open school admission for Class 10 / 12', url: 'https://www.nios.ac.in/' },
    { level: 'school', sector: 'govt', icon: '🎒', name: 'SHRESHTA (NETS)', hi: 'SC छात्रों के लिए अच्छे निजी स्कूलों में मुफ़्त पढ़ाई', en: 'Free residential schooling for SC students in top private schools', url: 'https://exams.nta.nic.in/shreshta/' },
    // College: sarkari
    { level: 'college', sector: 'govt', icon: '🎓', name: 'CUET (UG)', hi: 'केंद्रीय व कई राज्य विश्वविद्यालयों में ग्रेजुएशन प्रवेश', en: 'UG admission to central & many state universities', url: 'https://cuet.nta.nic.in/' },
    { level: 'college', sector: 'govt', icon: '📜', name: 'CUET (PG)', hi: 'पोस्ट-ग्रेजुएशन प्रवेश परीक्षा', en: 'Post-graduate entrance test', url: 'https://exams.nta.nic.in/cuet-pg/' },
    { level: 'college', sector: 'govt', icon: '⚙️', name: 'JEE Main', hi: 'इंजीनियरिंग प्रवेश परीक्षा (NIT, IIIT)', en: 'Engineering entrance (NITs, IIITs)', url: 'https://jeemain.nta.nic.in/' },
    { level: 'college', sector: 'govt', icon: '🏛️', name: 'JoSAA Counselling', hi: 'IIT / NIT / IIIT सीट आवंटन', en: 'IIT / NIT / IIIT seat allocation', url: 'https://josaa.nic.in/' },
    { level: 'college', sector: 'govt', icon: '🪑', name: 'CSAB Counselling', hi: 'NIT+ स्पेशल राउंड काउंसलिंग', en: 'NIT+ special-round counselling', url: 'https://csab.nic.in/' },
    { level: 'college', sector: 'govt', icon: '🩺', name: 'NEET (UG)', hi: 'MBBS / BDS / नर्सिंग प्रवेश परीक्षा', en: 'MBBS / BDS / nursing entrance', url: 'https://neet.nta.nic.in/' },
    { level: 'college', sector: 'govt', icon: '🏥', name: 'MCC Medical Counselling', hi: 'मेडिकल ऑल इंडिया कोटा काउंसलिंग', en: 'All-India quota medical counselling', url: 'https://mcc.nic.in/' },
    { level: 'college', sector: 'govt', icon: '🧑‍⚕️', name: 'NEET PG — NBEMS', hi: 'मेडिकल पोस्ट-ग्रेजुएशन प्रवेश', en: 'Medical post-graduate entrance', url: 'https://natboard.edu.in/' },
    { level: 'college', sector: 'govt', icon: '🏫', name: 'University of Delhi (CSAS)', hi: 'दिल्ली विश्वविद्यालय एडमिशन पोर्टल', en: 'Delhi University admission portal', url: 'https://admission.uod.ac.in/' },
    { level: 'college', sector: 'govt', icon: '📚', name: 'IGNOU Admission', hi: 'डिस्टेंस / ओपन यूनिवर्सिटी प्रवेश', en: 'Distance / open university admission', url: 'https://ignouadmission.samarth.edu.in/' },
    { level: 'college', sector: 'govt', icon: '💼', name: 'CAT (IIMs)', hi: 'IIM व MBA प्रवेश परीक्षा', en: 'IIM & MBA entrance', url: 'https://iimcat.ac.in/' },
    { level: 'college', sector: 'govt', icon: '📊', name: 'CMAT', hi: 'मैनेजमेंट प्रवेश परीक्षा (NTA)', en: 'Management entrance (NTA)', url: 'https://cmat.nta.nic.in/' },
    { level: 'college', sector: 'govt', icon: '⚖️', name: 'CLAT (NLUs)', hi: 'राष्ट्रीय विधि विश्वविद्यालयों में LLB / LLM प्रवेश', en: 'LLB / LLM admission to National Law Universities', url: 'https://consortiumofnlus.ac.in/' },
    { level: 'college', sector: 'govt', icon: '🍽️', name: 'NCHM JEE (Hotel Mgmt)', hi: 'होटल मैनेजमेंट प्रवेश परीक्षा', en: 'Hotel management entrance', url: 'https://exams.nta.nic.in/nchm-jee/' },
    { level: 'college', sector: 'govt', icon: '🎨', name: 'NIFT Entrance', hi: 'फ़ैशन टेक्नोलॉजी प्रवेश', en: 'Fashion technology entrance', url: 'https://www.nift.ac.in/' },
    { level: 'college', sector: 'govt', icon: '🌾', name: 'ICAR AIEEA', hi: 'कृषि विश्वविद्यालयों में प्रवेश', en: 'Agricultural university admission', url: 'https://exams.nta.nic.in/icar/' },
    { level: 'college', sector: 'govt', icon: '💰', name: 'National Scholarship Portal', hi: 'स्कूल व कॉलेज छात्रवृत्ति', en: 'School & college scholarships', url: 'https://scholarships.gov.in/' },
    // College: private
    { level: 'college', sector: 'private', icon: '🔷', name: 'VIT (VITEEE)', hi: 'VIT वेल्लोर / चेन्नई / भोपाल / AP — B.Tech प्रवेश', en: 'VIT Vellore / Chennai / Bhopal / AP — B.Tech admission', url: 'https://vit.ac.in/admissions' },
    { level: 'college', sector: 'private', icon: '🟦', name: 'SRM (SRMJEEE)', hi: 'SRM इंस्टीट्यूट — UG / PG प्रवेश', en: 'SRM Institute — UG / PG admission', url: 'https://www.srmist.edu.in/admission-india/' },
    { level: 'college', sector: 'private', icon: '🟧', name: 'BITS Pilani (BITSAT)', hi: 'BITS पिलानी / गोवा / हैदराबाद प्रवेश', en: 'BITS Pilani / Goa / Hyderabad admission', url: 'https://www.bitsadmission.com/' },
    { level: 'college', sector: 'private', icon: '🟥', name: 'Manipal (MET)', hi: 'मणिपाल एकेडमी — प्रवेश', en: 'Manipal Academy — admissions', url: 'https://www.manipal.edu/mu/admission.html' },
    { level: 'college', sector: 'private', icon: '🟨', name: 'Amity University', hi: 'एमिटी यूनिवर्सिटी — प्रवेश', en: 'Amity University — admissions', url: 'https://www.amity.edu/admission/' },
    { level: 'college', sector: 'private', icon: '🟩', name: 'Symbiosis (SET)', hi: 'सिम्बायोसिस — UG प्रवेश परीक्षा', en: 'Symbiosis — UG entrance test', url: 'https://www.set-test.org/' },
  ];

  const F = { level: '', sector: '', q: '', shown: 18 };
  let DATA = { items: [], sources: [] };
  const root = document.getElementById('admRoot');

  const norm = s => String(s || '').toLowerCase();
  const match = (o) => (!F.level || o.level === F.level) && (!F.sector || o.sector === F.sector)
    && (!F.q || norm([o.title, o.srcName, o.name, o.hi, o.en].join(' ')).includes(norm(F.q)));
  const fmtDate = d => new Date(d + 'T00:00:00').toLocaleDateString(lang() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const daysAgo = d => Math.floor((Date.now() - new Date(d + 'T00:00:00')) / 864e5);

  const seg = (key, opts) => `<div class="adm-seg" data-k="${key}">${opts.map(([v, label]) => `<button data-v="${v}" class="${F[key] === v ? 'active' : ''}">${label}</button>`).join('')}</div>`;

  function card(i) {
    const fresh = i.date && daysAgo(i.date) <= 7;
    return `<a class="adm-card ${i.sector}" href="${esc(i.url)}" target="_blank" rel="noopener">
      <div class="adm-top"><span class="adm-src">${esc(i.srcName)}</span>${fresh ? '<span class="adm-new">NEW</span>' : ''}</div>
      <h3>${esc(i.title)}</h3>
      <div class="adm-meta">
        <span class="adm-tag ${i.level}">${i.level === 'school' ? t('school') : t('college')}</span>
        <span class="adm-tag s-${i.sector}">${t(i.sector)}</span>
        ${i.isPdf ? `<span class="adm-tag pdf">📄 ${t('pdf')}</span>` : ''}
        <span class="adm-date">📅 ${i.date ? fmtDate(i.date) : `${t('seen')} ${fmtDate(i.firstSeen)}`}</span>
      </div></a>`;
  }
  const portal = p => `<a class="adm-portal ${p.sector}" href="${esc(p.url)}" target="_blank" rel="noopener">
      <span class="adm-ico">${p.icon}</span>
      <span class="adm-ptext"><b>${esc(p.name)}</b><small>${esc(lang() === 'hi' ? p.hi : p.en)}</small></span>
      <span class="adm-badge ${p.sector}">${t(p.sector)}</span></a>`;

  function render() {
    const items = DATA.items.filter(match);
    const portals = PORTALS.filter(match);
    const ok = DATA.sources.filter(s => s.ok).length;
    root.innerHTML = `
      ${typeof studentVisaCardHtml === 'function' ? `<div class="eizy-services adm-visa">${studentVisaCardHtml()}</div>` : ''}
      <div class="adm-bar">
        ${seg('level', [['', t('all')], ['school', t('school')], ['college', t('college')]])}
        ${seg('sector', [['', t('all')], ['govt', '🏛️ ' + t('govt')], ['private', '🏢 ' + t('private')]])}
        <input class="adm-q" type="search" placeholder="${esc(t('search'))}" value="${esc(F.q)}">
      </div>
      <section class="adm-sec">
        <div class="adm-head"><h2>${t('live')}</h2>
          <span class="adm-sub">${t('liveNote')}${DATA.updatedAt ? ` · ${t('updated')(new Date(DATA.updatedAt).toLocaleString(lang() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}` : ''}${DATA.sources.length ? ` · ${t('sites')(ok, DATA.sources.length)}` : ''}</span></div>
        ${items.length ? `<div class="adm-grid">${items.slice(0, F.shown).map(card).join('')}</div>` : `<div class="empty">${t('empty')}</div>`}
        ${items.length > F.shown ? `<button class="more" data-more>${t('more')(items.length - F.shown)}</button>` : ''}
      </section>
      <section class="adm-sec">
        <div class="adm-head"><h2>${t('portals')}</h2></div>
        <div class="adm-pgrid">${portals.map(portal).join('')}</div>
      </section>
      <p class="adm-note">${t('note')}</p>`;
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('.adm-seg button');
    if (b) { F[b.parentElement.dataset.k] = b.dataset.v; F.shown = 18; render(); return; }
    if (e.target.closest('[data-more]')) { F.shown += 18; render(); }
  });
  root.addEventListener('input', e => {
    if (!e.target.classList.contains('adm-q')) return;
    F.q = e.target.value; const pos = e.target.selectionStart; render();
    const q = root.querySelector('.adm-q'); q.focus(); q.setSelectionRange(pos, pos);
  });
  // Bhasha badalne par dobara banao
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  render();
  fetch('data/admissions.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { DATA = j; render(); }).catch(() => render());
})();
