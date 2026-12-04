// Web se page laane ka helper.
// Pehle Node ka fetch try karta hai; kuch sarkari sites purani TLS settings use karti hain
// jo Node mana kar deta hai — unke liye system ka curl try karta hai.
// Certificate verification kabhi band nahi ki jaati: jis site ka certificate kharab hai, wo skip ho jaati hai.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
export const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36 RojgarNestBot/1.0';

export async function fetchText(url, { timeout = 30000, userAgent = UA } = {}) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': userAgent, accept: 'text/html,application/json,*/*' }, signal: AbortSignal.timeout(timeout), redirect: 'follow' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (err) {
    // curl fallback (Windows par schannel / Linux par OpenSSL — dono certificate check karte hain)
    try {
      const { stdout } = await run('curl', ['-s', '-S', '-L', '--fail', '--max-time', String(Math.ceil(timeout / 1000)), '-A', userAgent, url], { maxBuffer: 20 * 1024 * 1024 });
      return stdout;
    } catch (err2) {
      throw new Error(`${err.cause?.code || err.message} / curl: ${String(err2.stderr || err2.message).trim().slice(0, 120)}`);
    }
  }
}

export async function fetchJSON(url, opts) {
  return JSON.parse(await fetchText(url, opts));
}

export async function postJSON(url, body, { timeout = 90000 } = {}) {
  const payload = JSON.stringify(body);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'user-agent': UA, accept: 'application/json,*/*', 'content-type': 'application/json' },
      body: payload,
      signal: AbortSignal.timeout(timeout),
      redirect: 'follow',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return JSON.parse(await res.text());
  } catch (err) {
    try {
      const { stdout } = await run('curl', [
        '-s', '-S', '-L', '--fail', '--max-time', String(Math.ceil(timeout / 1000)),
        '-A', UA, '-H', 'Accept: application/json,*/*', '-H', 'Content-Type: application/json',
        '--data-binary', payload, url,
      ], { maxBuffer: 20 * 1024 * 1024 });
      return JSON.parse(stdout.trim());
    } catch (err2) {
      throw new Error(`${err.cause?.code || err.message} / curl: ${String(err2.stderr || err2.message).trim().slice(0, 120)}`);
    }
  }
}
