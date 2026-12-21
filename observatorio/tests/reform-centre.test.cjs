const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const K=require('../uudistumiskeskus-malli.js'),T=require('../uudistumisstrategiat-malli.js'),S=require('../uudistusstressi-malli.js'),Q=require('../uudistuspriorisointi-malli.js'),A=require('../sopeutuva-uudistus-malli.js');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const x=K.example(),r=T.solve(x.config),v=K.summarize(r,x.selection);
assert.equal(v.capabilities.length,4);assert.equal(v.checks.length,3);assert.equal(v.programs.length,5);assert.equal(v.year,2035);
for(const c of v.capabilities){assert.equal(c.value,v.rows.filter(r=>r.year<=v.year).reduce((a,r)=>a+r[c.key],0));assert.equal(c.delta,c.value-c.reference)}
assert(v.checks.every(c=>c.years.every(y=>y<=v.year)));assert(v.now===null||v.now.year===v.year);assert(v.next===null||v.next.year>v.year);
const fixed=K.summarize(r,{...x.selection,strategy:'fixed'});assert(fixed.capabilities.every(c=>c.delta===0));assert.equal(fixed.next,null);assert.equal(fixed.now,null);
const end=K.summarize(r,{...x.selection,year:2050});assert(end.capabilities.every(c=>c.value===c.total));assert.equal(end.next,null);
assert.throws(()=>K.validate({...x,selection:{...x.selection,year:2051}}));
assert.deepEqual(K.parse(JSON.stringify(K.exportData(x,v,{}))).config,x.config);
assert.deepEqual(K.parse(JSON.stringify(T.exportData(r))).config,x.config);
assert.equal(K.parse(JSON.stringify(S.exportData(S.solve(x.config.stress)))).config.which,1);
assert.deepEqual(K.parse(JSON.stringify(A.exportData(A.solve(A.example())))).config.strategies.at(-1).policy,A.example().policy);
const priority=Q.solve({...Q.example(),slots:[2026]});assert(K.parse(JSON.stringify(Q.exportData(priority))).origin.includes('Vaihe 26'));
assert(K.historical('2008',null,null,null).tests.every(t=>t.state==='unavailable'));
assert.throws(()=>K.historical('2026',null,null,null));
const env=vm.createContext({URL,URLSearchParams,console,crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,setTimeout:f=>f(),fetch:async url=>{const b=fs.readFileSync(path.resolve(root,url));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
for(const [,f] of read('uudistumiskeskus.html').matchAll(/<script src="([^"]+)"/g))if(f!=='uudistumiskeskus.js')vm.runInContext(read(f),env,{filename:f});
class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const els=Object.fromEntries([...read('uudistumiskeskus.html').matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Element('div')]));
for(const [,id] of read('uudistumiskeskus.js').matchAll(/\$\('([^']+)'\)/g))assert(els[id],id);
const storage=new Map();let writes=0;Object.assign(env,{document:{getElementById:id=>els[id],createElement:t=>new Element(t),createElementNS:(ns,t)=>new Element(t)},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}}});
(async()=>{
 vm.runInContext(read('uudistumiskeskus.js'),env);assert.equal(els.error.textContent,'');assert.equal(els['future-results'].hidden,false);assert.equal(els.capabilities.children.length,4);assert.equal(els.pressure.children.length,3);assert.equal(writes,0);
 // Test the actual published-source loaders using the locked fixture files.
 const sources=await vm.runInContext('Promise.all([ATLAS_SITUATION_SOURCES.series(),ATLAS_TIMELINE_SOURCES.history(),ATLAS_FEEDBACK_SOURCES.neon()])',env);
 const h=K.historical('2008',sources[0].by,sources[2].map,sources[1].map);
 assert(h.caps.every(c=>c.metrics.every(m=>m.series&&m.window)));assert(h.tests.some(t=>t.state==='match'||t.state==='other'));assert(h.loops.every(l=>l.neon.every(n=>n.item)));
 els.year.value='2030';els.year.oninput();assert.equal(els['year-label'].textContent,2030);els.strategy.value='fixed';els.strategy.onchange();assert.match(els.capabilities.children[0].children[2].textContent,/Ero kiinteään: 0/);
 els.note.value='Testi'.repeat(400);els.save.onclick();assert.equal(writes,1,els['save-status'].textContent);
 const D=vm.runInContext('ATLAS_DESK',env);assert.equal(D.parse(storage.get(D.KEY))[0].status,'tarkistettava');
 els.period.value='1850';els.period.onchange();assert.match(els['history-question'].textContent,/Paikallisesta/);
 els.reset.onclick();assert.equal(els['year-label'].textContent,2035);assert.equal(els.strategy.value,'balance');
 console.log('PASS: year cutoffs, fixed parity, JSON imports, verified source snapshots, UI and explicit local save');
})().catch(e=>{console.error(e);process.exitCode=1});
