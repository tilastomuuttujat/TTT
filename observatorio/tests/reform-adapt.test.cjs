const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const A=require('../sopeutuva-uudistus-malli.js'),S=require('../uudistusstressi-malli.js'),P=require('../uudistusohjelma-malli.js');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const x=A.example(),r=A.solve(x);
assert.deepEqual(r.summary,{fixed:5,adaptive:4,count:6});
const fixed=S.solve(x.stress);
for(const c of r.results){
 assert.deepEqual(c.fixed.totals,fixed.programs[x.which].results.find(x=>x.id===c.id).totals);
 for(const d of c.decisions){assert.equal(d.observed.year,d.year-1);if(d.action!=='hold'){assert(d.old>=d.year);assert(d.new>=d.year);assert(d.changes.every(k=>k.old>=d.year&&k.new>=d.year));assert(d.action==='delay'?d.new>d.old:d.new<d.old)}}
 for(const k of S.axes)assert.equal(c.delta[k],c.adaptive.totals[k]-c.fixed.totals[k]);
}
const off=A.solve({...x,policy:{...x.policy,enabled:false}});assert(off.results.every(c=>c.actions===0&&c.decisions.length===0));for(const c of off.results)assert.deepEqual(c.fixed,c.adaptive);
const high=A.solve({...x,policy:{...x.policy,high:1,low:0,delay:1}});assert(high.results.some(c=>c.decisions.some(d=>d.action==='delay')));
const low=A.solve({...x,policy:{...x.policy,high:200,low:199,minRenewal:-1}});assert(low.results.some(c=>c.decisions.some(d=>d.action==='advance')));
const blocked=A.solve({...x,policy:{...x.policy,minRenewal:1e15,high:200,low:199}});assert(blocked.results.every(c=>c.decisions.every(d=>d.action!=='advance')));
const gate=A.example();gate.stress.programs[1].dependency.gate=true;for(const c of A.solve(gate).results){const s=c.adaptive.starts.find(x=>x.profile==='resurssipoolit'),t=c.adaptive.starts.find(x=>x.profile==='tyon-organisointi');assert(t.effective>s.fullyRolled)}
assert.equal(A.observe({year:2026,cost:1,shift:0,cumulativeNet:0,renewal:0},{budget:0,shiftLimit:0},0).pressure,null);
assert.equal(A.observe({year:2026,cost:0,shift:-1,cumulativeNet:1,renewal:0},{budget:0,shiftLimit:0},0).pressure,0);
assert.throws(()=>A.solve({...x,policy:{...x.policy,high:50,low:50}}));assert.throws(()=>A.solve({...x,policy:{...x.policy,priority:Array(5).fill(P.ids[0])}}));
assert.deepEqual(A.parse(JSON.stringify(A.exportData(r))),r.config);
assert.deepEqual(A.parse(JSON.stringify(S.exportData(fixed))).stress,fixed.config);
const pair=P.parse(JSON.stringify(A.comparison(r,'compound')));assert.deepEqual(pair.programs,[r.results.at(-1).fixed.program,r.results.at(-1).adaptive.program]);
const env=vm.createContext({URL,URLSearchParams,console,crypto:require('node:crypto').webcrypto,setTimeout:f=>f()});
for(const [,f] of read('sopeutuva-uudistus.html').matchAll(/<script src="([^"]+)"/g))if(f!=='sopeutuva-uudistus.js')vm.runInContext(read(f),env,{filename:f});
class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const ids=Object.fromEntries([...read('sopeutuva-uudistus.html').matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Element('div')]));
for(const [,id] of read('sopeutuva-uudistus.js').matchAll(/\$\('([^']+)'\)/g))assert(ids[id],id);
const storage=new Map();let writes=0;Object.assign(env,{document:{getElementById:id=>ids[id],createElement:t=>new Element(t),createElementNS:(ns,t)=>new Element(t)},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
vm.runInContext(read('sopeutuva-uudistus.js'),env);assert.equal(ids.results.hidden,true);ids.solve.onclick();assert.equal(ids.error.textContent,'');assert.equal(ids.results.hidden,false);
assert.match(ids.summary.children[0].children[1].textContent,/5 \/ 6/);assert.match(ids.summary.children[1].children[1].textContent,/4 \/ 6/);assert.equal(writes,0);
ids.inspect.value='compound';ids.inspect.onchange();assert.equal(ids.chart.children.length,1);assert.equal(ids.decisions.children[0].children[1].children.length,24);
ids.note.value='Testi'.repeat(400);ids.save.onclick();assert.equal(writes,1,ids['save-status'].textContent);
const D=vm.runInContext('ATLAS_DESK',env);assert.equal(D.parse(storage.get(D.KEY))[0].status,'tarkistettava');
ids.enabled.checked=false;ids.enabled.onchange();assert.equal(ids.results.hidden,true);ids.solve.onclick();assert.match(ids.summary.children[1].children[1].textContent,/5 \/ 6/);
ids.reset.onclick();assert.equal(ids.results.hidden,true);assert.equal(ids.enabled.checked,true);
console.log('PASS: identical fixed reference, causal decision dates, delay/advance, disabled parity, gating, zero limits, round trips, UI and explicit local save');
