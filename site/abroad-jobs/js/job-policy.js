/* Shared publication rules for deployment checks and browser rendering. */
globalThis.AbroadJobPolicy = (() => {
  const internationalCountries = new Set(['UAE', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain', 'Canada', 'UK', 'Germany', 'US', 'Australia', 'New Zealand', 'Singapore', 'Malaysia']);
  const employers = {
    bosch: { board: 'BoschGroup', company: 'Bosch Group' },
    aecom: { board: 'AECOM2', company: 'AECOM' },
    sgs: { board: 'SGS', company: 'SGS' },
    accor: { board: 'AccorHotel', company: 'AccorHotel' },
    eurofins: { board: 'Eurofins', company: 'Eurofins' },
    hm: { board: 'HMGroup', company: 'H&M Group' },
    auckland: { board: 'TheUniversityOfAuckland', company: 'University of Auckland' },
    nmc: { board: 'NMCHealthcare', company: 'NMC Healthcare' },
    radisson: { board: 'RHG', company: 'Radisson Hotel Group' },
  };
  const restricted = value => /\b[a-z]+\s+(?:nationals?|citizens?)\b|\b(?:saudi|emirati|qatari|omani|kuwaiti|bahraini|uae)\s+(?:only|talent)|\((?:saudi|emirati|qatari|omani|kuwaiti|bahraini)\)|emirati[sz]ation|saudi[sz]ation|\b(?:UAEN|Tamheer|citizenship|security clearance|nationals? only|citizens? only|US person)\b|تمهير/i.test(String(value || '').replace(/\bnational origin\b/gi, ''));
  function sectorFor(title, employer = 'rotana', context = '') {
    if (employer !== 'rotana') {
      if (/\b(?:software|developer|programmer|IT|ICT|cybersecurity|information security|cyber|cloud|data scientist|systems administrator|automation tester)\b/i.test(title)) return 'it-software';
      if (/\b(?:nurs\w*|doctor|physician|medical|clinical|pharmac\w*|physiotherap\w*|occupational therap\w*|dental|dentist|midwi\w*)\b/i.test(title)) return 'healthcare';
      if (/\b(?:teacher|lecturer|professor|tutor|academic|research fellow|teaching|trainer|learning|education)\b/i.test(title) || employer === 'auckland' && /\bresearch assistant\b/i.test(title)) return 'education';
      if (/\b(?:accountant\w*|accounting|accounts|finance|financial|auditor|payroll|credit|treasury|controller|bank\w*)\b/i.test(title)) return 'finance';
      if (/\bfuel attendant\b/i.test(title)) return 'automotive';
      if (/\b(?:oil|gas|petroleum|petrochemical|drilling|wellbore|rig|refinery|fuel)\b/i.test(title)) return 'oil-gas';
      if (/\b(?:warehouse|logistic\w*|supply chain|procurement|purchasing|materials buyer|storekeeper|shipping|freight|seafarer|marine)\b/i.test(title)) return 'shipping';
      if (/\b(?:security|retail|sales advisor|sales assistant|cashier|cleaner|cleaning|housekeep\w*)\b/i.test(title)) return ['accor', 'radisson'].includes(employer) && /housekeep/i.test(title) ? 'hospitality' : 'security';
      if (/\b(?:automotive|vehicle|mechanic|driver|powertrain|diesel|auto technician)\b/i.test(title)) return 'automotive';
      if (/\b(?:machine operator|CNC|machinist|production operator|production technician|assembler|assembly|manufacturing|factory)\b/i.test(title)) return 'factory';
      if (/\b(?:construction|civil|structural|surveyor|quantity surveying|mason|carpenter|scaffold\w*|building inspector)\b/i.test(title)) return 'construction';
      if (/\b(?:engineer\w*|electrician|hvac|technician|plumber|maintenance|BMS|mechanical|electrical|design)\b/i.test(title)) return /\b(?:software|information technology)\b/i.test(context) ? 'it-software' : 'engineering';
      if (/\b(?:chef|cook|kitchen|waiter|waitress|bartend\w*|hotel|concierge|steward|laundry|restaurant|pastry|hospitality|butcher|commis)\b/i.test(title) || ['accor', 'radisson'].includes(employer) && /\b(?:front desk|front office|receptionist|guest|food|beverage|recreation attendant)\b/i.test(title)) return 'hospitality';
      if (employer === 'hm' && /\b(?:store|department manager|visual merchandis\w*)\b/i.test(title)) return 'security';
      return null;
    }
    if (/\b(?:account\w*|finance|auditor|credit)\b/i.test(title)) return 'finance';
    if (/ken fix it|\b(?:engineer\w*|electrician|hvac|technician|plumber|maintenance|BMS)\b/i.test(title)) return 'engineering';
    if (/\bsecurity\b/i.test(title)) return 'security';
    if (/\b(?:driver|mechanic)\b/i.test(title)) return 'automotive';
    if (/\b(?:IT|information technology|software|systems administrator)\b/i.test(title)) return 'it-software';
    if (/learning.*development|\b(?:trainer|training)\b/i.test(title)) return 'education';
    if (/\b(?:materials buyer|purchasing|procurement|warehouse|storekeeper)\b/i.test(title)) return 'shipping';
    return 'hospitality';
  }
  function errors(job, now = Date.now()) {
    const issues = [];
    for (const key of ['id', 'title', 'company', 'country', 'city', 'sector', 'description', 'postedDate']) if (typeof job?.[key] !== 'string' || !job[key].trim()) issues.push(`Missing ${key}`);
    if (!job || !Array.isArray(job.tags)) issues.push('Missing tags');
    if (!internationalCountries.has(job?.country)) issues.push('Vacancy is outside the supported international destinations');
    const v = job?.verification;
    if (v?.status !== 'verified' || !v.vacancyReference || !/^[a-f0-9]{64}$/.test(v.sourceHash || '')) issues.push('Missing individual vacancy evidence');
    if (!Number.isFinite(Date.parse(v?.checkedAt)) || now - Date.parse(v.checkedAt) > 48 * 3600000 || Date.parse(v.checkedAt) > now + 60000) issues.push('Expired or invalid verification');
    if (v?.expiresAt && (!Number.isFinite(Date.parse(v.expiresAt)) || Date.parse(v.expiresAt) <= now)) issues.push('Employer closing date has passed or is invalid');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(job?.postedDate || '') || !Number.isFinite(Date.parse(job.postedDate)) || Date.parse(job.postedDate) > now) issues.push('Invalid employer posting date');
    const employer = employers[v?.employer];
    const rotana = !v?.employer && job?.company === 'Rotana Hotels';
    if (employer && (v?.sourceActive !== true || v?.visibility !== 'PUBLIC')) issues.push('Employer publication status is not confirmed');
    for (const key of ['sourceUrl', 'applyUrl']) {
      try {
        const u = new URL(job?.[key]);
        const approved = rotana ? u.hostname === 'careers.rotana.com' && u.pathname === `/_/j/${v?.vacancyReference}/` : employer && u.hostname === 'jobs.smartrecruiters.com' && u.pathname.toLowerCase().startsWith(`/${employer.board}/${v?.vacancyReference}-`.toLowerCase());
        if (u.protocol !== 'https:' || u.username || u.password || u.port || u.search || u.hash || !approved) issues.push(`Unapproved ${key}`);
      } catch { issues.push(`Invalid ${key}`); }
    }
    const expectedEvidence = rotana ? `https://apply.workable.com/api/v2/accounts/rotana-hotels/jobs/${v?.vacancyReference}` : employer ? `https://api.smartrecruiters.com/v1/companies/${employer.board}/postings/${v?.vacancyReference}` : null;
    if (!expectedEvidence || v?.evidenceUrl !== expectedEvidence || employer && job?.company !== employer.company) issues.push('Employer and evidence mismatch');
    if (!job?.sector || job?.sector !== sectorFor(job?.title || '', v?.employer || 'rotana', v?.classificationContext || '')) issues.push('Occupation and category mismatch');
    if (job?.education !== 'See full employer requirements' || v?.requirementsChecked !== true) issues.push('Unverified or truncated qualification summary');
    if (restricted(`${job?.title} ${job?.education} ${job?.description}`) || v?.nationalityScreened !== true) issues.push('Nationality restriction has not been cleared');
    if (rotana ? v?.salaryDisclosed !== false || job?.salary !== 'Salary not disclosed in the source feed' : v?.salaryDisclosed !== 'see-source' || job?.salary !== 'See salary details on employer website') issues.push('Unsupported salary claim');
    if (!v?.workAuthorization) issues.push('Missing work-authorisation disclosure');
    return issues;
  }
  return { employers, restricted, sectorFor, errors, publishable: (job, now) => errors(job, now).length === 0 };
})();
