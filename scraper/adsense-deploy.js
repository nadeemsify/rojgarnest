// AdSense ID repository mein commit nahi hoti. GitHub secret se sirf deploy artifact mein code inject hota hai.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');

export function injectAdsense(root, code) {
  const match = code.match(/client=(ca-pub-\d{16})/);
  if (!match || !/^<script\b[^>]+googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/i.test(code.trim())) {
    throw new Error('ADSENSE_CODE is not a valid Google AdSense script');
  }
  const snippet = code.trim();
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
  let changed = 0;
  for (const file of walk(root).filter(file => file.endsWith('.html'))) {
    const html = fs.readFileSync(file, 'utf8');
    if (html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')) continue;
    // Search Console verification files and similar ownership tokens are not
    // HTML documents. Keep them byte-for-byte intact instead of treating them
    // as broken pages.
    if (!html.includes('</head>')) continue;
    // Generated vacancy records and crawl exclusions stay outside ad inventory.
    // Only the editorial home page is approved for automatic placements.
    // Forms, tools, third-party feeds, navigation and policy pages stay ad-free.
    if (path.relative(root, file) !== 'index.html' ||
        /<meta\b(?=[^>]*\bname=["'](?:robots|googlebot)["'])(?=[^>]*\bcontent=["'][^"']*\b(?:noindex|none)\b)/i.test(html)) continue;
    fs.writeFileSync(file, html.replace('</head>', `${snippet}\n</head>`));
    changed++;
  }
  // ads.txt mein publisher ID "pub-" se shuru hota hai, "ca-" nahi
  fs.writeFileSync(path.join(root, 'ads.txt'), `google.com, ${match[1].replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);
  return changed;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const code = process.env.ADSENSE_CODE || '';
  if (!code) throw new Error('ADSENSE_CODE secret is required');
  console.log(`AdSense code injected into ${injectAdsense(SITE, code)} HTML files`);
}
