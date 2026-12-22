'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const env=vm.createContext({URL,URLSearchParams,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,console,fetch:async url=>{const b=fs.readFileSync(path.resolve(root,url));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
const html=read('vaikutusverkosto.html');
for(const [,f] of html.matchAll(/<script src="([^"]+)"/g))if(f!=='vaikutusverkosto.js')vm.runInContext(read(f),env,{filename:f});
const G=vm.runInContext('ATLAS_IMPACT',env),V=vm.runInContext('ATLAS_VERIFICATION',env),X=vm.runInContext('ATLAS_CROSS',env),D=vm.runInContext('ATLAS_DESK',env),json=x=>JSON.parse(JSON.stringify(x));
const state=G.read('?teema=tyo&alku=1990&loppu=2050&suunta=peili');assert.deepEqual(json(G.read(G.write(state))),json(state));assert.equal(G.nodes.length,6);assert.equal(G.edges.length,10);assert.equal(new Set(G.edges.map(e=>e.id)).size,10);assert.equal(G.edges.filter(e=>e.kind==='matriisi').length,8);
const base=G.build({...state,extensions:false});assert.equal(base.visible.length,8);assert.equal(base.cycles.length,1);assert.deepEqual(Array.from(base.cycles[0].edges).sort(),['hyvinvointi-tyo','julkinen-hyvinvointi','tyo-julkinen'].sort());assert(base.paths.every(p=>p.edges.length<=3&&new Set(p.nodes).size===p.nodes.length));assert.equal(G.build({...state,filter:'arvioitu'}).visible.length,0);
const h=V.hypotheses.find(h=>h.id==='tyo-julkinen'),now='2026-12-22T10:00:00Z',ctx={...state.cross.context,theme:h.from,region:'',peers:''};
function record(id,verdict,context=ctx){return D.validate({id,title:'Mekanismiarvio',body:h.question+'\nOma arvio: '+V.verdicts[verdict]+'\nPerustelu',context,effective:context,moduleId:'ttt:observatorio/todentamismatriisi.html',status:'tarkistettava',type:'hypoteesi',source:'TTT',url:'https://test.invalid/observatorio/'+V.link(state.cross,h),created:now,updated:now,refs:[],relations:[]})}
const review=record('test-support','support'),challenge=record('test-challenge','challenge'),wrong=record('test-wrong','support',{...ctx,to:2025});
assert.equal(G.reviews([review,wrong],ctx).get(h.id).length,1);assert.equal(G.reviewState(G.reviews([review,challenge],ctx).get(h.id)),'conflict');assert.equal(G.reviews([{...review,body:'edited'}],ctx).size,0);
assert.equal(G.build({...state,filter:'arvioitu'},{},[review,challenge]).visible[0].status,'conflict');assert.equal(G.build({...state,filter:'arvioitu'},{},[review]).visible.length,1);
assert.deepEqual(Array.from(base.patterns,p=>p.sign),[1,-1,1]);
class El{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.checked=false;this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El('div')]));
const storage=new Map([[D.KEY,D.pack([review,challenge,wrong])]]);let writes=0,search=G.write(state);
Object.assign(env,{document:{getElementById:id=>els[id],createElement:t=>new El(t),createElementNS:(_ns,t)=>new El(t),body:new El('body')},location:{get search(){return search},pathname:'/observatorio/vaikutusverkosto.html',get href(){return 'https://test.invalid/observatorio/vaikutusverkosto.html'+search}},history:{replaceState(_a,_b,u){search=new URL(u,'https://test.invalid').search}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
(async()=>{
 const [series,history,neon]=await vm.runInContext('Promise.all([ATLAS_SITUATION_SOURCES.series(),ATLAS_TIMELINE_SOURCES.history(),ATLAS_FEEDBACK_SOURCES.neon()])',env);
 const sources={series,history,neon};const v=G.build(state,sources,[review,challenge]);assert.equal(v.visible.length,10);assert(v.visible.filter(e=>e.kind==='matriisi').every(e=>e.anchors.length));assert(v.visible.filter(e=>e.kind==='jatkohypoteesi').every(e=>!e.anchors.length));assert(v.cycles.length>1);assert.equal(new Set(v.cycles.map(r=>r.edges.slice().sort().join(','))).size,v.cycles.length);
 const future=G.build(G.read('?alku=2030&loppu=2050'),sources);assert(future.all.every(e=>!e.anchors.length));assert(future.all.some(e=>e.future.length));
 vm.runInContext(read('vaikutusverkosto.js'),env);assert.equal(writes,0);assert.equal(els.nodes.children.length,6);assert.equal(els.edges.children.length,10);assert.match(els.back.href,/#peili$/);
 for(let i=0;i<100&&els['source-status'].children.some(x=>x.textContent.includes('ladataan'));i++)await new Promise(r=>setTimeout(r,20));
 assert(els['source-status'].children.every(x=>x.textContent.includes('tarkiste täsmää')));assert.equal(els.patterns.children.length,3);assert.equal(els.interventions.children.length,4);assert.match(els['review-status'].textContent,/1 \/ 8/);
 els.filter.value='arvioitu';els.filter.onchange();assert.equal(els.edges.children.length,1);assert.match(els.edges.children[0].children[1].textContent,/Kirjaukset eroavat/);
 els.filter.value='kaikki';els.filter.onchange();els.extensions.checked=false;els.extensions.onchange();assert.equal(els.edges.children.length,8);
 els.from.value='2030';els.to.value='2050';els.from.onchange();assert.match(els['review-status'].textContent,/0 \/ 8/);assert.equal(writes,0);
 els.note.value='Testikysymys';els.save.onclick();assert.equal(writes,1,els['save-status'].textContent);const rec=D.parse(storage.get(D.KEY)).at(-1);assert.equal(rec.moduleId,'ttt:observatorio/vaikutusverkosto.html');assert.equal(rec.status,'tarkistettava');assert.match(rec.body,/Lähdeversiot/);
 console.log('PASS: 6 nodes, 10 hypotheses, directed paths and deduplicated cycles, conditional signs, exact-window conflicting reviews, verified sources, future separation and explicit local save');
})().catch(e=>{console.error(e);process.exitCode=1});
