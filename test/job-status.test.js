import assert from 'node:assert/strict';
import test from 'node:test';
import {detailStatus, publicationIssue, verifyDetails, inspectLink, reviewedRecords, hasOpeningEvidence} from '../scraper/job-status.js';

const url = 'https://jobs.mahindracareers.com/job/Chennai-Senior-Engineer-Chen/1412723100/';
const title = 'Senior Engineer';
test('undated generic lists and synthetic recruitment anchors cannot count as vacancies',()=>{
  const job={kind:'job',level:'private',url};
  assert.equal(hasOpeningEvidence(job,{type:'html'}),false);
  assert.equal(hasOpeningEvidence(job,{type:'successFactors'}),true);
  assert.equal(hasOpeningEvidence({...job,url:url+'#recruitment-3',lastDate:'2027-01-01'},{type:'html'}),false);
});
const body = '<h1>Senior Engineer</h1><div class="jobdescription">Engineering</div><a>Apply now</a>';
test('publish only working destinations and keep undated public notices outside vacancies', async () => {
  assert.equal(await inspectLink(url,async()=>new Response('Sorry, this job has been filled.')), 'closed');
  assert.equal(await inspectLink(url+'.pdf',async()=>new Response('<html>Access denied</html>')), 'closed');
  assert.equal(await inspectLink(url,async()=>new Response('%PDF-1.7')), 'pdf');
  assert.equal(await inspectLink(url,async()=>new Response(null,{status:302,headers:{location:'/'}})), 'redirected');
  const job={title,url,kind:'job',apply:url+'/apply',lastDate:'2026-12-31'};
  const rows=reviewedRecords([job,{...job,url:url+'invalid'},{...job,lastDate:null}],new Map(),new Map([[url,'html']]),'2026-12-16');
  assert.deepEqual(rows.map(i=>i.kind),['job','notice']);
  assert.ok(rows.every(i=>!i.apply));
});
test('only extract clear employer-supplied conditions',()=>{
  const row={};
  detailStatus(body.replace('Engineering','<h2>Qualifications</h2><p>Engineering degree</p><h2>Experience</h2><p>2 years</p>'),url,url,title,row);
  assert.deepEqual(row,{qual:'Engineering degree',exp:'2 years'});
});
test('preserve labelled age ranges and reject eligibility guesses from boilerplate',()=>{
  const row={};
  detailStatus(body.replace('Engineering','<b>Age limit</b>18 to 28 years<br>Education Requirement<br>Any Graduation (MBA preferred)<br>Experience: 3-5 Years'),url,url,title,row);
  assert.deepEqual(row,{minAge:18,maxAge:28,qual:'Any Graduation (MBA preferred)',exp:'3-5 Years'});
  const unlabeled={};
  detailStatus(body.replace('Engineering','We hire without regard to age. Our business has 20 years of experience.'),url,url,title,unlabeled);
  assert.deepEqual(unlabeled,{});
});
test('a filled HTTP 200 vacancy and generic redirected job search both fail closed', () => {
  assert.equal(detailStatus(body, url, url, title), 'active');
  assert.equal(detailStatus(body+'<script type="application/ld+json">{"@type":"JobPosting","validThrough":"2020-02-01"}</script>',url,url,title),'closed');
  assert.equal(detailStatus(body + '<p>This position has been filled.</p>', url, url, title), 'closed');
  assert.equal(detailStatus(body, url, new URL('/search/',url).href, title), 'redirected');
  assert.equal(detailStatus(body.replace('Apply now',''), url, url, title), 'no-application');
  assert.equal(detailStatus(body, url, url, 'Other role'), 'unmatched');
});
test('unreachable details cannot be republished as active jobs', async () => {
  const results = await verifyDetails([{url, title}], {url}, async () => {throw new Error('offline')});
  assert.equal(results[0].status, 'unreachable');
});
test('retire expired, absent, failed and stale vacancies while keeping the closing day inclusive', () => {
  const today = '2026-12-16';
  const item = {kind:'job',title,url,lastSeen:today,lastDate:today};
  const ok = {ok:true,count:1};
  assert.equal(publicationIssue(item,ok,today),'');
  assert.equal(publicationIssue({...item,lastDate:'2026-12-15'},ok,today),'expired');
  assert.equal(publicationIssue({...item,lastDate:null,lastSeen:'2026-12-15'},ok,today),'unconfirmed-source');
  for (const bad of [undefined,{ok:false},{ok:true,count:0}]) assert.equal(publicationIssue(item,bad,today),'unconfirmed-source');
  assert.equal(publicationIssue({...item,kind:'result'},undefined,today),'');
});

test('private listings without deadlines age out, including undated feeds',()=>{
  const today='2026-12-17',source={ok:true,count:1};
  const i={kind:'job',level:'private',url,title,lastSeen:today,firstSeen:'2026-11-17'};
  assert.equal(publicationIssue(i,source,today),'');
  assert.equal(publicationIssue({...i,date:'2026-11-16'},source,today),'stale');
  assert.equal(publicationIssue({...i,firstSeen:'2026-11-16'},source,today),'stale');
  assert.equal(publicationIssue({...i,date:'2026-11-16',lastDate:today},source,today),'');
});

test('employer posting date uses labeled US or UK fields, never the footer',()=>{
  const parse=markup=>{
    const row={};
    assert.equal(detailStatus('<h1>'+title+'</h1><div class="jobdescription">Design</div>'+markup+'<button>Apply now</button>',url,url,title,row),'active');
    return row.date;
  };
  assert.equal(parse('<span class="joblayouttoken-label">Posting Start Date:</span><span lang="en-US">11/28/26</span>'),'2026-11-28');
  assert.equal(parse('<span data-careersite-propertyid="date">17 Dec 2026</span>'),'2026-12-17');
  assert.equal(parse('<footer>17 Dec 2026</footer>'),undefined);
});
