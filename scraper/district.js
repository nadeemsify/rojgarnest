import fs from 'node:fs';

const raw = fs.readFileSync(new URL('../site/districts.js', import.meta.url), 'utf8');
const match = raw.match(/const DISTRICTS = (\{.*\});?\s*$/s);
if (!match) throw new Error('site/districts.js is not valid');
const DISTRICTS = JSON.parse(match[1]);

const ALIASES = {
  'Himachal Pradesh': {
    Kinnaur: /\b(pooh|nichar|reckong peo|kalpa)\b/i,
    Shimla: /\b(theog|sunni|rampur bushahr|rohru|jubbal)\b/i,
    Kangra: /\b(dharamshala|nagrota|shahpur|fatehpur|nurpur|palampur)\b/i,
    Chamba: /\b(chowari|dalhousie|bharmour)\b/i,
  },
  Karnataka: { 'Bengaluru Urban': /\b(bengaluru|bangalore)\b/i, Mysuru: /\b(mysore|mysuru)\b/i },
  Haryana: { Gurugram: /\b(gurgaon|gurugram)\b/i },
  'Uttar Pradesh': { 'Gautam Buddha Nagar': /\b(noida|greater noida|gautam buddha nagar)\b/i },
  Maharashtra: { 'Mumbai City': /\b(mumbai|bombay)\b/i, Pune: /\b(akurdi|chakan|pimpri|chinchwad)\b/i },
  Gujarat: { Kutch: /\b(mundra|bhuj)\b/i, Ahmedabad: /\bsanand\b/i, Panchmahal: /\bhalol\b/i, Vadodara: /\bbaroda\b/i },
  Kerala: { Ernakulam: /\bkochi\b/i, Kozhikode: /\bcalicut\b/i },
  Punjab: { 'SAS Nagar': /\bmohali\b/i },
};

const escaped = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[ -]+/g, '[\\s-]+');

export function inferDistrict(state, ...values) {
  if (!state || !DISTRICTS[state]) return null;
  const text = values.filter(Boolean).join(' ');
  if (!text) return null;
  for (const [district, pattern] of Object.entries(ALIASES[state] || {})) if (pattern.test(text)) return district;
  return [...DISTRICTS[state]].sort((a, b) => b.length - a.length)
    .find(district => new RegExp(`(?:^|[^A-Za-z])${escaped(district)}(?:$|[^A-Za-z])`, 'i').test(text)) || null;
}

const STATE_ALIASES = {
  Delhi: /\b(?:new )?delhi\b/i,
  Odisha: /\b(?:odisha|orissa)\b/i,
  'Jammu & Kashmir': /\b(?:jammu(?: and | & )kashmir|j&k|kashmir)\b/i,
  'Andaman & Nicobar Islands': /\bandaman(?: and | & )nicobar\b/i,
  'Dadra & Nagar Haveli and Daman & Diu': /\b(?:dadra|nagar haveli|daman|diu)\b/i,
};

export const stateNames = () => Object.keys(DISTRICTS);
export function statesIn(...values) {
  const text = values.filter(Boolean).join(' ');
  return stateNames().filter(state => (STATE_ALIASES[state] || new RegExp(`(?:^|[^A-Za-z])${escaped(state)}(?:$|[^A-Za-z])`, 'i')).test(text));
}
