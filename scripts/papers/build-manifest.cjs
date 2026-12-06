// One-off: builds scripts/papers/manifest.json for Phase 1 (UPSC CSE Mains GS/Essay 2024-26 + CBSE SQP/MS 2026-27).
const fs = require('fs');
const path = require('path');
const [upscJson, outFile] = process.argv.slice(2);
const upsc = JSON.parse(fs.readFileSync(upscJson, 'utf8'));

const categories = [
  { id: 'upsc', icon: '🏛️', name: ['UPSC', 'UPSC'], d: ['Civil Services, NDA, CDS, CAPF, CMS, ESE', 'सिविल सेवा, NDA, CDS, CAPF, CMS, ESE'] },
  { id: 'cbse', icon: '🏫', name: ['CBSE Board (Class 10 & 12)', 'CBSE बोर्ड (कक्षा 10 और 12)'], d: ['Official sample papers and marking schemes', 'आधिकारिक सैंपल पेपर और मार्किंग स्कीम'] },
];
const exams = [
  { id: 'cse-mains', cat: 'upsc', name: ['Civil Services (Main) — GS & Essay', 'सिविल सेवा (मुख्य) — सामान्य अध्ययन और निबंध'] },
  { id: 'class-10', cat: 'cbse', name: ['Class 10 — Sample Papers 2026-27', 'कक्षा 10 — सैंपल पेपर 2026-27'] },
  { id: 'class-12', cat: 'cbse', name: ['Class 12 — Sample Papers 2026-27', 'कक्षा 12 — सैंपल पेपर 2026-27'] },
];

const items = [];
const ROMAN = { I: 1, II: 2, III: 3, IV: 4 };
const HI_ROMAN = { I: 'I', II: 'II', III: 'III', IV: 'IV' };
for (const p of upsc) {
  if (!/Civil Services ?\(Main\)/.test(p.exam) || !/General Studies|Essay/i.test(p.title)) continue;
  const m = /Paper\s*-\s*(IV|III|II|I)\b/.exec(p.title);
  const slug = m ? 'gs-' + ROMAN[m[1]] : 'essay';
  items.push({
    id: `upsc-cse-mains-${p.year}-${slug}`, cat: 'upsc', exam: 'cse-mains', year: +p.year, kind: 'paper', lang: 'bi',
    title: m ? [`General Studies Paper ${m[1]}`, `सामान्य अध्ययन प्रश्न पत्र ${HI_ROMAN[m[1]]}`] : ['Essay', 'निबंध'],
    file: `papers/upsc/cse-mains/${p.year}-${slug}.pdf`, src: p.url, srcName: 'UPSC (upsc.gov.in)',
  });
}

const SUBJ = {
  Science: ['Science', 'विज्ञान'], MathsStandard: ['Mathematics (Standard)', 'गणित (स्टैंडर्ड)'], MathsBasic: ['Mathematics (Basic)', 'गणित (बेसिक)'],
  SocialScience: ['Social Science', 'सामाजिक विज्ञान'], EnglishL: ['English (Language & Literature)', 'अंग्रेज़ी (लैंग्वेज एंड लिटरेचर)'], EnglishComm: ['English (Communicative)', 'अंग्रेज़ी (कम्युनिकेटिव)'],
  HindiCourseA: ['Hindi Course A', 'हिंदी कोर्स A'], HindiCourseB: ['Hindi Course B', 'हिंदी कोर्स B'],
  Accountancy: ['Accountancy', 'लेखाशास्त्र'], Biology: ['Biology', 'जीव विज्ञान'], BusinessStudies: ['Business Studies', 'व्यवसाय अध्ययन'], Chemistry: ['Chemistry', 'रसायन विज्ञान'],
  Economics: ['Economics', 'अर्थशास्त्र'], EnglishCore: ['English Core', 'अंग्रेज़ी कोर'], Geography: ['Geography', 'भूगोल'], HindiCore: ['Hindi Core', 'हिंदी कोर'],
  History: ['History', 'इतिहास'], Maths: ['Mathematics', 'गणित'], Physics: ['Physics', 'भौतिक विज्ञान'],
};
for (const [cls, pageFile] of [['X', 'cbse27_X.html'], ['XII', 'cbse27_XII.html']]) {
  const html = fs.readFileSync(path.join(path.dirname(upscJson), pageFile), 'utf8');
  for (const m of html.matchAll(/href="(web_material\/SQP\/Class\w+_2026_27\/(\w+)-(SQP|MS)(_hi)?\.pdf)"/g)) {
    const [, rel, subj, type, hi] = m;
    if (!SUBJ[subj] || hi) continue; // 2026-27 Hindi files CBSE par abhi 404 hain
    const n = cls === 'X' ? 10 : 12;
    const kindName = type === 'SQP' ? ['Sample Paper', 'सैंपल पेपर'] : ['Marking Scheme', 'मार्किंग स्कीम'];
    items.push({
      id: `cbse-${n}-2027-${subj.toLowerCase()}-${type.toLowerCase()}${hi ? '-hi' : ''}`, cat: 'cbse', exam: `class-${n}`, year: 2027,
      kind: type === 'SQP' ? 'sample' : 'marking', lang: hi ? 'hi' : (/^Hindi/.test(subj) ? 'hi' : 'en'),
      title: [`${SUBJ[subj][0]} — ${kindName[0]}`, `${SUBJ[subj][1]} — ${kindName[1]}`],
      file: `papers/cbse/class-${n}/2026-27-${subj.toLowerCase()}-${type.toLowerCase()}${hi ? '-hindi' : ''}.pdf`,
      src: 'https://cbseacademic.nic.in/' + rel, srcName: 'CBSE (cbseacademic.nic.in)',
    });
  }
}
const ids = new Set(items.map(i => i.id));
if (ids.size !== items.length) throw new Error('duplicate ids');
fs.writeFileSync(outFile, JSON.stringify({ categories, exams, items }, null, 1) + '\n');
console.log(items.length, 'items', items.filter(i => i.cat === 'upsc').length, 'upsc');
