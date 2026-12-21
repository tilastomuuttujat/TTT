'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),registry=fs.readFileSync(path.join(root,'moduulit.js'),'utf8');
const vocab=fs.readFileSync(path.join(root,'sanasto.js'),'utf8');
const pathsScript=fs.readFileSync(path.join(root,'tutkimuspolut.js'),'utf8');
const deskScript=fs.readFileSync(path.join(root,'tutkimuspoyta.js'),'utf8');
const contextScript=fs.readFileSync(path.join(root,'konteksti.js'),'utf8');
const app=html.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1];
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
class El{constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.handlers={};this.value='';this.checked=false;this.style={setProperty:(k,v)=>this.style[k]=v};this.dataset={};this.classList={add:()=>{},toggle:(k,v)=>this.attrs[k]=v}}setAttribute(k,v){this.attrs[k]=v}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}addEventListener(k,v){this.handlers[k]=v}focus(){this.focused=true}}
const elements=Object.fromEntries(ids.map(id=>[id,new El(id)]));
elements['scope-select'].value='selected';
const document={getElementById:id=>elements[id],createElement:t=>new El(t),createElementNS:(ns,t)=>new El(t),createTextNode:t=>t};
const window={handlers:{},addEventListener(k,v){this.handlers[k]=v}};
let hash='',search='';const location={pathname:'/observatorio/',get search(){return search},get hash(){return hash},set hash(v){hash=v;window.handlers.hashchange?.()}};const history={replaceState(_a,_b,url){const u=new URL(url,'https://example.test');search=u.search;hash=u.hash}};
const ctx=vm.createContext({document,window,location,history,URLSearchParams,URL});vm.runInContext(registry+'\n'+vocab+'\n'+contextScript+'\n'+pathsScript+'\n'+deskScript+'\n'+app,ctx);
const catalog=vm.runInContext('ATLAS_MODULES',ctx),directions=vm.runInContext('ATLAS_DIRECTIONS',ctx);
assert.equal(directions.length,8);assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length);
assert.equal(new Set(catalog.map(x=>x.href)).size,catalog.length);
assert.ok(catalog.every(x=>directions.some(d=>d.id===x.direction)&&x.path&&x.repo&&x.title&&Array.isArray(x.tags)));
assert.ok(catalog.filter(x=>x.repo==='vivid-data-visions').every(x=>x.href.includes('/#/')));
for(const x of catalog.filter(x=>x.href.includes('#ws='))){const payload=JSON.parse(decodeURIComponent(x.href.split('#ws=')[1]));assert.equal(payload.panes[0]+'.js',x.path.split('/').pop())}
const buttons=elements.wheel.children;assert.equal(buttons.length,8);
const selected=()=>vm.runInContext('matchingModules()',ctx);
for(const button of buttons){button.handlers.click();assert.equal(button.attrs['aria-pressed'],'true');assert.equal(buttons.filter(b=>b.attrs['aria-pressed']==='true').length,1);assert.ok(selected().length>0)}
location.hash='#peili';assert.equal(elements['detail-content'].children[1].textContent,'Pohjoismainen peili');
buttons[1].handlers.keydown({key:'ArrowRight',preventDefault(){}});assert.equal(location.hash,'#tilastot');
elements['scope-select'].value='all';elements['scope-select'].handlers.change();assert.equal(selected().length,catalog.filter(x=>!x.legacy).length);
assert.equal(vm.runInContext('visibleLimit',ctx),8);elements['more-tools'].handlers.click();assert.equal(vm.runInContext('visibleLimit',ctx),16);
elements['module-search'].value='syntyvyys';elements['module-search'].handlers.input();assert.ok(selected().length>0);assert.ok(selected().length<catalog.length);
elements['repo-select'].value='nordic-data-benchmark';elements['repo-select'].handlers.change();assert.ok(selected().length>0&&selected().every(x=>x.repo==='nordic-data-benchmark'));
elements['module-search'].value='__ei_tuloksia__';elements['module-search'].handlers.input();assert.equal(selected().length,0);assert.equal(elements['more-tools'].hidden,true);
elements['clear-search'].handlers.click();assert.equal(elements['module-search'].value,'');assert.equal(elements['scope-select'].value,'selected');
elements['scope-select'].value='all';elements['legacy-toggle'].checked=true;elements['legacy-toggle'].handlers.change();assert.equal(selected().length,catalog.length);
elements['direction-select'].handlers.change({target:{value:'alueet'}});assert.equal(location.hash,'#alueet');assert.ok(selected().every(x=>x.direction==='alueet'));
console.log('PASS: '+catalog.length+' unique modules, 8 directions, hash links, search, repo and scope filter, pagination, legacy filter, keyboard');

const api=vm.runInContext('ATLAS_CONTEXT',ctx);
const state={theme:'syntyvyys',from:1990,to:2025,region:'MK02',peers:'se-dk-no'};
const query=api.write('?other=kept',state);assert.equal(new URLSearchParams(query).get('other'),'kept');assert.deepEqual(JSON.parse(JSON.stringify(api.read(query))),state);
assert.equal(api.normalize({from:'2050',to:'1850'}).from,1990);assert.equal(api.normalize({region:'bogus'}).region,'');
const byId=id=>catalog.find(x=>x.id===id);const testAdapt=(id,c=state)=>api.adapt(byId(id),c);
let u=testAdapt('ttt:pohjoismainen-peili-6-visuaalinen.html');let p=new URL(u.url,'https://example.test').searchParams;assert.equal(p.get('alku'),'1980');assert.equal(p.get('vuosi'),'2025');assert.equal(p.get('mittari'),'vae_fertility_historical');assert.equal(p.get('verrokit'),'se-dk-no');assert.ok(u.pending.includes('Maakunta'));assert.ok(u.notes.some(s=>s.includes('1980')));
u=testAdapt('muutoksen-kartta:src/routes/pohjoismainen-peili-3.tsx');p=new URL(u.url).searchParams;assert.equal(p.get('alku'),'1990');assert.equal(p.get('vuosi'),'2024');assert.equal(p.get('valitut'),'Väestö');
u=testAdapt('ttt:alueellinen-eriytyminen.html',{...state,theme:'tyo',from:1980});p=new URLSearchParams(u.url.split('#')[1]);assert.equal(p.get('teema'),'tyo');assert.equal(p.get('maakunta'),'MK02');assert.equal(p.get('jakso'),'1990-2025');assert.ok(u.pending.includes('Verrokit'));
u=testAdapt('muutoksen-kartta:src/routes/skanneri.tsx');p=new URL(u.url).searchParams;assert.ok(p.has('kohde'));assert.equal(p.has('a'),false);assert.equal(p.has('b'),false);
u=testAdapt('muutoksen-kartta:src/routes/selitykset.tsx');assert.equal(new URL(u.url).searchParams.get('ilmio'),'syntyvyys');
u=testAdapt('muutoksen-kartta:src/routes/mikroskooppi.tsx');assert.equal(new URL(u.url).searchParams.get('vuosi'),'2025');
u=testAdapt('ttt:murrosverkosto.html');assert.equal(new URLSearchParams(u.url.split('#')[1]).get('linssi'),'sukupolvet');
for(const id of ['ttt:atlas/murros/arviointikartta.html','ttt:atlas/murroskartta.html'])assert.equal(new URLSearchParams(testAdapt(id).url.split('#')[1]).get('y'),'1990-2025');
u=testAdapt('ttt:murrosmatriisi-saadossimulaattori-v6.html');assert.equal(new URLSearchParams(u.url.split('#')[1]).get('f'),'2025');assert.equal(testAdapt('ttt:murrosmatriisi-saadossimulaattori-v6.html',{...state,to:2024}).adapted,false);
u=testAdapt('ttt:simuloi.html');p=new URL(u.url,'https://example.test').searchParams;assert.equal(p.get('ls'),'2000');assert.equal(p.get('le'),'2025');assert.equal(p.get('year'),'2025');
const unknown=catalog.find(x=>x.repo==='vivid-data-visions');assert.equal(api.adapt(unknown,state).url,unknown.href);assert.equal(api.adapt(unknown,state).adapted,false);
const future=testAdapt('ttt:pohjoismainen-peili-6-visuaalinen.html',{...state,from:2030,to:2050});p=new URL(future.url,'https://example.test').searchParams;assert.equal(p.has('vuosi'),false);assert.equal(p.has('alku'),false);
elements['ctx-theme'].value='syntyvyys';elements['ctx-from'].value='1990';elements['ctx-to'].value='2025';elements['ctx-region'].value='MK02';elements['ctx-peers'].value='se-dk-no';elements['ctx-theme'].handlers.change();
assert.equal(new URLSearchParams(location.search).get('teema'),'syntyvyys');assert.equal(new URLSearchParams(location.search).get('maakunta'),'MK02');
buttons[1].handlers.click();assert.equal(new URLSearchParams(location.search).get('teema'),'syntyvyys');elements['ctx-from'].value='2040';elements['ctx-to'].value='1980';elements['ctx-from'].handlers.change();assert.ok(elements['context-error'].textContent);assert.equal(api.read(location.search).from,1990);
elements['context-reset'].handlers.click();assert.equal(api.read(location.search).theme,'');
elements['scope-select'].value='all';elements['compatible-toggle'].checked=true;elements['compatible-toggle'].handlers.change();assert.ok(selected().length>0&&selected().length<catalog.length);
console.log('PASS: context serialization, 11 adapters, URL semantics, invalid ranges, context persistence, compatibility filter, reset');

const vocabulary=vm.runInContext('ATLAS_VOCABULARY',ctx);
const items=[...vocabulary.themes,...vocabulary.periods,...vocabulary.regions,...vocabulary.countries,...vocabulary.metrics,...vocabulary.concepts];
assert.equal(new Set(items.map(x=>x.id)).size,items.length);
assert.ok(vocabulary.mappings.every(m=>items.some(i=>i.id===m.id)&&vocabulary.sources[m.source]&&m.localId&&m.localLabel&&['exact','broader','narrower','related','source-series','same-family'].includes(m.relation)));
assert.equal(new Set(vocabulary.mappings.map(m=>[m.id,m.source,m.localId].join('|'))).size,vocabulary.mappings.length);
assert.equal(vocabulary.regions.length,19);assert.equal(vocabulary.countries.length,4);
assert.ok(vocabulary.metrics.every(m=>m.unit&&vocabulary.themes.some(t=>t.id===m.theme)));
assert.equal(vocabulary.periods[0].start,1850);assert.equal(vocabulary.periods.at(-1).end,2050);assert.equal(vocabulary.periods.at(-1).status,'scenario-window');
for(let i=1;i<vocabulary.periods.length;i++)assert.equal(vocabulary.periods[i].start,vocabulary.periods[i-1].end+1);
elements['ctx-period'].value='period:1946-1975';elements['ctx-period'].handlers.change();
assert.equal(api.read(location.search).from,1946);assert.equal(api.read(location.search).to,1975);
elements['ctx-theme'].value='syntyvyys';elements['ctx-theme'].handlers.change();assert.ok(elements['vocab-link'].href.includes('theme%3Asyntyvyys'));
assert.ok(vocabulary.mappings.some(m=>m.source==='peili6'&&m.localId==='vae_fertility_historical'));
assert.ok(vocabulary.metrics.some(m=>m.id==='metric:employment.rate-20-64')&&vocabulary.metrics.some(m=>m.id==='metric:employment.rate-15-64'));
const vocabularyHtml=fs.readFileSync(path.join(root,'sanasto.html'),'utf8');
const vocabApp=vocabularyHtml.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1];
const vels=Object.fromEntries([...vocabularyHtml.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El(x[1])]));
const vctx=vm.createContext({document:{getElementById:id=>vels[id],createElement:t=>new El(t)},location:{search:'?type=metric&id=metric%3Afertility.tfr',pathname:'/sanasto.html'},history:{replaceState(){}},URLSearchParams});
vm.runInContext(vocab+'\n'+vocabApp,vctx);assert.equal(vels.results.children.length,1);assert.ok(vels.count.textContent.startsWith('1 /'));
vels.type.value='';vels.search.value='MK02';vels.search.handlers.input();assert.equal(vels.results.children.length,1);
vels.search.value='___ei_tuloksia___';vels.search.handlers.input();assert.ok(vels.count.textContent.startsWith('0 /'));
console.log('PASS: '+items.length+' canonical identifiers, '+vocabulary.mappings.length+' source mappings, periods, metric distinctions, glossary search and deep link');

const pathList=vm.runInContext('ATLAS_PATHS',ctx),pathApi=vm.runInContext('ATLAS_PATH_STATE',ctx);
assert.equal(new Set(pathList.map(p=>p.id)).size,pathList.length);
for(const p of pathList){assert.ok(vocabulary.themes.some(t=>t.id===p.theme));assert.ok(p.steps.length>=5);assert.equal(new Set(p.steps.map(s=>s.id)).size,p.steps.length);assert.ok(p.steps.every(s=>byId(s.module)&&!byId(s.module).legacy&&s.question&&s.task&&(!s.theme||vocabulary.themes.some(t=>t.id===s.theme))));assert.ok(p.related.every(id=>items.some(x=>x.id===id)))}
assert.equal(new Set(pathList.flatMap(p=>p.steps.map(s=>byId(s.module).direction))).size,8);
let route=pathApi.read('?teema=syntyvyys&alku=1990&loppu=2025&maakunta=MK02&verrokit=se-dk-no');assert.equal(route.path.id,'syntyvyys');assert.equal(route.context.region,'MK02');
route.done=['vertailu'];route.step='murros';let saved=pathApi.write('',route);let restored=pathApi.read(saved);assert.equal(restored.step,'murros');assert.equal(restored.done[0],'vertailu');assert.equal(restored.context.peers,'se-dk-no');
let modified=new URLSearchParams(saved);modified.set('alku','2000');assert.equal(pathApi.read(modified).done.length,0);assert.equal(pathApi.read(modified).step,'vertailu');
let switched=pathApi.choose(route,'asuminen');assert.equal(switched.context.theme,'asuminen');assert.equal(switched.context.region,'MK02');assert.equal(switched.done.length,0);assert.equal(pathApi.stepContext(route,route.path.steps.find(s=>s.id==='alue')).theme,'vaesto');assert.equal(route.context.theme,'syntyvyys');
const pathHtml=fs.readFileSync(path.join(root,'polut.html'),'utf8');const pathApp=pathHtml.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1];const pels=Object.fromEntries([...pathHtml.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El(x[1])]));
let psearch=saved;const pctx=vm.createContext({document:{getElementById:id=>pels[id],createElement:t=>new El(t)},location:{get search(){return psearch},pathname:'/polut.html'},history:{replaceState(_a,_b,url){psearch=new URL(url,'https://example.test').search}},URLSearchParams,URL});
vm.runInContext(registry+'\n'+vocab+'\n'+contextScript+'\n'+pathsScript+'\n'+deskScript+'\n'+pathApp,pctx);assert.equal(pels.paths.children.length,6);assert.equal(pels.steps.children.length,6);assert.equal(pels['step-title'].textContent,route.path.steps[1].question);assert.ok(pels['open-tool'].href.includes('kohde='));
pels.done.checked=true;pels.done.handlers.change();assert.equal(pathApi.read(psearch).done.length,2);pels.next.handlers.click();assert.equal(pathApi.read(psearch).step,'selitys');assert.ok(pels['direction-link'].href.endsWith('#mekanismit'));pels.paths.children[3].handlers.click();assert.equal(pathApi.read(psearch).path.id,'asuminen');assert.equal(pathApi.read(psearch).done.length,0);
assert.ok(elements['path-link'].href.includes('polut.html'));console.log('PASS: '+pathList.length+' paths, '+pathList.reduce((n,p)=>n+p.steps.length,0)+' stages, all 8 directions, context, progress, step links and selection');

const desk=vm.runInContext('ATLAS_DESK',ctx);
const state6={theme:'syntyvyys',from:1990,to:2025,region:'MK02',peers:'se-dk-no'};
const stepState=pathApi.read('?teema=syntyvyys&maakunta=MK02&verrokit=se-dk-no');stepState.step='alue';
const query6=pathApi.write('',stepState),url6=desk.link(query6,state6,stepState.path.steps.find(x=>x.id==='alue').module,true);
const scoped=desk.scope(url6.split('?')[1]);assert.equal(scoped.pathId,'syntyvyys');assert.equal(scoped.stepId,'alue');assert.equal(scoped.context.theme,'syntyvyys');assert.equal(scoped.effective.theme,'vaesto');assert.equal(scoped.context.region,'MK02');assert.ok(scoped.back.startsWith('polut.html'));
assert.equal(desk.scope(desk.link(query6,state6,'ttt:murrosverkosto.html').split('?')[1]).pathId,'');
const note={id:'test1',type:'tilasto',status:'tarkistettava',title:'Havainto',body:'Sisältö',source:'Lähde',url:'https://example.test/data',limits:'Rajaus',context:state6,effective:scoped.effective,moduleId:scoped.moduleId,pathId:scoped.pathId,stepId:scoped.stepId,term:'metric:fertility.tfr',refs:[],created:'2026-12-21T00:00:00Z',updated:'2026-12-21T00:00:00Z'};
const n=desk.validate(note);assert.equal(desk.parse(desk.pack([n]))[0].title,'Havainto');assert.throws(()=>desk.validate({...note,url:'javascript:alert(1)'}));assert.throws(()=>desk.validate({...note,status:'lahde-tarkistettu',source:'',url:''}));assert.throws(()=>desk.validate({...note,context:{...state6,from:1700}}));assert.throws(()=>desk.parse(JSON.stringify({version:1,records:[note,note]})));
const second=desk.validate({...note,id:'test2',type:'paatelma',refs:['test1'],title:'Päätelmä'});const merged=desk.merge([n],[n,second,desk.validate({...note,title:'Ristiriita'})]);assert.equal(merged.added,1);assert.equal(merged.identical,1);assert.equal(merged.conflicts.length,1);assert.equal(merged.records[0].title,'Havainto');assert.equal(desk.filter(merged.records,{type:'paatelma'}).length,1);assert.match(desk.report(merged.records),/Liittyvät kirjaukset: test1/);assert.match(desk.report([n]),/Vaiheen rajaus:/);assert.ok(elements['desk-link'].href.includes('tutkimuspoyta.html'));assert.ok(pels['desk-step'].href.includes('lahdepolku=1'));
const deskHtml=fs.readFileSync(path.join(root,'tutkimuspoyta.html'),'utf8');assert.ok(deskHtml.includes('localStorage')&&deskHtml.includes('api.merge')&&deskHtml.includes('api.report'));new vm.Script(deskHtml.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1]);console.log('PASS: desk context, path provenance, validation, JSON roundtrip, non-destructive merge, filters, report, entry links, JS syntax');

class DeskEl extends El{
 constructor(tag){super(tag);this.selected=false}
 get options(){return this.children}get selectedOptions(){return this.children.filter(o=>o.selected)}
}
const makeDesk=storage=>{const els=Object.fromEntries([...deskHtml.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new DeskEl(x[1])]));const sandbox=vm.createContext({document:{getElementById:id=>els[id],createElement:t=>new DeskEl(t)},window:{addEventListener(){}},location:{search:url6.split('?')[1]},localStorage:storage,URLSearchParams,URL,confirm:()=>true});vm.runInContext(registry+'\n'+vocab+'\n'+contextScript+'\n'+pathsScript+'\n'+deskScript+'\n'+deskHtml.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1],sandbox);return {els,sandbox}};
let backing=null;const fakeStorage={getItem:()=>backing,setItem:(_k,v)=>{backing=v}};let d=makeDesk(fakeStorage);
assert.equal(d.els.module.value,scoped.moduleId);assert.equal(d.els.module.disabled,true);
d.els.title.value='Testihavainto';d.els.body.value='Testiteksti';d.els.editor.handlers.submit({preventDefault(){}});assert.equal(desk.parse(backing).length,1);assert.match(d.els.count.textContent,/1 \/ 1/);
d=makeDesk(fakeStorage);assert.match(d.els.count.textContent,/1 \/ 1/);
const record=d.els.records.children[1],actions=record.children.at(-1);actions.children[0].handlers.click();assert.equal(d.els.title.value,'Testihavainto');d.els.title.value='Muokattu';d.els.editor.handlers.submit({preventDefault(){}});assert.equal(desk.parse(backing)[0].title,'Muokattu');
const stale=makeDesk(fakeStorage);d.els.title.value='Uusi';d.els.body.value='Uusi teksti';d.els.editor.handlers.submit({preventDefault(){}});assert.equal(desk.parse(backing).length,2);stale.els.title.value='Vanha';stale.els.body.value='Vanha';stale.els.editor.handlers.submit({preventDefault(){}});assert.equal(desk.parse(backing).length,2);assert.match(stale.els['form-message'].textContent,/toisessa välilehdessä/);
d.els['filter-type'].value='paatelma';d.els['filter-type'].handlers.change();assert.match(d.els.count.textContent,/0 \/ 2/);
console.log('PASS: desk UI create, edit, local persistence, theme and type filter, stale-tab protection');

// Version 1 migration and structured directed relationships.
const v1=JSON.stringify({version:1,records:[note,{...note,id:'test2',type:'paatelma',refs:['test1'],title:'Päätelmä'}]});const old7=desk.parse(v1);assert.equal(old7.length,2);assert.equal(old7[0].relations.length,0);assert.equal(desk.edges(old7)[0].type,'viite');assert.equal(JSON.parse(desk.pack(old7)).version,4);assert.equal(desk.parse(JSON.stringify({version:3,records:old7})).length,2);
const e7={id:'edge1',target:'test2',type:'tukee',status:'ehdotettu',reason:'Havainto liittyy väitteeseen.',source:'',url:'',created:'2026-12-21T00:00:00Z',updated:'2026-12-21T00:00:00Z'};
let linked7=desk.upsertRelation(old7,'test1',e7);assert.equal(linked7[0].relations.length,1);assert.equal(desk.edges(linked7).length,2);const hood=desk.neighbourhood(linked7,'test2');assert.equal(hood.incoming.length,1);assert.equal(hood.outgoing.length,1);assert.equal(hood.incoming[0].edges[0].type,'tukee');assert.equal(desk.neighbourhood(linked7,'test2',{type:'haastaa'}).links.length,0);
assert.throws(()=>desk.upsertRelation(linked7,'test1',{...e7,id:'edge2'}));assert.throws(()=>desk.upsertRelation(linked7,'test1',{...e7,target:'test1'}));assert.throws(()=>desk.upsertRelation(linked7,'test1',{...e7,target:'missing'}));assert.throws(()=>desk.validateRelation({...e7,status:'lahde-tarkistettu'},'test1'));assert.throws(()=>desk.validateRelation({...e7,url:'javascript:alert(1)'},'test1'));
assert.equal(desk.parse(desk.pack(linked7))[0].relations[0].id,'edge1');assert.match(desk.report(linked7),/Suhde → Päätelmä/);assert.equal(desk.neighbourhood(linked7.filter(x=>x.id!=='test2'),'test1').missing.length,1);
assert.equal(desk.removeRelation(linked7,'test1','edge1',e7.updated).length,2);assert.equal(desk.removeRelation(linked7,'test1','edge1',e7.updated)[0].relations.length,0);
assert.ok(elements['network-link'].href.includes('paattelyverkosto.html'));assert.ok(d.els['network-link'].href.includes('paattelyverkosto.html'));
// Existing desk edits preserve new relation data.
backing=desk.pack(linked7);const d7=makeDesk(fakeStorage),entry7=d7.els.records.children[1];entry7.children.at(-1).children[0].handlers.click();d7.els.title.value='Havainto muokattu';d7.els.editor.handlers.submit({preventDefault(){}});assert.equal(desk.parse(backing).find(x=>x.id==='test1').relations.length,1);
// Network rendering, creation, filter, deletion, and stale-tab conflict.
const netHtml=fs.readFileSync(path.join(root,'paattelyverkosto.html'),'utf8'),netApp=netHtml.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1];
const makeNet=()=>{const els=Object.fromEntries([...netHtml.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new DeskEl(x[1])]));const sandbox=vm.createContext({document:{getElementById:id=>els[id],createElement:t=>new DeskEl(t),createElementNS:(_ns,t)=>new DeskEl(t)},window:{addEventListener(){}},location:{search:'?kirjaus=test2',pathname:'/paattelyverkosto.html'},history:{replaceState(){}},localStorage:fakeStorage,URLSearchParams,URL,confirm:()=>true});vm.runInContext(registry+'\n'+vocab+'\n'+contextScript+'\n'+pathsScript+'\n'+deskScript+'\n'+netApp,sandbox);return {els,sandbox}};
let net=makeNet();assert.equal(net.els.focus.value,'test2');assert.ok(net.els.graph.children.length>3);assert.equal(net.els.relations.children.length,2);
net.els.from.value='test1';net.els.to.value='test2';net.els.type.value='haastaa';net.els.reason.value='Vaihtoehtoinen selitys';net.els.editor.handlers.submit({preventDefault(){}});assert.equal(desk.parse(backing)[0].relations.length,2);
net.els['filter-type'].value='haastaa';net.els['filter-type'].handlers.change();assert.equal(net.els.relations.children.length,1);
net.els.relations.children[0].children.at(-1).children[1].handlers.click();assert.equal(desk.parse(backing)[0].relations.length,1);
console.log('PASS: schema version 1 migration, relation validation, directed neighbourhood, missing endpoint, exports, desk edit preservation, network UI create/filter/delete');

// Stage 8: published source mapping, provenance, null preservation, and duplicate identity.
const sourceScript=fs.readFileSync(path.join(root,'aineistolahteet.js'),'utf8');
const meta8=JSON.parse(fs.readFileSync(path.join(root,'data/lahteet.json'),'utf8'));
const turso8=JSON.parse(fs.readFileSync(path.join(root,meta8.sources.turso.file),'utf8'));
const neon8=JSON.parse(fs.readFileSync(path.join(root,meta8.sources.neon.file),'utf8'));
const sctx=vm.createContext({URL,URLSearchParams,TextEncoder,crypto:require('node:crypto').webcrypto});
vm.runInContext(registry+'\n'+vocab+'\n'+contextScript+'\n'+pathsScript+'\n'+deskScript+'\n'+sourceScript,sctx);
const bridge=vm.runInContext('ATLAS_SOURCES',sctx);
(async()=>{const ts=bridge.localTurso(turso8,meta8.sources.turso),ns8=bridge.localNeon(neon8,meta8.sources.neon);
assert.equal(ts.length,meta8.sources.turso.seriesCount);assert.equal(ns8.length,meta8.sources.neon.phenomena+meta8.sources.neon.transitions);assert.equal(ts[0].rows[0].year,turso8.series[0].from);assert.equal(ts[0].rows[0].value,turso8.series[0].values[0]);assert.equal(bridge.decimal(null),'Puuttuva arvo');assert.equal(bridge.decimal('1.234567890123456789'),'1.234567890123456789');
const r=ts[0].rows[0];const a=await bridge.draft(ts[0],r,state6),b=await bridge.draft({...ts[0],version:'new-version'},r,state6);assert.equal(a.id,b.id);assert.equal(a.origin.provider,'Turso');assert.equal(a.status,'tarkistettava');assert.equal(a.context.region,'MK02');assert.equal(desk.parse(desk.pack([a]))[0].origin.id,ts[0].id);assert.match(desk.report([a]),/Aineistoprovenienssi: Turso/);await assert.rejects(bridge.draft(ts[0],{...r,value:null,text:null},state6));
const nn=await bridge.draft(ns8[0],null,state6);assert.equal(nn.origin.provider,'Neon');assert.equal(nn.type,'hypoteesi');assert.equal(nn.status,'tarkistettava');assert.equal(nn.relations.length,0);
const fakeSha='a'.repeat(64),cat=bridge.publicTurso({version:1,source:'Turso',series:[{series_key:'s',title:'S',file:'series/'+fakeSha+'.json',sha256:fakeSha,observations:1}]},meta8.public.turso);assert.ok(cat[0].remote.endsWith(fakeSha+'.json'));const data={series_key:'s',columns:['year','group_key','value','value_text','value_kind','period','group_label'],rows:[[2024,'g','1.235',null,'observed','annual','Ryhmä']]};const obs=bridge.remoteRows(data,cat[0]);assert.equal(obs[0].value,'1.235');assert.equal(obs[0].group,'g');assert.throws(()=>bridge.remoteRows({...data,series_key:'other'},cat[0]));assert.throws(()=>bridge.remoteRows({...data,rows:[]},cat[0]));assert.equal((await bridge.digest('abc')).length,64);
const neo=bridge.publicNeon({schemaVersion:1,generatedAt:'2026-01-01',evidence:{observations:[{id:'o',kind:'research_finding',title:'Havainto',finding:'Tulos',verification:'pending'}],concepts:[],reasoning:{statements:[{id:'s',title:'Väite',reviewStatus:'rejected'}]}}},meta8.public.neon);assert.equal(neo.length,1);assert.equal((await bridge.draft(neo[0],null,state6)).type,'naytto');
assert.ok(elements['sources-link'].href.includes('aineistot.html'));assert.ok(pels['sources-step'].href.includes('aineistot.html'));assert.ok(d.els['sources-link'].href.includes('aineistot.html'));
const srcPage=fs.readFileSync(path.join(root,'aineistot.html'),'utf8');new vm.Script(srcPage.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1]);console.log('PASS: '+ts.length+' Turso series, '+ns8.length+' Neon items, provenance, stable source identity, decimal/null, published schema, digest and source links');
})().catch(err=>{console.error(err);process.exitCode=1});

// Source page UI with fixture fetch: load, select, import and duplicate protection.
(async()=>{const page=fs.readFileSync(path.join(root,'aineistot.html'),'utf8'),app=page.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1],els=Object.fromEntries([...page.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new DeskEl(x[1])]));els.dataset.value='turso';let data=null;
const storage={getItem:()=>data,setItem:(_k,v)=>{data=v}};const fakeFetch=async url=>({ok:true,json:async()=>url==='data/lahteet.json'?meta8:url===meta8.sources.turso.file?turso8:neon8});
const env=vm.createContext({document:{getElementById:id=>els[id],createElement:t=>new DeskEl(t)},location:{search:'?teema=syntyvyys&maakunta=MK02'},localStorage:storage,fetch:fakeFetch,URL,URLSearchParams,TextEncoder,crypto:require('node:crypto').webcrypto});
vm.runInContext(registry+'\n'+vocab+'\n'+contextScript+'\n'+pathsScript+'\n'+deskScript+'\n'+sourceScript+'\n'+app,env);
await new Promise(r=>setImmediate(r));assert.equal(els.results.children.length,30);await els.results.children[0].handlers.click();assert.equal(els['detail-title'].textContent,turso8.series[0].title);assert.equal(els['import'].disabled,false);await els['import'].handlers.click();assert.equal(desk.parse(data).length,1);await els['import'].handlers.click();assert.equal(desk.parse(data).length,1);assert.match(els.message.textContent,/jo tutkimuspöydällä/);els.dataset.value='neon';await els.dataset.handlers.change();assert.ok(els.count.textContent.includes(String(neon8.phenomena.length+neon8.transitions.length)));await els.results.children[0].handlers.click();await els['import'].handlers.click();assert.equal(desk.parse(data).length,2);console.log('PASS: source browser UI fixture load, select, Turso/Neon import and duplicate protection');
})().catch(err=>{console.error(err);process.exitCode=1});
