import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {assertSearchContract,loadSearchContract,checkSiteContract} from '../.github/scripts/search-contract.mjs';
import * as actual from '../search.mjs';
const root=new URL('../',import.meta.url);
test('current verifier and the actual application require callable module exports',async()=>{
 assert.equal(typeof actual.withinRetention,'function');const r=await checkSiteContract(root.pathname);
 assert.equal(r.status,'passed');assert.ok(r.app_exports.includes('restorePublicCache'));assert.ok(r.verifier_exports.includes('withinRetention'));
});
test('deployment39 missing-export regression is rejected before browser or network work',()=>{
 const legacy={query(){},openArchive(){}};
 assert.throws(()=>assertSearchContract(legacy),/withinRetention must be exported as function/);
});
test('a defined but non-callable retention export cannot pass acceptance',()=>{
 assert.throws(()=>assertSearchContract({...actual,withinRetention:true}),/withinRetention/);
});
test('loading an older module cannot silently return an undefined function',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'site-contract-'));
 try{const p=path.join(dir,'legacy.mjs');fs.writeFileSync(p,'export function query(){};export function openArchive(){};');await assert.rejects(loadSearchContract(pathToFileURL(p)),/withinRetention/);}finally{fs.rmSync(dir,{recursive:true});}
});
test('packaged application has the same interface as the live acceptance module',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'site-package-'));
 try{for(const name of ['app.js','search.mjs'])fs.copyFileSync(new URL(name,root),path.join(dir,name));assert.equal((await checkSiteContract(dir)).status,'passed');}finally{fs.rmSync(dir,{recursive:true});}
});
test('the application cannot import an export absent from an otherwise valid verifier module',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'site-app-contract-'));
 try{fs.copyFileSync(new URL('search.mjs',root),path.join(dir,'search.mjs'));fs.writeFileSync(path.join(dir,'app.js'),"import {nonexistentFeature} from './search.mjs';");await assert.rejects(checkSiteContract(dir),/nonexistentFeature/);}finally{fs.rmSync(dir,{recursive:true});}
});
test('publication validates the package interface before upload or deployment and retains live checks',()=>{
 const y=fs.readFileSync(new URL('.github/workflows/pages.yml',root),'utf8');
 assert.ok(y.indexOf('search-contract.mjs _site')<y.indexOf('actions/upload-pages-artifact@'));
 assert.ok(y.indexOf('search-contract.mjs _site')<y.indexOf('actions/deploy-pages@'));
 assert.ok(y.includes('Verify live date filters, departments, counts and links'));
 assert.ok(y.includes('SITE_SEARCH_MODULE: ../../search.mjs'));
});
