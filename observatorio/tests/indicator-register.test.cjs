'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict'), crypto=require('node:crypto').webcrypto;
const root=path.resolve(__dirname,'..'), page=fs.readFileSync(path.join(root,'indikaattorirekisteri.html'),'utf8'), index=JSON.parse(fs.readFileSync(path.join(root,'data/indikaattorirekisteri.json'),'utf8'));
class El{constructor(){this.children=[];this.handlers={};this.value='';this.textContent='';this.hidden=false;}append(n){n.parentElement=this;this.children.push(n);}replaceChildren(){this.children=[];}setAttribute(k,v){this[k]=v;}addEventListener(k,v){this.handlers[k]=v;}}
const els=Object.fromEntries([...page.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El()]));
const fakeFetch=async url=>{const b=fs.readFileSync(path.join(root,url));return {ok:true,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};};
const sandbox={document:{getElementById:id=>els[id],createElement:()=>new El()},location:{search:'?teema=asuminen'},URL,URLSearchParams,TextDecoder,crypto,fetch:fakeFetch};
(async()=>{vm.createContext(sandbox);await vm.runInContext(page.match(/<script>([\s\S]*?)<\/script>/)[1],sandbox);
assert.equal(els.error.textContent,'');assert.match(els.count.textContent,new RegExp(String(index.stats.records)));assert.equal(els.items.children.length,40);
els.filter.value='candidate';els.filter.handlers.change();assert.ok(els.items.children.length>0);
els.filter.value='';els.query.value='fi.histlabour.lfs2019.employment_rate';els.query.handlers.input();assert.ok(els.items.children.length>=2);
const btn=els.items.children.find(x=>x.children.some(c=>String(c.textContent).includes('TTT · Turso-otos')));assert.ok(btn);btn.handlers.click();assert.ok(els.detail.children.some(c=>String(c.textContent).includes('Sama avain')));
assert.ok(els.detail.children.some(c=>String(c.href).includes('sarja=fi.histlabour.lfs2019.employment_rate')));
els['phen-query'].value='asuminen';els['phen-query'].handlers.input();assert.ok(els.phenomena.children.length>0);console.log('PASS: checksummed registry, search, filters, source comparison and deep links');
})().catch(err=>{console.error(err);process.exitCode=1;});
