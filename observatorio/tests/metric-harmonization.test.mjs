import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import {build,readRegister,registryFingerprint} from '../../scripts/build-metric-harmonization.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),obs=path.join(root,'observatorio');
const read=async p=>JSON.parse(await fs.readFile(path.join(obs,p),'utf8'));
const defs=await read('data/mittarisanasto.json'),{index,rows}=await readRegister(root),vtext=await fs.readFile(path.join(obs,'sanasto.js'),'utf8'),vocab=JSON.parse(vtext.slice(vtext.indexOf('{'),vtext.lastIndexOf('}')+1));
const report=build(defs,vocab,index,rows);
assert.deepEqual(report,await read('data/mittariharmonisointi.json'));
assert.equal(report.registryFingerprint,registryFingerprint(index));
assert.equal(report.stats.reviewKeys,index.stats.candidateKeys);
assert.equal(report.stats.missingUnitRecords,index.stats.missingUnit);
assert.equal(report.stats.mappedRecords+report.stats.unmappedRecords,rows.length);
const variants=report.families.flatMap(x=>x.variants), by=new Map(rows.map(x=>[x.id,x]));
assert.notEqual(variants.find(x=>x.id==='emp-15-64').id,variants.find(x=>x.id==='emp-20-64').id);
assert.ok(variants.find(x=>x.id==='gini-market').keys.includes('fi.distribution.gini2020.market'));
assert.ok(!variants.find(x=>x.id==='gini-disposable').keys.includes('fi.distribution.gini2020.market'));
for(const r of variants.flatMap(x=>x.records)){const src=by.get(r.id);assert.equal(r.unit,src.unit);assert.equal(r.group,src.group);assert.equal(r.contentHash,src.contentHash);}
const bad=structuredClone(defs);bad.families[0].variants[1].keys.push(bad.families[0].variants[0].keys[0]);assert.throws(()=>build(bad,vocab,index,rows),/useassa variantissa/);
const missing=structuredClone(defs);missing.families[0].variants[0].keys.push('not-present');assert.throws(()=>build(missing,vocab,index,rows),/puuttuu rekisteristä/);
const wrong=structuredClone(defs);wrong.families[0].variants[0].metric='metric:missing';assert.throws(()=>build(wrong,vocab,index,rows),/Tuntematon mittari/);
class El{constructor(){this.children=[];this.handlers={};this.textContent='';this.value='';this.hidden=false;}append(n){n.parentElement=this;this.children.push(n);}replaceChildren(...n){this.children=[];for(const x of n)this.append(x);}setAttribute(k,v){this[k]=v;}addEventListener(k,v){this.handlers[k]=v;}}
const page=await fs.readFile(path.join(obs,'mittariharmonisointi.html'),'utf8'),app=page.match(/<script>([\s\S]*?)<\/script>/)[1];
async function ui(search,stale=false){const els=Object.fromEntries([...page.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El()]));els.mode.value='families';const env=vm.createContext({document:{getElementById:id=>els[id],createElement:()=>new El()},location:{search},URL,URLSearchParams,TextEncoder,crypto:webcrypto,fetch:async u=>({ok:true,json:async()=>u.includes('mittariharmonisointi')?(stale?{...report,registryFingerprint:'invalid'}:report):index})});await vm.runInContext(app,env);return els;}
const els=await ui('?mittari=metric%3Aemployment.rate-15-64');
assert.equal(els.error.textContent,'');assert.equal(els.family.value,'employment');assert.equal(els.detail.children[0].textContent,'Työllisyysaste 15–64');
els.mode.value='queue';els.family.value='';els.query.value='';els.mode.handlers.change();assert.match(els.count.textContent,new RegExp(String(report.stats.reviewKeys)));els.items.children[0].handlers.click();assert.ok(els.detail.children.some(c=>String(c.textContent).includes('Avoin avainosuma')));
els.mode.value='units';els.mode.handlers.change();assert.match(els.count.textContent,new RegExp(String(report.stats.missingUnitRecords)));
const stale=await ui('',true);assert.match(stale.error.textContent,/ei vastaa nykyistä rekisteriä/);
console.log('PASS: variant definitions, source identity, complete queues, duplicate and missing key rejection, deep links, comparison and stale report protection');
