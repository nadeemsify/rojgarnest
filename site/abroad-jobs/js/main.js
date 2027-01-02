document.addEventListener('DOMContentLoaded', function() {
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => nav.classList.toggle('open'));
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !navToggle.contains(e.target)) nav.classList.remove('open');
    });
  }

  const scrollTopBtn = document.querySelector('.scroll-top');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    });
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  animateCounters();
});

function animateCounters() {
  document.querySelectorAll('[data-count]:not([data-live-count])').forEach(el => {
    const target = parseInt(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    let current = 0;
    const step = Math.ceil(target / 40);
    const interval = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(interval); }
      el.textContent = current.toLocaleString() + suffix;
    }, 30);
  });
}

function getRelativeDate(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return diff + ' days ago';
  if (diff < 30) { const weeks = Math.floor(diff / 7); return weeks + (weeks === 1 ? ' week ago' : ' weeks ago'); }
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const SECTOR_MAP = {
  hospitality: { name: 'Hotels & Hospitality', icon: '🏨' },
  construction: { name: 'Construction & Infrastructure', icon: '🏗️' },
  'oil-gas': { name: 'Oil, Gas & Petrochemical', icon: '⛽' },
  healthcare: { name: 'Healthcare & Medical', icon: '🏥' },
  'it-software': { name: 'IT & Software', icon: '💻' },
  engineering: { name: 'Engineering', icon: '⚙️' },
  factory: { name: 'Factory & Manufacturing', icon: '🏭' },
  shipping: { name: 'Shipping & Logistics', icon: '🚢' },
  security: { name: 'Security, Retail & Cleaning', icon: '🛡️' },
  automotive: { name: 'Automotive & Petrol', icon: '🚗' },
  education: { name: 'Education & Training', icon: '🎓' },
  finance: { name: 'Finance & Banking', icon: '💰' },
  technical: { name: 'Technical & Maintenance', icon: '🔧' },
  logistics: { name: 'Logistics & Warehousing', icon: '🚛' },
  office: { name: 'Office & Professionals', icon: '💼' },
  petrol: { name: 'Petrol Pump & Auto', icon: '⛽' }
};

const COUNTRY_MAP = {
  'UAE': { flag: '🇦🇪', name: 'UAE' },
  'Saudi Arabia': { flag: '🇸🇦', name: 'Saudi Arabia' },
  'Qatar': { flag: '🇶🇦', name: 'Qatar' },
  'Oman': { flag: '🇴🇲', name: 'Oman' },
  'Kuwait': { flag: '🇰🇼', name: 'Kuwait' },
  'Bahrain': { flag: '🇧🇭', name: 'Bahrain' },
  'Canada': { flag: '🇨🇦', name: 'Canada' },
  'UK': { flag: '🇬🇧', name: 'United Kingdom' },
  'Germany': { flag: '🇩🇪', name: 'Germany' },
  'US': { flag: '🇺🇸', name: 'United States' },
  'Australia': { flag: '🇦🇺', name: 'Australia' },
  'New Zealand': { flag: '🇳🇿', name: 'New Zealand' },
  'Singapore': { flag: '🇸🇬', name: 'Singapore' },
  'Malaysia': { flag: '🇲🇾', name: 'Malaysia' }
};

function createJobCardHTML(job) {
  const sector = SECTOR_MAP[job.sector] || { name: job.sector, icon: '📋' };
  const country = COUNTRY_MAP[job.country] || { flag: '🌍', name: job.country };
  return `
    <div class="job-card">
      <div class="job-card-header">
        <div>
          <h3>${escapeHTML(job.title)}</h3>
          <p class="company">${escapeHTML(job.company)}</p>
        </div>
        <span class="badge badge-green" style="background:#d1fae5;color:#065f46;border-color:#a7f3d0;white-space:nowrap;">${country.flag} ${escapeHTML(job.city)}, ${escapeHTML(job.country)}</span>
      </div>
      <div class="job-meta">
        <span>💰 ${escapeHTML(job.salary)}</span>
        <span>🎓 <a href="${escapeHTML(job.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(job.education)}</a></span>
        <span>📅 ${escapeHTML(job.type)}</span>
      </div>
      <div class="job-tags">
        <span class="tag tag-sector">${sector.icon} ${escapeHTML(sector.name)}</span>
        <span class="tag tag-type">${escapeHTML(job.type)}</span>
        ${job.tags.map(t => `<span class="tag tag-country">${escapeHTML(t)}</span>`).join('')}
      </div>
      <p style="font-size:0.9rem;color:#4b5563;margin-bottom:1rem;">${escapeHTML(job.description)}</p>
      <div class="job-card-footer">
        <span class="posted-date">📌 Source: ${escapeHTML(job.source)} &bull; ${getRelativeDate(job.postedDate)}<br>Work authorisation: ${escapeHTML(job.verification.workAuthorization)}</span>
        ${job.applyType === 'direct' && job.applyUrl
          ? `<a href="${escapeHTML(job.applyUrl)}" target="_blank" rel="nofollow noopener noreferrer" class="btn btn-primary btn-sm">Apply Now ↗</a>`
          : `<a href="${escapeHTML(job.applyUrl || job.sourceUrl)}" target="_blank" rel="nofollow noopener noreferrer" class="btn btn-primary btn-sm">Apply on Official Portal ↗</a>`
        }
      </div>
    </div>`;
}

function escapeHTML(str) {
  return String(str ?? '').replace(/[&<>"']/g, value => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[value]);
}

async function loadJobs(options = {}) {
  const container = document.getElementById('job-list');
  if (!container) return;

  if (!container.innerHTML.trim()) container.innerHTML = '<div class="skeleton" style="height:120px;margin-bottom:1rem;"></div>'.repeat(3);

  try {
    const basePath = document.querySelector('meta[name="base-path"]');
    const base = basePath ? basePath.content : '';
    const res = await fetch(base + '/data/jobs.json');
    if (!res.ok) throw new Error('Official vacancy snapshot unavailable');
    let data = await res.json();
    if (!Array.isArray(data.jobs) || !globalThis.AbroadJobPolicy) throw new Error('Invalid vacancy snapshot');
    let jobs = data.jobs.filter(job => globalThis.AbroadJobPolicy.publishable(job));
    const totalEl = document.getElementById('verified-job-total');
    if (totalEl) totalEl.textContent = String(jobs.length);
    const floatEl = document.getElementById('verified-float-count');
    if (floatEl) floatEl.textContent = jobs.length + ' Checked Listings';

    if (options.country) jobs = jobs.filter(j => j.country === options.country);
    if (options.sector) jobs = jobs.filter(j => j.sector === options.sector);
    if (options.search) {
      const q = options.search.toLowerCase();
      jobs = jobs.filter(j =>
        j.title.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.city.toLowerCase().includes(q) ||
        j.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    const countEl = document.getElementById('job-count');
    if (countEl) countEl.textContent = jobs.length + ' job' + (jobs.length !== 1 ? 's' : '') + ' found';

    if (jobs.length === 0) {
      container.innerHTML = `
        <div class="no-results">
          <div class="icon">🔍</div>
          <h3>No currently verified vacancies match these filters</h3>
          <p>Try another country or sector. Only individually checked employer listings are shown.</p>
        </div>`;
      return;
    }

    jobs.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
    const limit = Number(options.limit || container.dataset?.limit || 0);
    const visible = Number.isInteger(limit) && limit > 0 ? jobs.slice(0, limit) : jobs;
    if (countEl && visible.length < jobs.length) countEl.textContent = `Showing ${visible.length} latest jobs of ${jobs.length} matches`;
    container.innerHTML = visible.map(createJobCardHTML).join('');
  } catch (err) {
    const totalEl = document.getElementById('verified-job-total');
    if (totalEl) totalEl.textContent = 'Unavailable';
    const floatEl = document.getElementById('verified-float-count');
    if (floatEl) floatEl.textContent = 'Listings unavailable';
    container.innerHTML = `
      <div class="no-results">
        <div class="icon">⚠️</div>
        <h3>Unable to load jobs</h3>
        <p>Please refresh the page or try again later.</p>
      </div>`;
  }
}

function setupFilters() {
  const countryFilter = document.getElementById('filter-country');
  const sectorFilter = document.getElementById('filter-sector');
  const searchInput = document.getElementById('filter-search');

  function applyFilters() {
    loadJobs({
      country: countryFilter ? countryFilter.value : '',
      sector: sectorFilter ? sectorFilter.value : '',
      search: searchInput ? searchInput.value : ''
    });
  }

  if (countryFilter) countryFilter.addEventListener('change', applyFilters);
  if (sectorFilter) sectorFilter.addEventListener('change', applyFilters);
  if (searchInput) {
    let timeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(timeout);
      timeout = setTimeout(applyFilters, 300);
    });
  }
}
