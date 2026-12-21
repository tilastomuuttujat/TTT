const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const P=require('../uudistusohjelma-malli.js'),M=require('../uudistussimulaattori-malli.js');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
assert.deepEqual(P.combine([100,50,-20],50),{value:105,removed:25});assert.deepEqual(P.combine([100,50,-20],100),{value:80,removed:50});assert.deepEqual(P.combine([-1,-2],100),{value:-3,removed:0});
const a=P.example(),b=P.example(true),r=P.calculate(a,2026,2050),s=P.calculate(b,2026,2050);
assert.equal(r.rows.length,25);assert(r.totals.cost>s.totals.cost);assert(r.totals.need>s.totals.need);
for(const row of r.rows){assert.equal(row.net,row.cash-row.cost);assert.equal(row.noncash,row.avoided-row.cash);assert(row.cash<=row.avoided);assert.equal(row.shift,row.raw.shift);assert.equal(row.cost,row.raw.cost)}
const none={...a,items:a.items.map(x=>({...x,enabled:false}))};assert(Object.values(P.calculate(none,2026,2050).totals).every(v=>v===0));
const one={...a,items:a.items.map((x,i)=>({...x,enabled:i===0}))};const single=P.calculate(one,2026,2035),m=M.calculate(one.items[0].scenario,2026,2035);for(const k of M.keys)assert.equal(single.totals[k],m.totals[k]);
const last={...one,items:one.items.map(x=>({...x,start:2050}))};const lastResult=P.calculate(last,2026,2050);assert.equal(lastResult.rows[24].setup,last.items[0].scenario.assumptions.setup);assert.equal(lastResult.rows[23].cost,0);
const d={...a,dependency:{...a.dependency,gate:true,change:50,metric:'renewal'}},dr=P.calculate(d,2026,2050);
assert.equal(dr.starts.find(x=>x.profile==='tyon-organisointi').effective,2029);assert.equal(dr.rows[0].interaction,0);assert(dr.interactionTotal>0);assert.equal(dr.rows[0].cost,r.rows[0].cost-a.items.find(x=>x.scenario.profile==='tyon-organisointi').scenario.assumptions.setup-r.rows[0].by['tyon-organisointi'].running);
const neg=P.calculate({...a,dependency:{...a.dependency,change:-100}},2026,2050);assert(neg.interactionTotal<0);assert(neg.totals.renewal<r.totals.renewal);assert.equal(neg.totals.cash,r.totals.cash);
assert.throws(()=>P.calculate({...none,dependency:{...a.dependency,gate:true}},2026,2050));assert.throws(()=>P.calculate({...a,overlap:101},2026,2050));assert.throws(()=>P.calculate({...a,items:[a.items[0],...a.items.slice(0,4)]},2026,2050));
const exportData=P.exportData(a,b,2026,2050);const v=P.parse(JSON.stringify(exportData));assert.deepEqual(v.programs,[a,b]);assert.equal(P.sensitivity(a,2026,2050)[3].totals.cost,r.totals.cost);assert(P.sensitivity(a,2026,2050)[3].totals.cash<P.sensitivity(a,2026,2050)[0].totals.cash);
const env=vm.createContext({URL,URLSearchParams,console,crypto:require('node:crypto').webcrypto});
for(const f of ['moduulit.js','sanasto.js','konteksti.js','tutkimuspolut.js','tutkimuspoyta.js','tilannekuva-malli.js','tasapainoaikajana-malli.js','palautekytkennat-malli.js','uudistussimulaattori-malli.js','uudistusten-todentaminen-malli.js','uudistusohjelma-malli.js'])vm.runInContext(read(f),env,{filename:f});
class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const ids=Object.fromEntries([...read('uudistusohjelma.html').matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Element('div')]));
for(const [,id] of read('uudistusohjelma.js').matchAll(/\$\('([^']+)'\)/g))assert(ids[id],id);
const storage=new Map();let writes=0;Object.assign(env,{document:{getElementById:id=>ids[id],createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t)},location:new URL('https://example.com/observatorio/uudistusohjelma.html'),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
vm.runInContext(read('uudistusohjelma.js'),env);assert.equal(ids.results.hidden,false,ids.error.textContent);assert.equal(ids.outcomes.children.length,4);assert.match(ids.scope.textContent,/Ehdollinen/);assert.equal(writes,0);
ids.until35.onclick();assert.equal(ids.to.value,2035);ids.copy.onclick();assert.equal(ids.results.hidden,false,ids.error.textContent);
ids.note.value='Testi: esimerkkiohjelma, ei todellinen';ids.save.onclick();assert.equal(writes,1,ids['save-status'].textContent);
const D=vm.runInContext('ATLAS_DESK',env),saved=D.parse(storage.get(D.KEY));assert.equal(saved[0].status,'tarkistettava');assert.match(saved[0].body,/Testi/);
ids.from.value='';ids.from.oninput();assert.equal(ids.results.hidden,true);ids.reset.onclick();assert.equal(ids.results.hidden,false);
console.log('PASS: overlap sign, cash identity, no double deduction of costs, zero and single program, final-year start, gated order, interaction, sensitivity, export/import, UI and explicit save');
