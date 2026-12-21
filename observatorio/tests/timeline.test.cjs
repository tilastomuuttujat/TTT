const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),C=require('../tilannekuva-malli.js'),T=require('../tasapainoaikajana-malli.js');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const env=vm.createContext({URL,URLSearchParams,console,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,fetch:async u=>{const b=fs.readFileSync(path.resolve(root,u));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
for(const f of ['moduulit.js','sanasto.js','konteksti.js','tutkimuspolut.js','tutkimuspoyta.js','tilannekuva-malli.js','tilannekuva-aineistot.js','tasapainoaikajana-malli.js','tasapainoaikajana-aineistot.js'])vm.runInContext(read(f),env,{filename:f});
const S=vm.runInContext('ATLAS_SITUATION_SOURCES',env),H=vm.runInContext('ATLAS_TIMELINE_SOURCES',env);
assert.equal(T.periods.length,8);assert.equal(T.periods[0].from,1850);assert.equal(T.periods.at(-1).to,2050);
for(let i=1;i<T.periods.length;i++)assert.equal(T.periods[i].from,T.periods[i-1].to+1);
assert.equal(T.periods.filter(p=>p.scenario).length,1);assert.equal(T.periods[6].to,2025);assert.equal(T.selected('invalid').id,'2008');assert.equal(T.link(T.periods[0]),'tilannekuva.html?alku=1850&loppu=1899');
const date='2026-12-21T12:00:00Z',mech={id:'m1',title:'Mekanismi',updated:date};
const a=C.blank(1990,2027);a.target={kind:'desk',id:mech.id,title:mech.title,revision:date};
a.effects.protect={direction:'strengthen',reason:'Hypoteesi',evidence:[]};a.effects.recover={direction:'strengthen',reason:'Hypoteesi',evidence:[]};a.effects.fund={direction:'weaken',reason:'Hypoteesi',evidence:[]};
const rec={id:'r1',title:'Arvio',status:'tarkistettava',capabilityAssessment:JSON.stringify(C.validate(a))};
(async()=>{
 const [series,hist,atlas]=await Promise.all([S.series(),H.history(),S.mechanisms()]);
 assert.equal(hist.map.size,340);assert.equal(atlas.size,14);assert.equal(new Set(Object.values(T.indicators).flat().map(x=>x.id)).size,16);
 for(const spec of Object.values(T.indicators).flat())assert.ok(series.by.has(spec.id),spec.id);
 const invalid=new Map(hist.map);invalid.delete(T.periods[0].cells.protect.anchors[0]);assert.throws(()=>T.validateHistory(invalid),/Ankkuri/);
 const rows=T.build(series.by,hist.map,[mech,rec],atlas);assert.equal(rows.length,8);
 for(const p of rows){assert.equal(p.cells.length,4);for(const c of p.cells){assert.ok(c.theme);assert.ok(c.anchors.length);for(const a of c.anchors)assert.equal(a.item.type==='tulevaisuusskenaario',p.scenario);if(p.scenario)assert.equal(c.metrics.length,0);else{assert.equal(c.metrics.length,4);for(const m of c.metrics){assert.equal(m.window.available+m.window.missing,p.to-p.from+1);for(const pt of m.window.points)assert.ok(pt.year>=p.from&&pt.year<=p.to&&pt.year<=2025)}}}}
 assert.ok(rows[0].cells.every(c=>c.metrics.some(m=>m.window.available>0)));assert.equal(rows[0].overview.assessments.length,0);
 for(const p of rows.slice(5)){assert.equal(p.overview.assessments.length,1);assert.equal(p.joint.length,1);assert.equal(p.overview.tensions.length,2)}
 const unavailable=T.build(null,null,null,new Map());assert.equal(unavailable[0].overview,null);assert.equal(unavailable[0].cells[0].metrics[0].window,null);assert.equal(unavailable[0].cells[0].anchors[0].item,null);
 const tampered=vm.createContext({...env,fetch:async u=>{const b=fs.readFileSync(path.resolve(root,u));if(u.endsWith('murrosatlas.json'))b[0]^=1;return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}});
 for(const f of ['tilannekuva-malli.js','tasapainoaikajana-malli.js','tasapainoaikajana-aineistot.js'])vm.runInContext(read(f),tampered,{filename:f});await assert.rejects(vm.runInContext('ATLAS_TIMELINE_SOURCES.history()',tampered),/tarkiste/);
 // Minimal DOM smoke: cell selection, compare, swap, scenario, and read-only state.
 class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.style={setProperty(){}};this.attrs={}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
 const ids=Object.fromEntries(['status','matrix','detail','period','comparison','swap','share','share-status'].map(id=>[id,new Element('div')]));
 const url=new URL('https://example.com/observatorio/tasapainoaikajana.html?jakso=1850&vertailu=2026');
 Object.assign(env,{document:{getElementById:id=>ids[id],createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t)},location:url,window:{history:{replaceState(_,__,v){url.search=v}},addEventListener(){}},localStorage:{getItem(){return null},setItem(){throw Error('Read-only!')}},navigator:{clipboard:{writeText:async()=>{}}}});
 vm.runInContext(read('tasapainoaikajana.js'),env);for(let n=0;n<100&&!ids.status.textContent.includes('Murrosatlas tarkistettu');n++)await new Promise(r=>setTimeout(r,20));
 assert.ok(ids.status.textContent.includes('Murrosatlas tarkistettu'),ids.status.textContent);assert.equal(ids.period.value,'1850');assert.equal(ids.comparison.value,'2026');assert.equal(ids.detail.children.length,2);
 ids.swap.onclick();assert.equal(ids.period.value,'2026');assert.equal(ids.comparison.value,'1850');ids.comparison.value='2026';ids.comparison.onchange();assert.equal(ids.detail.children.length,1);
 ids.period.value='2008';ids.period.onchange();assert.equal(url.searchParams.get('jakso'),'2008');
 console.log('PASS: timeline 1850–2050, 16 locked series, 32 anchor groups, scenarios, source integrity, joint/tension assessments, UI and read-only state');
})().catch(e=>{console.error(e);process.exitCode=1});
