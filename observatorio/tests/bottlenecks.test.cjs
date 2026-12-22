'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),html=read('pullonkaulat.html');
const env=vm.createContext({URL,URLSearchParams,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,console,fetch:async url=>{const b=fs.readFileSync(path.resolve(root,url));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
for(const [,f] of html.matchAll(/<script src="([^"]+)"/g))if(f!=='pullonkaulat.js')vm.runInContext(read(f),env,{filename:f});
const B=vm.runInContext('ATLAS_BOTTLENECKS',env),G=vm.runInContext('ATLAS_IMPACT',env),H=vm.runInContext('ATLAS_IMPACT_HISTORY',env),D=vm.runInContext('ATLAS_DESK',env),V=vm.runInContext('ATLAS_VERIFICATION',env),json=x=>JSON.parse(JSON.stringify(x));
const state=B.read('?pullonkaula=tyon-valittyminen&oireet=tyo,rahoitus&aikakausi-a=period:1995-2007&aikakausi-b=period:2008-2025&suunta=mekanismit');
assert.deepEqual(json(B.read(B.write(state))),json(state));assert.equal(B.capabilities.length,4);assert.equal(B.candidates.length,6);assert.equal(B.symptoms.length,8);assert.equal(B.periods.length,7);
assert.equal(B.read('?oireet=').symptoms.length,0);assert.equal(B.read('?oireet=q,tyo,tyo').symptoms.length,1);
const record=D.validate({id:'review-38',title:'Mekanismiarvio',body:'Testi\nOma arvio: '+V.verdicts.support+'\nPerustelu',context:{theme:'tyo',from:2008,to:2025,region:'',peers:''},effective:{theme:'tyo',from:2008,to:2025,region:'',peers:''},moduleId:'ttt:observatorio/todentamismatriisi.html',status:'tarkistettava',type:'hypoteesi',source:'TTT',url:'https://test.invalid/observatorio/todentamismatriisi.html?hypoteesi=tyo-julkinen',created:'2026-12-22T12:00:00Z',updated:'2026-12-22T12:00:00Z',refs:[],relations:[]});
class El{constructor(){this.children=[];this.value='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El()])),storage=new Map([[D.KEY,D.pack([record])]]);let writes=0,search=B.write(state);
Object.assign(env,{document:{getElementById:id=>els[id],createElement:()=>new El(),body:new El()},location:{get search(){return search},pathname:'/observatorio/pullonkaulat.html',get href(){return 'https://test.invalid/observatorio/pullonkaulat.html'+search}},history:{replaceState(_a,_b,u){search=new URL(u,'https://test.invalid').search}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
(async()=>{
 const [series,history,neon]=await vm.runInContext('Promise.all([ATLAS_SITUATION_SOURCES.series(),ATLAS_TIMELINE_SOURCES.history(),ATLAS_FEEDBACK_SOURCES.neon()])',env),sources={series,history,neon};
 const v=B.build(state,sources,[record]);assert.equal(v.snapshots.length,7);assert.equal(v.rows.flatMap(c=>c.metrics).length,16);assert.equal(v.matches.filter(m=>m.all).length,5);
 assert.equal(v.edges.find(e=>e.id==='tyo-julkinen').b.length,1);assert.equal(v.edges.find(e=>e.id==='tyo-julkinen').a.length,0);
 assert(v.snapshots.slice(0,6).every(s=>s.cells.every(c=>c.rows.every(r=>r.available))));
 let differences=0,missing=0;
 for(const x of B.candidates){assert(x.edges.every(id=>G.edges.some(e=>e.id===id)));assert(x.symptoms.every(id=>B.symptoms.some(s=>s.id===id)));
  for(const a of B.periods)for(const b of B.periods){
   const f=B.build({...state,id:x.id,a:a.id,b:b.id},sources,[record]);assert.equal(f.rows.filter(r=>r.role==='Tutkittava pullonkaula').length,1);assert(f.cases.every(c=>c.anchors.length&&c.neon.length));assert(f.cases.every(c=>c.anchors.every(r=>r.end<=2025)&&c.neon.every(r=>r.end===null||r.end<=2025)));
   assert(f.edges.every(e=>H.read(new URL(e.url,'https://test.invalid').search).edge===e.id));
   for(const r of f.rows.flatMap(c=>c.metrics)){
    if(a.future||b.future){assert.equal(r.difference,null);if(a.future){assert.equal(r.a.n,null);assert.equal(r.a.mean,null)}if(b.future){assert.equal(r.b.n,null);assert.equal(r.b.mean,null)}}
    if(r.difference===null){missing++}else{differences++;assert.equal(r.a.n,5);assert.equal(r.b.n,5);assert.equal(r.difference,r.b.mean-r.a.mean)}
   }
   if(a.future)assert(f.edges.every(e=>!e.a.length));if(b.future)assert(f.edges.every(e=>!e.b.length));
  }
 }
 assert(differences>0&&missing>0);assert(B.build(state,{}).rows.flatMap(c=>c.metrics).every(r=>r.difference===null));
 assert.equal(B.build({...state,symptoms:[]},sources).matches.filter(s=>s.all).length,0);
 vm.runInContext(read('pullonkaulat.js'),env);assert.equal(writes,0);assert.equal(els.candidates.children.length,6);assert.equal(els.matrix.children.length,7);assert.equal(els.capabilities.children.length,4);
 for(let i=0;i<100&&els.sources.children.some(x=>x.textContent.includes('ladataan'));i++)await new Promise(r=>setTimeout(r,20));
 assert(els.sources.children.every(x=>x.textContent.includes('tarkiste täsmää')));assert.match(els.matches.textContent,/5 hypoteesia/);
 els['era-b'].value='period:2026-2050';els['era-b'].onchange();assert.equal(B.read(search).b,'period:2026-2050');assert.match(els['b-label'].textContent,/Skenaario/);
 els.clear.onclick();assert.equal(B.read(search).symptoms.length,0);els.note.value='Testikirjaus';els.candidates.children[1].onclick();assert.equal(B.read(search).id,'asumisen-toimintavara');assert.equal(els.note.value,'');els.candidates.children[0].onclick();assert.equal(els.note.value,'Testikirjaus');els.save.onclick();assert.equal(writes,1,els['save-status'].textContent);const rec=D.parse(storage.get(D.KEY)).at(-1);assert.equal(rec.moduleId,'ttt:observatorio/pullonkaulat.html');assert.equal(rec.status,'tarkistettava');assert.match(rec.body,/Lähdeversiot/);
 console.log('PASS: 6 candidates × 49 period-pairs, 8 symptoms, 4 capabilities, 16 verified indicators, 7×4 coverage, exact-window reviews, scenario blocking, links, UI and explicit local save');
})().catch(e=>{console.error(e);process.exitCode=1});
