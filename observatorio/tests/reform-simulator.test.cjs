const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),M=require('../uudistussimulaattori-malli.js'),F=require('../palautekytkennat-malli.js');
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),fetch=async u=>{const b=fs.readFileSync(path.resolve(root,u));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}};
assert.equal(M.profiles.length,6);
for(const p of M.profiles){M.links(p);const s=M.scenario(p.id),cal=M.calculate(s,2026,2050);assert.equal(cal.rows.length,25);for(const k of M.keys)assert.equal(cal.totals[k],cal.rows.reduce((a,r)=>a+r[k],0))}
const zero=M.scenario('baseline'),a=M.scenario('yhteisokortteli');
assert(Object.values(M.calculate(zero,2026,2050).totals).every(v=>v===0));
const x={...a,assumptions:{...a.assumptions,target:100,coverage:100,ramp:2,lag:1,success:50,need:-2,recovery:10,renewal:3,staff:4,shift:2,setup:100,running:20,avoided:100,cash:25}};
const c=M.calculate(x,2026,2028);
assert.deepEqual(c.rows.map(r=>r.reached),[50,100,100]);
assert.deepEqual(c.rows.map(r=>r.benefiting),[0,25,50]);
assert.deepEqual(c.rows.map(r=>r.net),[-1100,-1375,-750]);
assert.equal(c.totals.need,-150);assert.equal(c.totals.shift,500);assert.equal(c.totals.cash,1875);assert.equal(c.totals.avoided,7500);assert.equal(c.totals.noncash,5625);
assert.equal(c.totals.net,-3225);assert.equal(c.rows[2].cumulativeNet,c.totals.net);
for(const rate of [0,100]){const z={...x,assumptions:{...x.assumptions,success:rate}};assert.deepEqual(M.sensitivity(z,2026,2028).map(r=>r.success),rate===0?[0,0,20]:[80,100,100])}
assert.throws(()=>M.calculate(x,2025,2050));assert.throws(()=>M.calculate(x,2026,2026));assert.throws(()=>M.validate({...x,assumptions:{...x.assumptions,cash:101}}));assert.throws(()=>M.validate({...x,assumptions:{...x.assumptions,setup:NaN}}));assert.throws(()=>M.validate({...zero,assumptions:{...zero.assumptions,need:1}}));
assert.equal(M.exportData(zero,x,2026,2028,{neon:null}).sourceInfo.neon,null);assert.throws(()=>M.report(zero,x,2026,2028,'',{}));
const env=vm.createContext({URL,URLSearchParams,console,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,fetch});
for(const f of ['moduulit.js','sanasto.js','konteksti.js','tutkimuspolut.js','tutkimuspoyta.js','tilannekuva-malli.js','tilannekuva-aineistot.js','tasapainoaikajana-malli.js','palautekytkennat-malli.js','palautekytkennat-aineistot.js','uudistussimulaattori-malli.js'])vm.runInContext(read(f),env,{filename:f});
class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.attrs={};this.style={setProperty(){}}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
const ids=Object.fromEntries([...read('uudistussimulaattori.html').matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Element('div')]));
for(const [,id] of read('uudistussimulaattori.js').matchAll(/\$\('([^']+)'\)/g))assert(ids[id],id);
const url=new URL('https://example.com/observatorio/uudistussimulaattori.html?keha=hoiva'),storage=new Map();let writes=0,clip='';
Object.assign(env,{document:{getElementById:id=>ids[id],createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t)},location:url,window:{history:{replaceState(_,__,v){url.search=v}}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}},navigator:{clipboard:{writeText:async t=>{clip=t}}}});
const all=n=>[n,...n.children.flatMap(all)],find=(id,label)=>all(ids[id]).find(n=>n.attrs['aria-label']===label);
(async()=>{
vm.runInContext(read('uudistussimulaattori.js'),env);
for(let n=0;n<100&&!ids['source-status'].textContent.includes('Neon-otos tarkistettu');n++)await new Promise(r=>setTimeout(r,20));
assert.match(ids['source-status'].textContent,/Neon-otos tarkistettu/);assert.match(ids['source-status'].textContent,/Aikasarjaotos .* tarkistettu/);
assert.equal(find('forms','Vaihtoehto B').value,'yhteisokortteli');assert.equal(ids.outcomes.children.length,4);assert.equal(writes,0);
const input=find('forms','B: Hyötyjen toteutumisaste');input.value='';input.oninput();assert.equal(ids.results.hidden,true);input.value='0';input.oninput();assert.equal(ids.results.hidden,false);
assert.match(all(ids.outcomes.children[0]).filter(n=>n.tagName==='strong')[1].textContent,/^0 kpl$/);
ids.horizon50.onclick();ids.note.value='Testiperustelu';await ids.share.onclick();assert.equal(new URL(clip).searchParams.get('b.success'),'0');assert.equal(new URL(clip).searchParams.get('loppu'),'2050');assert(!clip.includes('Testiperustelu'));
ids.save.onclick();assert.match(ids['save-status'].textContent,/tallennettu/);assert.equal(writes,1);
const D=vm.runInContext('ATLAS_DESK',env),saved=D.parse(storage.get(D.KEY));assert.equal(saved[0].type,'skenaario');assert.equal(saved[0].status,'tarkistettava');assert.match(saved[0].body,/Testiperustelu/);
console.log('PASS: independent scenarios, rollout, lag, signed effects, cash vs noncash, sensitivity, source context, input validation, share, explicit local save');
})().catch(e=>{console.error(e);process.exitCode=1});
