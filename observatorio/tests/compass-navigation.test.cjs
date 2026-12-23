'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const env=vm.createContext({URL,URLSearchParams});
vm.runInContext(read('moduulit.js')+'\n'+read('sanasto.js')+'\n'+read('konteksti.js'),env);
const dirs=vm.runInContext('ATLAS_DIRECTIONS',env),mods=vm.runInContext('ATLAS_MODULES',env),api=vm.runInContext('ATLAS_CONTEXT',env);
assert.deepEqual(Array.from(dirs,d=>d.id),['historia','peili','tilastot','alueet','tulevaisuus','paatokset','mekanismit','havainto']);
const local=mods.filter(m=>m.path.startsWith('observatorio/'));
assert.equal(local.length,35);
for(const m of local){assert.equal(m.href,m.path.slice('observatorio/'.length));assert(fs.existsSync(path.join(root,m.href)),m.href)}
assert.equal(new Set(mods.map(m=>m.id)).size,mods.length);
assert.equal(new Set(mods.map(m=>m.href)).size,mods.length);
const state={theme:'syntyvyys',region:'MK02',peers:'se-dk-no',from:1990,to:2025};
for(const slug of ['aineistot']){
 const m=local.find(m=>m.href===slug+'.html'),t=api.adapt(m,state);
 assert.equal(t.adapted,true);assert.equal(t.pending.length,0);assert.deepEqual(JSON.parse(JSON.stringify(api.read(new URL(t.url,'https://test.invalid').search))),state);
}
const earn=api.adapt(local.find(m=>m.href==='ansaintakyky.html'),{...state,theme:'tyo',from:1850,to:2050,peers:'se-dk'});const eu=new URL(earn.url,'https://test.invalid');assert.equal(eu.searchParams.get('alku'),'1990');assert.equal(eu.searchParams.get('loppu'),'2050');assert.equal(eu.searchParams.get('verrokit'),'se-dk');assert.ok(earn.pending.includes('Maakunta'));
const cross=api.adapt(local.find(m=>m.href==='ristiinanalyysi.html'),state);
assert.equal(new URL(cross.url,'https://test.invalid').searchParams.get('teema'),'syntyvyys');
assert.equal(cross.pending.length,2);
assert.ok(cross.pending.includes('Maakunta'));
const network=api.adapt(local.find(m=>m.href==='paattelyverkosto.html'),state);assert.equal(new URL(network.url,'https://test.invalid').searchParams.get('teema'),'syntyvyys');assert.equal(network.applied.length,1);assert.ok(network.pending.includes('Maakunta'));
assert.equal(api.adapt(local.find(m=>m.href==='uudistumiskeskus.html'),state).adapted,false);
const html=read('index.html'),centre=read('uudistumiskeskus.html'),js=read('uudistumiskeskus.js');
assert.match(html,/<a class="wheel-center" id="centre-link" href="uudistumiskeskus.html"/);
assert.match(centre,/<a id="compass-back" href="index.html"/);
const centerLink=html.match(/function updateCentreLink\(\)\{[^\n]+\}/)[0];
const el={};Object.assign(env,{context:state,REGISTRY:dirs,current:0,$:()=>el});
vm.runInContext(centerLink+';updateCentreLink()',env);
let u=new URL(el.href,'https://test.invalid');assert.equal(u.searchParams.get('suunta'),'historia');assert.equal(u.searchParams.get('teema'),'syntyvyys');
env.current=7;vm.runInContext('updateCentreLink()',env);u=new URL(el.href,'https://test.invalid');assert.equal(u.searchParams.get('suunta'),'havainto');
const back={},caption={};
Object.assign(env,{location:{search:u.search},$:(id)=>id==='compass-back'?back:caption});
const returnCode=centre.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1];
env.document={getElementById:id=>id==='compass-back'?back:caption};
vm.runInContext(returnCode,env);assert.match(back.href,/#havainto$/);assert.equal(new URL(back.href,'https://test.invalid').searchParams.get('teema'),'syntyvyys');assert.equal(caption.hidden,false);
back.href='index.html';env.location.search='?suunta=unknown';vm.runInContext(returnCode,env);assert.equal(back.href,'index.html');
new vm.Script(html.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1]);new vm.Script(js);
console.log('PASS: 8 stable directions, 35 observatory tools, unique targets, verified context adapters, centre roundtrip and invalid direction');

