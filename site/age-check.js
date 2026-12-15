function calendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}

export function ageOnCutoff(birthDate, cutoffDate) {
  const birth = calendarDate(birthDate);
  const cutoff = calendarDate(cutoffDate);
  if (!birth || !cutoff || birth > cutoff) return null;
  const beforeBirthday = cutoff.getUTCMonth() < birth.getUTCMonth()
    || (cutoff.getUTCMonth() === birth.getUTCMonth() && cutoff.getUTCDate() < birth.getUTCDate());
  return cutoff.getUTCFullYear() - birth.getUTCFullYear() - Number(beforeBirthday);
}

const form = typeof document === 'undefined' ? null : document.querySelector('#age-check');
form?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const output = form.querySelector('output');
  const age = ageOnCutoff(data.get('birth'), data.get('cutoff'));
  const minimum = Number(data.get('minimum'));
  const maximum = Number(data.get('maximum'));
  if (age === null || minimum > maximum) {
    output.textContent = 'Check the dates and age range. जन्मतिथि, कटऑफ और आयु सीमा जाँचें।';
    return;
  }
  output.textContent = `Completed age / पूरी आयु: ${age}. ${age >= minimum && age <= maximum
    ? 'Within the entered range / दी गई सीमा में'
    : 'Outside the entered range / दी गई सीमा से बाहर'}.`;
});
