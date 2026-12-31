import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { extractInfo } from '../scraper/pdfinfo.js';
const read = file => fs.readFileSync(new URL(`./fixtures/official-pdfs/${file}.txt`, import.meta.url), 'utf8');

test('real IIT Delhi PDF: education and both gender age limits are retained', () => {
  const p = extractInfo(read('iit-delhi-assistant-professor'));
  assert.match(p.qual, /^Ph\.D\., with first class/);
  assert.doesNotMatch(p.qual, /Defense must|must be submitted|age will be reckoned/);
  assert.equal(p.age, 'Male: ≤ 35; Female: ≤ 38');
  assert.equal(p.mode, 'online');
});
test('real IIT Ropar notification: email application is not an offline interview', () => {
  const p = extractInfo(read('iit-ropar-jrf-email'));
  assert.match(p.qual, /^M\.Sc\.\/M\.Tech\.\/B\.Tech\.\/B\.E\./);
  assert.doesNotMatch(p.qual, /Job Responsibilities|Neelkanth|CV\/resume/);
  assert.equal(p.mode, 'email');
});
test('real IIT Ropar notification: online form wins over online/offline interview text', () => {
  const p = extractInfo(read('iit-ropar-jrf-form'));
  assert.match(p.qual, /^Postgraduate degree/);
  assert.match(p.qual, /Undergraduate degree/);
  assert.match(p.qual, /completed their UG from an IIT\/IIIT\/NIT/);
  assert.doesNotMatch(p.qual, /Application Deadline|Shortlisted|online\/offline/);
  assert.equal(p.mode, 'online');
});
test('real BECIL notification: table posts and fee exemptions are separate from instructions', () => {
  const p = extractInfo(read('becil-574'));
  assert.equal(p.postDetails.length, 2);
  assert.equal(p.postDetails[0].name, 'Social Media Manager & Content Writer');
  assert.equal(p.postDetails[1].name, 'Graphic Designer & Video Editor');
  assert.match(p.qual, /^Master’s degree/);
  assert.equal(p.fees.SC, 'Exempt / Nil');
  assert.equal(p.fees['All other categories'], '₹ 295');
  assert.equal(p.mode, 'online');
});
