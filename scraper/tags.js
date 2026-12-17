// ---------- Har job par tags: exam/post/group aur yogyata (qualification) ----------
// Title, team, vibhag aur field category (cat) se. Yogyata kai baar post ke naam se ANDAAZ se lagayi jaati hai
// (jaise "Junior Resident" → MBBS) — website par likha hai ki asli yogyata notification mein dekhein.

const T = (re) => (hay) => re.test(hay);
const U = (re) => (hay, it) => (it.source === 'upsc' || it.source === 'upsc-notices' || /\bupsc\b|union public service/i.test(hay)) && re.test(hay);

// Exam / post / group / sector
const POST = {
  upsc:   T(/\bupsc\b|union public service|civil services exam|संघ लोक सेवा/i),
  upscCse: U(/civil services(?: examination| exam)?|\bcse\b|\bias\b|indian administrative service/i),
  upscCds: U(/combined defence services|\bcds(?:\s+[ivx]+)?\b/i),
  upscNda: U(/national defence academy|naval academy|\bnda\s*(?:&|and|\/)?\s*na\b|\bnda\b/i),
  upscCapf: U(/central armed police forces?|\bcapf\b/i),
  upscEpfo: U(/employees.? provident fund|\bepfo\b|enforcement officer.*accounts officer/i),
  upscEngg: U(/engineering services(?: examination)?|\be(?:se|ngg)\b/i),
  upscIesIss: U(/indian economic service|indian statistical service|\bies\s*\/\s*iss\b|\biss\b/i),
  upscCms: U(/combined medical services|\bcms\b/i),
  upscGeo: U(/geo.?scientist|geologist examination/i),
  upscForest: U(/indian forest service|\bifos\b/i),
  upscMedical: U(/\bmedical officer\b/i),
  upscPharmacist: U(/\bpharmacist\b/i),
  upscAsstProf: U(/assistant professor/i),
  ssc:    T(/\bssc\b|staff selection commission|\bcgl\b|\bchsl\b|\bmts\b|gd constable|कर्मचारी चयन आयोग/i),
  sscCgl: T(/\bcgl\b|combined graduate level/i),
  sscChsl:T(/\bchsl\b|combined higher secondary/i),
  sscMts: T(/\bmts\b|multi.?tasking/i),
  sscCpo: T(/\bcpo\b|sub.?inspector.*delhi police|sub.?inspector.*capf/i),
  sscGd:  T(/\bgd\s*constable|constable\s*\(gd\)/i),
  rrbNtpc:T(/\brrb\b.*\bntpc\b|railway recruitment board.*non.?technical popular/i),
  rrbGroupD:T(/\brrb\b.*group[\s-]*d|railway.*level[\s-]*1/i),
  rrbAlp:T(/\brrb\b.*\balp\b|assistant loco pilot/i),
  ibpsPo:T(/\bibps\b.*(?:probationary officer|\bpo\b)/i),
  ibpsClerk:T(/\bibps\b.*(?:clerk|clerical|customer service associate)/i),
  sbiPo:T(/\bsbi\b.*(?:probationary officer|\bpo\b)/i),
  sbiClerk:T(/\bsbi\b.*(?:clerk|clerical|junior associate)/i),
  ugcNet:T(/\bugc[\s-]*net\b|national eligibility test/i),
  ctet:T(/\bctet\b|central teacher eligibility test/i),
  kvsPrt:T(/\bkvs\b.*\bprt\b|primary teacher.*kvs/i),
  kvsTgt:T(/\bkvs\b.*\btgt\b|trained graduate teacher.*kvs/i),
  kvsPgt:T(/\bkvs\b.*\bpgt\b|post.?graduate teacher.*kvs/i),
  clerk:  T(/clerk|clerical|\bldc\b|\budc\b|lower division|upper division|junior assistant|office assistant|लिपिक/i),
  jrclerk:T(/junior clerk|\bldc\b|lower division clerk|junior assistant/i),
  grpA:   T(/group[\s\-–]*['"‘’]?a['"‘’]?(\b|$)|gazetted|class[\s-]*(1|i)\b/i),
  grpB:   T(/group[\s\-–]*['"‘’]?b['"‘’]?(\b|$)|class[\s-]*(2|ii)\b/i),
  grpC:   T(/group[\s\-–]*['"‘’]?c['"‘’]?(\b|$)|class[\s-]*(3|iii)\b|\bmts\b|multi.?tasking/i),
  grpD:   T(/group[\s\-–]*['"‘’]?d['"‘’]?(\b|$)|class[\s-]*(4|iv)\b|peon/i),
  jr:     T(/junior resident/i),
  sr:     T(/senior resident/i),
  hospital: (h, it) => it.cat === 'medical',
  itsec:  (h, it) => it.cat === 'it',
  bank:   (h, it) => it.cat === 'banking',
  finance: (h, it) => it.cat === 'finance',
  railway:(h, it) => it.cat === 'railway',
  police: (h, it) => it.cat === 'defence',
  teacher:(h, it) => it.cat === 'teaching',
  engg:   (h, it) => it.cat === 'engineering',
  apprentice: (h, it) => it.cat === 'apprentice',
  hotel:  (h, it) => it.cat === 'hospitality',
};

// Yogyata
const QUAL = {
  q10:   T(/10th|matric|high school|\bmts\b|multi.?tasking|group[\s-]*d\b|gd constable|peon|gramin dak|\bgds\b|agniveer|attendant|10वीं/i),
  q12:   T(/12th|intermediate|10\s?\+\s?2|\bchsl\b|\bldc\b|data entry|\bdeo\b|constable|steno|typist|12वीं/i),
  diploma: T(/diploma|polytechnic|डिप्लोमा/i),
  iti:   T(/\biti\b|आईटीआई/i),
  grad:  T(/graduat|degree|\bb\.?\s?(a|sc|com)\b|\bcgl\b|\bpo\b|probationary|section officer|civil services|combined competitive|\bpcs\b|\bias\b|\bras\b|state service|स्नातक/i),
  // "B.E."/"M.E." ko sirf dot ya slash ke saath pehchano — warna angrezi ke "be"/"me"
  // (jaise "to be held", "must be registered") har notice ko B.Tech bana dete the.
  btech: T(/b\.?\s?tech|\bB\.\s?E\b\.?|\bBE\s*\/|\/\s*BE\b|engineer|\bje\b|\bae\b|software|developer|\bsde\b|devops|data engineer/i),
  mtech: T(/m\.?\s?tech|\bM\.\s?E\b\.?|\bME\s*\/|\/\s*ME\b|scientist.?['"‘’]?(sc|sd)|scientific officer|senior engineer|research engineer/i),
  bca:   T(/\bbca\b|\bmca\b|developer|software|programmer|data entry operator \(it\)|\bit\b (support|executive)/i),
  bba:   T(/\bbba\b|business associate|sales (executive|associate)|marketing executive|customer (success|experience) (associate|executive)/i),
  mba:   T(/\bmba\b|pgdm|management trainee|product manager|program manager|business (development|analyst)|\bmanager\b|category manager|brand/i),
  accounts: T(/account|audit|finance|treasury|\btax|लेखा|bookkeep/i),
  ca:    T(/\bca\b|chartered accountant|finance (manager|controller)|financial reporting|statutory audit/i),
  icwa:  T(/icwa|\bcma\b|cost accountant|cost account/i),
  phd:   T(/ph\.?\s?d|doctoral|professor|faculty|scientist|research (officer|scientist|associate)|senior research|post.?doc/i),
  // Post ke naam (title) se doctor wali post, ya yogyata mein saaf MBBS/MD likha ho
  mbbs:  (h, it) => it.cat === 'medical' && (/junior resident|senior resident|medical officer|doctor|mbbs|\bmd\b|specialist|physician|surgeon|consultant|चिकित्सा अधिकारी/i.test(it.title + ' ' + (it.team || '')) || /\bmbbs\b|\bm\.?\s?d\.?\b|\bm\.?\s?s\.?\s*\(/i.test(it.qual || '')),
  nursing: T(/nurs|\banm\b|\bgnm\b|staff nurse|नर्स/i),
};

export function tagItem(it) {
  // Source ne asli yogyata di ho (it.qual) to wo bhi dekho
  const hay = [it.title, it.team, it.qual, it.source === 'ssc' ? 'SSC' : ''].join(' ');
  const tags = [];
  for (const [k, f] of Object.entries(POST)) if (f(hay, it)) tags.push(k);
  for (const [k, f] of Object.entries(QUAL)) if (f(k === 'phd' && it.qual ? it.qual : hay, it)) tags.push(k);
  // Private non-technical roles: aam taur par graduate
  if (it.level === 'private' && !it.qual && !tags.some(t => ['btech', 'mtech', 'phd', 'mbbs', 'ca'].includes(t)) &&
      ['sales', 'operations', 'support', 'admin', 'banking', 'finance', 'other'].includes(it.cat) && !tags.includes('grad')) tags.push('grad');
  if (tags.includes('btech') && it.cat === 'it' && !tags.includes('bca')) tags.push('bca');
  // Doctor wali post (MBBS/MD) mein "Degree/Diploma in concerned specialty" medical PG
  // degree/diploma hai — use Graduate/Diploma/B.Tech filter mein mat dikhao.
  if (tags.includes('mbbs')) return tags.filter(t => !['grad', 'diploma', 'btech', 'bca'].includes(t));
  return tags;
}
