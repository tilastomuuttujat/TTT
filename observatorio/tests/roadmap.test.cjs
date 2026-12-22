'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),html=read('uudistamispolku.html'),env=vm.createContext({URL,URLSearchParams,crypto:require('node:crypto').webcrypto,console});
for(const [,f] of html.matchAll(/<script src="([^"]+)"/g))if(f!=='uudistamispolku.js')vm.runInContext(read(f),env,{filename:f});
const P=vm.runInContext('ATLAS_ROADMAP',env),L=vm.runInContext('ATLAS_LEVERAGE',env),D=vm.runInContext('ATLAS_DESK',env),json=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(json(P.periods.map(p=>[p.from,p.to])),[[2027,2030],[2031,2035],[2036,2050]]);
const all=L.reforms.map(r=>r.id);let combos=0;
for(let mask=0;mask<128;mask++){
 const selected=all.filter((r,i)=>mask&(1<<i));
 for(const focus of L.candidates){
 const s=P.normalize({map:{base:{id:focus.id,b:'period:2026-2050'},selected}}),v=P.build(s);
 assert.deepEqual(json(P.read(P.write(s))),json(s));assert.equal(v.rows.length,selected.length);assert.equal(v.calendar[0].pilots.length,selected.length);assert.equal(v.calendar[1].scales.length,selected.length);assert.equal(v.calendar[2].followup.length,selected.length);assert.equal(v.caps.length,4);assert(v.caps.every(c=>c.observe&&c.guard));assert(v.rows.every(r=>Object.values(r.checks).every(x=>x==='open')));
 assert.equal(v.dependencies.length,L.build(s.map).active.length);assert.equal(v.unknownPairs.length,L.build(s.map).selectedPairs.filter(p=>!p.relation).length);assert(!P.write(s).includes('status='));combos++;
 }}
for(const id of all)for(const pilot of P.slots)for(const scale of P.slots){
 const v=P.build({map:{selected:[id]},plans:{[id]:{pilot,scale}}}),r=v.rows[0];
 assert.equal(r.problems.length!==0,scale!=='none'&&(pilot==='none'||P.idx(scale)<=P.idx(pilot)));
 assert.equal(v.calendar.flatMap(p=>p.pilots).length,pilot==='none'?0:1);assert.equal(v.calendar.flatMap(p=>p.scales).length,scale==='none'?0:1);
}
for(const dep of L.orderPairs)for(const check of P.slots)for(const scale of P.slots){
 const v=P.build({map:{selected:[dep.a,dep.b]},deps:{[dep.id]:check},plans:{[dep.b]:{pilot:'p1',scale}}});
 const d=v.dependencies.find(x=>x.id===dep.id);assert.equal(d.timing,scale==='none'?'no-scale':check==='none'?'unscheduled':P.idx(check)>P.idx(scale)?'late':P.idx(check)===P.idx(scale)?'same':'earlier');
}
const s=P.normalize({map:{selected:all}}),review={reforms:Object.fromEntries(all.map(id=>[id,Object.fromEntries(P.checks.map(g=>[g.id,'met']))])),deps:Object.fromEntries(Object.keys(s.deps).map(id=>[id,'met']))};
assert(P.build(s,review).rows.every(r=>r.scaleGate.includes('ei hyväksyntä')));
review.reforms[all[0]].safety='blocked';assert(P.build(s,review).rows[0].pilotGate.includes('Tunnistettu puute'));
assert.equal(P.build(s,{reforms:{[all[0]]:{scope:'invalid'}}}).rows[0].checks.scope,'open');
assert.equal(P.build({map:{selected:all,disabled:L.orderPairs.map(x=>x.id)}}).dependencies.length,0);
for(const [,f] of html.matchAll(/(?:href|src)="([^"#?]+\.html|[^"#?]+\.js)"/g))assert(fs.existsSync(path.join(root,f)),f);
class El{constructor(){this.children=[];this.value='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}focus(){}}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
const els=Object.fromEntries(ids.map(id=>[id,new El()])),storage=new Map();let writes=0,search='?pullonkaula=hoivan-vastuu&uudistukset=yhteisokortteli,resurssipoolit';
Object.assign(env,{document:{getElementById:id=>els[id],createElement:()=>new El(),body:new El()},location:{get search(){return search},pathname:'/observatorio/uudistamispolku.html',get href(){return 'https://test.invalid/observatorio/uudistamispolku.html'+search}},history:{replaceState(_a,_b,u){search=new URL(u,'https://test.invalid').search}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
vm.runInContext(read('uudistamispolku.js'),env);assert.equal(els.timeline.children.length,2);assert.equal(els.caps.children.length,4);assert.equal(writes,0);assert(!els['history-context'].textContent.includes('undefined'));
els.pilot.value='p2';els.pilot.onchange();assert.match(els['timeline-status'].textContent,/1 uudistuksella ajoitusongelma/);assert.match(els['scale-status'].textContent,/Ajoitus/);
els.pilot.value='p1';els.pilot.onchange();let gate=els.gates.children[0].children[1];gate.value='met';gate.onchange();assert.equal(els.gates.children[0].children[1].value,'met');assert(!search.includes('met'));
let dep=els.dependencies.children[0].children[2].children[0].children[0];dep.value='p3';dep.onchange();assert.match(els['timeline-status'].textContent,/1 uudistuksella ajoitusongelma/);
els.all.onclick();assert.equal(els.timeline.children.length,7);assert.equal(els.dependencies.children.length,6);
els.note.value='x'.repeat(4000);els.note.oninput();els.save.onclick();assert.equal(writes,1,els['save-status'].textContent);const rec=D.parse(storage.get(D.KEY))[0];assert.equal(rec.status,'tarkistettava');assert.equal(rec.moduleId,'ttt:observatorio/uudistamispolku.html');assert.equal(rec.effective.from,2027);assert.equal(rec.effective.to,2050);assert(!search.includes('xxxx'));
els.none.onclick();assert.equal(els.timeline.children.length,0);assert.equal(els.editor.hidden,true);
console.log('PASS: '+combos+' portfolio/focus combinations, 112 pilot/scale combinations, 96 dependency schedules, URL roundtrip, UI, local save and historical/future context distinction');
