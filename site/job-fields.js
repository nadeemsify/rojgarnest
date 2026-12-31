// One set of conservative field rules for the scraper, static pages and browser.
globalThis.RnJobFields = (() => {
  const text = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const ROLE = /\b(?:professor|faculty|fellow|associate|assistant|officer|director|manager|engineer|technician|scientist|analyst|executive|consultant|specialist|developer|architect|designer|writer|editor|intern|apprentice|trainee|teacher|librarian|superintendent|resident|nurse|doctor|surgeon|clerk|stenographer|typist|driver|operator|attendant|staff|worker|helper|cook|chef|guard|constable|inspector|commissioner|registrar|secretary|accountant|auditor|counsellor|counselor|coordinator|supervisor|ombudsman|head|principal|tutor|dietician|dietitian|pharmacist|surveyor|sweeper|chowkidar|sevak|postmaster|JRF|SRF|DEO|MTS|TGT|PGT|PRT|COO|CEO|CFO|GM|support)\b/i;
  const PERSON = /\b(?:PI\s*:|principal investigator|contact\s*(?:person|details)|Dr\.?\s+[A-Z]|Prof\.?\s+[A-Z]|Shri\s+|Smt\.?\s+|Mr\.?\s+|Mrs\.?\s+|Ms\.?\s+)|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i;
  const ADMIN = /\b(?:certificate|candidature|date of birth|gender|permanent address|mobile number|name of the (?:candidate|applicant)|post applied for|number of positions|proven track record|should be|shall be|must be|will be|experience certificates|eligibility criteria|from which held|years of service|whether|provided to|per hour|minutes|maximum of|only for men|men and women|rules of conduct)\b/i;
  const DEGREE = /\b(?:Ph\.?\s?D|M\.?\s?Phil|M\.?\s?Tech|B\.?\s?Tech|B(?:\.\s*E\.?|\s+E\b)|B\.?\s?Sc|M\.?\s?Sc|M\.?\s?A\.?\b|MCA|MBA|MBBS|MD|MS|ITI|GATE|NET|degree|diploma|(?:post|under)?graduat\w*|bachelor\w*|master\w*|matric\w*|10th|12th|10\s*\+\s*2|class\s+(?:XII|X|10|12)|chartered accountant)\b|स्नातक|डिग्री|डिप्लोमा|उत्तीर्ण/i;
  const date = value => {
    const s = text(value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
    const d = new Date(s + 'T00:00:00Z');
    return Number.isFinite(+d) && d.toISOString().slice(0, 10) === s ? s : '';
  };
  const count = value => /^\d{1,5}$/.test(text(value)) && +value > 0 ? +value : null;
  function postName(value) {
    const s = text(value).replace(/\s*\(\s*\d+\s*(?:posts?|vacancies)?\s*\)/gi, '').trim();
    return s.length >= 3 && s.length <= 120 && ROLE.test(s.slice(0, 65)) && !PERSON.test(s) && !ADMIN.test(s)
      && !/\b(?:months|years|further extension|performance|candidate|documents|experience in|skills|leadership|at least|multitasking|in the event|as per|against vacancies|are eligible|incentive)\b|[;:!?“”]/i.test(s) ? s : '';
  }
  function qualification(value) {
    let s = text(value).replace(/^[\s●•*·]+/, '').replace(/^(?:(?:\(?[ivx]+\)?|\d+)\s*[.)-]\s*)?(?:(?:essential|educational|minimum|required)\s+)?(?:qualifications?|requirements?|criterion|criteria)\s*[:.-]?\s*/i, '');
    const degree = s.search(DEGREE);
    if (degree < 0 || degree > 120) return '';
    const prefix = s.slice(0, degree);
    if (/\b(?:reckoned|candidature|cancel|credentials|documents|proof|information|last date|receipt|not satisfying|verification|as indicated|given below|reserves?|enclosed|in case)\b/i.test(prefix)) return '';
    s = s.slice(degree).split(/\s+(?:[●•*]\s*)?(?:\d+\s*[.)]\s*)?(?:general instructions|application fee|age limit|selection process|how to apply|job responsibilities|roles?\s*(?:&|and)?\s*responsibilities|technical knowledge|programming skills?|computer (?:knowledge|skills?)|soft skills?|key skills?|required skills?|desirable|preferred|additional (?:qualification|skills?|information)|nature of (?:work|duties)|scope of work|experience\s*:|skill required|candidature|applications? (?:shall|will)|failing which|in case such|the candidates? (?:must|shall|should|who)|candidates? (?:must|shall|should)|Rs\.?\s*\d|₹\s*\d)/i)[0];
    // Table-bleed: "<qual> 02 Deputy Manager 01" — stop at a vacancy count glued to a post title.
    s = s.split(/\s+\d{1,3}\s+(?:Deputy|Assistant|Asst\.?|Junior|Senior|Additional|Chief|Dy\.?)\s+(?:General\s+)?(?:Manager|Officer|Engineer|Director|Executive)/i)[0];
    if (/\b(?:defen[cs]e must|must be submitted|certificates? (?:must|shall)|must be uploaded|date of birth)\b/i.test(s)) return '';
    return s.replace(/[\s,;:.-]+$/, '').trim();
  }
  // Short degree-names only for display — the official notification holds the full eligibility.
  const DEGREE_MAP = [
    [/ph\.?\s*d|doctoral|doctorate/i, 'Ph.D'],
    [/m\.?\s*phil/i, 'M.Phil'],
    [/m\.?\s*tech|master of technology/i, 'M.Tech'],
    [/b\.?\s*tech|bachelor of technology/i, 'B.Tech'],
    [/\bm\.\s*e\.?\b|master of engineering/i, 'M.E'],
    [/\bb\.\s*e\.?\b|bachelor of engineering/i, 'B.E'],
    [/mbbs/i, 'MBBS'],
    [/b\.?\s*ds\b|bds/i, 'BDS'],
    [/mca/i, 'MCA'],
    [/bca/i, 'BCA'],
    [/mba|master of business/i, 'MBA'],
    [/bba/i, 'BBA'],
    [/ll\.?\s*m/i, 'LL.M'],
    [/ll\.?\s*b/i, 'LL.B'],
    [/b\.?\s*ed\b/i, 'B.Ed'],
    [/m\.?\s*ed\b/i, 'M.Ed'],
    [/m\.?\s*sc|master of science/i, 'M.Sc'],
    [/b\.?\s*sc|bachelor of science/i, 'B.Sc'],
    [/m\.?\s*com/i, 'M.Com'],
    [/b\.?\s*com/i, 'B.Com'],
    [/\bm\.\s*a\.?\b|master of arts/i, 'M.A'],
    [/\bb\.\s*a\.?\b|bachelor of arts/i, 'B.A'],
    [/\biti\b/i, 'ITI'],
    [/diploma/i, 'Diploma'],
    [/chartered accountant|\bca\b/i, 'CA'],
    [/\bcma\b|\bicwa\b|cost (?:and|&) (?:works\s+)?management accountant/i, 'CMA'],
    [/post.?graduat\w*|master'?s?\s+degree|\bp\.?g\.?\b/i, 'Post Graduate'],
    [/under.?graduat\w*|graduat\w*|bachelor'?s?\s+degree/i, 'Graduate'],
    [/10\s*\+\s*2|12th|twelfth|intermediate|higher secondary|senior secondary|\bhsc\b/i, '12th'],
    [/10th|tenth|matric\w*|\bsslc\b|high school|secondary school/i, '10th'],
  ];
  const QUAL_WITH = [[/\bgate\b/i, 'GATE'], [/\bnet\b/i, 'NET'], [/\bslet\b|\bset\b/i, 'SET'], [/\bjrf\b/i, 'JRF']];
  function degreeNames(value) {
    const base = qualification(value);
    if (!base) return '';
    const found = [];
    for (const [re, canon] of DEGREE_MAP) if (re.test(base) && !found.includes(canon)) found.push(canon);
    if (!found.length) return base.length <= 48 ? base : '';
    // Prefer specific degrees; drop generic level words when specifics exist, and PG over Graduate.
    const generic = ['Graduate', 'Post Graduate'];
    let list = found.some(d => !generic.includes(d)) ? found.filter(d => !generic.includes(d)) : found;
    if (list.includes('Post Graduate')) list = list.filter(d => d !== 'Graduate');
    list = list.slice(0, 6);
    const withs = QUAL_WITH.filter(([re]) => re.test(base)).map(([, c]) => c);
    return list.join(' / ') + (withs.length ? ` (with ${withs.join('/')})` : '');
  }
  function fee(value) {
    const s = text(value);
    if (/^(?:nil|no fee|no charges|exempt(?:ed)?(?:\s*\/\s*nil)?)$/i.test(s)) return 'Exempt / Nil';
    const m = s.match(/(?:₹|Rs\.?|INR)\s*(\d[\d,]*(?:\.\d{1,2})?)(?![\d.])/i);
    if (!m || +m[1].replace(/,/g, '') > 100000 || +m[1].replace(/,/g, '') < 0) return '';
    // Keep category differences and taxes; a single first amount is not the fee for everyone.
    if (/^(?:₹|Rs\.?|INR)\s*\d[\d,]*(?:\.\d{1,2})?\s*(?:\/-)?$/i.test(s)) return '₹ ' + m[1];
    return s.split(/\b(?:after (?:the )?online payment|payment (?:shall|should|must)|candidates? (?:are|is) advised|application fee once paid|fees? once paid)\b/i)[0].replace(/\s+/g, ' ').trim().slice(0, 200);
  }
  function pay(value) {
    const s = text(value);
    if (PERSON.test(s) || /\b(?:application fee|exam(?:ination)? fee|processing fee|penalty|deduct|refund)\b/i.test(s)) return '';
    return /(?:₹|Rs\.?|INR)\s*\d|\bpay\s*(?:level|scale|band|matrix)\b[^\n]{0,30}\d|\blevel\s*[-:]?\s*\d{1,2}\b/i.test(s) ? s.slice(0, 200) : '';
  }
  function title(raw, pdf = '') {
    let s = text(raw)
      .replace(/\s*\((?:Size\s*:|Language\s*:)[^)]*\)/gi, '')
      .replace(/\s*(?:Date\s*:\s*)?\d{1,2}[./-]\d{1,2}[./-]\d{4}\s*\|.*$/i, '')
      .replace(/\s*\(?[\d.]+\s*(?:KB|MB)\)?\s*$/i, '');
    // Explicit role boundaries win over project/contact text and PDF form fields.
    s = s.replace(/^special drive\s+(?:advertisement\s+)?for\s+/i, '');
    const m = s.match(/\b(?:posts?\s+of|positions?\s+(?:of|for)|appointment\s+as)\s+(.+)/i)
      || s.match(/\b(?:advertisement|applications?|recruitment)\s+for\s+(?:the\s+)?(.+?)\s+positions?\b/i);
    if (m && ROLE.test(m[1])) s = m[1];
    s = s.split(/\s*(?:,?\s*\bPI\s*:|principal investigator\s*:|contact person\s*:|\b(?:Advt\.?|Advertisement)\s*(?:No\.?|\d)|\bOpening date|\bClosing date|\bRegistration From|\bPublish Date|\bDate\s*:)/i)[0]
      .replace(/\s+in\s+(?:the\s+)?(?:Dept\.?|Department|Centre|School|Division|Ministry|Office)\b.*$/i, '')
      .replace(/\s+(?:in|under)\s+(?:the\s+)?[\w-]+(?:\s+[\w-]+){0,3}\s+(?:funded\s+)?project\b.*$/i, '')
      .replace(/\s+(?:purely\s+)?on\s+(?:an?\s+)?(?:ad[ -]?hoc|contractual|contract|deputation|temporary|regular|fixed[ -]term)(?:\s*\/\s*(?:contract|deputation))?\s+basis.*$/i, '')
      .replace(/\s*[-–,\/]?\s*(?:on\s+)?(?:part[\s-]*time|full[\s-]*time|visiting\s*basis|visit\s*basis|daily\s*wages?)\b.*$/i, '')
      .replace(/\s+at\s+[A-Z][\w&.'()-]*(?:\s+[\w&.'()-]+){0,6}\s*$/i, '')
      .replace(/\s+(?:in|under)\s+(?:the\s+)?(?:[\w&.-]+\s+){0,6}(?:Directorate|Institute|Hospital|Department|Division|Ministry)\b.*$/i, '')
      .replace(/\s*\((?:Advt|Ref|Notification)[^)]*\).*$/i, '')
      .replace(/^(?:special drive\s+for\s+|(?:detailed\s+)?advertisement\s*(?:for\s+)?|recruitment\s+(?:notification\s+)?(?:of|for|to)\s+|notification\s+for\s+|(?:announcement|notice)\s+for\s+(?:the\s+)?(?:contractual\s+)?(?:position\s+of\s+)?)/i, '')
      .replace(/\s*(?:special drive|\bPI\s*:).*$/i, '')
      .replace(/,?\s*(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+20\d{2}.*$/i, '')
      .replace(/[\s,;:.-]+$/, '').trim();
    s = s.replace(/^(?:Number|No\.?)\s*[:.-]?\s*[A-Z0-9/-]+\s*[-:(]*\s*/i, '');
    for (let n = 0; n < 3; n++) s = s.replace(/^(?:an?\s+|complete\s+|click\s+for\s+|public\s+notice\s+for\s+|advertisement\s+for\s+(?:the\s+)?|notification\s+(?:of|for)\s+|(?:[A-Z]{2,8}\s+)?recruitment\s+(?:of|for)\s+|engagement\s+of\s+|appointment\s+(?:of|as)\s+)/i, '').trim();
    if (ROLE.test(s) && !PERSON.test(s) && s.length <= 180 && !ADMIN.test(s)) return s;
    const names = text(pdf).split(/,\s*/).map(postName).filter(Boolean);
    if (names.length) return [...new Set(names.map(n => n.toLowerCase()))].map(n => names.find(x => x.toLowerCase() === n)).join(', ');
    return s.length >= 5 && s.length <= 160 && s.split(/\s+/).length >= 2 && !PERSON.test(s) && !ADMIN.test(s)
      && !/\b(?:advertisement|notification|applications?|recruitment|vacancy notice|various posts|different posts|download|page|appendix|instructions|syllabus|annexure)\b|@|\bPI\s*:/i.test(s) ? s : '';
  }
  function pdfInfo(raw = {}) {
    const p = { ...raw };
    const details = (p.postDetails || []).map(d => ({ ...d, name: postName(d.name), qual: qualification(d.qual), pay: pay(d.pay) })).filter(d => d.name);
    if (details.length) p.postDetails = [...new Map(details.map(d => [d.name.toLowerCase().replace(/[\s–-]+/g, ''), d])).values()];
    else delete p.postDetails;
    p.postName = (p.postDetails?.map(d => d.name) || text(p.postName).split(/,\s*/)).map(postName).filter(Boolean).join(', ');
    p.qual = qualification(p.qual); p.pay = pay(p.pay);
    p.fee = fee(p.fee);
    p.fees = Object.fromEntries(Object.entries(p.fees || {}).map(([k, v]) => [k, fee(v)]).filter(([, v]) => v));
    if (!Object.keys(p.fees).length) delete p.fees;
    for (const key of ['lastDate', 'startDate', 'examDate', 'feeLastDate']) p[key] = date(p[key]);
    p.mode = ({ online: 'online', offline: 'offline', 'walk-in': 'walkin', walkin: 'walkin', email: 'email' })[text(p.mode).toLowerCase()] || '';
    if (p.age && !/^(?:[≥≤]\s*)?\d{2}(?:\s*[–-]\s*\d{2})?$|^Male: ≤ \d{2}; Female: ≤ \d{2}$/.test(p.age)) delete p.age;
    return Object.fromEntries(Object.entries(p).filter(([, v]) => v !== '' && v != null));
  }
  function sanitize(it) {
    const r = { ...it };
    if (r.pdfInfo) {
      const old = r.pdfInfo;
      r.pdfInfo = pdfInfo(old);
      // Previously promoted PDF fields must pass the same validation as new ones.
      if (r.qual === old.qual) r.qual = r.pdfInfo.qual || '';
      if (r.salary === old.pay) r.salary = r.pdfInfo.pay || '';
      if (r.fees) r.fees = Object.fromEntries(Object.entries(r.fees).map(([k, v]) => [k, fee(v)]).filter(([, v]) => v));
    }
    r.qual = qualification(r.qual); r.salary = pay(r.salary);
    for (const k of ['date', 'lastDate']) if (r[k]) r[k] = date(r[k]);
    if (r.vacancies && !count(r.vacancies)) delete r.vacancies;
    for (const k of ['minAge', 'maxAge']) if (r[k] && !(+r[k] >= 14 && +r[k] <= 80)) delete r[k];
    return r;
  }
  function cardFields(item, organization, hi = false) {
    const it = sanitize(item), p = it.pdfInfo || {};
    const missing = 'See official notification';
    const fees = Object.entries(it.fees || p.fees || {}).map(([category, value]) => `${category}: ${fee(value)}`).filter(s => !s.endsWith(': '));
    const mode = ({ online: 'Online', offline: 'Offline', email: 'Email', walkin: 'Walk-in' })[it.applicationMode || p.mode];
    const genericFee = fee(p.fee);
    const amount = genericFee.match(/(?:₹|Rs\.?|INR)\s*(\d[\d,]*(?:\.\d{1,2})?)/i);
    const compactFee = amount ? '₹ ' + amount[1] + (/\b(?:GST|tax)\b/i.test(genericFee) ? ' + applicable taxes' : '') : genericFee;
    const feeValue = fees.length ? [...(!fees.some(s => /^All other categories:/i.test(s)) && compactFee ? [compactFee] : []), ...fees].join('; ') : compactFee;
    const postCounts = (p.postDetails || []).map(d => count(d.vacancies));
    const total = count(it.vacancies) || count(p.posts) || (postCounts.length && postCounts.every(Boolean) ? postCounts.reduce((a, b) => a + b, 0) : null);
    const sector = ({ central: 'Central Government', state: 'State Government', private: 'Private' })[it.level];
    const rows = [
      [hi ? 'विभाग / कंपनी का नाम' : 'Department / Company Name', it.company || organization],
      [hi ? 'पद का नाम' : 'Post Name', title(it.title, p.postName)],
      [hi ? 'क्षेत्र / प्रकार' : 'Sector / Type', sector],
      [hi ? 'कुल रिक्तियाँ' : 'Total Vacancies', total],
      [hi ? 'योग्यता' : 'Eligibility / Qualification', degreeNames(it.qual || p.qual)],
      [hi ? 'आयु सीमा' : 'Age Limit', p.age || [it.minAge && `Min ${it.minAge}`, it.maxAge && `Max ${it.maxAge}`].filter(Boolean).join(' – ')],
      [hi ? 'आवेदन शुल्क' : 'Application Fee', feeValue],
      [hi ? 'आवेदन का तरीका' : 'Application Mode', mode],
    ];
    return rows.map(([label, value]) => [label, value ? text(value) : missing]);
  }
  return { title, postName, qualification, degreeNames, fee, pay, date, count, pdfInfo, sanitize, cardFields };
})();
