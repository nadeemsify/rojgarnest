import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {load} from 'cheerio';
import {extractInfo} from '../scraper/pdfinfo.js';

const read = name => fs.readFileSync(new URL('../site/' + name, import.meta.url),'utf8');
const script = read('app.js');
const section = (start,end) => script.slice(script.indexOf(start),script.indexOf(end,script.indexOf(start)));
function renderer(lang) {
  const code = section('const T =','const KINDS') +
    section('const t = k','// ---------------- Filtering') +
    section('function jobFacts','function portalCard') +
    section('function jobDetailTables','function openItem');
  return vm.runInNewContext(code + '\n({card,jobDetailTables})', {S:{lang},URL,DATA:{},TAGS:{qual:{}},STATES:{}});
}

test('a bond, salary, or malformed currency never becomes a fee',()=>{
  for(const text of ['UR Rs. 4,00,000 OBC SC ST','Salary OBC Rs. 2000','Application fee: SC ₹,','Application fee: see portal\nService bond UR Rs 5000']){
    assert.equal(extractInfo(text).fees,undefined);
  }
  assert.deepEqual(extractInfo('Application Fee: UR/OBC/EWS Rs. 500/-; SC/ST Nil').fees,
    {'General / UR':'₹ 500',OBC:'₹ 500',EWS:'₹ 500',SC:'Exempt / Nil',ST:'Exempt / Nil'});
});

for(const lang of ['hi','en']) test('card and detail display labelled dates, fees and age in '+lang,()=>{
  const {card,jobDetailTables}=renderer(lang);
  const job={id:'test',kind:'job',level:'central',source:'Example',title:'Research',url:'https://example.org/post',firstSeen:'2026-01-01'};
  const empty=load(card(job));
  assert.deepEqual(empty('.job-facts dd').map((_,el)=>empty(el).text()).get(),['-','-','-','-']);
  assert.doesNotMatch(empty('.card-foot').text(),/2026/);
  const full={...job,date:'2026-05-10',lastDate:'2026-06-20',pdfInfo:{age:'18–30',feeNote:'GST extra',fees:{'General / UR':'₹500',OBC:'₹500',SC:'₹250',ST:'₹250'}}};
  const $=load(card(full));
  assert.equal($('.fee-line').length,2);
  for(const value of ['18–30','General / UR','OBC','SC','ST','₹500','₹250','GST extra','2026']){
    assert.ok($('.job-facts').text().includes(value),value);
    assert.ok(jobDetailTables(full,'Delhi').includes(value),value);
  }
});
