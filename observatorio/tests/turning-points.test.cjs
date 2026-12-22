'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),html=read('kaannekohdat.html');
const env=vm.createContext({URL,URLSearchParams,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,console,fetch:async url=>{const b=fs.readFileSync(path.resolve(root,url));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
for(const [,f] of html.matchAll(/<script src="([^"]+)"/g))if(f!=='kaannekohdat.js')vm.runInContext(read(f),env,{filename:f});
const T=vm.runInContext('ATLAS_TURNING',env),G=vm.runInContext('ATLAS_IMPACT',env),H=vm.runInContext('ATLAS_IMPACT_HISTORY',env),D=vm.runInContext('ATLAS_DESK',env),json=x=>JSON.parse(JSON.stringify(x));
const state=T.read('?kaanne=jarjestelmamuutos&ikkuna=10&viive=5&suunta=historia');assert.deepEqual(json(T.read(T.write(state))),json(state));
assert.equal(T.read('?kaanne=invalid&ikkuna=30&viive=30').length,10);assert.equal(T.read('?kaanne=invalid&viive=30').delay,0);
const w=T.windows(T.get(state.id),10,5);assert.deepEqual(json(w.before),{from:1976,to:1985});assert.deepEqual(json(w.after),{from:1999,to:2008});
assert.equal(T.cases.length,6);assert.equal(new Set(T.cases.map(x=>x.id)).size,6);
assert.equal(T.stats({start:2000,values:[1,null,3,4]},{from:2000,to:2003}).n,3);
class El{constructor(){this.children=[];this.value='';this.attrs={};this.style={}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El()])),storage=new Map();let writes=0,search=T.write(state);
Object.assign(env,{document:{getElementById:id=>els[id],createElement:()=>new El(),createElementNS:()=>new El(),body:new El()},location:{get search(){return search},pathname:'/observatorio/kaannekohdat.html',get href(){return 'https://test.invalid/observatorio/kaannekohdat.html'+search}},history:{replaceState(_a,_b,u){search=new URL(u,'https://test.invalid').search}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
(async()=>{
 const [series,history,neon]=await vm.runInContext('Promise.all([ATLAS_SITUATION_SOURCES.series(),ATLAS_TIMELINE_SOURCES.history(),ATLAS_FEEDBACK_SOURCES.neon()])',env),sources={series,history,neon};
 assert.equal(history.relations.length,642);
 let full=0,missing=0;
 for(const x of T.cases){assert(G.edges.some(e=>e.id===x.edge));assert(x.chain.length===4&&x.alternatives.length>=2&&x.gap&&x.test);
  for(const length of [5,10,20])for(const delay of [0,5,10]){
   const v=T.build({...state,id:x.id,length,delay},sources);assert(v.history.every(a=>a.available),x.id+' history');assert(v.neon.every(a=>a.available),x.id+' neon');assert(v.metrics.every(a=>a.available),x.id+' metrics '+v.metrics.filter(a=>!a.available).map(a=>a.id));
   assert(v.relations.length>0,x.id+' relations');assert(v.windows.before.to<x.start);assert(v.windows.after.from>x.end);assert(v.windows.after.to<=2025);assert(v.history.every(a=>a.end===null||a.end<=2025));
   for(const m of v.metrics){if(m.complete){full++;assert.equal(m.before.n,length);assert.equal(m.after.n,length);assert(Math.abs(m.difference-(m.after.mean-m.before.mean))<1e-8)}else{missing++;assert.equal(m.difference,null)}assert(m.after.points.every(p=>p.year<=2025));}
   assert.equal(H.read(new URL(T.impactLink(v,true),'https://test.invalid').search).edge,x.edge);assert.equal(G.read(new URL(T.impactLink(v),'https://test.invalid').search).edge,x.edge);
  }
 }
 assert(full>0&&missing>0);const capped=T.build({...state,id:'finanssikriisi',length:20,delay:10},sources);assert.equal(capped.windows.after.to,2025);assert(capped.metrics.every(m=>!m.complete&&m.difference===null));
 assert(T.build(state,{}).metrics.every(m=>m.difference===null&&!m.available));
 vm.runInContext(read('kaannekohdat.js'),env);assert.equal(writes,0);assert.equal(els.cases.children.length,6);assert.equal(els.metrics.children.length,4);
 for(let i=0;i<100&&els.sources.children.some(x=>x.textContent.includes('ladataan'));i++)await new Promise(r=>setTimeout(r,20));
 assert(els.sources.children.every(x=>x.textContent.includes('tarkiste täsmää')));
 els.delay.value='10';els.delay.onchange();assert.equal(T.read(search).delay,10);els.note.value='Testikirjaus';els.cases.children[0].onclick();assert.equal(T.read(search).id,'torpparivapautus');assert.equal(els.note.value,'');els.cases.children[4].onclick();assert.equal(els.note.value,'Testikirjaus');
 els.save.onclick();assert.equal(writes,1,els['save-status'].textContent);const rec=D.parse(storage.get(D.KEY))[0];assert.equal(rec.moduleId,'ttt:observatorio/kaannekohdat.html');assert.equal(rec.status,'tarkistettava');assert.match(rec.body,/Lähdeversiot/);
 console.log('PASS: 6 cases × 9 configurations, 24 metric selections, source anchors and relations, missing observation policy, URL and link roundtrips, UI and explicit local save');
})().catch(e=>{console.error(e);process.exitCode=1});
