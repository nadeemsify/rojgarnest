import {officialApplication} from '../scraper/seo.js';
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
  const code = read('job-details.js') + '\n' + section('const T =','const KINDS') +
    section('const t = k','// ---------------- Filtering') +
    section('function jobFacts','function portalCard') +
    section('function jobDetailTables','function openItem');
  return vm.runInNewContext(code + '\n({card,jobDetailTables,updateDetailTables})', {S:{lang},URL,DATA:{},TAGS:{qual:{}},STATES:{},location:{href:'https://www.rojgarnest.in/'}});
}

test('every published record renders a detail table in both languages and no external PDF iframe',()=>{
  const data=JSON.parse(read('data/jobs.json'));
  assert.doesNotMatch(script,/<iframe[^>]*src="\$\{esc\(safeUrl\(it.url/);
  for (const lang of ['en','hi']) {
    const {card,jobDetailTables,updateDetailTables}=renderer(lang);
    for (const i of data.items) {
      const item={...i,org:data.orgs[i.source]?.org,site:data.orgs[i.source]?.site};
      const html=card(item);
      const detail=i.kind==='job'?jobDetailTables(item,i.location||i.state):updateDetailTables(item);
      assert.match(detail,/<table class="adv-table">/,i.id);
      assert.doesNotMatch(html+detail,/Invalid Date|undefined|href="#"|₹,/,i.id);
      if(i.kind!=='job')continue;
      assert.equal((detail.match(/<h3>/g)||[]).length,5,i.id);
      assert.match(detail,/class="rn-post"/,i.id);
      assert.match(detail,/Age limit|आयु सीमा/,i.id);
      assert.match(detail,/Educational qualification|शैक्षणिक योग्यता/,i.id);
      assert.doesNotMatch(detail,/GST extra|Tax included|data-share|Report an error/i,i.id);
      assert.match(html,/class="notice-link"/,i.id);

      assert.doesNotMatch(html+detail,/href="(?:mailto:|[^"]*#how-to-apply)|>How to apply<\/a>/i,i.id);
      if (i.pdfInfo?.applyEmail) {
        assert.ok(detail.includes(i.pdfInfo.applyEmail),i.id);
        assert.doesNotMatch(html,/class="apply"/,i.id);
      }
    }
  }
});

test('result details never invent a publication date',()=>{
  const {updateDetailTables}=renderer('en');
  const item={kind:'result',level:'central',source:'aiims-bhopal',title:'Interview result',url:'https://aiimsbhopal.edu.in/Result_Medical_Physicist_NuclearMed_Radiotherapy.pdf',org:'AIIMS Bhopal'};
  assert.match(updateDetailTables(item),/<th>Published<\/th><td>-<\/td>/);
  assert.match(updateDetailTables({...item,date:'2026-12-17'}),/<th>Published<\/th><td>17 Dec 2026<\/td>/);
});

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
  assert.deepEqual(empty('.job-facts dd').map((_,el)=>empty(el).text()).get(),['-','-','-',lang==='hi'?'आधिकारिक सूचना के अनुसार':'As per official notification']);
  assert.doesNotMatch(empty('.card-foot').text(),/2026/);
  const full={...job,date:'2026-05-10',lastDate:'2026-06-20',pdfInfo:{age:'18–30',fees:{'General / UR':'₹500',OBC:'₹500',SC:'₹250',ST:'₹250'}}};
  const $=load(card(full));
  assert.equal($('.fee-line').length,2);
  const unconfirmed={...full,pdfInfo:{...full.pdfInfo,feeNote:'GST extra'}};
  const output=card(unconfirmed)+jobDetailTables(unconfirmed,'Delhi');
  assert.doesNotMatch(output,/GST|₹500|₹250/);
  assert.match(output,/As per official notification|आधिकारिक सूचना के अनुसार/);
  for(const value of ['18–30','General / UR','OBC','SC','ST','₹500','₹250','2026']){
    assert.ok($('.job-facts').text().includes(value),value);
    assert.ok(jobDetailTables(full,'Delhi').includes(value),value);
  }
});

test('Railway Board dated vacancy rows are distinct from circular updates',async()=>{
  const {railwayVacancy}=await import('../scraper/parse.js');
  const data=JSON.parse(read('data/jobs.json'));
  const row={isPdf:true,date:'2026-12-08',lastDate:'2027-01-06',title:'IRCTC Deputation Asstt. Manager(E2)/Manager(E3) 02 08.12.2026 06.01.2027',url:'https://rb.indianrailways.gov.in/uploads/directorate/irpersonel/Vacancy_Circular/2026/Vacancy%20notice%20No.%20DEP%20-%2024-2026%20(2).pdf'};
  assert.deepEqual(railwayVacancy(row),{kind:'job',vacancies:2});
  for(const prefix of ['Corrigendum ','Hindi Version ','Result ','Extension '])assert.equal(railwayVacancy({...row,title:prefix+row.title}),null);
  assert.equal(railwayVacancy({...row,lastDate:null}),null);
  assert.equal(railwayVacancy({...row,url:'https://example.org/a.pdf'}),null);
  assert.equal(extractInfo('Applications invited on deputation basis').deputation,true);
  assert.equal(extractInfo('Applicants already on deputation are ineligible').deputation,undefined);
  const dep=read('naukri/deputation-jobs.html');
  for(const item of data.items.filter(i=>i.kind==='job' && i.tags?.includes('deputation'))){
    assert.notEqual(item.level,'private');
    assert.ok(item.pdfInfo?.deputation);
    assert.ok(dep.includes(item.id+'.html'));
  }
});

test('only final fees or the notice fallback appear in the vacancy template',()=>{
  const {jobDetailTables}=renderer('en');
  const item={kind:'job',level:'central',source:'Commission',title:'Recruitment',url:'https://example.org/job'};
  const html=jobDetailTables({...item,pdfInfo:{fees:{UR:'₹708',SC:'Exempt / Nil'},feeNote:'Tax included. Bank charges extra'}},'-');
  assert.match(html,/₹708/);
  assert.match(html,/₹0/);
  assert.doesNotMatch(html,/Tax included|Bank charges|GST/i);
  assert.match(jobDetailTables(item,'-'),/As per official notification/);
});

test('all vacancy pages have a notice and a real application route or instructions',()=>{
  const data=JSON.parse(read('data/jobs.json'));
  for(const i of data.items.filter(i=>i.kind==='job')){
    const page=read('jobs/'+i.id+'.html');
    const links=page.match(/<div class="rn-links">(.+?)<\/div>/)?.[1]||'';
    const route=i.pdfInfo?.formPage || officialApplication(i,data.orgs[i.source]?.site||i.apply||i.url);
    assert.equal((links.match(/<a /g)||[]).length,route && i.pdfInfo?.mode!=='email'?2:1,i.id);
    assert.doesNotMatch(page,/href="(?:mailto:|[^"]*#how-to-apply)/i,i.id);
    assert.match(links,/href="https:\/\//,i.id);
    assert.match(page,/id="how-to-apply"/,i.id);
    if(i.pdfInfo?.applyEmail)assert.ok(page.includes(i.pdfInfo.applyEmail),i.id);
    if(i.pdfInfo?.formPage)assert.ok(links.includes('#page='+i.pdfInfo.formPage));
  }
});

test('submission routes require unambiguous instructions and a real form page',()=>{
  const email='Submit your application by email to jobs@example.org';
  assert.equal(extractInfo(email).applyEmail,'jobs@example.org');
  for(const text of ['Contact jobs@example.org','Do not '+email,email+' or other@example.org','Apply online. '+email])
    assert.equal(extractInfo(text).applyEmail,undefined);
  const page='\fAnnexure - A Application form Name of the candidate Date of birth';
  assert.equal(extractInfo('Send by speed post.'+page).formPage,2);
  assert.equal(extractInfo('Send by speed post.'+page+page).formPage,undefined);
  assert.equal(extractInfo('Apply online.'+page).formPage,undefined);
});

test('CV delivery is informational and enquiry contacts are excluded',()=>{
  for (const text of ['Share the detailed CV on jobs@example.org','Send your resume to jobs@example.org','Please submit your application via email to: jobs@example.org Tel: 01 jobs@example.org'])
    assert.equal(extractInfo(text).applyEmail,'jobs@example.org');
  for (const text of ['For queries send CV to contact@example.org','Do not share the detailed CV on jobs@example.org','Applications received through email shall not be considered. Email: contact@example.org'])
    assert.equal(extractInfo(text).applyEmail,undefined);
});
