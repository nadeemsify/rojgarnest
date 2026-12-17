import { assist } from './ai.js';
import { updateAffairs } from './affairs.js';

export const PRODUCTS = Object.freeze({
  ats: { name: 'ATS Resume', amount: '499.00' },
  pro: { name: 'Professional Resume', amount: '299.00' },
  intl: { name: 'International Resume', amount: '399.00' }
});

const SUCCESS = new Set(['success', 'captured']);
const FAILURE = new Set(['failure', 'failed', 'bounced', 'usercancelled', 'cancelled', 'dropped']);
const encoder = new TextEncoder();
const RECEIPT_TTL_MS = 30 * 86_400_000;

function safeText(value, max = 120) {
  return String(value || '').trim().replace(/[\r\n|]/g, ' ').slice(0, max);
}

function bytesToHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function sha512(value) {
  return bytesToHex(new Uint8Array(await crypto.subtle.digest('SHA-512', encoder.encode(value))));
}

function base64url(value) {
  const bytes = encoder.encode(value);
  return bytesToBase64url(bytes);
}

function bytesToBase64url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(normalized + '='.repeat((4 - normalized.length % 4) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0)));
}

async function hmac(value, secret) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
  return bytesToBase64url(signature);
}

function constantTimeEqual(a, b) {
  const left = String(a || ''), right = String(b || '');
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i += 1) difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return difference === 0;
}

export async function createReceiptToken(payload, secret) {
  const encoded = base64url(JSON.stringify(payload));
  return `${encoded}.${await hmac(encoded, secret)}`;
}

// Proof of a verified purchase, kept by the customer's browser. Only this Worker can create it (HMAC), so editing
// browser storage cannot fake an unlock. It is distinct from an order receipt, which exists before any payment.
const UNLOCK_TTL_MS = 365 * 86_400_000;
export async function createUnlockToken({ txnid, product }, secret, now = Date.now()) {
  return createReceiptToken({ kind: 'unlock', txnid, product, amount: PRODUCTS[product].amount, exp: now + UNLOCK_TTL_MS }, secret);
}
export async function verifyUnlockToken(token, secret, now = Date.now()) {
  const payload = await verifyReceiptToken(token, secret, now);
  if (payload.kind !== 'unlock') throw new Error('Invalid payment receipt');
  return payload;
}

export async function verifyReceiptToken(token, secret, now = Date.now()) {
  const [encoded, provided = ''] = String(token || '').split('.');
  if (!encoded || !provided || !constantTimeEqual(provided, await hmac(encoded, secret))) throw new Error('Invalid payment receipt');
  let payload;
  try { payload = JSON.parse(fromBase64url(encoded)); } catch { throw new Error('Invalid payment receipt'); }
  if (!payload || !payload.txnid || !PRODUCTS[payload.product] || payload.amount !== PRODUCTS[payload.product].amount) throw new Error('Invalid payment receipt');
  if (!Number.isFinite(payload.exp) || payload.exp < now) throw new Error('Payment receipt expired');
  return payload;
}

export async function paymentRequestHash(fields, salt) {
  return sha512([
    fields.key, fields.txnid, fields.amount, fields.productinfo, fields.firstname, fields.email,
    fields.udf1 || '', fields.udf2 || '', fields.udf3 || '', fields.udf4 || '', fields.udf5 || '',
    '', '', '', '', '', salt
  ].join('|'));
}

export async function responseHash(fields, salt) {
  const core = [
    salt, fields.status || '', '', '', '', '', '', fields.udf5 || '', fields.udf4 || '', fields.udf3 || '',
    fields.udf2 || '', fields.udf1 || '', fields.email || '', fields.firstname || '', fields.productinfo || '',
    fields.amount || '', fields.txnid || '', fields.key || ''
  ].join('|');
  const additional = fields.additionalCharges || fields.additional_charges;
  return sha512(additional ? `${additional}|${core}` : core);
}

export async function verificationHash(key, txnid, salt) {
  return sha512(`${key}|verify_payment|${txnid}|${salt}`);
}

export function classifyTransaction(transaction, receipt) {
  if (!transaction) return { status: 'pending', message: 'Payment confirmation is not available yet.' };
  const status = safeText(transaction.status || transaction.unmappedstatus || transaction.unmappedStatus, 40).toLowerCase();
  const unmapped = safeText(transaction.unmappedstatus || transaction.unmappedStatus, 40).toLowerCase();
  const amount = Number(transaction.amt ?? transaction.amount ?? transaction.originalAmount);
  if (SUCCESS.has(status) && (!unmapped || SUCCESS.has(unmapped))) {
    if (!Number.isFinite(amount) || Math.abs(amount - Number(receipt.amount)) > 0.001) return { status: 'invalid', message: 'Payment amount could not be verified.' };
    return { status: 'success', message: 'Payment confirmed. Your premium resume is unlocked.', payuId: safeText(transaction.mihpayid || transaction.mihpayId, 80), bankReference: safeText(transaction.bank_ref_num || transaction.bankReferenceNumber, 100) };
  }
  if (FAILURE.has(status) || FAILURE.has(unmapped)) {
    return { status: 'failed', message: 'Payment failed or was cancelled. The resume has not been charged as paid.', payuId: safeText(transaction.mihpayid || transaction.mihpayId, 80), bankReference: safeText(transaction.bank_ref_num || transaction.bankReferenceNumber, 100), reversalNote: 'If your account was debited, PayU or the bank normally reverses it to the same source account. Timing is controlled by the payment provider and issuing bank; keep the transaction reference for support.' };
  }
  return { status: 'pending', message: 'Payment is being confirmed. Do not pay again while this status is pending.', payuId: safeText(transaction.mihpayid || transaction.mihpayId, 80), bankReference: safeText(transaction.bank_ref_num || transaction.bankReferenceNumber, 100) };
}

function config(env, request) {
  const test = String(env.PAYU_ENV || '').toLowerCase() === 'test';
  return {
    key: env.PAYU_MERCHANT_KEY || '', salt: env.PAYU_MERCHANT_SALT || '', signingSecret: env.PAYMENT_SIGNING_SECRET || '',
    siteUrl: String(env.PUBLIC_SITE_URL || 'https://www.rojgarnest.in').replace(/\/$/, ''), apiUrl: new URL(request.url).origin,
    origins: String(env.CORS_ORIGINS || 'https://www.rojgarnest.in').split(',').map(x => x.trim()).filter(Boolean),
    paymentUrl: test ? 'https://test.payu.in/_payment' : 'https://secure.payu.in/_payment',
    verifyUrl: test ? 'https://test.payu.in/merchant/postservice.php?form=2' : 'https://info.payu.in/merchant/postservice.php?form=2'
  };
}

function requireConfig(value) {
  if (!value.key || !value.salt || !value.signingSecret) throw Object.assign(new Error('Payment service is not configured'), { status: 503 });
}

function headers(origin, cfg) {
  const output = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
  if (origin && cfg.origins.includes(origin)) { output['Access-Control-Allow-Origin'] = origin; output.Vary = 'Origin'; }
  return output;
}

function json(data, status, origin, cfg) {
  return new Response(JSON.stringify(data), { status, headers: headers(origin, cfg) });
}

async function parseBody(request) {
  const type = request.headers.get('content-type')?.split(';')[0];
  if (type === 'application/json') return request.json();
  return Object.fromEntries(new URLSearchParams(await request.text()));
}

async function verifyWithPayU(txnid, cfg) {
  const body = new URLSearchParams({ key: cfg.key, command: 'verify_payment', var1: txnid, hash: await verificationHash(cfg.key, txnid, cfg.salt) });
  const response = await fetch(cfg.verifyUrl, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  if (!response.ok) throw new Error(`PayU verification returned HTTP ${response.status}`);
  const data = await response.json();
  return data.transaction_details?.[txnid] || data.result?.find?.(item => item.txnId === txnid) || null;
}

async function createOrder(input, cfg) {
  const product = safeText(input.product, 12), item = PRODUCTS[product];
  if (!item) throw Object.assign(new Error('Unknown resume product'), { status: 400 });
  const firstname = safeText(input.firstname, 60), email = safeText(input.email, 120).toLowerCase();
  const phone = safeText(input.phone, 16).replace(/[^0-9+]/g, '');
  if (!firstname || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\+?[0-9]{10,15}$/.test(phone)) throw Object.assign(new Error('Valid name, email and mobile number are required'), { status: 400 });
  const txnid = `RN${Date.now().toString(36)}${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`.slice(0, 25);
  const receipt = { txnid, product, amount: item.amount, exp: Date.now() + RECEIPT_TTL_MS };
  const receiptToken = await createReceiptToken(receipt, cfg.signingSecret);
  const fields = { key: cfg.key, txnid, amount: item.amount, productinfo: `RojgarNest ${item.name}`, firstname, email, phone, surl: `${cfg.apiUrl}/api/payu/callback`, furl: `${cfg.apiUrl}/api/payu/callback`, udf1: product };
  fields.hash = await paymentRequestHash(fields, cfg.salt);
  return { endpoint: cfg.paymentUrl, fields, transactionId: txnid, receiptToken };
}

// A PayU callback with a valid signature proves which order it belongs to, so it can carry a fresh receipt.
// This keeps the unlock working when the customer returns in a different tab or app (common with UPI on phones).
export async function callbackReceipt(fields, cfg, now = Date.now()) {
  const txnid = safeText(fields.txnid, 30), product = safeText(fields.udf1, 12), item = PRODUCTS[product];
  if (!txnid || !item || Number(fields.amount) !== Number(item.amount)) return { txnid };
  return { txnid, token: await createReceiptToken({ txnid, product, amount: item.amount, exp: now + RECEIPT_TTL_MS }, cfg.signingSecret) };
}

function redirectToSite(cfg, { txnid, token }) {
  const hash = new URLSearchParams();
  if (txnid) hash.set('txnid', txnid);
  if (token) hash.set('token', token);
  return new Response(null, { status: 303, headers: { Location: `${cfg.siteUrl}/resume-builder.html#${hash}`, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
}

// Lets a customer who paid recover the unlock on any device with the transaction ID and the checkout email.
// PayU itself is asked; nothing unlocks unless PayU reports a successful payment of the exact price.
export async function restorePurchase(input, cfg, verify = verifyWithPayU) {
  const txnid = safeText(input.txnid, 30), email = safeText(input.email, 120).toLowerCase();
  const notFound = () => Object.assign(new Error('No successful payment was found for this transaction ID and email.'), { status: 404 });
  if (!/^RN[a-z0-9]{8,23}$/i.test(txnid) || !email.includes('@')) throw notFound();
  const transaction = await verify(txnid, cfg);
  if (!transaction || safeText(transaction.email, 120).toLowerCase() !== email) throw notFound();
  const product = safeText(transaction.udf1, 12), item = PRODUCTS[product];
  if (!item) throw notFound();
  const result = classifyTransaction(transaction, { amount: item.amount });
  if (result.status !== 'success') throw Object.assign(new Error(result.message), { status: 409 });
  return { ...result, transactionId: txnid, product, amount: item.amount, unlockToken: await createUnlockToken({ txnid, product }, cfg.signingSecret) };
}

async function handle(request, env) {
  const cfg = config(env, request), url = new URL(request.url), origin = request.headers.get('origin') || '';
  if (request.method === 'OPTIONS') {
    if (!cfg.origins.includes(origin)) return json({ error: 'Origin not allowed' }, 403, origin, cfg);
    return new Response(null, { status: 204, headers: { ...headers(origin, cfg), 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
  }
  if (url.pathname === '/health' && request.method === 'GET') return json({ ok: true, service: 'rojgarnest-payments', runtime: 'cloudflare-worker' }, 200, origin, cfg);
  if (url.pathname === '/api/affairs' && request.method === 'GET') {
    const date = url.searchParams.get('date');
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: 'Invalid date' }, 400, origin, cfg);
    const data = await env.AFFAIRS?.get(date ? `day:${date}` : 'latest', 'json');
    return new Response(JSON.stringify(data || { date: null, updatedAt: null, cards: [] }), { status: 200, headers: { ...headers(origin, cfg), 'Access-Control-Allow-Origin': '*' } });
  }
  if (url.pathname === '/api/affairs/refresh' && request.method === 'POST') {
    if (!env.AFFAIRS_REFRESH_SECRET || !constantTimeEqual(request.headers.get('x-refresh-secret'), env.AFFAIRS_REFRESH_SECRET.trim())) {
      return json({ error: 'Forbidden' }, 403, origin, cfg);
    }
    const data = await updateAffairs(env);
    return json({ date: data.date, count: data.cards.length, sourceCount: data.sourceCount }, 200, origin, cfg);
  }
  if (url.pathname === '/api/ai/assist' && request.method === 'POST') {
    if (!cfg.origins.includes(origin)) return json({ error: 'Origin not allowed' }, 403, origin, cfg);
    const body = await request.text();
    if (body.length > 12000) return json({ error: 'Request too large' }, 413, origin, cfg);
    let input; try { input = JSON.parse(body); } catch { return json({ error: 'Invalid request' }, 400, origin, cfg); }
    return json(await assist(input, env, request.headers.get('cf-connecting-ip') || ''), 200, origin, cfg);
  }
  requireConfig(cfg);
  if (url.pathname === '/api/payu/order' && request.method === 'POST') {
    if (!cfg.origins.includes(origin)) return json({ error: 'Origin not allowed' }, 403, origin, cfg);
    return json(await createOrder(await parseBody(request), cfg), 200, origin, cfg);
  }
  if (url.pathname === '/api/payu/status' && request.method === 'GET') {
    if (!cfg.origins.includes(origin)) return json({ error: 'Origin not allowed' }, 403, origin, cfg);
    const token = url.searchParams.get('token'), txnid = safeText(url.searchParams.get('txnid'), 30);
    const receipt = await verifyReceiptToken(token, cfg.signingSecret);
    if (receipt.txnid !== txnid || receipt.kind) throw Object.assign(new Error('Payment receipt does not match transaction'), { status: 400 });
    const result = classifyTransaction(await verifyWithPayU(txnid, cfg), receipt);
    if (result.status === 'success') result.unlockToken = await createUnlockToken({ txnid, product: receipt.product }, cfg.signingSecret);
    return json({ ...result, transactionId: txnid, product: receipt.product, amount: receipt.amount }, 200, origin, cfg);
  }
  if (url.pathname === '/api/unlock/verify' && request.method === 'GET') {
    if (!cfg.origins.includes(origin)) return json({ error: 'Origin not allowed' }, 403, origin, cfg);
    try {
      const unlock = await verifyUnlockToken(url.searchParams.get('token'), cfg.signingSecret);
      return json({ ok: true, product: unlock.product, transactionId: unlock.txnid }, 200, origin, cfg);
    } catch { return json({ ok: false }, 200, origin, cfg); }
  }
  if ((url.pathname === '/api/payu/callback' || url.pathname === '/api/payu/webhook') && request.method === 'POST') {
    const fields = await parseBody(request);
    const isWebhook = url.pathname.endsWith('/webhook');
    if (!constantTimeEqual(String(fields.hash || '').toLowerCase(), await responseHash(fields, cfg.salt))) {
      if (isWebhook) return json({ error: 'Invalid PayU response signature' }, 400, '', cfg);
      // Never strand the customer on an error page: send them back; the site then asks PayU directly.
      return redirectToSite(cfg, { txnid: safeText(fields.txnid, 30) });
    }
    if (isWebhook) return json({ ok: true }, 200, '', cfg);
    return redirectToSite(cfg, await callbackReceipt(fields, cfg));
  }
  if (url.pathname === '/api/payu/restore' && request.method === 'POST') {
    if (!cfg.origins.includes(origin)) return json({ error: 'Origin not allowed' }, 403, origin, cfg);
    return json(await restorePurchase(await parseBody(request), cfg), 200, origin, cfg);
  }
  return json({ error: 'Not found' }, 404, origin, cfg);
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch (error) { return json({ error: error.message || 'Unexpected payment service error' }, error.status || 500, request.headers.get('origin') || '', config(env, request)); }
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(updateAffairs(env));
  }
};
