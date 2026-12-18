// ---------- Job ki field / category pehchanna ----------
// Title + team + department ke shabdon se. Pehla match jeetta hai, isliye kram (order) zaroori hai.
const RULES = [
  ['hospitality', /hotel|hospitality|housekeeping|food (&|and) beverage|f&b|chef|cook|kitchen|steward|banquet|concierge|guest (service|experience|relations)|room attendant|bartender|restaurant|culinary|resort|होटल/i],
  ['medical',    /\bdoctor\b|medical|nurs|hospital|health|aiims|esic|pharma|clinic|physician|surgeon|senior resident|junior resident|\bresident\b|paramedic|\banm\b|\bgnm\b|mbbs|dental|radiolog|perfusion|ayush|veterinar|lab(oratory)? tech|physiother|dietician|(medical|clinical) specialist|full time specialist|part time specialist|anaesth|patholog|cardio|neuro|icmr|mlt\b|nhm\b|स्वास्थ्य|चिकित्स|नर्स/i],
  ['apprentice', /apprentice|trainee|\bintern\b|internship|अप्रेंटिस|प्रशिक्षु/i],
  ['railway',    /railway|\brrb\b|\brrc\b|loco pilot|\balp\b|rail\b|रेल/i],
  ['legal',      /\blaw\b|legal|judge|judicial|prosecut|advocate|counsel|civil judge|विधि|अभियोजन/i],
  ['defence',    /police|constable|sub.?inspector (?:of )?police|police sub.?inspector|\bsi\b|army|navy|air ?force|agniveer|\bbsf\b|crpf|cisf|itbp|\bssb\b|capf|assam rifles|defen[cs]e|commandant|home guard|jail|warder|fireman\b|पुलिस|सिपाही|सेना/i],
  ['teaching',   /teacher|lecturer|professor|faculty|\btgt\b|\bpgt\b|\bprt\b|librarian|school|tutor|trainer|शिक्षक|प्राध्यापक|व्याख्याता/i],
  ['it',         /software|developer|\bsde\b|solution architect|engineer.*(software|data|cloud|\bml\b|\bai\b|backend|frontend|full.?stack|devops|\bqa\b|test)|data (scien|engin|analy)|devops|cloud|programmer|\bit\b|information technology|cyber|machine learning|\bml\b|\bai\b|android|ios|frontend|backend|full.?stack|qa\b|testing|product manager|ux|ui designer/i],
  ['engineering',/engineer|\bje\b|\bae\b|technical|technician|electrical|mechanical|civil|electronics|maintenance|draughts|overseer|surveyor|architect|manufactur|production|quality|plant|अभियंता/i],
  ['research',   /research|scientist|scientific|project (associate|assistant|scientist|fellow)|\bjrf\b|\bsrf\b|fellow|lab assistant|isro|drdo|वैज्ञानिक|अनुसंधान/i],
  ['sales',      /sales|marketing|business development|\bbd\b|growth|brand|relationship manager|account manager|partnership|category manager|key account|merchant/i],
  ['operations', /operations|logistics|warehouse|supply chain|delivery|fleet|procurement|inventory|dispatch|transport|driver|store manager|city manager|fire & safety|fire and safety|\behs\b|\bhse\b|occupational safety/i],
  ['support',    /customer|support|service desk|call cent|helpdesk|experience associate/i],
  ['finance',    /finance|financial|\bf&a\b|treasury|controllership|taxation|\btax\b|audit|chartered accountant|\bca\b|\bcma\b|\bicwa\b|accounting|accounts (officer|executive|payable|receivable|assistant)/i],
  ['admin',      /clerk|assistant|steno|data entry|\bdeo\b|\bmts\b|multi.?tasking|office|\bldc\b|\budc\b|secretar|patwari|lekhpal|\bvdo\b|peon|attendant|typist|record keeper|section officer|\bhr\b|human resource|recruiter|talent|admin|लिपिक|सहायक/i],
  ['civil',      /civil services|\bias\b|\bips\b|\bpcs\b|\bras\b|state service|combined competitive|administrative service|सिविल सेवा|राज्य सेवा/i],
];

export function categorize(it) {
  const rawTitle = String(it.title || '');
  if (/\b(?:non[- ]?medical|post[- ]?doctoral)\b/i.test(rawTitle) && /\b(?:project\s+research\s+scientist|research|fellow)\b/i.test(rawTitle)) return 'research';
  if (/\b(?:trainee engineer|engineer trainee)\b/i.test(rawTitle)) return 'engineering';
  const hay = [it.title, it.team, it.company, it.dept === 'railway' ? 'railway' : '', it.dept === 'hospitality' ? 'hotel' : '', it.dept === 'health' ? 'health' : '', it.dept === 'defence' || it.dept === 'police' ? 'defence' : ''].join(' ')
    .replace(/non[- ]medical/gi, '').replace(/non[- ]technical/gi, '').replace(/post[- ]doctoral/gi, 'research fellow').replace(/cyber defen[cs]e/gi, 'cyber security');
  if (['banking', 'bank', 'insurance', 'pbank'].includes(it.dept)) return 'banking';
  if (it.dept === 'education' && /\bprincipal\b/i.test(hay)) return 'teaching';
  for (const [cat, re] of RULES) if (re.test(hay)) return cat;
  if (['banking', 'bank', 'insurance', 'pbank'].includes(it.dept)) return 'banking';
  if (it.dept === 'it') return 'it';
  if (it.dept === 'spsc' || it.dept === 'civil') return 'civil';
  return 'other';
}
