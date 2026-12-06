// Phase 3: candidates (probe2/cand.json, official URLs + size) ko scripts/papers/manifest.json mein jodta hai.
// Usage: node scripts/papers/add-phase3.cjs <cand.json>     (ek file max 8 MB — server par load kam)
const fs = require('fs');
const path = require('path');
const MF = path.join(__dirname, 'manifest.json');
const m = JSON.parse(fs.readFileSync(MF, 'utf8'));
const cand = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const LIMIT = 8 * 1048576;

const CATS = [
  { id: 'upsc', icon: '🏛️', name: ['UPSC', 'UPSC'], d: ['Civil Services, CAPF and more', 'सिविल सेवा, CAPF और अन्य'] },
  { id: 'state-psc', icon: '🗺️', name: ['State PSC (RAS, HCS)', 'राज्य लोक सेवा आयोग (RAS, HCS)'], d: ['State civil services papers from RPSC and HPSC', 'RPSC और HPSC की राज्य सिविल सेवा परीक्षाओं के पेपर'] },
  { id: 'police', icon: '👮', name: ['Police & CAPF', 'पुलिस और CAPF'], d: ['Sub Inspector and Assistant Commandant papers', 'सब इंस्पेक्टर और असिस्टेंट कमांडेंट के पेपर'] },
  { id: 'engineering', icon: '🛠️', name: ['JE / AE Engineering', 'JE / AE इंजीनियरिंग'], d: ['Junior Engineer, Assistant Engineer and Engineering Services', 'जूनियर इंजीनियर, असिस्टेंट इंजीनियर और इंजीनियरिंग सेवा'] },
  { id: 'ssc-state', icon: '📋', name: ['Staff Selection (CET, Patwari, VDO)', 'कर्मचारी चयन (CET, पटवारी, VDO)'], d: ['Rajasthan Staff Selection Board papers', 'राजस्थान कर्मचारी चयन बोर्ड के पेपर'] },
  { id: 'teaching', icon: '👩‍🏫', name: ['Teaching (REET)', 'शिक्षक भर्ती (REET)'], d: ['Primary and upper primary teacher papers', 'प्राथमिक और उच्च प्राथमिक शिक्षक भर्ती के पेपर'] },
];
const EXAMS = {
  capf: ['police', 'UPSC CAPF (Assistant Commandant) — Paper II', 'UPSC CAPF (असिस्टेंट कमांडेंट) — पेपर II', 'bi'],
  'rpsc-si': ['police', 'Rajasthan Sub Inspector (RPSC)', 'राजस्थान सब इंस्पेक्टर (RPSC)', 'bi'],
  'ese-mains': ['engineering', 'UPSC Engineering Services (Main)', 'UPSC इंजीनियरिंग सेवा (मुख्य)', 'en'],
  'rpsc-aen': ['engineering', 'Rajasthan Assistant Engineer (RPSC AEn)', 'राजस्थान असिस्टेंट इंजीनियर (RPSC AEn)', 'bi'],
  'rssb-jen': ['engineering', 'Rajasthan Junior Engineer (RSSB JEN)', 'राजस्थान जूनियर इंजीनियर (RSSB JEN)', 'bi'],
  ras: ['state-psc', 'RAS / RTS — Rajasthan State Services (RPSC)', 'RAS / RTS — राजस्थान राज्य सेवा (RPSC)', 'bi'],
  'hcs-pre': ['state-psc', 'HCS (Executive Branch) Preliminary — Haryana (HPSC)', 'HCS (कार्यकारी शाखा) प्रारंभिक — हरियाणा (HPSC)', 'bi'],
  'rssb-cet-grad': ['ssc-state', 'Rajasthan CET — Graduation Level', 'राजस्थान CET — स्नातक स्तर', 'bi'],
  'rssb-cet-12': ['ssc-state', 'Rajasthan CET — Senior Secondary Level', 'राजस्थान CET — सीनियर सेकेंडरी स्तर', 'bi'],
  'rssb-patwar': ['ssc-state', 'Rajasthan Patwari', 'राजस्थान पटवारी', 'bi'],
  'rssb-vdo': ['ssc-state', 'Rajasthan Village Development Officer (VDO)', 'राजस्थान ग्राम विकास अधिकारी (VDO)', 'bi'],
  'reet-mains': ['teaching', 'REET Mains — Primary & Upper Primary Teacher (L-1, L-2)', 'REET मुख्य — प्राथमिक और उच्च प्राथमिक शिक्षक (L-1, L-2)', 'bi'],
};
const ORDER = ['upsc', 'state-psc', 'police', 'engineering', 'ssc-state', 'teaching', 'cbse'];

// categories / exams merge (purani entries rakhte hue)
for (const c of CATS) { const i = m.categories.findIndex(x => x.id === c.id); i >= 0 ? (m.categories[i] = c) : m.categories.push(c); }
m.categories.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
for (const [id, [cat, en, hi]] of Object.entries(EXAMS)) if (!m.exams.some(e => e.id === id)) m.exams.push({ id, cat, name: [en, hi] });
m.exams.sort((a, b) => ORDER.indexOf(a.cat) - ORDER.indexOf(b.cat));

const slugify = s => s.toLowerCase().replace(/\(re-exam\)/g, 're-exam').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const tidy = (exam, t) => t
  .replace(/^Raj\. State and Sub\. Services Comb\. Comp\s*/i, 'RAS ')
  .replace(/^Sub Inspector Comb\. Comp\.\s*/i, 'SI ')
  .replace(/^Asst\. Engineer Comb\. Comp\. Exam\s*/i, 'AEn ')
  .replace(/\)\)/g, ')').replace(/\s+/g, ' ').trim();
const ids = new Set(m.items.map(i => i.id));
let added = 0, skipped = 0;
for (const c of cand) {
  if (!c.len || c.len > LIMIT || !EXAMS[c.exam]) { skipped++; continue; }
  const [cat, , , lang] = EXAMS[c.exam];
  const title = tidy(c.exam, c.t[0]);
  let base = `${c.year}-${slugify(c.slug && c.exam === 'hcs-pre' ? c.slug : title.replace(/^(RAS|SI|AEn)\s*/, '').replace(/\b20\d\d\b/g, '')) || 'paper'}`;
  let id = `${c.exam}-${base}`, n = 2;
  while (ids.has(id)) id = `${c.exam}-${base}-${n++}`;
  ids.add(id);
  m.items.push({ id, cat, exam: c.exam, year: c.year, kind: 'paper', lang, title: [title, c.t[1] || title], file: `papers/${cat}/${c.exam}/${id.slice(c.exam.length + 1)}.pdf`, src: c.src, srcName: c.org });
  added++;
}
fs.writeFileSync(MF, JSON.stringify(m, null, 1) + '\n');
console.log('added', added, 'skipped', skipped, 'total items', m.items.length);
