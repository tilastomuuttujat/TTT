const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const T=require('../uudistumisstrategiat-malli.js'),A=require('../sopeutuva-uudistus-malli.js'),S=require('../uudistusstressi-malli.js'),P=require('../uudistusohjelma-malli.js');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const x=T.example(),r=T.solve(x);
assert.deepEqual(r.strategies.map(s=>s.passed),[5,5,4,4,4,4]);assert(r.strategies.every(s=>s.count===6&&s.referencePass));
const fixed=A.solve(A.example());
for(const c of fixed.results)assert.deepEqual(r.strategies[0].results.find(x=>x.id===c.id).outcome,c.fixed);
for(const s of r.strategies){
 const original=A.solve({stress:x.stress,which:x.which,policy:x.strategies.find(t=>t.id===s.id).policy});
 for(const c of s.results)assert.deepEqual(c.outcome,original.results.find(t=>t.id===c.id).adaptive);
 const stress=s.results.filter(c=>c.id!=='reference');
 for(const k of S.axes){assert.equal(s.worst[k].value,Math.min(...stress.map(c=>c.outcome.totals[k])));assert.equal(s.maxRegret[k].value,Math.max(...stress.map(c=>c.regret[k])));}
 assert.deepEqual(s.dominatedBy,r.strategies.filter(t=>T.dominates(t,s)).map(t=>t.id));
}
for(const c of r.cases)for(const k of S.axes){const values=r.strategies.map(s=>s.results.find(t=>t.id===c.id));assert.equal(c.best[k].value,Math.max(...values.map(t=>t.outcome.totals[k])));assert(values.every(t=>t.regret[k]>=0));assert(values.some(t=>t.regret[k]===0))}
const synthetic=(passed,value)=>({passed,worst:Object.fromEntries(S.axes.map(k=>[k,{value}]))});assert(T.dominates(synthetic(3,10),synthetic(2,10)));assert(!T.dominates(synthetic(3,10),synthetic(4,9)));assert(!T.dominates(synthetic(3,10),synthetic(3,10)));
assert.throws(()=>T.validate({...x,strategies:x.strategies.map(s=>({...s,policy:{...s.policy,enabled:true}}))}));
assert.deepEqual(T.parse(JSON.stringify(T.exportData(r))),r.config);
assert.deepEqual(T.parse(JSON.stringify(A.exportData(fixed))).strategies.at(-1).policy,fixed.config.policy);
assert.deepEqual(T.parse(JSON.stringify(S.exportData(S.solve(x.stress)))).stress,x.stress);
const pair=P.parse(JSON.stringify(T.comparison(r,'production','compound')));assert.deepEqual(pair.programs,[r.strategies[0].results.at(-1).outcome.program,r.strategies[3].results.at(-1).outcome.program]);
const env=vm.createContext({URL,URLSearchParams,console,crypto:require('node:crypto').webcrypto,setTimeout:f=>f()});
for(const [,f] of read('uudistumisstrategiat.html').matchAll(/<script src="([^"]+)"/g))if(f!=='uudistumisstrategiat.js')vm.runInContext(read(f),env,{filename:f});
class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const els=Object.fromEntries([...read('uudistumisstrategiat.html').matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Element('div')]));
for(const [,id] of read('uudistumisstrategiat.js').matchAll(/\$\('([^']+)'\)/g))assert(els[id],id);
const storage=new Map();let writes=0;Object.assign(env,{document:{getElementById:id=>els[id],createElement:t=>new Element(t),createElementNS:(ns,t)=>new Element(t)},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
vm.runInContext(read('uudistumisstrategiat.js'),env);assert.equal(els.results.hidden,true);els.solve.onclick();assert.equal(els.error.textContent,'');assert.equal(els.results.hidden,false);
assert.equal(els.summary.children.length,6);assert.match(els.summary.children[0].children[1].textContent,/5 \/ 6/);assert.match(els.summary.children[5].children[1].textContent,/4 \/ 6/);assert.equal(writes,0);
els.inspect.value='compound';els.inspect.onchange();els.strategy.value='production';els.strategy.onchange();assert.equal(els.legend.children.length,6);assert.equal(els.decisions.children[0].children[1].children.length,24);
els.note.value='Testi'.repeat(400);els.save.onclick();assert.equal(writes,1,els['save-status'].textContent);
const D=vm.runInContext('ATLAS_DESK',env);assert.equal(D.parse(storage.get(D.KEY))[0].status,'tarkistettava');
els.which.value='0';els.which.onchange();assert.equal(els.results.hidden,true);els.solve.onclick();assert.equal(els.error.textContent,'');
els.reset.onclick();assert.equal(els.results.hidden,true);assert.equal(els.which.value,'1');
console.log('PASS: identical baseline and policy results, worst and regret, dominance, JSON round trips, UI and explicit local save');
