// UPSC "Previous Exam Details" page (Next.js): data is embedded as escaped JSON inside script tags.
// Finds every `"exams":[...]` array, bracket-matches it, parses it and prints a flat list of question papers.
// Usage: node upsc-extract.cjs page.html [out.json]
const fs = require('fs');
const raw = fs.readFileSync(process.argv[2], 'utf8');
const s = raw.replace(/\\\\/g, '\u0000').replace(/\\"/g, '"').replace(/\u0000/g, '\\');

function matchArray(str, start) { // start = index of '['
  let depth = 0, inStr = false;
  for (let i = start; i < str.length; i++) {
    const c = str[i];
    if (inStr) { if (c === '\\') i++; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '[' || c === '{') depth++;
    else if (c === ']' || c === '}') { depth--; if (depth === 0) return str.slice(start, i + 1); }
  }
  return null;
}

const papers = [];
const seen = new Set();
let pos = 0;
for (;;) {
  const i = s.indexOf('"exams":[', pos);
  if (i < 0) break;
  pos = i + 9;
  const txt = matchArray(s, i + 8);
  if (!txt) continue;
  let exams;
  try { exams = JSON.parse(txt); } catch (e) { continue; }
  for (const ex of exams) {
    const examName = ex.label || ex.title || ex.name || '?';
    for (const y of ex.years || []) for (const cat of y.categories || []) for (const dt of cat.documentTypes || []) {
      if (dt.slug !== 'question-paper') continue;
      for (const it of dt.items || []) {
        if (!it.url || seen.has(it.url)) continue;
        seen.add(it.url);
        papers.push({ exam: examName, year: y.year, category: cat.categoryName, title: (it.title || '').trim(), size: it.size, url: it.url, urlHindi: it.urlHindi && it.urlHindi !== '$undefined' ? it.urlHindi : '' });
      }
    }
  }
}
console.log(papers.length + ' papers');
const byExam = {};
for (const p of papers) { const k = p.exam + ' ' + p.year; byExam[k] = (byExam[k] || 0) + 1; }
console.log(Object.entries(byExam).map(([k, v]) => `${v}\t${k}`).join('\n'));
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(papers, null, 1));
