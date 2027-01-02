import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const script = fs.readFileSync(new URL('../site/abroad-jobs/js/counter.js', import.meta.url), 'utf8');
const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
function harness({ seen = false, failed = false } = {}) {
 const targets = [{ hidden: true, textContent: '' }], requests = [], storage = new Map([['rn_visit_day', today]]);
 if (seen) storage.set('ga_visit_day', today);
 let run;
 const context = { Date, AbortSignal: { timeout() {} }, document: { readyState: 'loading', querySelectorAll() { return targets; } }, window: { addEventListener(event, callback) { run = callback; } }, localStorage: { getItem(key) { return storage.get(key); }, setItem(key, value) { storage.set(key, value); } }, fetch: async url => { requests.push(url); return { ok: !failed, json: async () => ({ value: url.endsWith('/total') ? 301 : 12 }) }; } };
 vm.runInNewContext(script, context);
 return { run: () => run(), targets, requests, storage };
}
test('international counter uses its own namespace and daily marker without merging main-site traffic', async () => {
 const h = harness(); await h.run();
 assert.equal(h.requests.length, 2);
 assert.ok(h.requests.every(url => url.includes('/hit/rojgarnest-abroad-jobs/')));
 assert.equal(h.storage.get('ga_visit_day'), today);
 assert.match(h.targets[0].textContent, /International visits.*Today: 12.*Total tracked: 301/);
 assert.doesNotMatch(h.targets[0].textContent, /5,301/);
 const returning = harness({ seen: true }); await returning.run();
 assert.ok(returning.requests.every(url => url.includes('/get/rojgarnest-abroad-jobs/')));
});
test('counter outages show unavailable without inventing zero visitors or marking a failed visit as counted', async () => {
 const h = harness({ failed: true }); await h.run();
 assert.equal(h.targets[0].textContent, 'Visit count unavailable');
 assert.equal(h.targets[0].hidden, false);
 assert.equal(h.storage.has('ga_visit_day'), false);
});
