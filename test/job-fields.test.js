import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../site/job-fields.js';
import { extractInfo } from '../scraper/pdfinfo.js';
import { classify, findDate } from '../scraper/parse.js';
const f = globalThis.RnJobFields;

test('source role names survive cleanup and project contacts never become posts', () => {
  const cases = [
    ['Software Development Manager, Builder Foundations GRID', 'Software Development Manager, Builder Foundations GRID'],
    ['Senior Research Fellow (SRF) in Chemical Engineering', 'Senior Research Fellow (SRF) in Chemical Engineering'],
    ['Advertisement for the Junior Research Fellow position in the Dept. of Chemical Engineering, PI: Dr. Neelkanth Nirmalkar', 'Junior Research Fellow'],
    ['Advertisement for the Junior Research Fellow position in the ANRF-ARG funded project, PI: Dr. Manish Kumar', 'Junior Research Fellow'],
    ['Special Drive For Assistant Professor Special Drive advertisement no. IITD/EST-1/01/2027. Opening date is 01.01.2027', 'Assistant Professor'],
    ['Applications for the post of Junior Research Fellow(JRF) in the Department of Civil Engineering, January 07, 2027', 'Junior Research Fellow(JRF)'],
    ['Recruitment for the post of Director (Projects) on Contract / Deputation basis ; Last date is 08.01.2027', 'Director (Projects)'],
  ];
  for (const [raw, expected] of cases) assert.equal(f.title(raw, 'ENGINEERING, Hour, Date of Birth'), expected);
});

test('PDF tables reject form labels, disciplines, people and numbered instructions', () => {
  for (const s of ['Hour', 'ENGINEERING', 'Number of Positions', 'Date of Birth', 'Mobile Number', 'Copy of Community Certificate', 'Dr. Manish Kumar', 'Project Research Scientist with further extension subject to performance']) assert.equal(f.postName(s), '', s);
  const info = extractInfo(`General instructions\n1. Hour  (30)\n2. Date of Birth  (18)\n3. Copy of Community Certificate  (5)\nName of Post: Junior Research Fellow\nEssential Qualification:\nM.Sc. in Chemistry from a recognized university.\nApplication Fee: Rs. 200/-\nSC/ST candidates: Exempt\nSalary: Rs. 37,000 per month\nLast date: 15.02.2027`);
  assert.equal(info.postName, 'Junior Research Fellow');
  assert.equal(info.lastDate, '2027-02-15');
  assert.match(info.qual, /^M\.Sc/);
  assert.doesNotMatch(info.qual, /Application Fee|Salary/);
  assert.doesNotMatch(JSON.stringify(info.postDetails || []), /Hour|Date of Birth|Certificate/);
});

test('qualifications require actual education and do not retain administrative paragraphs', () => {
  assert.equal(f.qualification('And age will be reckoned as on January 01, 2027. Basic qualification and experience for the posts are given below'), '');
  assert.equal(f.qualification('(EQs)/ Experience/ Category, etc. as indicated in this Notice. Candidature will be cancelled.'), '');
  assert.equal(f.qualification('Name, address and proof of degree certificate must be enclosed.'), '');
  assert.equal(f.qualification('Essential Requirements: JRF: B.E./B.Tech in Electrical Engineering. Application Fee: Rs. 500'), 'B.E./B.Tech in Electrical Engineering');
  assert.match(f.qualification('MBBS Degree from a recognized University. Candidates must produce their documents.'), /^MBBS Degree/);
});

test('fees, salary, dates, counts and modes reject malformed or cross-field values', () => {
  assert.equal(f.fee('₹,'), '');
  assert.equal(f.fee('₹ 500 for UR; ₹ 250 for SC/ST + GST'), '₹ 500 for UR; ₹ 250 for SC/ST + GST');
  assert.equal(f.pay('Application fee: Rs. 1500'), '');
  assert.equal(f.date('2027-02-31'), '');
  assert.equal(findDate('31/02/2027'), null);
  const clean = f.sanitize({ title: 'Assistant', vacancies: '30 minutes', minAge: 150, lastDate: '2027-02-31', pdfInfo: { mode: 'Online', postName: 'Hour, Hour', qual: 'Candidature cancelled', fees: { SC: '₹,' } } });
  assert.equal(clean.vacancies, undefined);
  assert.equal(clean.minAge, undefined);
  assert.equal(clean.lastDate, '');
  assert.equal(clean.pdfInfo.mode, 'online');
  assert.equal(clean.pdfInfo.postName, undefined);
  assert.equal(clean.pdfInfo.fees, undefined);
});

test('fraud alerts and recruitment rules are notices, not vacancies', () => {
  assert.equal(classify('1 31/12/2026 Notice Notice : Notification for Fake & Fraudulent Advertisement (Size : 49.5 KB, Language: English)'), 'notice');
  assert.equal(classify('Recruitment rules for teacher appointment'), 'notice');
  assert.equal(classify('Applications invited for Junior Research Fellow'), 'job');
});

test('all saved records are safe to sanitize repeatedly without changing identity or links', () => {
  const data = JSON.parse(fs.readFileSync(new URL('../site/data/jobs.json', import.meta.url)));
  for (const item of data.items) {
    const clean = f.sanitize(item);
    assert.equal(clean.id, item.id);
    assert.equal(clean.url, item.url);
    assert.equal(clean.apply, item.apply);
    assert.deepEqual(f.sanitize(clean), clean, item.id);
    for (const field of ['date', 'lastDate']) if (clean[field]) assert.equal(f.date(clean[field]), clean[field], item.id);
    for (const d of clean.pdfInfo?.postDetails || []) assert.ok(f.postName(d.name), item.id);
  }
});
