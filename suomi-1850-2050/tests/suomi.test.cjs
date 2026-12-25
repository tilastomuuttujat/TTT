'use strict';
// Suomi 1850–2050: aineiston eheys, synteesikytkentä ja käyttöliittymän savutesti.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),vm=require('node:vm');
const root=path.join(__dirname,'..'),repo=path.join(root,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const m=require('../suomi-malli.js'),pop=require('../data/vaesto.json'),syn=require('../../observatorio/data/synteesi82.json');
let reg=null;try{reg=require('../../observatorio/data/tutkimusrekisteri.json');}catch{}
cp.execFileSync(process.execPath,[path.join(root,'tools/build-vaesto.cjs'),'--check'],{stdio:'inherit'});
assert.deepEqual(m.validatePopulation(pop),[]);assert.deepEqual(m.validateSynthesis(syn),[]);
// Tunnetut viralliset luvut (Tilastokeskus 11rb ja väestöennuste 2024)
assert.equal(m.rowAt(pop,1850).population,1636900);assert.equal(m.rowAt(pop,1950).population,4029803);assert.equal(m.rowAt(pop,2025).population,5652881);
assert.equal(m.rowAt(pop,2035).population,5899586);assert.ok(m.isProjected(pop,2026));assert.ok(!m.isProjected(pop,2025));
// Ennuste ei saa laskea väkilukua 2025→2035 (vanhan sivun virhe)
assert.ok(m.rowAt(pop,2035).population>m.rowAt(pop,2025).population);
// Jaksot kattavat 1850–2050 ja niiden luvut lasketaan aineistosta
for(const e of syn.eras){const s=m.eraStats(pop,e);assert.ok(Number.isFinite(s.popFrom)&&Number.isFinite(s.popTo),e.id);}
assert.equal(m.eraStats(pop,syn.eras[6]).projected,true);
if(reg){const p=m.evidenceProfile(reg);assert.ok(p.total>0);assert.equal(Object.values(p.byLevel).reduce((a,b)=>a+b,0),p.total);assert.ok(!Object.keys(p.byClass).some(k=>['P','M'].includes(k)));}
// Sivulla ei ole lähteettömiä kovakoodattuja lukuja
const html=read('index.html'),js=read('app.js');
for(const bad of ['90 %','5,4 M','yhdeksän peräkkäistä','yleinen historiallinen tieto'])assert.ok(!html.includes(bad)&&!js.includes(bad),'poistettu väite palasi: '+bad);
for(const id of ['keyfigures','status','chart','readout','pop-table','eras','ability-filter','theses','evidence','sources','research-sources','limits'])assert.ok(html.includes('id="'+id+'"'),id);
// Selaimen savutesti minimaalisella DOMilla
class N{constructor(t){this.tagName=t;this.children=[];this.attrs={};this.textContent='';this.listeners={};this.style={};this.className='';this.clientWidth=1000;this.classList={toggle:()=>true,remove:()=>{}};}append(...c){this.children.push(...c);}replaceChildren(...c){this.children=c;}setAttribute(k,v){this.attrs[k]=v;}addEventListener(k,f){this.listeners[k]=f;}querySelectorAll(){return [];}getBoundingClientRect(){return {left:0,width:1000};}}
const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(x=>[x[1],new N('div')]));
const files={'data/vaesto.json':pop,'../observatorio/data/synteesi82.json':syn,'../observatorio/data/tutkimusrekisteri.json':reg};
const ctx={window:{SUOMI1850:m},document:{getElementById:id=>nodes[id],createElement:t=>new N(t),createElementNS:(_,t)=>new N(t),createTextNode:t=>t},fetch:async u=>files[u]?{ok:true,json:async()=>files[u]}:{ok:false,status:404},console};
(async()=>{await vm.runInNewContext(js,ctx);
 assert.match(nodes.status.textContent,/Väestöaineisto haettu/);assert.equal(nodes.keyfigures.children.length,4);
 assert.equal(nodes.eras.children.length,syn.eras.length);assert.equal(nodes.theses.children.length,syn.theses.length);
 assert.match(nodes.readout.textContent,/5\s652\s881/);
 const filt=nodes['ability-filter'].children[1];filt.listeners.click();assert.equal(nodes.theses.children.length,syn.theses.filter(t=>t.abilities.includes(syn.abilities[0].id)).length);
 console.log('PASS: Suomi 1850–2050 väestöaineisto, synteesikytkentä, poistetut virheet ja UI-savutesti');
})().catch(e=>{console.error(e);process.exitCode=1;});
