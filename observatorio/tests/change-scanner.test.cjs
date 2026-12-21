const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),data=path.join(root,'data'),read=p=>JSON.parse(fs.readFileSync(path.join(data,p),'utf8'));
const model=require('../muutosskanneri-malli.js'),compare=require('../aikasarja-malli.js'),manifest=read('aikasarjavertailu.json'),ix=read('indikaattorirekisteri.json'),review=read('vertailukelpoisuus.json');
const by=new Map(ix.recordFiles.flatMap(f=>read(f.file)).map(r=>[r.id,r]));
const series=new Map(manifest.files.flatMap(f=>read(f.file).series.map(s=>{const scan=f.source==='muutos-skanneri',id=f.source+':'+(scan?s.k:s.key);return [id,{...by.get(id),start:scan?s.y0:s.from,values:scan?s.v:s.values,commit:f.commit}];})));
const make=(values,id='test',start=2000)=>({id,start,values,yearBasis:'calendar',unit:'%'});
assert.equal(model.scanSeries(make(Array(20).fill(0)),2000,2019).events.length,0);
assert.equal(model.scanSeries(make(Array.from({length:20},(_,i)=>i)),2000,2019).events.length,0);
assert.equal(model.scanSeries(make([1,null,3,4,5]),2000,2004).scale,null);
const step=make([...Array(10).fill(10),...Array(10).fill(20)]);
let ev=model.scanSeries(step,2000,2019).events;assert.ok(ev.some(e=>e.type==='shift'&&e.year===2010&&e.consistent===5));assert.ok(ev.some(e=>e.type==='shock'&&e.year===2010&&e.returnYear===null));
const recovered=make([...Array(10).fill(10),2,3,6,10,...Array(6).fill(10)]);
ev=model.scanSeries(recovered,2000,2019).events;assert.ok(ev.some(e=>e.type==='shock'&&e.year===2010&&e.returnYear===2013));
const gap=make([...Array(10).fill(10),2,null,10,...Array(7).fill(10)]);
ev=model.scanSeries(gap,2000,2019).events;assert.ok(ev.some(e=>e.type==='shock'&&e.year===2010&&e.reason==='gap'&&e.returnYear===null));
const turn=make(Array.from({length:24},(_,i)=>i<=11?3*i:33-3*(i-11)));
assert.ok(model.scanSeries(turn,2000,2023,2).events.some(e=>e.type==='turn'&&e.reversal));
const a=series.get('ttt-turso:eurostat.nordics.lfsa_ergan.y25_29.dk'),b=series.get('ttt-turso:eurostat.nordics.lfsa_ergan.y25_29');
assert.equal(model.divergence(a,b,compare.buildPlan([a,b],review,1995,2025,false)).status,'blocked');
let d=model.divergence(a,b,compare.buildPlan([a,b],review,1995,2025,true));assert.equal(d.status,'signal');assert.equal(d.direction,'narrowing');assert.ok(Math.abs(d.delta+6.7)<1e-8);
assert.ok(model.scanSeries(a,1995,2025).events.some(e=>e.year===2008&&e.type==='turn'));
const neg=review.pairs.find(p=>p.status==='not-comparable'),x=series.get(neg.a),y=series.get(neg.b);assert.equal(model.divergence(x,y,compare.buildPlan([x,y],review,1995,2025,true)).status,'blocked');
let seed=12345;const diffs=Array.from({length:70},()=>{seed=(1664525*seed+1013904223)>>>0;return seed/2**32-.5;});
const cum=(f,offset)=>{let v=offset;return Array.from({length:60},(_,i)=>v+=f(i));};
const x1=make(cum(i=>diffs[i+5],100),'a',1960),x2=make(cum(i=>diffs[i+3],1000),'b',1960);
const lag=model.lag(x1,x2,1960,2019,3,true);assert.equal(lag.status,'signal');assert.equal(lag.best.lag,2);assert.ok(lag.best.r>.999);assert.equal(lag.n,53);
assert.equal(model.lag(x1,x2,1960,2019,3,false).status,'blocked');
assert.equal(model.lag(x1,x2,1960,2019,3,true,true).status,'blocked');
assert.equal(model.lag({...x1,yearBasis:'graduation'},x2,1960,2019,3,true).status,'blocked');
assert.equal(model.lag(x1,x2,1960,1970,3,true).status,'insufficient');
assert.equal(model.pearson([1,1],[1,2]),null);
const html=fs.readFileSync(path.join(root,'muutosskanneri.html'),'utf8');new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log('PASS: stable and linear series, shift, return, gap, trend reversal, actual Nordic gap, pair gating, fixed-sample lag and missing-data checks');

class El{
 constructor(tag,registry){this.tagName=tag;this.registry=registry;this.children=[];this.handlers={};this.style={};this.dataset={};this.value='';this.textContent='';this.checked=false;}
 set id(v){this.registry[v]=this;}
 append(n){this.children.push(n);}
 replaceChildren(...n){this.children=n;this.textContent='';this.value='';}
 setAttribute(){}
 addEventListener(k,v){this.handlers[k]=v;}
}
async function ui(stale=false,query=''){
 const ids={};for(const x of html.matchAll(/\bid="([^"]+)"/g))ids[x[1]]=new El('div',ids);
 ids.factor.value='3';ids.lagmax.value='3';ids.sort.value='year';
 const env=vm.createContext({document:{getElementById:k=>ids[k],createElement:t=>new El(t,ids)},console,TextEncoder,TextDecoder,URL,URLSearchParams,crypto:require('node:crypto').webcrypto,location:{search:query},history:{replaceState(){}},
 fetch:async u=>{let buf=fs.readFileSync(path.join(root,u));if(stale&&u.endsWith('nordic-turso.json'))buf=Buffer.concat([buf,Buffer.from(' ')]);return {ok:true,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)};}});
 for(const p of ['aikasarja-malli.js','muutosskanneri-malli.js'])vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),env);
 await vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],env);
 if(stale){assert.match(ids.error.textContent,/muuttunut/);return;}
 assert.equal(ids.error.textContent,'');assert.equal(ids.summary.children.length,5);assert.ok(ids.events.children.length>0);
 const old=parseInt(ids.summary.children[3].children[0].textContent);
 assert.equal(old,0);ids.gap.checked=true;ids.gap.handlers.change();
 if(!query)assert.equal(Number(ids.summary.children[3].children[0].textContent),2);
 ids.lag.checked=true;ids.lag.handlers.change();assert.ok(ids.pairResults||ids['pair-results']);
 ids.filter.value='turn';ids.filter.handlers.change();assert.ok(ids['result-count'].textContent.includes('signaalia'));
 ids.from.value='2030';ids.from.handlers.change();assert.match(ids['range-error'].textContent,/Valitse kokonaisluvut/);assert.equal(ids.events.children.length,0);
}
(async()=>{await ui();await ui(false,'?'+new URLSearchParams({a:a.id,b:b.id,alku:'1995',loppu:'2025'}));await ui(true);console.log('PASS: DOM boot, selection, comparison acceptance, deep link, invalid range, stale source denial');})().catch(err=>{console.error(err);process.exitCode=1;});
