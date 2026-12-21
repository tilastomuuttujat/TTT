const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),F=require('../palautekytkennat-malli.js'),C=require('../tilannekuva-malli.js');
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),fetch=async u=>{const b=fs.readFileSync(path.resolve(root,u));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}};
const env=vm.createContext({URL,URLSearchParams,console,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,fetch});
for(const f of ['moduulit.js','sanasto.js','konteksti.js','tutkimuspolut.js','tutkimuspoyta.js','tilannekuva-malli.js','tilannekuva-aineistot.js','tasapainoaikajana-malli.js','palautekytkennat-malli.js','palautekytkennat-aineistot.js'])vm.runInContext(read(f),env,{filename:f});
const S=vm.runInContext('ATLAS_SITUATION_SOURCES',env),N=vm.runInContext('ATLAS_FEEDBACK_SOURCES',env),D=vm.runInContext('ATLAS_DESK',env);
assert.equal(F.loops.length,8);assert.equal(F.loops.filter(l=>F.polarity(l.edges)==='reinforcing').length,6);assert.equal(F.loops.filter(l=>F.polarity(l.edges)==='balancing').length,2);assert.equal(F.polarity([{sign:-1},{sign:-1}]),'reinforcing');assert.equal(F.polarity([{sign:0}]),'unknown');
const ctx=(from,to)=>({from,to}),rel=(target,type='mahdollinen-vaikutus')=>({target,type,id:'e-'+target,status:'ehdotettu',reason:'testi'});
const r=(id,from,to,relations)=>({id,title:id,context:ctx(from,to),relations});
const a=r('a',1990,2020,[rel('b'),rel('c','tukee')]),b=r('b',2000,2025,[rel('c')]),c=r('c',2005,2010,[rel('a'),rel('missing')]);
let result=F.cycles([a,b,c],1990,2025);assert.equal(result.found.length,1);assert.equal(result.found[0].from,2005);assert.equal(result.found[0].to,2010);assert.equal(result.found[0].polarity,'unknown');assert.equal(F.cycles([a,b,c],2015,2025).found.length,0);assert.equal(F.cycles([a,b,{...c,context:ctx(1900,1920)}],1850,2025).found.length,0);assert.equal(F.cycles([a,b,c],1990,2025,{maxSteps:1}).truncated,true);
const l=F.select('tyottomyys');assert.throws(()=>F.report(l,l.edges[0],2008,2025,'',[]));assert.match(F.report(l,l.edges[0],2008,2025,'Testi',['lähde']),/Testi/);
(async()=>{
 const [data,neon,atlas]=await Promise.all([S.series(),N.neon(),S.mechanisms()]);assert.equal(neon.map.size,196);assert.equal(atlas.size,14);F.validateSources(neon.map,atlas,data.by);
 assert.equal(F.windows(l,data.by,2026,2050).length,0);for(const loop of F.loops)for(const m of F.windows(loop,data.by,2008,2050)){assert(m.s);assert(m.w.points.every(p=>p.year<=2025))}
 assert.throws(()=>F.validateSources(new Map(),atlas,data.by),/Neon/);
 const bad=vm.createContext({TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,fetch:async u=>{const b=fs.readFileSync(path.resolve(root,u));if(u.endsWith('neon-ilmiot.json'))b[0]^=1;return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
 for(const f of ['tilannekuva-malli.js','tasapainoaikajana-malli.js','palautekytkennat-malli.js','palautekytkennat-aineistot.js'])vm.runInContext(read(f),bad);await assert.rejects(vm.runInContext('ATLAS_FEEDBACK_SOURCES.neon()',bad),/tarkiste/);
 class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.attrs={}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
 const ids=Object.fromEntries([...read('palautekytkennat.html').matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new Element('div')]));
 for(const [,id] of read('palautekytkennat.js').matchAll(/\$\('([^']+)'\)/g))assert(ids[id],id);
 const url=new URL('https://example.com/observatorio/palautekytkennat.html?keha=hoiva&alku=2008&loppu=2025&linkki=2'),storage=new Map();let writes=0;
 Object.assign(env,{document:{getElementById:id=>ids[id],createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t)},location:url,window:{history:{replaceState(_,__,v){url.search=v}},addEventListener(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,v)}},navigator:{clipboard:{writeText:async()=>{}}}});
 vm.runInContext(read('palautekytkennat.js'),env);for(let n=0;n<100&&!ids.status.textContent.includes('Neon-otos tarkistettu');n++)await new Promise(r=>setTimeout(r,20));
 assert.ok(ids.status.textContent.includes('Neon-otos tarkistettu'),ids.status.textContent);assert.match(ids.title.textContent,/Hoivan/);assert.equal(ids.loops.children.length,8);assert.equal(ids.edges.children.length,4);ids.break.onclick();assert.match(ids.simulation.textContent,/avoin/);ids.restore.onclick();assert.match(ids.simulation.textContent,/Kokeile/);assert.equal(writes,0);
 ids.period.value='2026';ids.period.onchange();assert.equal(url.searchParams.get('alku'),'2026');assert.match(ids.metrics.children[0].textContent,/Skenaario/);ids.note.value='Tutkitaan vaikutus erillään';ids.save.onclick();assert.match(ids['save-status'].textContent,/tallennettu/);assert.equal(writes,1);const saved=D.parse(storage.get(D.KEY));assert.equal(saved[0].type,'skenaario');assert.equal(saved[0].context.from,2026);assert.equal(saved[0].status,'tarkistettava');assert.match(saved[0].body,/Tutkitaan vaikutus/);
 assert.equal(F.cycles(saved,2026,2050).found.length,0);
 console.log('PASS: 8 hypotheses, signed loops, bounded directed cycles and temporal overlap, locked Neon/Atlas/Turso, future separation, cut/restore, explicit local save');
})().catch(e=>{console.error(e);process.exitCode=1});
