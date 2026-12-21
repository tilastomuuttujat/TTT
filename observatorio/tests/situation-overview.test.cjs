const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),C=require('../tilannekuva-malli.js'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const env=vm.createContext({URL,URLSearchParams,console,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,fetch:async u=>{const b=fs.readFileSync(path.resolve(root,u));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
for(const p of ['moduulit.js','sanasto.js','konteksti.js','tutkimuspolut.js','tutkimuspoyta.js','hypoteesivertailu-malli.js','mekanismiverkosto-malli.js','tilannekuva-malli.js','tilannekuva-aineistot.js'])vm.runInContext(read(p),env,{filename:p});
const D=vm.runInContext('ATLAS_DESK',env),context=vm.runInContext('ATLAS_CONTEXT.normalize({from:2008,to:2025})',env),S=vm.runInContext('ATLAS_SITUATION_SOURCES',env),date='2026-12-21T12:00:00.000Z';
const r=(id,type,extra={})=>D.validate({id,type,title:id,body:'kirjaus',source:'Lähde',limits:'Rajaus',url:'https://example.com/data',status:'tarkistettava',context,effective:context,created:date,updated:date,...extra});
const mech=r('m1','mekanismi'),obs=r('e1','naytto',{status:'lahde-tarkistettu'}),base=[mech,obs];
let a=C.blank();a.target={kind:'desk',id:mech.id,title:mech.title,revision:date};a.effects.protect={direction:'strengthen',reason:'Tulkinta A',evidence:[{id:obs.id,revision:date}]};a.effects.fund={direction:'weaken',reason:'Tulkinta B',evidence:[]};
assert.equal(C.inspect(a,base,new Map()).tensions.length,1);assert.equal(C.inspect(a,base,new Map()).effects[0].evidence[0].state,'itse tarkistettu');
assert.equal(C.inspect(a,[mech],new Map()).effects[0].evidence[0].state,'puuttuu');assert.equal(C.inspect(a,[mech,{...obs,updated:'2026-12-22T00:00:00Z'}],new Map()).effects[0].evidence[0].state,'muuttunut');
assert.throws(()=>C.validate(C.blank()),/kohde|mekanismi/i);assert.throws(()=>C.validate({...a,from:2050,to:2025}),/vuodet/);
const invalid=structuredClone(a);invalid.effects.fund.reason='';assert.throws(()=>C.validate(invalid),/Perustele/);
const self=structuredClone(a);self.effects.protect.evidence=[{id:'m1',revision:date}];assert.throws(()=>C.validate(self),/oma havainto/);
const report=C.report(a,base,new Map()),rec=r('cap1','paatelma',{body:report.text,refs:report.refs,capabilityAssessment:JSON.stringify(C.validate(a))});
assert.equal(JSON.parse(D.pack([rec])).version,5);assert.equal(D.parse(D.pack([rec]))[0].capabilityAssessment,rec.capabilityAssessment);for(const v of [1,2,3,4])assert.equal(D.parse(JSON.stringify({version:v,records:base})).length,2);
let view=C.overview([...base,rec],new Map(),2008,2025);assert.equal(view.assessments.length,1);assert.equal(view.counts[0].strengthen,1);assert.equal(view.counts[3].weaken,1);assert.equal(view.tensions.length,1);assert.equal(C.overview([...base,rec],new Map(),1850,1900).assessments.length,0);
const w=C.seriesWindow({start:2008,values:[1,null,3]},2008,2011);assert.equal(w.delta,2);assert.equal(w.missing,2);assert.equal(C.seriesWindow({start:2008,values:[1,null]},2010,2011).first,null);
console.log('PASS: four-capability model, no automatic scoring, explicit tensions, references, missing/stale sources, schema 5 migration, period filtering, missing values');
class El{constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.dataset={};this.value='';this.textContent='';this.disabled=false;this.attrs={};this.style={setProperty(){}}}get options(){return this.children.filter(n=>n.tagName==='option')}append(n){this.children.push(n)}replaceChildren(...n){this.children=n;this.textContent='';this.value=''}addEventListener(k,v){this.handlers[k]=v}setAttribute(k,v){this.attrs[k]=v}}
(async()=>{
 const [data,atlas]=await Promise.all([S.series(),S.mechanisms()]);assert.equal(atlas.size,14);const all=Object.values(C.indicators).flat();assert.equal(all.length,12);assert.equal(new Set(all.map(s=>s.id)).size,12);for(const i of all){const s=data.by.get(i.id);assert(s,i.id);assert(C.seriesWindow(s,2008,2025).available>=1,i.id);}
 const page=read('tilannekuva.html'),js=read('tilannekuva.js'),ids={};for(const x of page.matchAll(/\bid="([^"]+)"/g))ids[x[1]]=new El('div');
 for(const id of [...js.matchAll(/\$\('([^']+)'\)/g)].map(m=>m[1]))assert(ids[id],id);
 const storage=new Map([[D.KEY,D.pack(base)]]),localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 Object.assign(env,{document:{getElementById:k=>ids[k],createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),body:new El('body')},location:{search:'?kohde=m1&alku=1945&loppu=1969',href:'https://example.com/observatorio/tilannekuva.html'},localStorage,confirm:()=>true,window:{addEventListener(){}}});
 vm.runInContext(js,env,{filename:'tilannekuva.js'});for(let i=0;i<100&&!ids.status.textContent.includes('14 lähdemekanismia');i++)await new Promise(r=>setTimeout(r,20));
 assert.equal(ids.error.textContent,'');assert.match(ids.status.textContent,/14 lähdemekanismia/);assert.equal(ids.indicators.children.length,4);assert.equal(ids.target.value,'desk:m1');assert.equal(ids.from.value,1945);assert.equal(ids.to.value,1969);
 const card=ids.effects.children[0],fields=card.children.filter(n=>n.tagName==='label').map(n=>n.children[0]);fields[0].value='strengthen';fields[0].handlers.change();fields[1].value='Perusteltu ehdotus';fields[1].handlers.input();
 ids.save.handlers.click();assert.match(ids['save-status'].textContent,/tallennettu/);assert.equal(D.parse(storage.get(D.KEY)).length,3);const stored=C.validate(JSON.parse(D.parse(storage.get(D.KEY)).at(-1).capabilityAssessment));assert.equal(stored.effects.protect.direction,'strengthen');assert.equal(stored.from,1945);assert.equal(stored.to,1969);
 ids.history.handlers.click();assert.equal(ids.from.value,1850);assert.equal(ids.to.value,2025);
 console.log('PASS: 12 exact checked series, 14 pinned mechanisms, DOM load, deep link, user assessment save, historical range');
})().catch(e=>{console.error(e);process.exitCode=1});
