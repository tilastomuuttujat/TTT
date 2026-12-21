const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const S=require('../uudistusstressi-malli.js'),P=require('../uudistusohjelma-malli.js'),Q=require('../uudistuspriorisointi-malli.js');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const x=S.example(),r=S.solve(x);
assert.deepEqual(r.programs.map(p=>p.stressPassed),[4,5]);
assert(r.programs.every(p=>p.referencePass&&p.stressCount===6&&!p.allPass));
for(const [i,p] of r.programs.entries()){
 const ref=p.results.find(c=>c.id==='reference');
 assert.deepEqual(ref.totals,P.calculate(r.config.programs[i],x.from,x.to).totals);
 for(const a of p.results)for(const k of S.axes)assert.equal(a.delta[k],a.totals[k]-ref.totals[k]);
 for(const k of S.axes)assert.equal(p.worst[k].value,Math.min(...p.results.map(a=>a.totals[k])));
}
for(const [key,change,failure] of [['budget',0,'budget'],['shiftLimit',0,'shift']]){
 const cfg=S.example();cfg.programs[0][key]=change;
 assert(S.solve(cfg).programs[0].results.some(c=>c.failures.some(f=>f.id===failure)));
}
const funding=S.example();funding.funding[0]=0;assert(S.solve(funding).programs[0].results[0].failures.some(f=>f.id==='funding'));
const floor=S.example();floor.floors.need=1e15;assert(S.solve(floor).programs.every(p=>p.results.every(c=>!c.pass&&c.failures.some(f=>f.id==='need'))));
const clip=S.example();clip.cases[1].factors.success=200;assert(S.solve(clip).programs.some(p=>p.results[1].clips.some(c=>c.parameter==='success')));
const ref=S.example();ref.cases[0].factors.lag=1;assert.throws(()=>S.solve(ref));
const none=S.example();none.cases.slice(1).forEach(c=>c.enabled=false);assert.throws(()=>S.solve(none));
const bad=S.example();bad.cases[1].factors.ramp=1.5;assert.throws(()=>S.solve(bad));
assert.deepEqual(S.parseInput(JSON.stringify(S.exportData(r))).config,r.config);
const comp=S.comparison(r,'compound'),p=P.parse(JSON.stringify(comp));assert.deepEqual(p.programs,r.programs.map(p=>p.results.find(r=>r.id==='compound').program));
assert.equal(S.parseInput(JSON.stringify(comp)).source,'portfolio');
const q=Q.solve({...Q.example(),slots:[2026]});const imported=S.parseInput(JSON.stringify(Q.exportData(q)));assert.equal(imported.source,'priority');assert.deepEqual(imported.programs[1],q.ranked[0].program);
const env=vm.createContext({URL,URLSearchParams,console,crypto:require('node:crypto').webcrypto,setTimeout:f=>f()});
for(const [,f] of read('uudistusstressi.html').matchAll(/<script src="([^"]+)"/g))if(f!=='uudistusstressi.js')vm.runInContext(read(f),env,{filename:f});
class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const ids=Object.fromEntries([...read('uudistusstressi.html').matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Element('div')]));
for(const [,id] of read('uudistusstressi.js').matchAll(/\$\('([^']+)'\)/g))assert(ids[id],id);
const storage=new Map();let writes=0;Object.assign(env,{document:{getElementById:id=>ids[id],createElement:t=>new Element(t),createElementNS:(ns,t)=>new Element(t)},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
vm.runInContext(read('uudistusstressi.js'),env);assert.equal(ids.results.hidden,true);ids.solve.onclick();assert.equal(ids.error.textContent,'');assert.equal(ids.results.hidden,false);
assert.equal(ids.summary.children.length,2);assert.match(ids.summary.children[0].children[1].textContent,/4 \/ 6/);assert.match(ids.summary.children[1].children[1].textContent,/5 \/ 6/);assert.equal(writes,0);
ids.inspect.value='compound';ids.inspect.onchange();assert.equal(ids.failures.children.length,2);assert.equal(ids.chart.children.length,1);
ids.note.value='Testi'.repeat(400);ids.save.onclick();assert.equal(writes,1,ids['save-status'].textContent);
const D=vm.runInContext('ATLAS_DESK',env);assert.equal(D.parse(storage.get(D.KEY))[0].status,'tarkistettava');
ids['floor-need'].value='100000000000000';ids['floor-need'].oninput();assert.equal(ids.results.hidden,true);ids.solve.onclick();assert.match(ids.summary.children[0].children[1].textContent,/0 \/ 6/);
ids.reset.onclick();assert.equal(ids.results.hidden,true);assert.equal(ids['floor-need'].value,'');
console.log('PASS: reference identity, independent constraints, stress cases, clipping, imports/exports, interactive results and explicit local save');
