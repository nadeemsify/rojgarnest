// Study material downloader — official PDFs ko site/ ke andar laata hai (students hamari site se hi download karein).
// Usage:  node scripts/papers/fetch.mjs            (sirf jo file nahi hai wahi download)
//         node scripts/papers/fetch.mjs --check    (kuch download nahi, sirf jaanch + papers-data.js dobara banana)
// Input:  scripts/papers/manifest.json   (categories, exams, items: kya laana hai aur kahan rakhna hai)
// Output: site/<item.file>  +  site/papers-data.js  (page isi list se banta hai)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const SITE = path.join(ROOT, 'site');
const MAX_BYTES = 25 * 1024 * 1024; // GitHub par isse badi file nahi (budget); badi files Phase 2 mein compress hongi
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
const checkOnly = process.argv.includes('--check');

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/papers/manifest.json'), 'utf8'));
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Kuch sarkari sites (jaise rssb.rajasthan.gov.in) purani TLS setting use karti hain jo Node ka fetch nahi maanta — tab curl se
function curlGet(url) {
  return new Promise((resolve, reject) => {
    execFile('curl', ['-s', '-f', '-L', '-m', '180', '-A', UA, url], { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 }, (err, out) => err ? reject(new Error('curl: ' + err.message.split('\n')[0])) : resolve(out));
  });
}

async function download(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/pdf,*/*' }, redirect: 'follow', signal: AbortSignal.timeout(120000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (/fetch failed/.test(e.message)) return curlGet(url);
      if (attempt === 3) throw e;
      await sleep(2000 * attempt);
    }
  }
}

const out = [];
const problems = [];
for (const it of manifest.items) {
  const dest = path.join(SITE, it.file);
  let buf = fs.existsSync(dest) ? fs.readFileSync(dest) : null;
  if (!buf && !checkOnly) {
    try {
      buf = await download(it.src);
      // Kuch sites (jaise RPSC) Node ke request par HTML page lauta deti hain — tab curl se dobara
      if (buf.subarray(0, 5).toString() !== '%PDF-') buf = await curlGet(it.src);
      if (buf.subarray(0, 5).toString() !== '%PDF-') throw new Error('not a PDF (got ' + JSON.stringify(buf.subarray(0, 20).toString()) + ')');
      if (buf.length > MAX_BYTES) throw new Error(`too big: ${(buf.length / 1048576).toFixed(1)} MB`);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      console.log('✔', it.file, (buf.length / 1048576).toFixed(2) + ' MB');
      await sleep(400); // official server par bojh na pade
    } catch (e) {
      problems.push(`${it.file}: ${e.message}`);
      console.log('✘', it.file, e.message);
      buf = null;
    }
  }
  if (!buf) continue;
  if (buf.subarray(0, 5).toString() !== '%PDF-') { problems.push(`${it.file}: existing file is not a PDF`); continue; }
  const { src, ...rest } = it;
  out.push({ ...rest, size: buf.length, sha: crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16), src });
}

const header = `// APNE AAP BANTI HAI — haath se mat badlein. Badlav: scripts/papers/manifest.json, phir: node scripts/papers/fetch.mjs\n// Har file hamari site (site/${'<file>'}) par hai; "src" sirf credit ke liye dikhaya jata hai, download hamari file se hota hai.\n`;
fs.writeFileSync(path.join(SITE, 'papers-data.js'), header +
  `const STUDY_CATEGORIES = ${JSON.stringify(manifest.categories, null, 1)};\n` +
  `const STUDY_EXAMS = ${JSON.stringify(manifest.exams, null, 1)};\n` +
  `const STUDY_ITEMS = [\n${out.map(o => ' ' + JSON.stringify(o)).join(',\n')}\n];\n`);

const total = out.reduce((s, o) => s + o.size, 0);
console.log(`\n${out.length}/${manifest.items.length} files ready, ${(total / 1048576).toFixed(1)} MB total`);
if (problems.length) { console.log('Problems:\n- ' + problems.join('\n- ')); process.exitCode = 1; }
