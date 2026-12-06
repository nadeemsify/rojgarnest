// RojgarNest Notes (Part B) — notes-data.mjs se Hindi + English PDF banata hai (Chrome headless) aur site/notes-data.js likhta hai.
// Usage: node scripts/notes/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { NOTES } from './notes-data.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const OUT = path.join(ROOT, 'site/notes/rojgarnest');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .find(p => fs.existsSync(p));
if (!CHROME) throw new Error('Chrome/Edge nahi mila');
const LOGO = 'data:image/webp;base64,' + fs.readFileSync(path.join(ROOT, 'site/assets/logo-header.webp')).toString('base64');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = (v, i) => Array.isArray(v) ? v[i] : v;
const UPDATED = new Date().toISOString().slice(0, 10);

function html(n, li) { // li: 0 = English, 1 = Hindi
  const t = x => esc(pick(x, li));
  const body = n.sections.map(s => {
    let h = `<h2>${t(s.h)}</h2>`;
    if (s.list) h += `<ul>${s.list.map(x => `<li>${t(x)}</li>`).join('')}</ul>`;
    if (s.rows) h += `<table><thead><tr>${s.cols.map(c => `<th>${t(c)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(r => `<tr>${r.map(c => `<td>${t(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (s.note) h += `<p class="note">${t(s.note)}</p>`;
    return `<section>${h}</section>`;
  }).join('');
  const L = li ? { lang: 'hi', by: 'RojgarNest के नोट्स', free: 'छात्रों के लिए मुफ़्त — www.rojgarnest.in', upd: 'अपडेट' } : { lang: 'en', by: 'RojgarNest Notes', free: 'Free for students — www.rojgarnest.in', upd: 'Updated' };
  return `<!DOCTYPE html><html lang="${L.lang}"><head><meta charset="utf-8"><title>${t(n.title)} — RojgarNest</title><style>
  @page { size: A4; margin: 16mm 14mm 18mm; }
  body { font-family: ${li ? '"Nirmala UI", "Mangal", ' : ''}"Segoe UI", Arial, sans-serif; color: #1c2430; font-size: 11pt; line-height: 1.5; margin: 0; }
  header { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #14305c; padding-bottom: 8px; margin-bottom: 12px; }
  header img { height: 34px; } header span { font-size: 9pt; color: #c2621a; font-weight: 700; }
  h1 { color: #14305c; font-size: 19pt; margin: 4px 0 4px; line-height: 1.3; }
  .intro { color: #4a5565; margin: 0 0 10px; }
  h2 { color: #fff; background: #14305c; font-size: 12pt; padding: 4px 10px; border-radius: 3px; margin: 14px 0 6px; break-after: avoid; }
  ul { margin: 0; padding-left: 20px; } li { margin: 0 0 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 10pt; } thead { display: table-header-group; }
  th { background: #fdf1e7; color: #8a420f; text-align: left; } th, td { border: 1px solid #d5dbe3; padding: 4px 7px; vertical-align: top; }
  tr { break-inside: avoid; } tr:nth-child(even) td { background: #f6f8fb; }
  .note { font-size: 9.5pt; background: #eef3fb; border-left: 3px solid #14305c; padding: 5px 8px; margin: 6px 0 0; }
  footer { position: fixed; bottom: -12mm; left: 0; right: 0; font-size: 8.5pt; color: #6b7480; display: flex; justify-content: space-between; border-top: 1px solid #d5dbe3; padding-top: 3px; }
  </style></head><body>
  <header><img src="${LOGO}" alt="RojgarNest"><span>${L.by}</span></header>
  <h1>${n.icon} ${t(n.title)}</h1><p class="intro">${t(n.intro)}</p>${body}
  <footer><span>© RojgarNest · ${L.free}</span><span>${L.upd}: ${UPDATED}</span></footer>
  </body></html>`;
}

fs.mkdirSync(OUT, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rn-notes-'));
const list = [];
for (const n of NOTES) {
  const files = {};
  for (const [li, code] of [[0, 'en'], [1, 'hi']]) {
    const src = path.join(tmp, `${n.slug}-${code}.html`);
    fs.writeFileSync(src, html(n, li));
    const pdf = path.join(OUT, `${n.slug}-${code}.pdf`);
    execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, 'file:///' + src.replace(/\\/g, '/')], { stdio: 'ignore' });
    const buf = fs.readFileSync(pdf);
    if (buf.subarray(0, 5).toString() !== '%PDF-') throw new Error('PDF nahi bana: ' + pdf);
    files[code] = { file: `notes/rojgarnest/${n.slug}-${code}.pdf`, size: buf.length, sha: crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16) };
    console.log('✔', files[code].file, (buf.length / 1024).toFixed(0) + ' KB');
  }
  list.push({ slug: n.slug, icon: n.icon, tags: n.tags, title: n.title, intro: n.intro, files });
}
fs.rmSync(tmp, { recursive: true, force: true });
fs.writeFileSync(path.join(ROOT, 'site/notes-data.js'),
  `// APNE AAP BANTI HAI — haath se mat badlein. Badlav: scripts/notes/notes-data.mjs, phir: node scripts/notes/build.mjs\n` +
  `const ROJGARNEST_NOTES = [\n${list.map(o => ' ' + JSON.stringify(o)).join(',\n')}\n];\n`);
console.log(`\n${list.length} notes, ${list.length * 2} PDFs`);
