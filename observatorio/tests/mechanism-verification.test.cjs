'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const env=vm.createContext({URL,URLSearchParams,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,console,fetch:async url=>{const b=fs.readFileSync(path.resolve(root,url));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
const html=read('todentamismatriisi.html');
for(const [,f] of html.matchAll(/<script src="([^"]+)"/g))if(f!=='todentamismatriisi.js')vm.runInContext(read(f),env,{filename:f});
const V=vm.runInContext('ATLAS_VERIFICATION',env),X=vm.runInContext('ATLAS_CROSS',env),D=vm.runInContext('ATLAS_DESK',env),json=x=>JSON.parse(JSON.stringify(x));
assert.equal(V.hypotheses.length,8);assert.equal(new Set(V.hypotheses.map(h=>h.id)).size,8);assert.equal(V.dimensions.length,4);
const state=V.read('?teema=asuminen&alku=1990&loppu=2050&suunta=peili&hypoteesi=asuminen-syntyvyys&viive=2');
assert.equal(state.hypothesis,'asuminen-syntyvyys');assert.deepEqual(json(V.read(V.write(state))),json(state));assert.equal(V.read('?teema=hyvinvointi').hypothesis,'hyvinvointi-tyo');
class El{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El('div')]));
const storage=new Map();let writes=0,search=V.write(state);
Object.assign(env,{document:{getElementById:id=>els[id],createElement:t=>new El(t),body:new El('body')},location:{get search(){return search},pathname:'/observatorio/todentamismatriisi.html',get href(){return 'https://test.invalid/observatorio/todentamismatriisi.html'+search}},history:{replaceState(_a,_b,u){search=new URL(u,'https://test.invalid').search}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
(async()=>{
 const [series,history,neon]=await vm.runInContext('Promise.all([ATLAS_SITUATION_SOURCES.series(),ATLAS_TIMELINE_SOURCES.history(),ATLAS_FEEDBACK_SOURCES.neon()])',env);
 const sources={series,history,neon};const v=V.build(state,sources);assert(v.rows.some(x=>x.kind==='Tilastosarja'&&x.available));assert(v.rows.some(x=>x.kind==='Neon-ilmiö'));assert(v.rows.some(x=>x.kind==='Historiallinen ankkuri'));assert(v.future.length>0);assert(v.rows.every(x=>!x.window?.last||x.window.last.year<=2025));assert(v.rows.every(x=>x.end==null||x.end<=2025));assert(v.rows.some(x=>x.sourceEnd>2025&&x.end===2025));assert.equal(v.lag.lag,2);
 for(const h of V.hypotheses){const w=V.build(V.choose(state,h.id),sources);assert(w.rows.length);assert.equal(w.hypothesis.id,h.id);for(const id of h.anchors)assert(neon.map.has(id),id)}
 const future=V.build(V.read('?alku=2030&loppu=2050'),sources);assert(future.rows.every(x=>!x.available));assert(future.future.length);assert(!V.build(V.choose(state,'vaesto-hyvinvointi'),sources).lag);
 const d=V.empty();assert(V.evaluate(v,d).errors.length);d.reason='Testiperustelu';assert.equal(V.evaluate(v,d).errors.length,0);d.conclusion='support';assert(V.evaluate(v,d).errors.length);d.limits='Lisätutkimus';for(const [k] of V.dimensions)d.dimensions[k]={state:'unclear',note:'Tarkistettava'};const row=v.rows.find(x=>x.available);d.rows[row.id]={state:'support',note:''};assert(V.evaluate(v,d).errors.length);d.rows[row.id].note='Testiperustelu';assert.equal(V.evaluate(v,d).errors.length,0);assert.equal(V.evaluate(v,d).counts.support,1);d.conclusion='challenge';assert(V.evaluate(v,d).errors.length);d.rows[row.id].state='challenge';assert(!V.evaluate(v,d).errors.length);
 assert.equal(V.evaluate(future,d).counts.challenge,0);
 vm.runInContext(read('todentamismatriisi.js'),env);assert.equal(writes,0);assert.match(els.back.href,/#peili$/);
 for(let i=0;i<100&&els['source-status'].children.some(x=>x.textContent.includes('ladataan'));i++)await new Promise(r=>setTimeout(r,20));
 assert(els['source-status'].children.every(x=>x.textContent.includes('tarkiste täsmää')));assert.equal(els.dimensions.children.length,4);assert(els.rows.children.length>5);
 els.save.onclick();assert.equal(writes,0);assert.match(els['save-status'].textContent,/perustelu/);
 els.reason.value='Testikysymys';els.reason.oninput();els.hypothesis.value='vaesto-hyvinvointi';els.hypothesis.onchange();assert.equal(els.reason.value,'');els.hypothesis.value=state.hypothesis;els.hypothesis.onchange();assert.equal(els.reason.value,'Testikysymys');els.save.onclick();assert.equal(writes,1,els['save-status'].textContent);const r=D.parse(storage.get(D.KEY))[0];assert.equal(r.status,'tarkistettava');assert.equal(r.type,'hypoteesi');assert.equal(r.moduleId,'ttt:observatorio/todentamismatriisi.html');assert.match(r.body,/Lähdeversiot/);
 console.log('PASS: 8 hypotheses, locked sources, candidate evidence, missing/future separation, lag scope, assessment gates, draft switching, explicit local save');
})().catch(e=>{console.error(e);process.exitCode=1});
