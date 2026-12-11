import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

export const PRODUCTS = Object.freeze({
  ats: { name: 'ATS Resume', amount: '499.00' },
  pro: { name: 'Professional Resume', amount: '299.00' },
  intl: { name: 'International Resume', amount: '399.00' }
});

const STATUS_WORDS = Object.freeze({
  success: new Set(['success', 'captured']),
  failure: new Set(['failure', 'failed', 'bounced', 'usercancelled', 'cancelled', 'dropped'])
});

function sha512(value) {
  return createHash('sha512').update(value, 'utf8').digest('hex');
}

function safeText(value, max = 120) {
  return String(value || '').trim().replace(/[\r\n|]/g, ' ').slice(0, max);
}

function base64url(value) {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function fromBase64url(value) {
  return Buffer.from(value, 'base64url').toString('utf8');
}

export function createReceiptToken(payload, signingSecret) {
  const encoded = base64url(JSON.stringify(payload));
  const signature = createHmac('sha256', signingSecret).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifyReceiptToken(token, signingSecret, now = Date.now()) {
  const [encoded, provided = ''] = String(token || '').split('.');
  if (!encoded || !provided) throw new Error('Invalid payment receipt');
  const expected = createHmac('sha256', signingSecret).update(encoded).digest('base64url');
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error('Invalid payment receipt');
  const payload = JSON.parse(fromBase64url(encoded));
  if (!payload.txnid || !PRODUCTS[payload.product] || payload.amount !== PRODUCTS[payload.product].amount) {
    throw new Error('Invalid payment receipt');
  }
  if (!Number.isFinite(payload.exp) || payload.exp < now) throw new Error('Payment receipt expired');
  return payload;
}

export function paymentRequestHash(fields, salt) {
  const values = [
    fields.key, fields.txnid, fields.amount, fields.productinfo, fields.firstname, fields.email,
    fields.udf1 || '', fields.udf2 || '', fields.udf3 || '', fields.udf4 || '', fields.udf5 || '',
    '', '', '', '', '', salt
  ];
  return sha512(values.join('|'));
}

export function responseHash(fields, salt) {
  const values = [
    salt, fields.status || '', '', '', '', '', '', fields.udf5 || '', fields.udf4 || '',
    fields.udf3 || '', fields.udf2 || '', fields.udf1 || '', fields.email || '',
    fields.firstname || '', fields.productinfo || '', fields.amount || '', fields.txnid || '', fields.key || ''
  ];
  return sha512(values.join('|'));
}

export function verifyResponseHash(fields, salt) {
  const provided = String(fields.hash || '').toLowerCase();
  const expected = responseHash(fields, salt);
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verificationHash(key, txnid, salt) {
  return sha512(`${key}|verify_payment|${txnid}|${salt}`);
}

export function classifyTransaction(transaction, receipt) {
  if (!transaction) return { status: 'pending', message: 'Payment confirmation is not available yet.' };
  const status = safeText(transaction.status || transaction.unmappedstatus || transaction.unmappedStatus, 40).toLowerCase();
  const unmapped = safeText(transaction.unmappedstatus || transaction.unmappedStatus, 40).toLowerCase();
  const amount = Number(transaction.amt ?? transaction.amount ?? transaction.originalAmount);
  const expected = Number(receipt.amount);
  if (STATUS_WORDS.success.has(status) && (!unmapped || STATUS_WORDS.success.has(unmapped))) {
    if (!Number.isFinite(amount) || Math.abs(amount - expected) > 0.001) {
      return { status: 'invalid', message: 'Payment amount could not be verified.' };
    }
    return {
      status: 'success',
      message: 'Payment confirmed. Your premium resume is unlocked.',
      payuId: safeText(transaction.mihpayid || transaction.mihpayId, 80),
      bankReference: safeText(transaction.bank_ref_num || transaction.bankReferenceNumber, 100)
    };
  }
  if (STATUS_WORDS.failure.has(status) || STATUS_WORDS.failure.has(unmapped)) {
    return {
      status: 'failed',
      message: 'Payment failed or was cancelled. The resume has not been charged as paid.',
      payuId: safeText(transaction.mihpayid || transaction.mihpayId, 80),
      bankReference: safeText(transaction.bank_ref_num || transaction.bankReferenceNumber, 100),
      reversalNote: 'If your account was debited, the bank or PayU normally reverses it to the same source account. The timing is controlled by the payment provider and issuing bank; keep the transaction reference for support.'
    };
  }
  return {
    status: 'pending',
    message: 'Payment is being confirmed. Do not pay again while this status is pending.',
    payuId: safeText(transaction.mihpayid || transaction.mihpayId, 80),
    bankReference: safeText(transaction.bank_ref_num || transaction.bankReferenceNumber, 100)
  };
}

function getConfig(env = process.env) {
  const isTest = String(env.PAYU_ENV || '').toLowerCase() === 'test';
  return {
    key: env.PAYU_MERCHANT_KEY || '',
    salt: env.PAYU_MERCHANT_SALT || '',
    signingSecret: env.PAYMENT_SIGNING_SECRET || '',
    siteUrl: String(env.PUBLIC_SITE_URL || 'https://www.rojgarnest.in').replace(/\/$/, ''),
    allowedOrigins: String(env.CORS_ORIGINS || 'https://www.rojgarnest.in,http://127.0.0.1:8765,http://localhost:8765')
      .split(',').map(x => x.trim()).filter(Boolean),
    paymentUrl: isTest ? 'https://test.payu.in/_payment' : 'https://secure.payu.in/_payment',
    verifyUrl: isTest ? 'https://test.payu.in/merchant/postservice.php?form=2' : 'https://info.payu.in/merchant/postservice.php?form=2',
    apiUrl: String(env.PUBLIC_API_URL || '').replace(/\/$/, '')
  };
}

function requireConfig(config) {
  if (!config.key || !config.salt || !config.signingSecret || !config.apiUrl) {
    const error = new Error('Payment service is not configured');
    error.statusCode = 503;
    throw error;
  }
}

async function parseBody(request, limit = 32_768) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > limit) throw Object.assign(new Error('Request too large'), { statusCode: 413 });
  }
  const type = String(request.headers['content-type'] || '').split(';')[0];
  if (type === 'application/json') return body ? JSON.parse(body) : {};
  return Object.fromEntries(new URLSearchParams(body));
}

function sendJson(response, status, data, origin, config) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  };
  if (origin && config.allowedOrigins.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers.Vary = 'Origin';
  }
  response.writeHead(status, headers);
  response.end(JSON.stringify(data));
}

function redirect(response, location) {
  response.writeHead(303, {
    Location: location,
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end();
}

function assertOrigin(origin, config) {
  if (origin && !config.allowedOrigins.includes(origin)) throw Object.assign(new Error('Origin not allowed'), { statusCode: 403 });
}

async function verifyWithPayU(txnid, config, fetchImpl = fetch) {
  const form = new URLSearchParams({
    key: config.key,
    command: 'verify_payment',
    var1: txnid,
    hash: verificationHash(config.key, txnid, config.salt)
  });
  const response = await fetchImpl(config.verifyUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form,
    signal: AbortSignal.timeout(12_000)
  });
  if (!response.ok) throw new Error(`PayU verification returned HTTP ${response.status}`);
  const data = await response.json();
  return data.transaction_details?.[txnid] || data.result?.find?.(x => x.txnId === txnid) || null;
}

function createOrder(input, config) {
  const product = safeText(input.product, 12);
  const item = PRODUCTS[product];
  if (!item) throw Object.assign(new Error('Unknown resume product'), { statusCode: 400 });
  const firstname = safeText(input.firstname, 60);
  const email = safeText(input.email, 120).toLowerCase();
  const phone = safeText(input.phone, 16).replace(/[^0-9+]/g, '');
  if (!firstname || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\+?[0-9]{10,15}$/.test(phone)) {
    throw Object.assign(new Error('Valid name, email and mobile number are required'), { statusCode: 400 });
  }
  const txnid = `RN${Date.now().toString(36)}${randomBytes(5).toString('hex')}`.slice(0, 25);
  const receipt = { txnid, product, amount: item.amount, exp: Date.now() + 24 * 60 * 60 * 1000 };
  const token = createReceiptToken(receipt, config.signingSecret);
  const fields = {
    key: config.key,
    txnid,
    amount: item.amount,
    productinfo: `RojgarNest ${item.name}`,
    firstname,
    email,
    phone,
    surl: `${config.apiUrl}/api/payu/callback`,
    furl: `${config.apiUrl}/api/payu/callback`,
    udf1: product,
    udf2: token,
    udf3: '', udf4: '', udf5: ''
  };
  fields.hash = paymentRequestHash(fields, config.salt);
  return { endpoint: config.paymentUrl, fields, transactionId: txnid, receiptToken: token };
}

export function createApp({ env = process.env, fetchImpl = fetch } = {}) {
  const config = getConfig(env);
  return async function app(request, response) {
    const origin = String(request.headers.origin || '');
    try {
      const url = new URL(request.url, 'http://localhost');
      if (request.method === 'OPTIONS') {
        assertOrigin(origin, config);
        response.writeHead(204, {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '600',
          Vary: 'Origin'
        });
        return response.end();
      }
      if (request.method === 'GET' && url.pathname === '/health') return sendJson(response, 200, { ok: true }, origin, config);
      requireConfig(config);

      if (request.method === 'POST' && url.pathname === '/api/payu/order') {
        assertOrigin(origin, config);
        return sendJson(response, 200, createOrder(await parseBody(request), config), origin, config);
      }

      if (request.method === 'GET' && url.pathname === '/api/payu/status') {
        assertOrigin(origin, config);
        const txnid = safeText(url.searchParams.get('txnid'), 40);
        const receipt = verifyReceiptToken(url.searchParams.get('token'), config.signingSecret);
        if (receipt.txnid !== txnid) throw Object.assign(new Error('Transaction does not match receipt'), { statusCode: 400 });
        const result = classifyTransaction(await verifyWithPayU(txnid, config, fetchImpl), receipt);
        return sendJson(response, 200, { transactionId: txnid, product: receipt.product, amount: receipt.amount, ...result }, origin, config);
      }

      if (request.method === 'POST' && (url.pathname === '/api/payu/callback' || url.pathname === '/api/payu/webhook')) {
        const fields = await parseBody(request);
        if (!verifyResponseHash(fields, config.salt)) throw Object.assign(new Error('Invalid PayU response signature'), { statusCode: 400 });
        const receipt = verifyReceiptToken(fields.udf2, config.signingSecret);
        if (receipt.txnid !== fields.txnid || receipt.product !== fields.udf1 || Math.abs(Number(receipt.amount) - Number(fields.amount)) > 0.001) {
          throw Object.assign(new Error('PayU response does not match the order'), { statusCode: 400 });
        }
        const result = classifyTransaction(await verifyWithPayU(fields.txnid, config, fetchImpl), receipt);
        if (url.pathname.endsWith('/webhook')) return sendJson(response, 200, { accepted: true, status: result.status }, '', config);
        const hash = new URLSearchParams({ payment: result.status, txnid: fields.txnid, token: fields.udf2 }).toString();
        return redirect(response, `${config.siteUrl}/resume-builder.html#${hash}`);
      }

      return sendJson(response, 404, { error: 'Not found' }, origin, config);
    } catch (error) {
      const status = error.statusCode || (error instanceof SyntaxError ? 400 : 500);
      const message = status >= 500 ? 'Payment service is temporarily unavailable' : error.message;
      return sendJson(response, status, { error: message }, origin, config);
    }
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 10000);
  createServer(createApp()).listen(port, '0.0.0.0', () => {
    console.log(`RojgarNest payment service listening on port ${port}`);
  });
}
