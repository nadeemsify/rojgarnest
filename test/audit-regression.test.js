import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import {applyOfficialCorrections} from '../scraper/job-status.js';
import {tagItem} from '../scraper/tags.js';

test('SSC notice supersedes exchange metadata only for the exact departmental exam', () => {
  const item = {url:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_STENO-LDC_2026.pdf',qual:'Any Graduate'};
  const other = {...item,url:item.url.replace('2026','2025')};
  applyOfficialCorrections(other);
  assert.equal(other.qual,'Any Graduate');
  applyOfficialCorrections(item);
  assert.equal(item.date,'2026-11-17');
  assert.equal(item.lastDate,'2026-12-22');
  assert.deepEqual(tagItem(item),['ssc']);
  assert.match(item.qual,/Serving staff/);
});

test('Delhi excludes NCR-only posts, latest excludes unknown or future publication dates', () => {
  const src=readFileSync('site/app.js','utf8');
  const ctx={S:{st:'Delhi'},daysFrom:d=>d};
  vm.runInNewContext(src.slice(src.indexOf('const isNew ='),src.indexOf('const norm ='))+'\nthis.fresh=isNew;',ctx);
  assert.equal(ctx.inState({state:'Haryana',level:'private',location:'Gurgaon'}),false);
  assert.equal(ctx.inState({state:'UP',level:'central',title:'New Delhi Office'}),false);
  assert.equal(ctx.inState({states:['Delhi','UP'],level:'private'}),true);
  for(const [date,expected] of [[null,false],[1,false],[-2,true],[-10,false]]) assert.equal(ctx.fresh({kind:'job',date}),expected);
});

test('job navigation never substitutes a cached job or home for gone/offline pages',async()=>{
  let handler,result;
  const origin='https://www.rojgarnest.in';
  for(const status of [404,410,503,200]){
    const self={location:{origin},addEventListener(k,fn){if(k==='fetch')handler=fn;}};
    vm.runInNewContext(readFileSync('site/sw.js','utf8'),{self,URL,Response,fetch:async()=>{if(status===503)throw Error('offline');return new Response('live',{status});}});
    handler({request:{url:origin+'/jobs/old.html',mode:'navigate',method:'GET',headers:new Headers()},respondWith(p){result=p;}});
    assert.equal((await result).status,status);
  }
});

test('no qualification inferred from a private job title or industry',()=>{
  const item={kind:'job',title:'Software Developer',cat:'it',level:'private'};
  assert.ok(!tagItem(item).some(t=>['bca','grad','btech'].includes(t)));
  assert.ok(tagItem({...item,qual:'B.Tech'}).includes('btech'));
  assert.ok(!tagItem({...item,qual:'B.Tech'}).includes('bca'));
  assert.ok(!tagItem({...item,title:'Assistant Manager',cat:'sales'}).includes('grad'));
});
