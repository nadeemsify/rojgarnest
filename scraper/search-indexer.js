import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sitemapFiles = ['sitemap-pages.xml', 'sitemap-jobs.xml'];
// A checkout may already contain the site's public IndexNow ownership file.
function publishedKey() {
  const dir = path.join(ROOT, 'site');
  const files = fs.readdirSync(dir).filter(name => /^[a-f0-9]{32}\.txt$/i.test(name)
    && fs.readFileSync(path.join(dir, name), 'utf8').trim() === name.slice(0, -4));
  if (files.length > 1) throw new Error('Ambiguous IndexNow ownership files');
  return files[0]?.slice(0, -4);
}
const key = process.env.INDEXNOW_KEY?.trim() || publishedKey();
const keyLocation = process.env.INDEXNOW_KEY_LOCATION?.trim()
  || (key ? `https://www.rojgarnest.in/${encodeURIComponent(key)}.txt` : '');

if (!key) {
  console.log('IndexNow skipped: INDEXNOW_KEY is not configured.');
  process.exit(0);
}
if (!/^[A-Za-z0-9_-]{8,128}$/.test(key)) throw new Error('INDEXNOW_KEY has an invalid format.');

const urlList = sitemapFiles.flatMap(file => {
  const xml = fs.readFileSync(path.join(ROOT, 'site', file), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
}).slice(0, 10_000);
const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'www.rojgarnest.in', key, keyLocation, urlList }),
});
if (!response.ok) throw new Error(`IndexNow request failed: HTTP ${response.status}`);
console.log(`IndexNow accepted ${urlList.length} canonical URLs (HTTP ${response.status}).`);
