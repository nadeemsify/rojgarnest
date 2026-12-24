const DIRECTORY_CATEGORIES = [
  ['Government jobs', 'सरकारी नौकरियाँ', 'government', 'naukri/index.html'],
  ['Private jobs', 'प्राइवेट जॉब', 'private', 'naukri/private-jobs.html'],
  ['Railway jobs', 'रेलवे नौकरियाँ', 'railway', 'naukri/railway-jobs.html'],
  ['Bank jobs', 'बैंक नौकरियाँ', 'bank', 'naukri/bank-jobs.html'],
  ['Defence jobs', 'रक्षा नौकरियाँ', 'defence', 'naukri/police-defence-jobs.html'],
  ['Postal jobs', 'डाक विभाग', 'postal', '?q=postal'],
  ['Judicial jobs', 'न्यायिक नौकरियाँ', 'judicial', '?q=judicial'],
  ['Teaching jobs', 'शिक्षक नौकरियाँ', 'teaching', 'naukri/teacher-jobs.html'],
  ['Engineering jobs', 'इंजीनियरिंग', 'engineering', 'naukri/btech-engineering-jobs.html'],
  ['Clerical jobs', 'क्लर्क नौकरियाँ', 'clerical', 'naukri/clerk-jobs.html'],
  ['Medical jobs', 'मेडिकल नौकरियाँ', 'medical', 'naukri/hospital-medical-jobs.html'],
  ['Airport & airline', 'एयरपोर्ट और एयरलाइन', 'aviation', 'naukri/aviation-jobs.html'],
];
const DIRECTORY_PSU = ['AAI', 'BEL', 'BHEL', 'HAL', 'HPCL', 'IOCL', 'NHPC', 'ONGC', 'SAIL', 'NTPC', 'GAIL', 'PGCIL', 'RITES', 'Oil India', 'Cochin Shipyard', 'Vizag Steel'];
const DIRECTORY_POSTS = ['Clerk', 'Driver', 'Technician', 'Apprentice', 'Data Entry', 'Stenographer', 'Staff Nurse', 'Office Assistant', 'Typist', 'Electrician', 'Engineer'];
const DIRECTORY_PSC = ['UPSC', 'BPSC', 'HPPSC', 'UPPSC', 'RPSC', 'MPPSC', 'MPSC', 'TNPSC', 'KPSC', 'APPSC', 'HPSC', 'OPSC', 'PPSC', 'WBPSC'];
const directoryEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const directoryLabel = (en, hi) => `<span class="only-en">${directoryEscape(en)}</span><span class="only-hi">${directoryEscape(hi)}</span>`;
const directoryQuery = value => `?q=${encodeURIComponent(value)}`;

function directoryPanel(en, hi, content, variant = '') {
  return `<section class="directory-panel ${variant}"><h2>${directoryLabel(en, hi)}</h2>${content}</section>`;
}
function directoryLinks(rows) {
  return `<div class="directory-links">${rows.map(([label, href, suffix]) => `<a href="${directoryEscape(href)}"><span>${directoryEscape(label)}</span>${suffix ? `<small>${directoryEscape(suffix)}</small>` : ''}</a>`).join('')}</div>`;
}
function renderJobDirectory(data) {
  const root = document.getElementById('jobDirectory');
  if (!root) return;
  const jobs = (data.items || []).filter(item => item.kind === 'job');
  const organizationCounts = new Map();
  const districtCounts = new Map();
  for (const item of jobs) {
    if (item.level !== 'private') {
      const name = item.org?.en || item.org?.hi || item.source;
      if (name) organizationCounts.set(name, (organizationCounts.get(name) || 0) + 1);
    }
    if (item.district && item.state) {
      const key = `${item.district}\u0000${item.state}`;
      districtCounts.set(key, (districtCounts.get(key) || 0) + 1);
    }
  }
  const organizations = [...organizationCounts].sort((a, b) => b[1] - a[1]).slice(0, 16);
  const districts = [...districtCounts].sort((a, b) => b[1] - a[1]).slice(0, 20);
  const recent = [...jobs].sort((a, b) => (b.firstSeen || '').localeCompare(a.firstSeen || '')).slice(0, 8);
  root.innerHTML = `
    ${directoryPanel('Browse jobs by category', 'श्रेणी के हिसाब से नौकरियाँ', `<div class="marquee-wrap"><div class="marquee-track">${DIRECTORY_CATEGORIES.concat(DIRECTORY_CATEGORIES).map(([en, hi, icon, href]) => `<a class="directory-category" href="${href}">${icon === 'private' ? '<img src="assets/private-jobs-icon.png" width="48" height="48" alt="" loading="lazy">' : `<svg aria-hidden="true" viewBox="0 0 48 48"><use href="assets/directory-icons.svg#${icon}"></use></svg>`}<strong>${directoryLabel(en, hi)}</strong></a>`).join('')}</div></div>`, 'directory-categories')}
    ${organizations.length ? directoryPanel('Government jobs by organization', 'विभाग के हिसाब से सरकारी नौकरियाँ', directoryLinks(organizations.map(([name, count]) => [name, directoryQuery(name), String(count)])), 'directory-blue') : ''}
    ${directoryPanel('Education wise vacancies', 'योग्यता के हिसाब से नौकरियाँ', directoryLinks(BROWSE.cats.slice(0, 6).map(([slug, label]) => [label, `naukri/${slug}.html`]))) }
    ${directoryPanel('Public sector companies', 'सार्वजनिक क्षेत्र की कंपनियाँ', directoryLinks(DIRECTORY_PSU.map(name => [name, directoryQuery(name)])))}
    ${directoryPanel('Post wise recruitment', 'पद के हिसाब से भर्ती', directoryLinks(DIRECTORY_POSTS.map(name => [name, directoryQuery(name)])))}
    ${directoryPanel('State wise Sarkari Naukri', 'राज्य के हिसाब से सरकारी नौकरी', directoryLinks(BROWSE.states.map(name => [name, `naukri/${stSlug(name)}-sarkari-naukri.html`]))) }
    ${directoryPanel('More job and exam categories', 'अन्य नौकरी और परीक्षा श्रेणियाँ', directoryLinks(BROWSE.cats.slice(6).map(([slug, label]) => [label, `naukri/${slug}.html`]))) }
    ${directoryPanel('Public Service Commissions', 'लोक सेवा आयोग', directoryLinks(DIRECTORY_PSC.map(name => [name, directoryQuery(name)])))}
    ${districts.length ? directoryPanel('Location wise jobs', 'जिले और शहर के हिसाब से नौकरियाँ', directoryLinks(districts.map(([key, count]) => { const [district, state] = key.split('\u0000'); return [`${district}, ${state}`, directoryQuery(`${district} ${state}`), String(count)]; }))) : ''}
    ${recent.length ? directoryPanel('Recently added job records', 'हाल की नौकरी सूचनाएँ', `<div class="directory-recent">${recent.map(item => `<a href="#job=${encodeURIComponent(item.id)}" data-directory-job="${directoryEscape(item.id)}"><strong>${directoryEscape(item.title)}</strong><small>${directoryEscape(item.org?.en || item.source || '')}${item.district || item.state ? ` · ${directoryEscape([item.district, item.state].filter(Boolean).join(', '))}` : ''}</small></a>`).join('')}</div>`) : ''}
  `;
  root.addEventListener('click', event => {
    const link = event.target.closest('a[data-directory-job]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    location.href = `jobs/${encodeURIComponent(link.dataset.directoryJob)}.html`;
  }, { once: false });
}
