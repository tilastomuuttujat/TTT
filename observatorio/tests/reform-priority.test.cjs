const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const Q=require('../uudistuspriorisointi-malli.js'),P=require('../uudistusohjelma-malli.js'),M=require('../uudistussimulaattori-malli.js'),E=require('../uudistusten-todentaminen-malli.js');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const x=Q.example(),r=Q.solve(x);assert.equal(r.tried,1024);assert(r.feasible>0);assert(r.ranked.length>0);assert.equal(r.tried,r.feasible+r.duplicate+Object.values(r.rejected).reduce((a,b)=>a+b,0));
for(const a of r.ranked){assert(a.limits.peakCost<=x.program.budget);assert(a.limits.peakShift<=x.program.shiftLimit);assert(-a.limits.minimumCumulative<=x.fundingLimit);assert(Number.isFinite(a.score))}
for(const a of r.front)assert(![...r.ranked,r.baseline].filter(Boolean).some(b=>Q.dominates(b,a)));
assert(r.baseline);assert(r.ranked.every((x,i,a)=>i===0||x.score<=a[i-1].score));
const impossible=Q.solve({...x,program:{...x.program,budget:0},slots:[2026]});assert.equal(impossible.ranked.length,0);assert.equal(impossible.feasible,1);
const mandatory=Q.solve({...x,slots:[2026,2030],mustInclude:['yhteisokortteli']});assert.equal(mandatory.tried,2*3**4);assert(!mandatory.baseline);assert(mandatory.ranked.every(a=>a.starts.some(s=>s.profile==='yhteisokortteli')));
const noEvidence=Q.solve({...x,slots:[2026],minimumEvidence:3});assert.equal(noEvidence.ranked.length,0);assert.equal(noEvidence.rejected.evidence,31);
const s=M.scenario('yhteisokortteli'),raw={profile:s.profile,metric:'need',design:'comparison',source:'Testipilotti',url:'https://example.com/pilot',scope:'Testi: sama määritelmä ja yksikkövuodet',limits:'Keksityt testiarvot',from:2026,to:2035,matching:true,review:true,rows:{t0:{value:40,exposure:20},t1:{value:30,exposure:30},c0:{value:60,exposure:30},c1:{value:30,exposure:20}}};
const evidence=Q.readEvidence(JSON.stringify(E.exportData(E.compare(raw,s),{})),x.program);assert.equal(evidence.level,3);
const ef=Q.solve({...x,slots:[2026],minimumEvidence:3,evidence:[evidence]});assert.equal(ef.ranked.length,1);assert.equal(ef.ranked[0].starts[0].profile,s.profile);assert.equal(Q.validate({...x,evidence:[{...evidence,level:0}]}).evidence[0].level,3);
assert.throws(()=>Q.readEvidence(JSON.stringify(E.exportData(E.compare(raw,{...s,assumptions:{...s.assumptions,cash:0}}),{})),x.program),/vastaa/);
assert.throws(()=>Q.solve({...x,weights:{need:0,recovery:0,renewal:0,net:0}}));assert.throws(()=>Q.solve({...x,slots:[2026,2026]}));assert.throws(()=>Q.solve({...x,slots:[2025]}));
const gate=Q.solve({...x,slots:[2026],program:{...x.program,dependency:{...x.program.dependency,gate:true}}});for(const a of gate.ranked){const t=a.starts.find(z=>z.profile==='tyon-organisointi');if(t){assert(a.starts.some(z=>z.profile==='resurssipoolit'));assert.equal(t.effective,2029)}}assert(gate.rejected.dependency>0);
const data=Q.comparison(r,r.ranked[0]);assert.deepEqual(P.parse(JSON.stringify(data)).programs[1],r.ranked[0].program);
assert.equal(Q.exportData(r).format,'TTT-uudistuspriorisointi');
const env=vm.createContext({URL,URLSearchParams,console,crypto:require('node:crypto').webcrypto,setTimeout:f=>f()});
for(const f of ['moduulit.js','sanasto.js','konteksti.js','tutkimuspolut.js','tutkimuspoyta.js','tilannekuva-malli.js','tasapainoaikajana-malli.js','palautekytkennat-malli.js','uudistussimulaattori-malli.js','uudistusten-todentaminen-malli.js','uudistusohjelma-malli.js','uudistuspriorisointi-malli.js'])vm.runInContext(read(f),env,{filename:f});
class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const ids=Object.fromEntries([...read('uudistuspriorisointi.html').matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Element('div')]));
for(const [,id] of read('uudistuspriorisointi.js').matchAll(/\$\('([^']+)'\)/g))assert(ids[id],id);
const storage=new Map();let writes=0;Object.assign(env,{document:{getElementById:id=>ids[id],createElement:t=>new Element(t)},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
vm.runInContext(read('uudistuspriorisointi.js'),env);assert.equal(ids.results.hidden,true);ids.slot1.value='';ids.slot2.value='';ids.solve.onclick();assert.equal(ids.results.hidden,false,ids.error.textContent);assert.match(ids.summary.textContent,/32 haettua/);assert.equal(ids.outcomes.children.length,4);assert.equal(writes,0);
ids.note.value='Testi: ei tosituloksia';ids.save.onclick();assert.equal(writes,1,ids['save-status'].textContent);const D=vm.runInContext('ATLAS_DESK',env);assert.equal(D.parse(storage.get(D.KEY))[0].status,'tarkistettava');
ids.minimum.value='3';ids.minimum.oninput();assert.equal(ids.results.hidden,true);ids.solve.onclick();assert.equal(ids.detail.hidden,true);assert.match(ids.summary.textContent,/0 uudistusohjelmaa/);
console.log('PASS: exhaustive bounded search, constraints, mandatory profiles, evidence recomputation, gating, Pareto, stage 25 round trip, UI and explicit local save');
