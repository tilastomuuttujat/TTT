'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const env=vm.createContext({URL,URLSearchParams,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,console,fetch:async url=>{const b=fs.readFileSync(path.resolve(root,url));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
const html=read('ilmioanalyysi.html');
for(const [,f] of html.matchAll(/<script src="([^"]+)"/g))if(f!=='ilmioanalyysi.js')vm.runInContext(read(f),env,{filename:f});
const P=vm.runInContext('ATLAS_PHENOMENON',env),D=vm.runInContext('ATLAS_DESK',env),C=vm.runInContext('ATLAS_CONTEXT',env);
const toJSON=x=>JSON.parse(JSON.stringify(x));
let s=P.read('?teema=syntyvyys&alku=1850&loppu=2050&suunnat=historia,tilastot,tulevaisuus&suunta=peili');assert.deepEqual(toJSON(s.directions),['historia','tilastot','tulevaisuus']);assert.deepEqual(toJSON(P.read(P.write(s))),toJSON(s));
assert.equal(P.read('?suunnat=').directions.length,0);assert.equal(P.read('?suunnat=bogus').directions.length,0);assert.equal(P.read('?suunta=bogus').origin,'');
const w=P.windowFor({start:2023,values:[0,null,4,99]},s.context);assert.equal(w.first.value,0);assert.equal(w.last.year,2025);assert.equal(w.available,2);
assert.equal(P.windowFor({start:2023,values:[1]},C.normalize({from:2030,to:2050})).available,0);
const missing=P.build(P.read('?teema=syntyvyys'),{});assert.equal(missing.cards.length,8);assert(missing.cards.every(c=>c.evidence.length===0&&c.links.length>0));
class El{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.checked=false;this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}focus(){}select(){}}
const els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El('div')]));
const storage=new Map();let writes=0,search='?teema=syntyvyys&alku=1990&loppu=2025&suunta=peili';
Object.assign(env,{document:{getElementById:id=>els[id],createElement:t=>new El(t),body:new El('body')},location:{get search(){return search},pathname:'/observatorio/ilmioanalyysi.html',get href(){return 'https://test.invalid/observatorio/ilmioanalyysi.html'+search}},history:{replaceState(_a,_b,u){search=new URL(u,'https://test.invalid').search}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
(async()=>{
 const [series,history,neon]=await vm.runInContext('Promise.all([ATLAS_SITUATION_SOURCES.series(),ATLAS_TIMELINE_SOURCES.history(),ATLAS_FEEDBACK_SOURCES.neon()])',env);
 for(const [theme,p] of Object.entries(P.profiles)){
  for(const id of p.series)assert(series.by.has(id),id);
  for(const id of [...p.history,...p.decisions])assert(history.map.has(id),id);
  for(const id of [...p.neon,...p.future.map(x=>'tulevaisuus-2026-'+x)])assert(neon.map.has(id),id);
  const v=P.build(P.read('?teema='+theme+'&alku=1850&loppu=2050'),{series,history,neon});assert(v.profile);assert.equal(v.cards.length,8);
  assert(v.cards.find(c=>c.id==='tilastot').evidence.every(r=>r.window.last.year<=2025));
  assert(v.cards.find(c=>c.id==='historia').evidence.length>0);
  assert(v.cards.find(c=>c.id==='mekanismit').evidence.length>0);
  assert(v.cards.find(c=>c.id==='tulevaisuus').evidence.length>0);
 }
 const work=P.build(P.read('?teema=tyo&alku=2008&loppu=2025&maakunta=MK02&verrokit=se-dk-no'),{series,history,neon});
 assert.equal(work.cards.find(c=>c.id==='alueet').evidence.length,1);assert.equal(work.cards.find(c=>c.id==='alueet').evidence[0].series.group,'FI-19');
 const n=work.cards.find(c=>c.id==='peili').evidence;assert.equal(n.length,2);assert.deepEqual(toJSON(n[0].window.points.map(p=>p.year)),toJSON(n[1].window.points.map(p=>p.year)));
 assert.equal(work.cards.find(c=>c.id==='tulevaisuus').evidence.length,0);
 const unsupported=P.build(P.read('?teema=energia'),{series,history,neon});assert.equal(unsupported.profile,false);assert(unsupported.cards.every(c=>c.evidence.length===0));
 const future=P.build(P.read('?teema=syntyvyys&alku=2030&loppu=2050'),{series,history,neon});assert(future.cards.find(c=>c.id==='tilastot').evidence.every(x=>!x.window.first));assert.equal(future.cards.find(c=>c.id==='historia').evidence.length,0);
 const regional=P.build(P.read('?teema=tyo&maakunta=MK21'),{series,history,neon});assert.equal(regional.cards.find(c=>c.id==='alueet').evidence.length,0);
 vm.runInContext(read('ilmioanalyysi.js'),env);assert.equal(els.cards.children.length,8);assert.equal(writes,0);assert.match(els.back.href,/#peili$/);
 for(let i=0;i<100&&els['source-status'].children.some(x=>x.textContent.includes('ladataan'));i++)await new Promise(r=>setTimeout(r,20));
 assert(els['source-status'].children.every(x=>x.textContent.includes('tarkiste')),'source checks');assert.equal(writes,0);
 els.note.value='Testihavainto';els.from.value='2040';els.to.value='2000';els.from.onchange();assert.match(els.error.textContent,/nouseva/);assert.equal(P.read(search).context.from,1990);
 els.from.value='1990';els.to.value='2025';els.theme.value='tyo';els.theme.onchange();assert.equal(els.note.value,'');assert.equal(P.read(search).context.theme,'tyo');
 els.theme.value='syntyvyys';els.theme.onchange();assert.equal(els.note.value,'Testihavainto');
 els.save.onclick();assert.equal(writes,1,els['save-status'].textContent);
 const saved=D.parse(storage.get(D.KEY));assert.equal(saved[0].status,'tarkistettava');assert.equal(saved[0].type,'hypoteesi');assert.equal(saved[0].context.theme,'syntyvyys');
 assert.equal(P.ownRecords(saved,s.context).length,1);assert.equal(P.ownRecords(saved,{...s.context,region:'MK02'}).length,0);
 console.log('PASS: six profiles, exact source IDs and hashes, eight directions, range gaps and zero, peer years, regional scope, URL roundtrip, UI, local explicit save');
})().catch(e=>{console.error(e);process.exitCode=1});
