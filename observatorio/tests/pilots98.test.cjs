'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),d=require('../data/kokeilut98.json'),m=require('../kokeilut98-malli.js'),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
cp.execFileSync(process.execPath,[path.join(root,'tools/build-pilots98.cjs'),'--check'],{stdio:'inherit'});
assert.equal(m.validate(d),d);assert.equal(d.pilots.length,5);assert.equal(d.facts.length,6);for(const x of d.sourceFiles)assert.equal(crypto.createHash('sha256').update(read(x.file)).digest('hex'),x.sha256);
const expected=[5,14,11,6,0.6];
for(const [i,p] of d.pilots.entries()){
 const x=m.example(p),r=m.assess(p,x);near(r.effect,expected[i]);near(r.resource,63);near(r.unpaid,48);near(r.publicCash,-60);assert.equal(r.status,'hold');assert.equal(r.interval,null);assert.equal(r.conservative,null);assert.equal(r.missing.length,7);
 const empty=m.assess(p,m.empty());assert.equal(empty.effect,null);assert.equal(empty.resource,null);assert.equal(empty.status,'hold');
 const bad=m.assess(p,{...m.empty(),harm:'yes'});assert.equal(bad.status,'stop');
 const x0={...x,values:[0,0,0,0]};near(m.assess(p,x0).effect,0);
 assert.throws(()=>m.assess(p,{...x,values:[-1,0,0,0]}));assert.throws(()=>m.assess(p,{...x,lower:0}));assert.throws(()=>m.assess(p,{...x,lower:100,upper:101}));assert.throws(()=>m.assess(p,{...x,drift:-1}));assert.throws(()=>m.assess(p,{...x,costs:{...x.costs,hourValue:-1}}));
 const missing=m.assess(p,{...x,costs:{...x.costs,ngo:null}});assert.equal(missing.resource,null);
 const cash=m.assess(p,{...x,costs:{...x.costs,publicCash:123}});near(cash.resource,r.resource);
}
const p=d.pilots[1],x=m.example(p),complete={...x,mode:'user',harm:'no',lower:12,upper:16,checks:Object.fromEntries(m.checks.map(([k])=>[k,true])),costs:{...x.costs,budget:65}};
assert.equal(m.assess(p,complete).status,'candidate');near(m.assess(p,complete).conservative,10);
assert.equal(m.assess(p,{...complete,harm:'yes'}).status,'stop');
assert.equal(m.assess(p,{...complete,harm:'unknown'}).status,'hold');
assert.equal(m.assess(p,{...complete,checks:{...complete.checks,persistence:false}}).status,'continue');
assert.equal(m.assess(p,{...complete,checks:{...complete.checks,equity:false}}).status,'hold');
assert.equal(m.assess(p,{...complete,drift:7}).status,'revise');
assert.equal(m.assess(p,{...complete,costs:{...complete.costs,budget:0}}).status,'revise');
assert.equal(m.assess(p,{...complete,lower:null,upper:null}).status,'hold');
assert.equal(m.assess(p,{...complete,values:[60,40,40,44],lower:-26,upper:-20}).status,'stop');
for(const f of ['index','ansaintakyky','tutkimuspoyta','uudistusportfolio97'])assert.ok(read(f+'.html').includes('kokeilut98.html'));
const nodes={},html=read('kokeilut98.html');class Element{constructor(tag){this.tagName=tag;this.children=[];this.value='';this.checked=false;this.listeners={};this.textContent='';this.attrs={};}append(...ns){this.children.push(...ns);for(const n of ns){if(n.id)nodes[n.id]=n;for(const c of n.children||[])if(c.id)nodes[c.id]=c;}}replaceChildren(...ns){this.children=[];this.append(...ns);}addEventListener(k,f){this.listeners[k]=f;}setAttribute(k,v){this.attrs[k]=v;}click(){}}
for(const x of html.matchAll(/id="([^"]+)"/g))nodes[x[1]]=new Element('div');
(async()=>{await vm.runInNewContext(read('kokeilut98.js'),{Pilots98:m,document:{getElementById:id=>nodes[id],createElement:t=>new Element(t)},fetch:async()=>({ok:true,json:async()=>d}),URL,Blob,setTimeout,console});assert.match(nodes.status.textContent,/5 ehdotettua/);assert.equal(nodes.cards.children.length,5);assert.equal(nodes.result.attrs['data-status'],'hold');assert.equal(nodes.export.disabled,false);nodes['pick-ai'].listeners.click();assert.equal(nodes.v0.value,'3');nodes.mode.value='user';nodes.mode.listeners.change();assert.equal(nodes.v0.value,'');assert.equal(nodes.result.attrs['data-status'],'hold');nodes.v0.value='2';nodes.form.listeners.input();assert.equal(nodes.export.disabled,true);nodes.harm.value='yes';nodes.form.listeners.submit({preventDefault(){}});assert.equal(nodes.result.attrs['data-status'],'stop');assert.equal(nodes.export.disabled,false);console.log('PASS: replay, source fingerprints, five protocols, signed DiD, missing values, resource accounting, sensitivity, independent interval, all gates, UI and export');})().catch(e=>{console.error(e);process.exitCode=1;});
