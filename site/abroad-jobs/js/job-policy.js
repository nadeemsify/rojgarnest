/* Shared publication rules for deployment checks and browser rendering. */
globalThis.AbroadJobPolicy = (() => {
  const internationalCountries = new Set(['UAE', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain', 'Canada', 'UK', 'Germany', 'US', 'Australia', 'New Zealand', 'Singapore', 'Malaysia']);
  const restricted = value => /\b(?:saudi|emirati|qatari|omani|kuwaiti|bahraini|uae)\s+(?:nationals?|citizens?|talent)|emirati[sz]ation|saudi[sz]ation/i.test(String(value || ''));
  function sectorFor(title) {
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
    if (!/^\d{4}-\d{2}-\d{2}$/.test(job?.postedDate || '') || !Number.isFinite(Date.parse(job.postedDate)) || Date.parse(job.postedDate) > now) issues.push('Invalid employer posting date');
    for (const key of ['sourceUrl', 'applyUrl']) {
      try {
        const u = new URL(job?.[key]);
        if (u.protocol !== 'https:' || u.hostname !== 'careers.rotana.com' || u.pathname !== `/_/j/${v?.vacancyReference}/`) issues.push(`Unapproved ${key}`);
      } catch { issues.push(`Invalid ${key}`); }
    }
    if (job?.company !== 'Rotana Hotels' || v?.evidenceUrl !== `https://apply.workable.com/api/v2/accounts/rotana-hotels/jobs/${v?.vacancyReference}`) issues.push('Employer and evidence mismatch');
    if (job?.sector !== sectorFor(job?.title || '')) issues.push('Occupation and category mismatch');
    if (job?.education !== 'See full employer requirements' || v?.requirementsChecked !== true) issues.push('Unverified or truncated qualification summary');
    if (restricted(`${job?.title} ${job?.education} ${job?.description}`) || v?.nationalityScreened !== true) issues.push('Nationality restriction has not been cleared');
    if (v?.salaryDisclosed !== false || job?.salary !== 'Salary not disclosed in the source feed') issues.push('Unsupported salary claim');
    if (!v?.workAuthorization) issues.push('Missing work-authorisation disclosure');
    return issues;
  }
  return { restricted, sectorFor, errors, publishable: (job, now) => errors(job, now).length === 0 };
})();
