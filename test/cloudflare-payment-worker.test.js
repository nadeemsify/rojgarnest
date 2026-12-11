import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { PRODUCTS, callbackReceipt, createUnlockToken, verifyUnlockToken, classifyTransaction, createReceiptToken, paymentRequestHash, responseHash, restorePurchase, verifyReceiptToken } from '../cloudflare-worker/src/index.js';

const env = {
  PAYU_ENV: 'test', PAYU_MERCHANT_KEY: 'merchant-key', PAYU_MERCHANT_SALT: 'merchant-salt',
  PAYMENT_SIGNING_SECRET: 'a-long-test-signing-secret', PUBLIC_SITE_URL: 'https://www.rojgarnest.in',
  CORS_ORIGINS: 'https://www.rojgarnest.in'
};

test('Cloudflare payment Worker health endpoint identifies the no-sleep runtime', async () => {
  const response = await worker.fetch(new Request('https://payments.example/health'), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, service: 'rojgarnest-payments', runtime: 'cloudflare-worker' });
});

test('payment receipt is signed, product-bound and expires', async () => {
  const payload = { txnid: 'RNTEST123', product: 'ats', amount: PRODUCTS.ats.amount, exp: Date.now() + 60_000 };
  const token = await createReceiptToken(payload, env.PAYMENT_SIGNING_SECRET);
  assert.deepEqual(await verifyReceiptToken(token, env.PAYMENT_SIGNING_SECRET), payload);
  await assert.rejects(() => verifyReceiptToken(`${token}x`, env.PAYMENT_SIGNING_SECRET), /Invalid payment receipt/);
});

test('order endpoint enforces origin, fixed server price and PayU hash', async () => {
  const request = new Request('https://payments.example/api/payu/order', {
    method: 'POST', headers: { Origin: 'https://www.rojgarnest.in', 'Content-Type': 'application/json' },
    body: JSON.stringify({ product: 'pro', firstname: 'Test User', email: 'test@example.com', phone: '9876543210', amount: '1.00' })
  });
  const response = await worker.fetch(request, env), order = await response.json();
  assert.equal(response.status, 200);
  assert.equal(order.fields.amount, '299.00');
  assert.equal(order.endpoint, 'https://test.payu.in/_payment');
  assert.equal(order.fields.hash, await paymentRequestHash(order.fields, env.PAYU_MERCHANT_SALT));
  assert.ok(order.receiptToken && order.transactionId);
});

test('payment classification requires captured status and exact amount', () => {
  const receipt = { amount: '399.00' };
  assert.equal(classifyTransaction({ status: 'success', unmappedstatus: 'captured', amt: '399.00' }, receipt).status, 'success');
  assert.equal(classifyTransaction({ status: 'success', unmappedstatus: 'captured', amt: '299.00' }, receipt).status, 'invalid');
  assert.equal(classifyTransaction({ status: 'failure', amt: '399.00' }, receipt).status, 'failed');
});

const cfg = { signingSecret: env.PAYMENT_SIGNING_SECRET };

test('signed PayU callback returns the customer with a fresh receipt (works across tabs and UPI apps)', async () => {
  const fields = { key: 'merchant-key', txnid: 'RNcallback12345', amount: '299.00', productinfo: 'RojgarNest Professional Resume', firstname: 'A', email: 'a@example.com', udf1: 'pro', status: 'success' };
  fields.hash = await responseHash(fields, env.PAYU_MERCHANT_SALT);
  const response = await worker.fetch(new Request('https://payments.example/api/payu/callback', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(fields) }), env);
  assert.equal(response.status, 303);
  const hash = new URLSearchParams(new URL(response.headers.get('location')).hash.slice(1));
  assert.equal(hash.get('txnid'), 'RNcallback12345');
  const receipt = await verifyReceiptToken(hash.get('token'), env.PAYMENT_SIGNING_SECRET);
  assert.equal(receipt.product, 'pro');
  assert.equal(receipt.amount, '299.00');
});

test('tampered callback never strands the customer and never issues a receipt', async () => {
  const body = new URLSearchParams({ txnid: 'RNtampered12345', amount: '1.00', udf1: 'ats', status: 'success', hash: 'bad' });
  const response = await worker.fetch(new Request('https://payments.example/api/payu/callback', { method: 'POST', body }), env);
  assert.equal(response.status, 303);
  const hash = new URLSearchParams(new URL(response.headers.get('location')).hash.slice(1));
  assert.equal(hash.get('token'), null);
  const webhook = await worker.fetch(new Request('https://payments.example/api/payu/webhook', { method: 'POST', body }), env);
  assert.equal(webhook.status, 400);
});

test('callback receipt refuses a wrong amount for the product', async () => {
  assert.equal((await callbackReceipt({ txnid: 'RNx1234567', udf1: 'ats', amount: '1.00' }, cfg)).token, undefined);
});

test('restore unlocks only a PayU-confirmed payment with matching email and exact price', async () => {
  const paid = { status: 'success', unmappedstatus: 'captured', amt: '499.00', email: 'Buyer@Example.com', udf1: 'ats', mihpayid: '1' };
  const ok = await restorePurchase({ txnid: 'RNrestore12345', email: 'buyer@example.com' }, cfg, async () => paid);
  assert.equal(ok.status, 'success');
  assert.equal(ok.product, 'ats');
  await assert.rejects(() => restorePurchase({ txnid: 'RNrestore12345', email: 'other@example.com' }, cfg, async () => paid), /No successful payment/);
  await assert.rejects(() => restorePurchase({ txnid: 'RNrestore12345', email: 'buyer@example.com' }, cfg, async () => ({ ...paid, amt: '1.00' })), /amount/);
  await assert.rejects(() => restorePurchase({ txnid: 'RNrestore12345', email: 'buyer@example.com' }, cfg, async () => ({ ...paid, status: 'failure', unmappedstatus: 'failed' })), /failed/);
  await assert.rejects(() => restorePurchase({ txnid: 'RNrestore12345', email: 'buyer@example.com' }, cfg, async () => null), /No successful payment/);
  await assert.rejects(() => restorePurchase({ txnid: 'not-a-txn', email: 'buyer@example.com' }, cfg, async () => paid), /No successful payment/);
});

test('unlock proof is signed by the server and cannot be faked or swapped with an order receipt', async () => {
  const unlock = await createUnlockToken({ txnid: 'RNunlock12345', product: 'intl' }, env.PAYMENT_SIGNING_SECRET);
  assert.equal((await verifyUnlockToken(unlock, env.PAYMENT_SIGNING_SECRET)).product, 'intl');
  const receipt = await createReceiptToken({ txnid: 'RNorder12345', product: 'intl', amount: PRODUCTS.intl.amount, exp: Date.now() + 60_000 }, env.PAYMENT_SIGNING_SECRET);
  await assert.rejects(() => verifyUnlockToken(receipt, env.PAYMENT_SIGNING_SECRET), /Invalid/);
  const forged = Buffer.from(JSON.stringify({ kind: 'unlock', txnid: 'RNx12345678', product: 'ats', amount: '499.00', exp: Date.now() + 1e9 })).toString('base64url') + '.fake';
  await assert.rejects(() => verifyUnlockToken(forged, env.PAYMENT_SIGNING_SECRET), /Invalid/);
  await assert.rejects(() => verifyUnlockToken('not-a-token', env.PAYMENT_SIGNING_SECRET), /Invalid/);
  const verify = async token => (await worker.fetch(new Request(`https://payments.example/api/unlock/verify?token=${encodeURIComponent(token)}`, { headers: { Origin: 'https://www.rojgarnest.in' } }), env)).json();
  assert.deepEqual(await verify(unlock), { ok: true, product: 'intl', transactionId: 'RNunlock12345' });
  assert.deepEqual(await verify(forged), { ok: false });
  assert.deepEqual(await verify(receipt), { ok: false });
});

test('status endpoint refuses an unlock token used as an order receipt', async () => {
  const unlock = await createUnlockToken({ txnid: 'RNunlock12345', product: 'pro' }, env.PAYMENT_SIGNING_SECRET);
  const response = await worker.fetch(new Request(`https://payments.example/api/payu/status?txnid=RNunlock12345&token=${encodeURIComponent(unlock)}`, { headers: { Origin: 'https://www.rojgarnest.in' } }), env);
  assert.equal(response.status, 400);
});

test('restore returns a signed unlock proof', async () => {
  const paid = { status: 'success', unmappedstatus: 'captured', amt: '299.00', email: 'b@example.com', udf1: 'pro' };
  const ok = await restorePurchase({ txnid: 'RNrestore12345', email: 'b@example.com' }, cfg, async () => paid);
  assert.equal((await verifyUnlockToken(ok.unlockToken, env.PAYMENT_SIGNING_SECRET)).product, 'pro');
});
