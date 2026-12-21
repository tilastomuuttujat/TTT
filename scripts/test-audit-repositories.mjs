import assert from 'node:assert/strict';
import { scanText, eligible, classification, scanRepo, MAX_BYTES } from './audit-repositories.mjs';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const secret='example-test-value-never-in-report';
const hit=scanText('admin.js','const url = SUPABASE_URL;\nconst key = SUPABASE_SERVICE_ROLE_KEY; // '+secret+'\nconst data = pseudoVal(1);\n');
assert(hit.hits.some(h=>h.rule==='supabase-credential-ref'&&h.lines[0]===2));
assert(hit.hits.some(h=>h.rule==='pseudo'&&h.lines[0]===3));
assert(!JSON.stringify(hit).includes(secret));
assert.equal(classification('migrations/a.sql'),'migration');
assert.equal(classification('docs/a.md'),'documentation');
assert.equal(eligible('data/large.json',10),'data-json');
assert.equal(eligible('a.js',MAX_BYTES+1),'size');
assert.equal(eligible('assets/a.js',1),'generated');
const dir=await mkdtemp(path.join(tmpdir(),'atlas-audit-'));
try {
 const git=(...args)=>execFileSync('git',['-C',dir,...args],{stdio:'ignore'});
 git('init'); await writeFile(path.join(dir,'source.js'),'const x=SUPABASE_URL; // '+secret);
 await writeFile(path.join(dir,'data.json'),'{}');git('add','.');git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-m','test');
 const result=await scanRepo('TTT',dir);assert.equal(result.tracked,2);assert.equal(result.inspected,1);assert.equal(result.skipped['data-json'],1);assert.equal(result.files[0].path,'source.js');assert(!JSON.stringify(result).includes(secret));
}finally{await rm(dir,{recursive:true,force:true});}
console.log('Migration scanner tests passed');
