import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
export const VERIFIER_EXPORTS=['query','openArchive','withinRetention'];
export function assertSearchContract(module,names=VERIFIER_EXPORTS){
 const objects=new Set(['LEVELS','SECTORS','APPLICATION_LABELS']);
 for(const name of names){const type=objects.has(name)?'object':'function';assert.equal(typeof module[name],type,`search.mjs contract: ${name} must be exported as ${type}`);}
 return module;
}
export async function loadSearchContract(url,names=VERIFIER_EXPORTS){return assertSearchContract(await import(url),names);}
export async function checkSiteContract(root){
 const url=pathToFileURL(path.resolve(root,'search.mjs'));
 const module=await loadSearchContract(url);
 const app=fs.readFileSync(path.resolve(root,'app.js'),'utf8');
 const match=app.match(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/search\.mjs['"]/);
 assert.ok(match,'app.js must declare its search.mjs imports');
 const names=match[1].split(',').map(s=>s.trim());
 assertSearchContract(module,names);
 return {module:fileURLToPath(url),verifier_exports:VERIFIER_EXPORTS,app_exports:names,status:'passed'};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 console.log(JSON.stringify(await checkSiteContract(process.argv[2]||'.')));
}
