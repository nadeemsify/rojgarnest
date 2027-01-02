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
  document.querySelectorAll('[data-count]').forEach(el => {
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
  if (diff < 30) return Math.floor(diff / 7) + ' weeks ago';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatIST(dateStr) {
  var d = new Date(dateStr);
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }) + ' IST';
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

function shortenSalary(s) {
  if (!s) return 'As per employer';
  var lower = s.toLowerCase();
  if (lower.indexOf('not disclosed') !== -1 || lower.indexOf('not specified') !== -1 || lower.indexOf('n/a') !== -1) return 'As per employer';
  return s;
}

function shortenVisa(s) {
  if (!s) return '';
  var lower = s.toLowerCase();
  if (lower.indexOf('not confirmed') !== -1 || lower.indexOf('not guaranteed') !== -1) return 'Check visa rules on portal';
  return s;
}

function createJobCardHTML(job) {
  const sector = SECTOR_MAP[job.sector] || { name: job.sector, icon: '📋' };
  const country = COUNTRY_MAP[job.country] || { flag: '🌍', name: job.country };
  var salary = shortenSalary(job.salary);
  var v = job.verification || {};
  var workAuth = v.workAuthorization || '';
  return `
    <div class="job-card">
      <div class="job-card-header">
        <div>
          <h3><a href="${escapeHTML(job.applyUrl || job.sourceUrl)}" target="_blank" rel="nofollow noopener noreferrer">${escapeHTML(job.title)}</a></h3>
          <p class="company">${escapeHTML(job.company)}</p>
        </div>
        <span class="badge badge-green" style="background:#d1fae5;color:#065f46;border-color:#a7f3d0;white-space:nowrap;">${country.flag} ${escapeHTML(job.city)}, ${escapeHTML(job.country)}</span>
      </div>
      <div class="job-meta">
        <span>💰 ${escapeHTML(salary)}</span>
        <span>🎓 ${escapeHTML(job.education)}</span>
        <span>📅 ${escapeHTML(job.experience)}</span>
      </div>
      ${workAuth ? `<p style="font-size:0.85rem;color:#374151;margin:0.25rem 0 0.5rem;">✈️ Work authorisation: ${escapeHTML(workAuth)}</p>` : ''}
      <div class="job-tags">
        <span class="tag tag-sector">${sector.icon} ${escapeHTML(sector.name)}</span>
        <span class="tag tag-type">${escapeHTML(job.type)}</span>
        ${job.tags.map(t => `<span class="tag tag-country">${escapeHTML(t)}</span>`).join('')}
      </div>
      <p style="font-size:0.88rem;color:#4b5563;margin-bottom:0.75rem;line-height:1.6;">${escapeHTML(job.description)}</p>
      <div class="job-card-footer">
        <span class="posted-date">📌 ${escapeHTML(job.source)} &bull; ${getRelativeDate(job.postedDate)}</span>
        ${job.applyType === 'direct' && job.applyUrl
          ? `<a href="${escapeHTML(job.applyUrl)}" target="_blank" rel="nofollow noopener noreferrer" class="btn btn-primary btn-sm">Apply Now ↗</a>`
          : `<a href="${escapeHTML(job.applyUrl || job.sourceUrl)}" target="_blank" rel="nofollow noopener noreferrer" class="btn btn-primary btn-sm">Apply on Official Portal ↗</a>`
        }
      </div>
    </div>`;
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

async function loadJobs(options = {}) {
  const container = document.getElementById('job-list');
  if (!container) return;

  container.innerHTML = '<div class="skeleton" style="height:120px;margin-bottom:1rem;"></div>'.repeat(3);

  try {
    const baseMeta = document.querySelector('meta[name="base-path"]');
    const base = baseMeta && baseMeta.content ? baseMeta.content : '.';
    const res = await fetch(base + '/data/jobs.json');
    let data = await res.json();
    let jobs = data.jobs;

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
          <h3>No currently verified vacancies</h3>
          <p>Try adjusting your filters or check back later for new listings.</p>
        </div>`;
      return;
    }

    jobs.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));

    // Fix #1: Readable timestamp
    var tsEl = document.getElementById('last-checked');
    if (tsEl && data.lastUpdated) {
      tsEl.textContent = 'Last checked: ' + formatIST(data.lastUpdated);
    }

    // Fix #2 + #4: Update category badges with real counts, sort by count
    var sectorCounts = {};
    data.jobs.forEach(function(j) { sectorCounts[j.sector] = (sectorCounts[j.sector] || 0) + 1; });
    if (typeof document.querySelectorAll === 'function') document.querySelectorAll('.category-card').forEach(function(card) {
      var href = card.getAttribute('href') || '';
      var match = href.match(/jobs-by-sector\/(.+)\.html/);
      if (!match) return;
      var sectorKey = match[1];
      var count = sectorCounts[sectorKey] || 0;
      var badge = card.querySelector('.cat-badge');
      if (badge) {
        badge.textContent = count === 0 ? 'Updating soon' : count + (count === 1 ? ' Job' : ' Jobs');
        if (count === 0) {
          badge.classList.add('cat-badge-muted');
          card.style.opacity = '0.65';
          card.style.order = '99';
        } else {
          card.style.order = String(100 - count);
        }
      }
    });
    if (typeof document.querySelectorAll === 'function') {
      var grid = document.querySelector('.category-grid');
      if (grid && grid.children) {
        var cards = Array.from(grid.children);
        cards.sort(function(a, b) { return (parseInt(a.style.order) || 50) - (parseInt(b.style.order) || 50); });
        cards.forEach(function(c) { grid.appendChild(c); });
      }
    }

    // Fix #3: Dynamic popular tags based on active jobs
    var tagContainer = typeof document.querySelectorAll === 'function' ? document.querySelector('.popular-searches') : null;
    if (tagContainer && tagContainer.querySelectorAll && data.jobs.length > 0) {
      var titleCount = {};
      data.jobs.forEach(function(j) {
        j.tags.forEach(function(t) {
          var tl = t.toLowerCase().trim();
          if (tl.length > 2) titleCount[tl] = (titleCount[tl] || 0) + 1;
        });
      });
      var topTags = Object.keys(titleCount).sort(function(a, b) { return titleCount[b] - titleCount[a]; }).slice(0, 6);
      if (topTags.length > 0) {
        var html = '<span>Popular:</span>';
        topTags.forEach(function(tag) {
          var display = tag.charAt(0).toUpperCase() + tag.slice(1);
          html += '<a href="#latest-jobs" data-search="' + tag + '">' + display + '</a>';
        });
        tagContainer.innerHTML = html;
        tagContainer.querySelectorAll('a[data-search]').forEach(function(a) {
          a.addEventListener('click', function(e) {
            e.preventDefault();
            var si = document.getElementById('hero-search') || document.getElementById('filter-search');
            if (si) { si.value = a.dataset.search; si.dispatchEvent(new Event('input')); }
            document.getElementById('latest-jobs').scrollIntoView({ behavior: 'smooth' });
          });
        });
      }
    }

    // Fix #5: Add disclaimer banner above jobs (once)
    if (typeof document.createElement === 'function' && !document.getElementById('visa-disclaimer') && container.parentElement) {
      var banner = document.createElement('div');
      banner.id = 'visa-disclaimer';
      banner.className = 'alert-box alert-info';
      banner.style.cssText = 'margin-bottom:1.25rem;font-size:0.82rem;line-height:1.6;';
      banner.innerHTML = '<span style="font-size:1.1rem;">ℹ️</span><p style="margin:0;"><strong>Important:</strong> Salary details shown are from the source feed and may vary. Work authorisation and visa sponsorship depend on the employer — always verify directly on the official portal before applying.</p>';
      container.parentElement.insertBefore(banner, container);
    }

    container.innerHTML = jobs.map(createJobCardHTML).join('');
  } catch (err) {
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
