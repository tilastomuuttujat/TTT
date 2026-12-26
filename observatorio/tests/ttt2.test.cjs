'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..','ttt2'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),d=JSON.parse(read('aineisto.json')),m=require('../ttt2/malli.js'),r=require('../data/alueuudistuminen99.json');
assert.equal(m.validate(d),d);assert.equal(d.phases.flatMap(p=>p.hypotheses).length,10);assert.equal(d.sources.length,12);assert.equal(m.filter(d.phases[0],'H101-3').length,1);
const copy=structuredClone(d);copy.phases[0].hypotheses[0].sources=['missing'];assert.throws(()=>m.validate(copy));
for(const year of r.years.slice(0,-1)){const x=m.populationSummary(r,year);assert.equal(x.count,308);assert.equal(x.now,5652881);assert.ok(x.topTenNow>0&&x.topTenNow<100);assert.ok(x.topTenBase>0&&x.topTenBase<100);assert.equal(m.regions(r,year).length,308);}
assert.equal(m.regions(r,1990).find(x=>x.id==='KU091').now,694392);assert.throws(()=>m.regions(r,2025));
const c=m.cost({population:10000,fixed:2000000,variable:500,change:-20});assert.deepEqual(c,{after:8000,beforeTotal:7000000,afterTotal:6000000,beforePer:700,afterPer:750});assert.throws(()=>m.cost({population:0,fixed:2,variable:1,change:0}));assert.throws(()=>m.cost({population:1,fixed:2,variable:1,change:-100}));assert.equal(m.cost({population:1,fixed:0,variable:1,change:100}).afterPer,1);
assert.equal(m.gate(d.phases[1],[]).missing.length,5);assert.equal(m.gate(d.phases[1],d.phases[1].gates.map(g=>g.id)).ready,true);
for(const f of ['index.html','../index.html','../../index.html'])assert.match(read(f),/TTT II/);
for(const f of ['index.html','vaihe101.html','vaihe102.html']){const html=read(f);for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){if(/^https?:/.test(url))continue;assert.ok(fs.existsSync(path.resolve(root,url))||['../alueuudistuminen99.html'].includes(url),url);}}
class Element{constructor(t){this.tagName=t;this.children=[];this.value='';this.listeners={};this.textContent='';this.style={};}append(...ns){this.children.push(...ns);}replaceChildren(...ns){this.children=ns;}addEventListener(k,f){this.listeners[k]=f;}}
async function ui(phase){const nodes={},html=read('vaihe'+phase+'.html');for(const [,id] of html.matchAll(/id="([^"]+)"/g))nodes[id]=new Element('div');
 for(const [k,v] of Object.entries({year:'1990',order:'change',population:'10000',fixed:'2000000',variable:'500',change:'-20'}))if(nodes[k])nodes[k].value=v;
 await vm.runInNewContext(read('nakyma.js'),{TTT2:m,document:{body:{dataset:{phase:String(phase)}},getElementById:id=>nodes[id],createElement:t=>new Element(t),createTextNode:t=>t},fetch:async url=>({ok:true,json:async()=>url==='aineisto.json'?d:r})});
 assert.match(nodes.status.textContent,/5 koeteltavaa/);assert.equal(nodes.timeline.children.length,7);assert.equal(nodes.hypotheses.children.length,5);nodes.search.value='H'+phase+'-1';nodes.search.listeners.input();assert.equal(nodes.hypotheses.children.length,1);
 if(phase===101){assert.equal(nodes['region-rows'].children.length,308);nodes.municipality.value='Helsinki';nodes.municipality.listeners.input();assert.equal(nodes['region-rows'].children.length,1);assert.equal(nodes['cost-result'].children.length,3);nodes.population.value='';nodes.population.listeners.input();assert.equal(nodes['cost-result'].children.length,0);}
 else{assert.match(nodes['gate-result'].textContent,/Käsittelemättä/);for(const lab of nodes.gates.children)lab.children[0].checked=true;nodes.gates.children[0].children[0].listeners.change();assert.match(nodes['gate-result'].textContent,/riippumaton näyttö/);}
}
(async()=>{await ui(101);await ui(102);console.log('PASS: TTT II data, source references, regional statistics, cost scenario, assessment gates, navigation, UI filters and invalid input');})().catch(e=>{console.error(e);process.exitCode=1;});
