import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { PRODUCTS, classifyTransaction, createReceiptToken, paymentRequestHash, verifyReceiptToken } from '../cloudflare-worker/src/index.js';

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
