import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import test from 'node:test';
import {
  PRODUCTS,
  classifyTransaction,
  createApp,
  createReceiptToken,
  paymentRequestHash,
  responseHash,
  verificationHash,
  verifyReceiptToken,
  verifyResponseHash
} from '../payment-api/server.js';

test('PayU payment request and response hashes follow the documented field order', () => {
  const fields = {
    key: 'merchant-key', txnid: 'RN123', amount: '499.00', productinfo: 'RojgarNest ATS Resume',
    firstname: 'Aarav', email: 'aarav@example.com', udf1: 'ats', udf2: 'receipt',
    udf3: '', udf4: '', udf5: '', status: 'success'
  };
  assert.equal(paymentRequestHash(fields, 'salt').length, 128);
  fields.hash = responseHash(fields, 'salt');
  assert.equal(verifyResponseHash(fields, 'salt'), true);
  fields.amount = '1.00';
  assert.equal(verifyResponseHash(fields, 'salt'), false);
  assert.equal(verificationHash('merchant-key', 'RN123', 'salt').length, 128);
});

test('signed receipt cannot be changed, reused for another price or used after expiry', () => {
  const now = Date.now();
  const payload = { txnid: 'RN123', product: 'ats', amount: PRODUCTS.ats.amount, exp: now + 10_000 };
  const token = createReceiptToken(payload, 'signing-secret');
  assert.deepEqual(verifyReceiptToken(token, 'signing-secret', now), payload);
  assert.throws(() => verifyReceiptToken(`${token}x`, 'signing-secret', now), /Invalid/);
  assert.throws(() => verifyReceiptToken(token, 'wrong-secret', now), /Invalid/);
  assert.throws(() => verifyReceiptToken(token, 'signing-secret', now + 20_000), /expired/);
});

test('only captured transaction with exact amount is successful', () => {
  const receipt = { amount: '499.00' };
  assert.equal(classifyTransaction({ status: 'success', unmappedstatus: 'captured', amt: '499.00' }, receipt).status, 'success');
  assert.equal(classifyTransaction({ status: 'success', unmappedstatus: 'captured', amt: '299.00' }, receipt).status, 'invalid');
  assert.equal(classifyTransaction({ status: 'failure', unmappedstatus: 'failed', amt: '499.00' }, receipt).status, 'failed');
  assert.equal(classifyTransaction({ status: 'pending', unmappedstatus: 'in progress', amt: '499.00' }, receipt).status, 'pending');
});

test('order endpoint fixes server-side price and never exposes PayU salt', async t => {
  const env = {
    PAYU_ENV: 'test', PAYU_MERCHANT_KEY: 'test-key', PAYU_MERCHANT_SALT: 'test-salt',
    PAYMENT_SIGNING_SECRET: 'test-signing-secret', PUBLIC_API_URL: 'http://127.0.0.1',
    PUBLIC_SITE_URL: 'http://127.0.0.1:8765', CORS_ORIGINS: 'http://127.0.0.1:8765'
  };
  const server = createServer(createApp({ env }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/payu/order`, {
    method: 'POST', headers: { Origin: 'http://127.0.0.1:8765', 'Content-Type': 'application/json' },
    body: JSON.stringify({ product: 'ats', amount: '1.00', firstname: 'Test User', email: 'test@example.com', phone: '9999999999' })
  });
  const order = await response.json();
  assert.equal(response.status, 200);
  assert.equal(order.fields.amount, '499.00');
  assert.equal(order.endpoint, 'https://test.payu.in/_payment');
  assert.equal(order.fields.hash.length, 128);
  assert.doesNotMatch(JSON.stringify(order), /test-salt/);
});

test('status endpoint unlocks only after PayU returns captured exact-amount transaction', async t => {
  const env = {
    PAYU_ENV: 'test', PAYU_MERCHANT_KEY: 'test-key', PAYU_MERCHANT_SALT: 'test-salt',
    PAYMENT_SIGNING_SECRET: 'test-signing-secret', PUBLIC_API_URL: 'http://127.0.0.1',
    PUBLIC_SITE_URL: 'http://127.0.0.1:8765', CORS_ORIGINS: 'http://127.0.0.1:8765'
  };
  let verifiedTxn = '';
  const fetchImpl = async (_url, options) => {
    const form = new URLSearchParams(options.body);
    verifiedTxn = form.get('var1');
    return new Response(JSON.stringify({ transaction_details: {
      [verifiedTxn]: { status: 'success', unmappedstatus: 'captured', amt: '299.00', mihpayid: 'PAYU123', bank_ref_num: 'BANK123' }
    } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const server = createServer(createApp({ env, fetchImpl }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const { port } = server.address();
  const orderResponse = await fetch(`http://127.0.0.1:${port}/api/payu/order`, {
    method: 'POST', headers: { Origin: 'http://127.0.0.1:8765', 'Content-Type': 'application/json' },
    body: JSON.stringify({ product: 'pro', firstname: 'Test User', email: 'test@example.com', phone: '9999999999' })
  });
  const order = await orderResponse.json();
  const statusResponse = await fetch(`http://127.0.0.1:${port}/api/payu/status?txnid=${order.transactionId}&token=${encodeURIComponent(order.receiptToken)}`, {
    headers: { Origin: 'http://127.0.0.1:8765' }
  });
  const result = await statusResponse.json();
  assert.equal(statusResponse.status, 200);
  assert.equal(verifiedTxn, order.transactionId);
  assert.equal(result.status, 'success');
  assert.equal(result.amount, '299.00');
  assert.equal(result.payuId, 'PAYU123');
  assert.equal(result.bankReference, 'BANK123');
});
