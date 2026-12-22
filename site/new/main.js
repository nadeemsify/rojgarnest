/* RojgarNest — frontend */
let DATA = [];

const CATEGORIES = [
  {name:'Govt Jobs', icon:'🏛️', link:'listing.html?tab=jobs'},
  {name:'Police Jobs', icon:'👮', link:'listing.html?tab=jobs&cat=police'},
  {name:'Railway Jobs', icon:'🚂', link:'listing.html?tab=jobs&cat=railway'},
  {name:'Bank Jobs', icon:'🏦', link:'listing.html?tab=jobs&cat=bank'},
  {name:'Defence Jobs', icon:'🛡️', link:'listing.html?tab=jobs&cat=defence'},
  {name:'Postal Jobs', icon:'📮', link:'listing.html?tab=jobs&cat=postal'},
  {name:'Court Jobs', icon:'⚖️', link:'listing.html?tab=jobs&cat=court'},
  {name:'Teaching Jobs', icon:'👩‍🏫', link:'listing.html?tab=jobs&cat=teacher'},
  {name:'Engineering', icon:'⚙️', link:'listing.html?tab=jobs&cat=engg'},
  {name:'Clerk Jobs', icon:'📋', link:'listing.html?tab=jobs&cat=clerk'},
  {name:'Medical Jobs', icon:'🏥', link:'listing.html?tab=jobs&cat=hospital'},
  {name:'IT Sector', icon:'💻', link:'listing.html?tab=jobs&cat=itsec'},
  {name:'UPSC', icon:'🏛️', link:'listing.html?tab=jobs&cat=upsc'},
  {name:'SSC', icon:'📝', link:'listing.html?tab=jobs&cat=ssc'},
  {name:'Apprentice', icon:'🔧', link:'listing.html?tab=jobs&cat=apprentice'},
  {name:'Finance', icon:'💰', link:'listing.html?tab=jobs&cat=finance'},
  {name:'Hotel / Hospitality', icon:'🏨', link:'listing.html?tab=jobs&cat=hotel'},
  {name:'Nursing', icon:'💉', link:'listing.html?tab=jobs&cat=nursing'},
  {name:'Deputation', icon:'🏢', link:'listing.html?tab=jobs&cat=deputation'},
  {name:'Admissions', icon:'🎓', link:'listing.html?tab=jobs&cat=admissions'},
  {name:'Private Jobs', icon:'🏢', link:'listing.html?tab=jobs&cat=private'},
];

const SIDEBAR_CATS = [
  {name:'Railway Jobs', link:'listing.html?tab=jobs&cat=railway'},
  {name:'Bank Jobs', link:'listing.html?tab=jobs&cat=bank'},
  {name:'Defence Jobs', link:'listing.html?tab=jobs&cat=defence'},
  {name:'Police Jobs', link:'listing.html?tab=jobs&cat=police'},
  {name:'Engineering Jobs', link:'listing.html?tab=jobs&cat=engg'},
  {name:'Teaching Jobs', link:'listing.html?tab=jobs&cat=teacher'},
  {name:'Hospital / Medical', link:'listing.html?tab=jobs&cat=hospital'},
  {name:'IT & Software', link:'listing.html?tab=jobs&cat=itsec'},
  {name:'SSC Jobs', link:'listing.html?tab=jobs&cat=ssc'},
];

const SIDEBAR_POSTS = [
  {name:'Clerk Vacancy', link:'listing.html?tab=jobs&cat=clerk'},
  {name:'Driver Vacancy', link:'listing.html?tab=jobs&cat=driver'},
  {name:'Technician Vacancy', link:'listing.html?tab=jobs&cat=technician'},
  {name:'Apprentice Vacancy', link:'listing.html?tab=jobs&cat=apprentice'},
  {name:'Staff Nurse Vacancy', link:'listing.html?tab=jobs&cat=nursing'},
];

const STATES = [
  'Andhra Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana',
  'Himachal Pradesh','Jammu & Kashmir','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh',
  'Uttarakhand','West Bengal'
];

const EDUCATION = ['10th Pass','12th Pass','Graduate','B.Tech / Engineering','ITI','Diploma','MBA','M.Tech','BCA / MCA','Ph.D','MBBS'];

const PSU = ['AAI','BEL','BHEL','HAL','HPCL','IOCL','NHPC','NTPC','ONGC','PGCIL','SAIL','GAIL','RITES','Oil India'];

async function loadData() {
  if (DATA.length) return DATA;
  try {
    const r = await fetch('../data/jobs.json');
    const d = await r.json();
    DATA = d.items || [];
  } catch(e) {
    DATA = [];
  }
  return DATA;
}

function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

function formatDate(d) {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'});
  } catch(e) { return d; }
}

function getOrg(item) {
  return item.source || item.dept || item.org || '';
}

function getTitle(item) {
  return item.title || item.name || '';
}

// === HOMEPAGE ===
function renderHomepage() {
  const catGrid = document.getElementById('catGrid');
  if (catGrid) {
    const cards = CATEGORIES.map(c =>
      `<a class="cat-card" href="${c.link}">
        <span class="cat-card-icon">${c.icon}</span>
        <span class="cat-card-name">${esc(c.name)}</span>
      </a>`
    ).join('');
    catGrid.innerHTML = `<div class="cat-marquee-track">${cards}${cards}</div>`;
  }

  const eduTable = document.getElementById('eduTable');
  if (eduTable) {
    eduTable.innerHTML = EDUCATION.map(e =>
      `<a href="listing.html?tab=jobs&q=${encodeURIComponent(e)}">${esc(e)}</a>`
    ).join('');
  }

  const psuTable = document.getElementById('psuTable');
  if (psuTable) {
    psuTable.innerHTML = PSU.map(p =>
      `<a href="listing.html?tab=jobs&q=${encodeURIComponent(p)}">${esc(p)}</a>`
    ).join('');
  }

  const stateTable = document.getElementById('stateTable');
  if (stateTable) {
    stateTable.innerHTML = STATES.map(s =>
      `<a href="listing.html?tab=jobs&state=${encodeURIComponent(s)}">${esc(s)}</a>`
    ).join('');
  }

  const postTable = document.getElementById('postTable');
  if (postTable) {
    postTable.innerHTML = SIDEBAR_POSTS.map(p =>
      `<a href="${p.link}">${esc(p.name)}</a>`
    ).join('');
  }

  loadData().then(data => {
    // Trending orgs
    const orgCounts = {};
    data.forEach(item => {
      if (item.kind !== 'job') return;
      const o = getOrg(item);
      if (o) orgCounts[o] = (orgCounts[o] || 0) + 1;
    });
    const sorted = Object.entries(orgCounts).sort((a,b) => b[1]-a[1]).slice(0, 18);
    const trendingGrid = document.getElementById('trendingGrid');
    if (trendingGrid) {
      trendingGrid.innerHTML = sorted.map(([org, count]) =>
        `<div class="trending-item"><a href="listing.html?tab=jobs&org=${encodeURIComponent(org)}">${esc(org).toUpperCase()} <span class="vac-count">(${count} Vacancies)</span></a></div>`
      ).join('');
    }

    // Location — use state field
    const stateCounts = {};
    data.forEach(item => {
      if (item.kind !== 'job') return;
      const st = item.state || '';
      if (st) stateCounts[st] = (stateCounts[st] || 0) + 1;
    });
    const locSorted = Object.entries(stateCounts).sort((a,b) => b[1]-a[1]).slice(0, 16);
    const locationTable = document.getElementById('locationTable');
    if (locationTable) {
      locationTable.innerHTML = locSorted.map(([loc, count]) =>
        `<a href="listing.html?tab=jobs&state=${encodeURIComponent(loc)}">${esc(loc)} (${count})</a>`
      ).join('');
    }

    // Stats
    const jobs = data.filter(i => i.kind === 'job');
    const nonJobs = data.filter(i => i.kind !== 'job');
    const sources = new Set(data.map(i => i.source)).size;
    const states = new Set(data.map(i => i.state).filter(Boolean)).size;
    const statJobs = document.getElementById('statJobs');
    const statAdmit = document.getElementById('statAdmit');
    const statSources = document.getElementById('statSources');
    const statStates = document.getElementById('statStates');
    if (statJobs) statJobs.textContent = jobs.length.toLocaleString();
    if (statAdmit) statAdmit.textContent = nonJobs.length.toLocaleString();
    if (statSources) statSources.textContent = sources.toLocaleString();
    if (statStates) statStates.textContent = states.toLocaleString();

    // Recent jobs
    const recent = jobs.slice(0, 10);
    const recentJobs = document.getElementById('recentJobs');
    if (recentJobs) {
      recentJobs.innerHTML = recent.map(item => jobCard(item)).join('');
    }
  });
}

// === JOB CARD ===
function jobCard(item) {
  const org = getOrg(item);
  const title = getTitle(item);
  const qual = item.qual || item.qualification || item.eligibility || 'See Notification';
  const lastDate = item.lastDate || item.deadline || '';
  const id = item.id || '';

  return `<div class="job-card">
    <h3>${esc(org).toUpperCase()} Recruitment 2026</h3>
    <table>
      <tr><td>Post Name</td><td>${esc(title)}</td></tr>
      <tr><td>Qualification</td><td>${esc(qual).substring(0,120)}${qual.length>120?'...':''}</td></tr>
      <tr><td>State</td><td>${esc(item.state || 'All India')}</td></tr>
      <tr><td>Last Date</td><td>${lastDate ? formatDate(lastDate) : 'See Notification'}</td></tr>
    </table>
    <div class="btn-row">
      <a class="apply-btn" href="detail.html?id=${encodeURIComponent(id)}">Apply Now / Full Details</a>
    </div>
  </div>`;
}

// === LISTING PAGE ===
function loadListing(tab, org, state, cat, q, page) {
  loadData().then(data => {
    let items = data;

    if (tab === 'admit') items = items.filter(i => i.kind === 'admit');
    else if (tab === 'result') items = items.filter(i => i.kind === 'result');
    else if (tab === 'anskey') items = items.filter(i => i.kind === 'anskey');
    else items = items.filter(i => i.kind === 'job');

    if (org) items = items.filter(i => getOrg(i) === org);

    if (state) items = items.filter(i => {
      const st = (i.state || '').toLowerCase();
      return st.includes(state.toLowerCase());
    });

    if (cat) items = items.filter(i => (i.tags || []).includes(cat) || i.cat === cat || i.dept === cat);

    if (q) {
      const ql = q.toLowerCase();
      items = items.filter(i => {
        const text = (getTitle(i) + ' ' + getOrg(i) + ' ' + (i.state||'') + ' ' + (i.qual||'')).toLowerCase();
        return text.includes(ql);
      });
    }

    const titleEl = document.getElementById('pageTitle');
    const subEl = document.getElementById('subTitle');
    if (tab === 'admit') {
      if (titleEl) titleEl.textContent = 'Admit Card 2026';
      if (subEl) subEl.textContent = 'Latest Admit Cards';
    } else if (tab === 'result') {
      if (titleEl) titleEl.textContent = 'Sarkari Result 2026';
      if (subEl) subEl.textContent = 'Latest Results';
    } else if (tab === 'anskey') {
      if (titleEl) titleEl.textContent = 'Answer Key 2026';
      if (subEl) subEl.textContent = 'Latest Answer Keys';
    } else {
      if (org && titleEl) titleEl.textContent = org.toUpperCase() + ' Jobs 2026';
      if (state && titleEl) titleEl.textContent = state + ' Govt Jobs 2026';
      if (cat && titleEl) titleEl.textContent = cat.charAt(0).toUpperCase() + cat.slice(1) + ' Jobs 2026';
    }

    const perPage = 20;
    const total = items.length;
    const totalPages = Math.ceil(total / perPage);
    const start = (page - 1) * perPage;
    const pageItems = items.slice(start, start + perPage);

    const container = document.getElementById('jobCards');
    if (container) {
      if (pageItems.length === 0) {
        container.innerHTML = '<p style="padding:20px;color:#888;text-align:center">No results found for this filter.</p>';
      } else {
        container.innerHTML = pageItems.map(item => {
          if (tab !== 'jobs') {
            return `<div class="job-card">
              <h3>${esc(getOrg(item)).toUpperCase()} — ${tab === 'admit' ? 'Admit Card' : tab === 'result' ? 'Result' : 'Answer Key'} 2026</h3>
              <table>
                <tr><td>Title</td><td>${esc(getTitle(item))}</td></tr>
                <tr><td>Category</td><td>${tab === 'admit' ? 'Admit Card' : tab === 'result' ? 'Result' : 'Answer Key'}</td></tr>
                <tr><td>Date</td><td>${item.date ? formatDate(item.date) : ''}</td></tr>
              </table>
              <div class="btn-row">
                <a class="apply-btn" href="${item.url || item.link || '#'}" target="_blank" rel="noopener">View / Download</a>
              </div>
            </div>`;
          }
          return jobCard(item);
        }).join('');
      }
    }

    const pagEl = document.getElementById('pagination');
    if (pagEl && totalPages > 1) {
      let html = '';
      const base = `listing.html?tab=${tab}${org?'&org='+encodeURIComponent(org):''}${state?'&state='+encodeURIComponent(state):''}${cat?'&cat='+cat:''}${q?'&q='+encodeURIComponent(q):''}`;
      if (page > 1) html += `<a href="${base}&page=${page-1}">&laquo; Prev</a>`;
      for (let i = Math.max(1,page-2); i <= Math.min(totalPages,page+2); i++) {
        html += i === page ? `<span class="current">${i}</span>` : `<a href="${base}&page=${i}">${i}</a>`;
      }
      if (page < totalPages) html += `<a href="${base}&page=${page+1}">Next &raquo;</a>`;
      pagEl.innerHTML = html;
    }

    renderSidebar();

    document.querySelectorAll('.nav-links a').forEach(a => {
      a.classList.remove('active');
      if (a.href.includes('tab=' + tab)) a.classList.add('active');
    });
  });
}

// === DETAIL PAGE ===
function loadDetail(id) {
  loadData().then(data => {
    const item = data.find(i => i.id === id);
    const main = document.getElementById('detailMain');
    if (!item) {
      main.innerHTML = '<p>Job notification not found.</p>';
      return;
    }

    const org = getOrg(item);
    const title = getTitle(item);
    document.title = title + ' — RojgarNest';

    main.innerHTML = `
      <h1>${esc(title)}</h1>
      <div class="detail-meta">${item.date ? formatDate(item.date) : ''} | ${esc(org).toUpperCase()}</div>
      <div class="detail-intro">${esc(org).toUpperCase()} has released recruitment notification for ${esc(title)}.</div>
      <table class="detail-table">
        <tr><td>Organization</td><td>${esc(org).toUpperCase()}</td></tr>
        <tr><td>Post Name</td><td>${esc(title)}</td></tr>
        <tr><td>State</td><td>${esc(item.state || 'All India')}</td></tr>
        <tr><td>Qualification</td><td>${esc(item.qual || 'See Notification')}</td></tr>
        <tr><td>Last Date</td><td>${item.lastDate ? formatDate(item.lastDate) : 'See Notification'}</td></tr>
        <tr><td>Category</td><td>${esc(item.cat || item.dept || '')}</td></tr>
      </table>
      ${item.pdfInfo ? `<div class="detail-section"><h2>Post Details</h2>
        <table class="detail-table">
          ${item.pdfInfo.age ? `<tr><td>Age Limit</td><td>${esc(item.pdfInfo.age)}</td></tr>` : ''}
          ${item.pdfInfo.qual ? `<tr><td>Qualification</td><td>${esc(item.pdfInfo.qual)}</td></tr>` : ''}
          ${item.pdfInfo.mode ? `<tr><td>Apply Mode</td><td>${esc(item.pdfInfo.mode)}</td></tr>` : ''}
        </table>
      </div>` : ''}
      <div class="detail-section">
        <h2>Important Links</h2>
        <div class="detail-links">
          ${item.url ? `<a href="${item.url}" target="_blank" rel="noopener">Official Notification</a>` : ''}
          ${item.apply ? `<a href="${item.apply}" target="_blank" rel="noopener">Apply Online</a>` : ''}
        </div>
      </div>
    `;

    renderSidebar();
  });
}

// === SIDEBAR ===
function renderSidebar() {
  const cats = document.getElementById('sidebarCats');
  if (cats) {
    cats.innerHTML = SIDEBAR_CATS.map(c =>
      `<li><a href="${c.link}">${c.name}</a></li>`
    ).join('');
  }
  const posts = document.getElementById('sidebarPosts');
  if (posts) {
    posts.innerHTML = SIDEBAR_POSTS.map(p =>
      `<li><a href="${p.link}">${p.name}</a></li>`
    ).join('');
  }
  const states = document.getElementById('sidebarStates');
  if (states) {
    states.innerHTML = STATES.map(s =>
      `<li><a href="listing.html?tab=jobs&state=${encodeURIComponent(s)}">${s}</a></li>`
    ).join('');
  }
}

function doSearch() {
  const q = document.getElementById('sideSearch')?.value || '';
  if (q) location.href = 'listing.html?tab=jobs&q=' + encodeURIComponent(q);
}

// === MARQUEE TICKER ===
function renderMarquee() {
  const el = document.getElementById('marqueeTrack');
  if (!el) return;
  loadData().then(data => {
    const latest = data.filter(i => i.kind === 'job').slice(0, 15);
    if (!latest.length) return;
    const items = latest.map(item => {
      const kind = item.kind === 'job' ? '💼 Recruitment' : item.kind === 'admit' ? '📄 Admit Card' : item.kind === 'result' ? '📊 Result' : '🔑 Answer Key';
      return `<a class="mq-item" href="detail.html?id=${encodeURIComponent(item.id)}">${kind}: ${esc(getTitle(item).substring(0,80))}</a>`;
    }).join('');
    el.innerHTML = items + items;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderMarquee();
  if (document.getElementById('catGrid')) renderHomepage();
});
