import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { load } from 'cheerio';
import { fileURLToPath } from 'node:url';
import '../../site/abroad-jobs/js/job-policy.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../site/abroad-jobs');
const base = 'https://www.rojgarnest.in/abroad-jobs/';
const countries = { uae: 'UAE', 'saudi-arabia': 'Saudi Arabia', qatar: 'Qatar', oman: 'Oman', kuwait: 'Kuwait', bahrain: 'Bahrain', canada: 'Canada', uk: 'UK', germany: 'Germany', us: 'US', australia: 'Australia', 'new-zealand': 'New Zealand', singapore: 'Singapore', malaysia: 'Malaysia' };
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function meta(html, name, content, property = false) {
  const attr = property ? 'property' : 'name';
  const tag = `<meta ${attr}="${name}" content="${esc(content)}">`;
  const pattern = new RegExp(`<meta ${attr}="${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`);
  return pattern.test(html) ? html.replace(pattern, () => tag) : html.replace('</head>', `  ${tag}\n</head>`);
}
function save(file, text) { fs.writeFileSync(file + '.seo-tmp', text); fs.renameSync(file + '.seo-tmp', file); }

export function buildAbroadSeo() {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'data/jobs.json')));
  const jobs = data.jobs.filter(job => globalThis.AbroadJobPolicy.publishable(job));
  const context = { document: { addEventListener() {} }, URL, Date, setTimeout, clearTimeout, setInterval, clearInterval };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/main.js'), 'utf8'), context);
  const sitemap = [];
  const report = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) { walk(file); continue; }
      if (!file.endsWith('.html')) continue;
      let html = fs.readFileSync(file, 'utf8');
      const dom = load(html);
      const relative = path.relative(root, file).replaceAll('\\', '/');
      const home = relative === 'index.html';
      const country = relative.includes('/jobs-by-country/');
      const sector = relative.includes('/jobs-by-sector/');
      const listing = home || country || sector;
      const slug = path.basename(file, '.html');
      const evergreen = ['scam-alert-guide', 'advertise', 'free-courses'].includes(slug);
      const subset = country ? jobs.filter(job => job.country === countries[slug]) : sector ? jobs.filter(job => job.sector === slug) : jobs;
      const visible = home ? subset.slice(0, 12) : subset;
      if (home) html = html.replace(/<div id="job-list" class="job-list"(?: data-limit="\d+")?>/, '<div id="job-list" class="job-list" data-limit="12">').replace('<h2>Find Your Dream Job</h2>', '<h2>Latest International Jobs</h2>');
      const canonical = base + (home ? '' : relative);
      const label = home ? 'International Jobs Abroad' : dom('h1').text().replace(/^[^A-Za-z]+/, '').trim();
      const title = home ? 'International Jobs Abroad | Globally Approach by RojgarNest' : listing ? `${label}${sector ? ' Jobs Abroad' : ''} | Globally Approach` : `${label} | Globally Approach by RojgarNest`;
      const description = home ? `Browse ${jobs.length} employer-source-checked international vacancies. Search overseas jobs by country, sector and keyword, then apply on official employer websites.` : listing ? `Browse ${subset.length} currently checked ${label} vacancies${sector ? ' abroad' : ''}. Read official employer requirements, location and application details. Availability varies.` : dom('meta[name="description"]').attr('content');
      html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);
      if (home) html = html.replace(/<h1>[\s\S]*?<\/h1>/, '<h1>International Jobs<br><span class="highlight">Abroad</span></h1>');
      for (const [key, value, property] of [['description', description, false], ['robots', home || subset.length > 0 && listing || evergreen ? 'index, follow, max-image-preview:large' : 'noindex, follow', false], ['og:title', title, true], ['og:description', description, true], ['og:url', canonical, true], ['og:type', 'website', true], ['og:site_name', 'Globally Approach by RojgarNest', true], ['twitter:card', 'summary_large_image', false]]) html = meta(html, key, value, property);
      html = html.replace(/<script type="application\/ld\+json" data-abroad-seo(?:="")?>[\s\S]*?<\/script>\s*/g, '');
      const graph = [
        { '@type': listing ? 'CollectionPage' : 'WebPage', '@id': canonical + '#page', url: canonical, name: title, description, inLanguage: 'en', isPartOf: { '@id': 'https://www.rojgarnest.in/#website' }, ...(listing ? { mainEntity: { '@type': 'ItemList', numberOfItems: visible.length, itemListElement: visible.map((job, i) => ({ '@type': 'ListItem', position: i + 1, name: job.title, url: job.sourceUrl })) } } : {}) },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'RojgarNest', item: 'https://www.rojgarnest.in/' }, { '@type': 'ListItem', position: 2, name: 'International Jobs', item: base }, ...(!home ? [{ '@type': 'ListItem', position: 3, name: label, item: canonical }] : [])] },
      ];
      const structured = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
      html = html.replace('</head>', `  <script type="application/ld+json" data-abroad-seo>${structured}</script>\n</head>`);
      if (listing) {
        const content = visible.length ? visible.map(job => context.createJobCardHTML(job)).join('\n') : '<div class="no-results"><h3>No currently verified vacancies match this category</h3><p>Check another country or sector. No availability is assumed.</p></div>';
        const staticHtml = `<!-- abroad-static-start -->\n<p class="snapshot-note">Employer status checked: <time datetime="${esc(data.lastUpdated)}">${esc(data.lastUpdated)}</time>. Vacancies can change; read the current employer posting.</p>\n${content}\n<!-- abroad-static-end -->`;
        html = /<!-- abroad-static-start -->/.test(html) ? html.replace(/<!-- abroad-static-start -->[\s\S]*?<!-- abroad-static-end -->/, () => staticHtml) : html.replace('<div id="job-list" class="job-list"></div>', () => `<div id="job-list" class="job-list">${staticHtml}</div>`);
        html = html.replace(/(<p[^>]*id="job-count"[^>]*>)[\s\S]*?(<\/p>)/, (_, start, end) => `${start}${visible.length < subset.length ? `Showing ${visible.length} latest jobs of ${subset.length} matches` : `${subset.length} job${subset.length === 1 ? '' : 's'} found`}${end}`);
      }
      const indexable = home || listing && subset.length > 0 || evergreen;
      if (indexable) sitemap.push(canonical);
      report.push({ page: relative, canonical, indexable, vacancies: listing ? subset.length : null, title });
      save(file, html);
    }
  }
  walk(root);
  const lastmod = data.lastUpdated.slice(0, 10);
  save(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map(url => `  <url><loc>${esc(url)}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  const sitemapIndex = path.resolve(root, '../sitemap.xml');
  let index = fs.readFileSync(sitemapIndex, 'utf8');
  const entry = `<sitemap><loc>${base}sitemap.xml</loc><lastmod>${lastmod}</lastmod></sitemap>`;
  if (index.includes(base + 'sitemap.xml')) index = index.replace(/<sitemap><loc>https:\/\/www\.rojgarnest\.in\/abroad-jobs\/sitemap\.xml<\/loc><lastmod>[^<]*<\/lastmod><\/sitemap>/, entry);
  else index = index.replace('</sitemapindex>', `  ${entry}\n</sitemapindex>`);
  save(sitemapIndex, index);
  const robotsPath = path.resolve(root, '../robots.txt');
  let robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes('Sitemap: ' + base + 'sitemap.xml')) robots = robots.trimEnd() + '\nSitemap: ' + base + 'sitemap.xml\n';
  save(robotsPath, robots);
  console.log(`Abroad SEO: ${report.length} pages reviewed, ${sitemap.length} useful URLs in dedicated sitemap, ${jobs.length} statically rendered checked vacancies`);
  return report;
}
