import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { buildAbroadSeo } from './lib/abroad-seo.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../site/abroad-jobs');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/jobs.json')));
const assetVersion = file => createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 12);
function save(file, value) { fs.writeFileSync(file + '.render-tmp', value); fs.renameSync(file + '.render-tmp', file); }
const homePath = path.join(root, 'index.html');
let home = fs.readFileSync(homePath, 'utf8');
if (!home.includes('id="resume-builder"')) home = home.replace('  <!-- Latest Jobs', `  <section class="section" id="resume-builder">\n    <div class="container">\n      <h2>RojgarNest Resume Builder</h2>\n      <p class="section-subtitle">Create and download a basic resume for free. Optional paid templates are available in the builder.</p>\n      <a class="btn btn-primary" href="https://www.rojgarnest.in/resume-builder.html">Build Your Resume &#8594;</a>\n    </div>\n  </section>\n\n  <!-- Latest Jobs`);
home = home.replace('Explore verified international career opportunities across 14+ countries. From Engineers to Helpers, Doctors to Drivers — every skill, every level.', 'Browse current employer-published international vacancies by country and sector. Check each official posting for full eligibility and work-authorisation requirements.');
home = home.replace('14+ Countries', '14 Destinations').replace('<p>Verified Opportunities</p>', '<p>Browse by Country</p>');
home = home.replace(/<h4(?: id="verified-float-count")?>(?:500\+ Jobs Daily|\d+ Checked Listings)<\/h4>/, `<h4>${data.jobs.length} Checked Listings</h4>`).replace('<p>All Skill Levels</p>', '<p>Official Employer Sources</p>');
home = home.replace(/<div class="number" data-count="14" data-suffix="\+">14\+<\/div>/, '<div class="number" data-count="14">14</div>').replace('Countries Covered', 'Country Categories');
home = home.replace(/<div class="number" (?:id="verified-job-total" )?(?:data-live-count="true" )?data-count="\d+"(?: data-suffix="\+")?>[^<]*<\/div>\s*<div class="label">Jobs Listed<\/div>/, `<div class="number" id="verified-job-total" data-count="${data.jobs.length}">${data.jobs.length}</div>\n          <div class="label">Jobs Listed</div>`);
home = home.replace(/(<a href="pages\/jobs-by-sector\/([^".]+)\.html" class="category-card">[\s\S]*?<span class="cat-badge">)[\s\S]*?(<\/span>)/g, (_, start, sector, end) => `${start}${data.jobs.filter(job => job.sector === sector).length} Jobs${end}`);
home = home.replace(/(<a href="pages\/jobs-by-country\/([^".]+)\.html" class="country-card [^"]+">[\s\S]*?<div class="country-jobs">)[^<]+/, '$1View Verified Vacancies ');
home = home.replaceAll('Verified opportunities across 10+ countries with official source listings', 'Browse 14 destinations. Vacancy availability varies; only checked employer listings are displayed.');
home = home.replace('All listings sourced from official government portals and verified employers.', 'Current vacancy records link to individual employer postings. Salary and visa sponsorship are not inferred.');
home = home.replace(/<button class="search-btn"[^>]*>Search<\/button>/, '<button class="search-btn" id="hero-submit" type="button">Search</button>');
home = home.replace(/<script>\s*document.addEventListener\('DOMContentLoaded',[\s\S]*?<\/script>/, `<script>
    document.addEventListener('DOMContentLoaded', function() {
      loadJobs();
      setupFilters();
      function searchFromHero() {
        var search = document.getElementById('hero-search').value;
        var country = document.getElementById('hero-country').value;
        document.getElementById('filter-search').value = search;
        document.getElementById('filter-country').value = country;
        loadJobs({ search: search, country: country });
        document.getElementById('latest-jobs').scrollIntoView({ behavior: 'smooth' });
      }
      document.getElementById('hero-submit').addEventListener('click', searchFromHero);
      document.getElementById('hero-search').addEventListener('keydown', function(event) {
        if (event.key === 'Enter') { event.preventDefault(); searchFromHero(); }
      });
    });
  </script>`);
home = home.replace(/<h4>(\d+ Checked Listings)<\/h4>/, '<h4 id="verified-float-count">$1</h4>');
home = home.replace(/id="verified-job-total" data-count/, 'id="verified-job-total" data-live-count="true" data-count');
save(homePath, home);
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(file); continue; }
    if (!file.endsWith('.html')) continue;
    let html = fs.readFileSync(file, 'utf8');
    const prefix = path.relative(path.dirname(file), root).replaceAll('\\', '/');
    const assets = prefix ? prefix + '/' : '';
    const homeLink = assets + 'index.html';
    const pageLinks = assets + 'pages/';
    html = html.replace(/<nav class="nav">[\s\S]*?<\/nav>/, `<nav class="nav">\n        <a href="${homeLink}"${file === homePath ? ' class="active"' : ''}>Home</a>\n        <a href="${homeLink}#countries">Countries</a>\n        <a href="${homeLink}#sectors">Sectors</a>\n        <a href="${homeLink}#latest-jobs">Jobs</a>\n        <a href="${pageLinks}free-courses.html">Free Courses</a>\n        <a href="https://www.rojgarnest.in/resume-builder.html">Resume Builder</a>\n      </nav>`);
    if (!html.includes('class="nav-toggle"')) html = html.replace('</nav>', '</nav><button class="nav-toggle" aria-label="Toggle navigation">&#9776;</button>');
    html = html.replace(/(<div class="legal-links">)([\s\S]*?)(<\/div>)/, (_, start, links, end) => {
      const entries = [['https://www.rojgarnest.in/', 'RojgarNest Home'], ['https://www.rojgarnest.in/resume-builder.html', 'Resume Builder'], [pageLinks + 'scam-alert-guide.html', 'Scam Alert'], [pageLinks + 'contact.html', 'Contact Us'], [pageLinks + 'advertise.html', 'Advertise']];
      for (const [href, label] of entries) if (!links.includes('>' + label + '</a>') && !(label === 'Advertise' && links.includes('>Advertise With Us</a>'))) links += `\n        <a href="${href}">${label}</a>`;
      return start + links.replace(/[ \t]+(?=\r?$)/gm, '') + end;
    });
    html = html.replace(/(<input type="text" name="_honey")(?! hidden)([^>]*>)/, '$1 hidden$2');
    if (!html.includes('>Free Courses &amp; Guides</a>')) html = html.replace(/(<div class="legal-links">)/, `$1\n        <a href="${pageLinks}free-courses.html">Free Courses &amp; Guides</a>`);
    html = html.replace(/(href="(?:\.\.\/)*css\/style\.css)(?:\?[^"\s]*)?"/g, `$1?v=${assetVersion('css/style.css')}"`);
    html = html.replace(/(src="(?:\.\.\/)*assets\/images\/)logo\.png"/g, '$1logo-globaly-sharp.png"');
    html = html.replace(/(src="(?:\.\.\/)*assets\/images\/logo-globaly-sharp\.png)(?:\?[^"\s]*)?"/g, '$1?v=20270102-compact-header"');
    html = html.replaceAll('data-shared-visits', 'data-international-visits');
    if (!html.includes('data-international-visits')) html = html.replace('<div class="footer-bottom">', '<div class="footer-bottom">\n      <p class="visitor-count" data-international-visits hidden aria-live="polite"></p>');
    if (!html.includes('js/counter.js')) html = html.replace('</body>', `<script defer src="${assets}js/counter.js"></script>\n</body>`);
    html = html.replace(/(src="(?:\.\.\/)*js\/(main|job-policy|contact|counter)\.js)(?:\?[^"\s]*)?"/g, (_, start, script) => `${start}?v=${assetVersion('js/' + script + '.js')}"`);
    if (!html.includes('js/job-policy.js')) html = html.replace(/(<script src="(?:\.\.\/)*js\/main\.js"><\/script>)/, `<script src="${assets}js/job-policy.js"></script>\n  $1`);
    html = html.replace(/Legal cap: (?:₹|&#8377;)30,000 \+ GST\./g, 'Check current recruitment guidance on the official eMigrate portal.');
    html = html.replaceAll('All 12 Sectors ', 'Browse Vacancies ');
    const canonical = 'https://www.rojgarnest.in/abroad-jobs/' + (file === homePath ? '' : path.relative(root, file).replaceAll('\\', '/'));
    if (!html.includes('rel="canonical"')) html = html.replace('</head>', `  <link rel="canonical" href="${canonical}">\n</head>`);
    html = html.replace(/\s*<meta name="keywords"[^>]*>/gi, '');
    if (!html.includes('property="og:title"')) {
      const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
      let description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
      if (!title) throw new Error(`Missing page title: ${file}`);
      if (!description) {
        description = `${title}. Information about the Globaly Approach international jobs section of RojgarNest.`;
        html = html.replace('</head>', `  <meta name="description" content="${description}">\n</head>`);
      }
      html = html.replace('</head>', `  <meta property="og:title" content="${title}">\n  <meta property="og:description" content="${description}">\n  <meta property="og:url" content="${canonical}">\n  <meta property="og:image" content="https://www.rojgarnest.in/abroad-jobs/assets/images/hero-global-career.png">\n  <meta name="twitter:card" content="summary_large_image">\n</head>`);
    }
    save(file, html);
  }
}
walk(root);
buildAbroadSeo();
console.log(`Updated abroad summary from ${data.jobs.length} individually checked vacancies`);
