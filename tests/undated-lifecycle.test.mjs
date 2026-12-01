import test from 'node:test';
import assert from 'node:assert/strict';
import {query,beijingDay,withinUndatedRetention,prunePublicData,restorePublicCache,storePublicCache,PUBLIC_CACHE_KEY} from '../search.mjs';
const day='2026-12-01';
function data(expiry='2026-12-01'){
 const s={id:'a',website:'example.gov.cn',levels:['jiangsu'],sectors:['industry'],checks:[{date:day,status:'ok'}]};
 const n={id:'u',title:'生命周期测试政策',publisher:'测试部门',url:'https://example.gov.cn/policy.html',level:'jiangsu',sector:'industry',type:'policy',source_ids:['a'],public_date:null,public_at:null,issue_date:null,deadlines:[]};
 return {schema_version:3,last_success_at:'2026-11-30T18:40:00+08:00',sources:[s],announcements:[],undated_announcements:[n],undated_expiry:{u:expiry}};
}
const filter={start:day,end:day,retention_day:day};
function memory(value){const m=new Map([[PUBLIC_CACHE_KEY,JSON.stringify(value)]]);return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};}
test('unknown date within backend discovery TTL remains separate and uncounted',()=>{
 const d=data(),before=structuredClone(d),r=query(d,filter);
 assert.equal(r.undated.length,1);assert.equal(r.stats.items,0);assert.equal(r.stats.updated,0);
 assert.equal(r.undated[0].public_date,null);assert.equal(r.undated[0].public_at,null);assert.deepEqual(d,before);
});
test('unknown date older than 30 natural days is not displayed or counted',()=>{
 const r=query(data('2026-11-30'),filter);assert.equal(r.undated.length,0);assert.equal(r.stats.metadata_pending,0);assert.equal(r.stats.items,0);
});
test('expiry is inclusive until Beijing midnight and cannot cross into next day',()=>{
 const d=data();assert.equal(withinUndatedRetention(d.undated_announcements[0],d,beijingDay(new Date('2026-12-01T15:59:59Z'))),true);
 assert.equal(withinUndatedRetention(d.undated_announcements[0],d,beijingDay(new Date('2026-12-01T16:00:00Z'))),false);
});
test('network fallback to a v2 cache cannot resurrect expired unknown records',()=>{
 const storage=memory({cache_version:2,data:data('2026-11-30')});const out=restorePublicCache(storage,day);
 assert.equal(out.undated_announcements.length,0);assert.deepEqual(JSON.parse(storage.getItem(PUBLIC_CACHE_KEY)).data.undated_expiry,{});
});
test('legacy raw cache without expiry evidence hides unknowns but keeps valid dated records',()=>{
 const d=data();delete d.undated_expiry;d.announcements=[{...d.undated_announcements[0],id:'dated',public_date:day}];
 const storage=memory(d),out=restorePublicCache(storage,day);
 assert.equal(out.undated_announcements.length,0);assert.equal(out.announcements.length,1);assert.equal(JSON.parse(storage.getItem(PUBLIC_CACHE_KEY)).cache_version,2);
});
test('legacy cache carrying reliable expiry retains young unknown records without inventing a date',()=>{
 const out=restorePublicCache(memory(data()),day);assert.equal(out.undated_announcements.length,1);assert.equal(out.undated_announcements[0].public_date,null);
 assert.equal(out.last_success_at,'2026-11-30T18:40:00+08:00');
});
test('dated cache records still obey the original 30-day official-publication window',()=>{
 const d=data(),n=d.undated_announcements[0];d.announcements=[{...n,id:'old',public_date:'2026-11-01'},{...n,id:'edge',public_date:'2026-11-02'},{...n,id:'today',public_date:day}];
 const out=restorePublicCache(memory(d),day);assert.deepEqual(out.announcements.map(n=>n.id),['edge','today']);assert.equal(query(out,filter).stats.items,1);
});
test('malformed, missing or implausibly extended expiry does not grant an infinite TTL',()=>{
 for(const expiry of [null,'2026-11-31','2027-01-01'])assert.equal(prunePublicData(data(expiry),day).undated_announcements.length,0);
});
test('wrong record expiry cannot extend another record lifetime',()=>{
 const d=data();d.undated_expiry={other:day};assert.equal(prunePublicData(d,day).undated_announcements.length,0);
});
test('cache writes never refresh snapshot or lifecycle clocks and tolerate disabled storage',()=>{
 const d=data(),storage=memory(null);storePublicCache(storage,d,day);const out=restorePublicCache(storage,'2026-12-02');assert.equal(out.undated_announcements.length,0);
 assert.equal(storePublicCache(null,d,day).undated_announcements.length,1);
});
test('old cache read timestamps never substitute for publication or discovery evidence',()=>{
 const d=data();delete d.undated_expiry;d.cached_at=day+'T12:00:00+08:00';assert.equal(restorePublicCache(memory(d),day).undated_announcements.length,0);
});
test('year boundaries preserve the final visible day without inventing publication time',()=>{
 const d=data('2027-01-01');d.last_success_at='2026-12-31T23:00:00+08:00';assert.equal(prunePublicData(d,'2027-01-01').undated_announcements.length,1);
 assert.equal(prunePublicData(d,'2027-01-02').undated_announcements.length,0);
});
