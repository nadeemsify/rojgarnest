// HPRCA is an Angular app; its public HTML has no notices. Use the same public
// client-token flow as the official web app, then read active CMS notifications.
import { classify, findDate } from './parse.js';

const BASE = 'https://hprca.hp.gov.in/';
const CLIENT_ID = '352d725e-c196-4597-957d-4eaa30ccb01d';
const CLIENT_SECRET = '7jUEcTqVF3SIJblxlH2zciu10bWu5okE';
const headers = () => ({ 'content-type': 'application/json', 'X-Channel-Id': 'WEB', Project: 'HPRCA', 'X-Correlation-ID': `${Date.now()}-${Math.random()}`, 'X-Transaction-ID': `${Date.now()}-${Math.random()}` });

export async function scrapeHprca() {
  const tokenRes = await fetch(BASE + 'hprca-users/api/user/v1/token', { method: 'POST', headers: headers(), body: JSON.stringify({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, currentTimeMillis: Date.now() }) });
  if (!tokenRes.ok) throw new Error(`token HTTP ${tokenRes.status}`);
  const tokenJson = await tokenRes.json();
  if (tokenJson.statusCode !== 'ESS-000' || !tokenJson.response?.token) throw new Error(tokenJson.message || 'HPRCA token failed');
  const h = { ...headers(), Authorization: `Bearer ${tokenJson.response.token}` };
  const res = await fetch(BASE + 'hprca-cms/api/pages/v1/latest-notification', { headers: h });
  if (!res.ok) throw new Error(`notification HTTP ${res.status}`);
  const json = await res.json();
  const rows = Array.isArray(json.response) ? json.response : [];
  return rows.filter(x => x.status === 'ACTIVE' && x.isShowInLatestNotification !== false && x.data?.documentId?.mediaId).map(x => {
    const d = x.data.documentId;
    // Media API requires the short-lived client token used above, so a copied
    // media URL is inaccessible in a candidate's browser. Link to the public
    // official notice page instead; the same current notice is visible there.
    const url = BASE;
    const title = String(x.data.subject || x.name || d.fileName || 'HPRCA notification').replace(/\s+/g, ' ').trim();
    return { title, url, isPdf: false, kind: classify(title), date: findDate(x.data.date || title) };
  });
}
