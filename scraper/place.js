// ---------------- Jagah: kaunsi job kis rajya ki hai ----------------
// Kendra sarkar ki job jiska daftar/posting kisi ek rajya mein hai (AIIMS Bhopal, BEL Panchkula, ISRO SHAR...)
// sirf usi rajya mein dikhe. Bina jagah wali (SSC, IBPS, BSF...) poore Bharat ki maani jaati hai.
import { stateFromLocation } from './geo.js';

const ISRO_HINTS = [
  [/\bURSC\b|\bISTRAC\b|\bMCF\b|DOS Secretariat|\bNSIL\b|\bAntrix\b/i, 'Karnataka'],
  [/\bSDSC\b|\bSHAR\b|sriharikota/i, 'Andhra Pradesh'],
  [/\bVSSC\b|\bLPSC\b|\bIISU\b|\bIIST\b|valiamala/i, 'Kerala'],
  [/\bSAC\b|\bPRL\b|\bDECU\b/i, 'Gujarat'],
  [/\bNRSC\b/i, 'Telangana'],
  [/\bIPRC\b|mahendragiri/i, 'Tamil Nadu'],
  [/\bSCL\b/i, 'Punjab'],
  [/NE-?SAC/i, 'Meghalaya'],
];
const CHANDIGARH = /chandigarh|panjab university|\bGMCH\b|\bPGIMER\b|\bCPDO\b|\bDGRE\b|\bBBMB\b|\bIMTECH\b/i;

export function centralPlace(title = '') {
  for (const [re, st] of ISRO_HINTS) if (re.test(title)) return st;
  if (/NIFTEM/i.test(title)) return 'Haryana';
  return stateFromLocation(title);
}

// HREX (Haryana) ki list mein rajya aur kendra dono ki naukriyan hoti hain
export function hrexPlace(title = '', st) {
  if (/haryana|\bCRSU\b|\bSVSU\b|\bHPSC\b|\bHSSC\b|\bHKRN\b|\bDHBVN|\bUHBVN|\bHVPN|\bHPGCL/i.test(title) && !/central university/i.test(title))
    return { level: 'state', state: 'Haryana' };
  if (/\bPSERC\b|punjab state|\bPSPCL\b|\bPSTCL\b/i.test(title)) return { level: 'state', state: 'Punjab' };
  // Chandigarh dono rajyon (Haryana + Punjab) ki rajdhani hai
  if (CHANDIGARH.test(title)) return { level: 'central', state: null, states: ['Chandigarh', 'Haryana', 'Punjab'] };
  return { level: 'central', state: st || null };
}

// Private job kai shehron mein ho ("Mumbai / Bangalore") to har us rajya mein dikhe
export function allStates(loc = '') {
  const set = new Set(String(loc).split(/;|\||\/|\band\b|\n|·/i).map(p => stateFromLocation(p)).filter(Boolean));
  return set.size > 1 ? [...set] : undefined;
}

export function placeOf(src, r) {
  let level = r.level || src.level;
  let state = level === 'state' ? (r.state || src.state) : (r.state || null);
  let states;
  if (src.id === 'hrex') ({ level, state, states } = hrexPlace(r.title, state));
  if (level === 'central' && !state && !states) state = src.loc || (src.locFromTitle ? centralPlace(r.title) : null) || null;
  if (level === 'private') states = allStates(r.location);
  return { level, state, states };
}
