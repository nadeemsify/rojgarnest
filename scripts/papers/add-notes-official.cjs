// Notes A — aayog/board ke official syllabus/curriculum PDFs ko manifest mein jodta hai (kind: 'syllabus').
// Usage: node scripts/papers/add-notes-official.cjs   (phir: node scripts/papers/fetch.mjs)
const fs = require('fs');
const path = require('path');
const MF = path.join(__dirname, 'manifest.json');
const m = JSON.parse(fs.readFileSync(MF, 'utf8'));
const R = 'https://rpsc.rajasthan.gov.in/Static/Syllabus/';
const CB = 'https://cbseacademic.nic.in/web_material/CurriculumMain27/';
const L = [
  ['state-psc', 'ras', 2026, 'ras-pre-syllabus-hindi', ['RAS Prelims — Syllabus (Hindi)', 'RAS प्रारंभिक — पाठ्यक्रम (हिंदी)'], R + '72EB70FF-69B4-4E9E-A7EE-8D71543BCE34.pdf', 'RPSC (rpsc.rajasthan.gov.in)', 'hi'],
  ['state-psc', 'ras', 2026, 'ras-pre-syllabus-english', ['RAS Prelims — Syllabus (English)', 'RAS प्रारंभिक — पाठ्यक्रम (अंग्रेज़ी)'], R + '7D943B35-2D9E-4E50-BC3E-3726268AE18B.pdf', 'RPSC (rpsc.rajasthan.gov.in)', 'en'],
  ['state-psc', 'ras', 2026, 'ras-mains-syllabus-hindi', ['RAS Mains — Syllabus (Hindi)', 'RAS मुख्य — पाठ्यक्रम (हिंदी)'], R + 'AA44F830-0A8A-426A-B2F5-0B55C7A6DAB1.pdf', 'RPSC (rpsc.rajasthan.gov.in)', 'hi'],
  ['state-psc', 'ras', 2026, 'ras-mains-syllabus-english', ['RAS Mains — Syllabus (English)', 'RAS मुख्य — पाठ्यक्रम (अंग्रेज़ी)'], R + '238A2E0E-B0D0-49C2-8E5E-D299A915037F.pdf', 'RPSC (rpsc.rajasthan.gov.in)', 'en'],
  ['state-psc', 'ras', 2026, 'ras-mains-scheme', ['RAS Mains — Exam Scheme', 'RAS मुख्य — परीक्षा योजना'], R + 'C112D918-2998-45A0-BE42-3A7A82DFF032.pdf', 'RPSC (rpsc.rajasthan.gov.in)', 'bi'],
  ['state-psc', 'hcs-pre', 2026, 'hcs-syllabus', ['HCS Prelims & Mains — Syllabus', 'HCS प्रारंभिक और मुख्य — पाठ्यक्रम'], 'https://hpsc.gov.in/Portals/0/Syllabus_HCS_2025_28_01_2026.pdf', 'HPSC (hpsc.gov.in)', 'en'],
  ['police', 'rpsc-si', 2025, 'si-syllabus-paper-1', ['Sub Inspector — Syllabus Paper I', 'सब इंस्पेक्टर — पाठ्यक्रम प्रश्न पत्र I'], R + 'B1186D1E-D4A8-4699-8D06-608E930CEECE.pdf', 'RPSC (rpsc.rajasthan.gov.in)', 'bi'],
  ['police', 'rpsc-si', 2025, 'si-syllabus-paper-2', ['Sub Inspector — Syllabus Paper II', 'सब इंस्पेक्टर — पाठ्यक्रम प्रश्न पत्र II'], R + 'A1E1781F-8C6F-44BD-9DF2-E75D3D258617.pdf', 'RPSC (rpsc.rajasthan.gov.in)', 'bi'],
  ['police', 'rpsc-si', 2025, 'si-physical-test', ['Sub Inspector — Physical Test Scheme', 'सब इंस्पेक्टर — शारीरिक परीक्षा योजना'], R + 'C9AFDB5C-42AB-43D2-9C5D-9218DD00BBED.pdf', 'RPSC (rpsc.rajasthan.gov.in)', 'bi'],
  ['ssc-state', 'rssb-cet-grad', 2024, 'cet-grad-syllabus', ['CET Graduation Level — Scheme & Syllabus', 'CET स्नातक स्तर — योजना और पाठ्यक्रम'], 'https://rssb.rajasthan.gov.in/storage/syllabus_item/1724935234.pdf', 'RSSB (rssb.rajasthan.gov.in)', 'bi'],
  ['ssc-state', 'rssb-cet-12', 2024, 'cet-12-syllabus', ['CET Senior Secondary Level — Scheme & Syllabus', 'CET सीनियर सेकेंडरी स्तर — योजना और पाठ्यक्रम'], 'https://rssb.rajasthan.gov.in/storage/syllabus_item/1724934435.pdf', 'RSSB (rssb.rajasthan.gov.in)', 'bi'],
];
const cb10 = [['Maths_SecP1X', 'Mathematics', 'गणित'], ['Science_SecP1', 'Science', 'विज्ञान'], ['SocialScience_SecP1X', 'Social Science', 'सामाजिक विज्ञान']];
for (const [f, en, hi] of cb10) L.push(['cbse', 'class-10', 2027, `curriculum-${f.split('_')[0].toLowerCase()}`, [`${en} — Curriculum 2026-27`, `${hi} — पाठ्यक्रम 2026-27`], `${CB}SecPart1/${f}_2026-27.pdf`, 'CBSE (cbseacademic.nic.in)', 'en']);
const cb12 = [['Physics', 'Physics', 'भौतिक विज्ञान'], ['Chemistry', 'Chemistry', 'रसायन विज्ञान'], ['Biology', 'Biology', 'जीव विज्ञान'], ['Maths', 'Mathematics', 'गणित'], ['Accountancy', 'Accountancy', 'लेखाशास्त्र'], ['BusinessStudies', 'Business Studies', 'व्यवसाय अध्ययन'], ['Economics', 'Economics', 'अर्थशास्त्र'], ['History', 'History', 'इतिहास'], ['Geography', 'Geography', 'भूगोल'], ['PoliticalScience', 'Political Science', 'राजनीति विज्ञान'], ['English_core', 'English Core', 'अंग्रेज़ी कोर'], ['Hindi_Core', 'Hindi Core', 'हिंदी कोर']];
for (const [f, en, hi] of cb12) L.push(['cbse', 'class-12', 2027, `curriculum-${f.toLowerCase().replace(/_/g, '-')}`, [`${en} — Curriculum 2026-27 (Class 11-12)`, `${hi} — पाठ्यक्रम 2026-27 (कक्षा 11-12)`], `${CB}SecPart2/${f}_SecP2_2026-27.pdf`, 'CBSE (cbseacademic.nic.in)', /Hi$|Hindi/.test(f) ? 'hi' : 'en']);

const ids = new Set(m.items.map(i => i.id));
let added = 0;
for (const [cat, exam, year, slug, title, src, srcName, lang] of L) {
  const id = `${exam}-${slug}`;
  if (ids.has(id)) continue;
  ids.add(id);
  m.items.push({ id, cat, exam, year, kind: 'syllabus', lang, title, file: `notes/official/${cat}/${exam}/${slug}.pdf`, src, srcName });
  added++;
}
fs.writeFileSync(MF, JSON.stringify(m, null, 1) + '\n');
console.log('added', added, 'total', m.items.length);
