// Serverless proxy for the AI draft in the resume builder.
// The Gemini key is read from the GEMINI_API_KEY environment variable on the
// server only. It is never sent to the browser and never committed.
// Deploy this on a host that runs Node functions (Vercel / Netlify style).
// Set GEMINI_API_KEY in the host's dashboard. Optional: ALLOWED_ORIGIN.

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const MAX_CHARS = 4000;
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 10;
const hits = new Map(); // ip -> [timestamps]; resets when the instance restarts

function rateOk(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) { hits.set(ip, list); return false; }
  list.push(now); hits.set(ip, list);
  return true;
}

const PROMPT = (text, tpl) => `You are a resume writer for Indian job seekers.
Convert the user's notes below into a resume JSON. Use only facts given; do not invent employers, dates or numbers.
Rewrite duties as short bullet points that start with an action verb.
Return ONLY valid JSON with keys: name, email, phone, city, links, summary, exp (array of {title, org, from, to, points: [strings]}), edu (array of {degree, inst, year, marks}), skills (array of strings), certs (array of strings), lang, ref.
Template style: ${tpl}.
User notes:
"""
${text}
"""`;

export default async function handler(req, res) {
  const origin = process.env.ALLOWED_ORIGIN || 'https://www.rojgarnest.in';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI draft is not configured' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'anon';
  if (!rateOk(ip)) return res.status(429).json({ error: 'Aaj ki limit khatam. Kal phir koshish karein.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const text = String(body.text || '').slice(0, MAX_CHARS).trim();
  const tpl = ['ats', 'pro', 'intl'].includes(body.template) ? body.template : 'ats';
  if (text.length < 20) return res.status(400).json({ error: 'Kuch jaankari likhein (kam se kam 20 akshar).' });

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: PROMPT(text, tpl) }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.3 }
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'AI service abhi uplabdh nahi hai.' });
    const j = await r.json();
    const out = j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    return res.status(200).json({ draft: JSON.parse(out) });
  } catch (e) {
    return res.status(502).json({ error: 'AI draft nahi bana. Phir koshish karein.' });
  }
}
