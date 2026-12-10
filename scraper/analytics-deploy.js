import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MEASUREMENT_ID = 'G-S2PJWW68K2';

export function injectAnalytics(html, measurementId = MEASUREMENT_ID) {
  if (!/^G-[A-Z0-9]{6,20}$/.test(measurementId)) throw new Error('Invalid GA4 measurement ID');
  if (!html.includes('</head>') || html.includes('data-rojgarnest-analytics')) return html;
  const tag = `<script async data-rojgarnest-analytics src="https://www.googletagmanager.com/gtag/js?id=${measurementId}"></script>
<script data-rojgarnest-analytics>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${measurementId}',{allow_google_signals:false,page_location:location.origin+location.pathname});</script>
<script defer data-rojgarnest-analytics src="/analytics.js"></script>`;
  return html.replace('</head>', `${tag}\n</head>`);
}

export function injectDirectory(siteDir, measurementId = MEASUREMENT_ID) {
  let changed = 0;
  const pending = [siteDir];
  while (pending.length) {
    const directory = pending.pop();
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) { pending.push(file); continue; }
      if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
      const source = fs.readFileSync(file, 'utf8');
      const output = injectAnalytics(source, measurementId);
      if (output !== source) { fs.writeFileSync(file, output); changed++; }
    }
  }
  return changed;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
  console.log(`GA4 injected into ${injectDirectory(siteDir)} HTML files.`);
}
