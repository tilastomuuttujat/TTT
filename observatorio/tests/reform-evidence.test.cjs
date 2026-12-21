const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const E=require('../uudistusten-todentaminen-malli.js'),M=require('../uudistussimulaattori-malli.js');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),fetch=async u=>{const b=fs.readFileSync(path.resolve(root,u));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}};
assert.equal(Object.keys(E.plans).length,5);assert.equal(E.metrics.length,6);for(const [id,p] of Object.entries(E.plans)){assert(M.profiles.some(x=>x.id===id));assert(p.dependencies.every(d=>E.plans[d]&&d!==id))}
const s=M.scenario('yhteisokortteli'),raw={profile:s.profile,metric:'need',design:'comparison',source:'Testipilotti',url:'https://example.com/pilot',scope:'Testi: sama määritelmä ja yksikkövuodet',limits:'Keksityt testiarvot',from:2026,to:2035,matching:true,review:true,rows:{t0:{value:40,exposure:20},t1:{value:30,exposure:30},c0:{value:60,exposure:30},c1:{value:30,exposure:20}}};
let r=E.compare(raw,s);assert.equal(r.observed,.5);assert.equal(r.predicted,240/450);assert.equal(r.residual,.5-240/450);assert.equal(r.candidate.value,.5/(240/450));
assert.equal(E.compare({...raw,metric:'recovery'},s).observed,-.5);
assert.equal(E.compare({...raw,metric:'net'},s).candidate,null);
assert.equal(E.compare({...raw,design:'before'},s).observed,null);assert.equal(E.compare({...raw,design:'before'},s).before,1);
assert.equal(E.compare({...raw,design:'context',rows:{}},s).before,null);
assert.equal(E.compare({...raw,matching:false},s).residual,null);assert.equal(E.compare({...raw,review:false},s).candidate,null);
assert.equal(E.compare(raw,{...s,assumptions:{...s.assumptions,success:0}}).candidate,null);
assert.throws(()=>E.compare({...raw,url:'javascript:alert(1)'},s));assert.throws(()=>E.compare({...raw,rows:{...raw.rows,t0:{value:1,exposure:0}}},s));assert.throws(()=>E.compare({...raw,source:''},s));assert.throws(()=>E.compare(raw,M.scenario('uusi-tuotanto')));
assert.equal(E.exportData(r,{neon:null}).sourceInfo.neon,null);assert.equal(new URL(E.simulatorLink(s,2026,2035),'https://example.com').searchParams.get('b.success'),'60');
const q=new URLSearchParams({profile:s.profile,...s.assumptions});assert.equal(E.scenarioFromQuery(q,s.profile).assumptions.cash,25);assert.throws(()=>E.scenarioFromQuery(new URLSearchParams({profile:s.profile,cash:'3'}),s.profile));
const env=vm.createContext({URL,URLSearchParams,console,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,fetch});
for(const f of ['moduulit.js','sanasto.js','konteksti.js','tutkimuspolut.js','tutkimuspoyta.js','tilannekuva-malli.js','tilannekuva-aineistot.js','tasapainoaikajana-malli.js','palautekytkennat-malli.js','palautekytkennat-aineistot.js','uudistussimulaattori-malli.js','uudistusten-todentaminen-malli.js'])vm.runInContext(read(f),env,{filename:f});
class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.attrs={}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const ids=Object.fromEntries([...read('uudistusten-todentaminen.html').matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Element('div')]));
for(const [,id] of read('uudistusten-todentaminen.js').matchAll(/\$\('([^']+)'\)/g))assert(ids[id],id);
const storage=new Map();let writes=0;
Object.assign(env,{document:{getElementById:id=>ids[id],createElement:t=>new Element(t)},location:new URL('https://example.com/observatorio/uudistusten-todentaminen.html'),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
const all=n=>[n,...n.children.flatMap(all)],find=(label)=>all(ids['pilot-table']).find(n=>n.attrs['aria-label']===label);
(async()=>{vm.runInContext(read('uudistusten-todentaminen.js'),env);for(let n=0;n<100&&!ids['source-status'].textContent.includes('Neon-otos tarkistettu');n++)await new Promise(r=>setTimeout(r,20));
assert.match(ids['source-status'].textContent,/Neon-otos tarkistettu/);assert.match(ids['source-status'].textContent,/Aikasarjaotos .* tarkistettu/);assert.equal(writes,0);
ids.calculate.onclick();assert.equal(ids.results.hidden,true);assert.match(ids.error.textContent,/Täydennä/);
for(const k of ['source','url','scope','limits'])ids[k].value=raw[k];
for(const [k,t] of [['t0','Pilotti ennen'],['t1','Pilotti jälkeen'],['c0','Vertailu ennen'],['c1','Vertailu jälkeen']]){find(t+' kokonaismäärä').value=String(raw.rows[k].value);find(t+' kohdeyksikkövuodet').value=String(raw.rows[k].exposure)}
ids.matching.checked=true;ids.review.checked=true;ids.calculate.onclick();assert.equal(ids.results.hidden,false,ids.error.textContent);assert.match(ids.candidate.textContent,/Ehdollinen kerroinehdokas/);assert.equal(writes,0);
ids.save.onclick();assert.equal(writes,1,ids['save-status'].textContent);const D=vm.runInContext('ATLAS_DESK',env),saved=D.parse(storage.get(D.KEY));assert.equal(saved[0].status,'tarkistettava');assert.match(saved[0].body,/Testipilotti/);
ids.source.oninput();assert.equal(ids.results.hidden,true);
console.log('PASS: 5 reform plans, 6 metrics, normalized DiD, direction, missing-data and comparability gates, source checks, candidate only, local save and invalidation');
})().catch(e=>{console.error(e);process.exitCode=1});
