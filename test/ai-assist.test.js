import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../cloudflare-worker/src/index.js';
import { assist, maskPersonal, parseAiOutput } from '../cloudflare-worker/src/ai.js';

const geminiReply = obj => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(obj) }] } }] }), { status: 200 });

test('AI assistant is off (503) until a Gemini key is configured', async () => {
  await assert.rejects(() => assist({ task: 'summary', text: 'Nine years of data entry work' }, {}, '1.1.1.1'), e => e.status === 503);
});

test('personal details are masked before text is sent to Google', () => {
  const out = maskPersonal('Mail me at nadeem@example.com or +91 78383 56482, passport 12345678901');
  assert.ok(!out.includes('@example.com'));
  assert.ok(!out.includes('56482'));
  assert.ok(!out.includes('12345678901'));
});

test('PAN card numbers are masked before text is sent to Google', () => {
  const out = maskPersonal('My PAN is ABCDE1234F and I work at TCS');
  assert.ok(!out.includes('ABCDE1234F'));
  assert.ok(out.includes('[PAN]'));
  assert.ok(out.includes('TCS'));
});

test('assist sends only the task text, masked, with the key in a header (never in the URL)', async () => {
  let seen;
  const fake = async (url, init) => { seen = { url, init }; return geminiReply({ text: 'Detail-oriented administrator with 9 years of government experience.' }); };
  const result = await assist({ task: 'summary', title: 'Admin Officer', text: 'I did data entry for 9 years, call 9876543210' }, { GEMINI_API_KEY: 'k' }, '1.1.1.1', fake);
  assert.match(result.text, /administrator/);
  assert.ok(!String(seen.url).includes('k='));
  assert.equal(seen.init.headers['x-goog-api-key'], 'k');
  assert.ok(!seen.init.body.includes('9876543210'));
});

test('rate limiter blocks a visitor who sends too many requests', async () => {
  const env = { GEMINI_API_KEY: 'k', AI_LIMITER: { limit: async () => ({ success: false }) } };
  await assert.rejects(() => assist({ task: 'skills', title: 'Clerk' }, env, '1.1.1.1', async () => geminiReply({ skills: ['x'] })), e => e.status === 429);
});

test('Google free quota exhausted gives a friendly 429, never a charge', async () => {
  await assert.rejects(() => assist({ task: 'skills', title: 'Clerk' }, { GEMINI_API_KEY: 'k' }, 'ip', async () => new Response('{}', { status: 429 })), /free AI limit/);
});

test('AI output is validated and trimmed', () => {
  const r = parseAiOutput('bullets', { candidates: [{ content: { parts: [{ text: JSON.stringify({ bullets: ['- Managed files', '', 'Drafted letters'] }) }] } }] });
  assert.deepEqual(r.bullets, ['Managed files', 'Drafted letters']);
  assert.throws(() => parseAiOutput('summary', { candidates: [{ content: { parts: [{ text: 'not json' }] } }] }), /unexpected/);
});

test('unknown tasks and empty text are refused', async () => {
  await assert.rejects(() => assist({ task: 'hack', text: 'x'.repeat(30) }, { GEMINI_API_KEY: 'k' }, 'ip', async () => geminiReply({})), e => e.status === 400);
  await assert.rejects(() => assist({ task: 'summary', text: 'hi' }, { GEMINI_API_KEY: 'k' }, 'ip', async () => geminiReply({})), e => e.status === 400);
});

test('AI endpoint refuses other websites and oversized requests', async () => {
  const env = { GEMINI_API_KEY: 'k', CORS_ORIGINS: 'https://www.rojgarnest.in' };
  const other = await worker.fetch(new Request('https://w.example/api/ai/assist', { method: 'POST', headers: { Origin: 'https://evil.example' }, body: '{}' }), env);
  assert.equal(other.status, 403);
  const big = await worker.fetch(new Request('https://w.example/api/ai/assist', { method: 'POST', headers: { Origin: 'https://www.rojgarnest.in' }, body: 'x'.repeat(13000) }), env);
  assert.equal(big.status, 413);
});
