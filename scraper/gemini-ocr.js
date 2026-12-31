// Scanned PDF ke liye OCR — SIRF Google Gemini se RAW TEXT nikaalta hai.
// Gemini koi field khud nahi banata: wo sirf image/scan ka text padhta hai,
// phir wahi text hamare deterministic parser (pdfinfo.js) mein jaata hai.
// Sakht niyam: translate/summary/guess kuch nahi; na mile to null; key na ho to skip.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OCR_DIR = path.join(ROOT, 'scraper', 'cache', 'ocr');
const MAX_OCR_BYTES = 8 * 1024 * 1024;   // isse badi scan inline nahi bhejte

// GEMINI_API_KEY: pehle process.env, phir project .env (bina kisi dependency ke).
// .env git se ignore hai — key kabhi commit nahi hoti.
function apiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  try {
    const env = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
    const m = env.match(/^\s*GEMINI_API_KEY\s*=\s*(.+?)\s*$/m);
    if (m) return m[1].replace(/^["']|["']$/g, '').trim();
  } catch { /* .env nahi hai */ }
  return '';
}

// Extract-only prompt: kuch jodo/badlo/hatao mat — bas jaisa likha hai waisa text do.
const PROMPT = [
  'You are a precise OCR engine. Extract ALL text from this document exactly as it appears,',
  'preserving the original reading order and line breaks.',
  'Do NOT translate, summarize, interpret, correct, add, or omit anything.',
  'For tables, keep each row on its own line with cells separated by spaces.',
  'Output only the raw extracted text, nothing else.',
].join(' ');

let warned = false;

// buf = PDF bytes. Lautata hai: raw text (string) ya null (key nahi / fail / khaali).
export async function ocrPdf(buf) {
  const key = apiKey();
  if (!key) {
    if (!warned) { console.log('ℹ️  GEMINI_API_KEY nahi mila — scanned PDF OCR skip (.env mein daalein).'); warned = true; }
    return null;
  }
  if (!buf || buf.length > MAX_OCR_BYTES) return null;

  // Content hash se cache — ek notification par OCR sirf EK baar chalti hai (parser badle tab bhi dobara nahi).
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  const cacheFile = path.join(OCR_DIR, hash + '.txt');
  try { return fs.readFileSync(cacheFile, 'utf8'); } catch { /* cache miss */ }

  const model = (process.env.GEMINI_OCR_MODEL || 'gemini-3.5-flash-lite').trim();
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
    const body = {
      contents: [{ parts: [
        { inlineData: { mimeType: 'application/pdf', data: buf.toString('base64') } },
        { text: PROMPT },
      ] }],
      generationConfig: { temperature: 0 },
    };
    // 429 (rate limit) / 503 (busy) par ruk-ruk kar dobara koshish — free tier ki RPM limit respect karo.
    let r;
    for (let attempt = 0; ; attempt++) {
      r = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(90000),
      });
      if (r.ok) break;
      if ((r.status === 429 || r.status === 503) && attempt < 5) {
        const retryAfter = +(r.headers.get('retry-after') || 0);
        const wait = retryAfter ? retryAfter * 1000 : Math.min(60000, 2000 * 2 ** attempt) + Math.floor(Math.random() * 1000);
        await new Promise(res => setTimeout(res, wait));
        continue;
      }
      console.log(`⚠️  Gemini OCR HTTP ${r.status}`);
      return null;
    }
    const j = await r.json();
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('\n').trim();
    if (!text) return null;
    fs.mkdirSync(OCR_DIR, { recursive: true });
    fs.writeFileSync(cacheFile, text);   // successful OCR cache karo (CI dobara na kharche)
    return text;
  } catch (e) {
    console.log('⚠️  Gemini OCR fail:', String(e.message).slice(0, 80));
    return null;   // fail par deterministic flow hi chalega — kabhi block/guess nahi
  }
}
