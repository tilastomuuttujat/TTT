const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),data=path.join(root,'data'),read=p=>JSON.parse(fs.readFileSync(path.join(data,p),'utf8'));
const model=require('../aikasarja-malli.js'),ix=read('indikaattorirekisteri.json'),review=read('vertailukelpoisuus.json'),manifest=read('aikasarjavertailu.json');
const by=new Map(ix.recordFiles.flatMap(f=>read(f.file)).map(r=>[r.id,r]));
const series=new Map(manifest.files.flatMap(f=>read(f.file).series.map(s=>{const scan=f.source==='muutos-skanneri',id=f.source+':'+(scan?s.k:s.key);return [id,{...by.get(id),start:scan?s.y0:s.from,values:scan?s.v:s.values,commit:f.commit}];})));
const k='ttt-turso:eurostat.nordics.lfsa_ergan.y25_29',trio=[k,k+'.dk',k+'.se'].map(id=>series.get(id));
let p=model.buildPlan(trio,review,1995,2025);assert.equal(p.mode,'separate');assert.equal(p.panels.length,3);assert.equal(p.canAccept,true);
p=model.buildPlan(trio,review,1995,2025,true);assert.equal(p.mode,'conditional');assert.equal(p.panels[0].lines.length,3);assert.equal(p.common.length,31);
const unknown=series.get('ttt-turso:eurostat.nordics.lfsa_ergan.y30_34');assert.equal(model.buildPlan([trio[0],trio[1],unknown],review,1995,2025,true).mode,'separate');
const neg=review.pairs.find(p=>p.status==='not-comparable');assert.equal(model.buildPlan([series.get(neg.a),series.get(neg.b)],review,1995,2025,true).mode,'separate');
const mirror=review.pairs.find(p=>p.status==='comparable'),mirrorSeries=[series.get(mirror.a),series.get(mirror.b)];
assert.equal(model.buildPlan(mirrorSeries,review,2019,2025).mode,'identical');
const conversion=review.pairs.find(p=>p.status==='convertible'),conversionSeries=[series.get(conversion.b),series.get(conversion.a)];
p=model.buildPlan(conversionSeries,review,1975,2025,true);assert.equal(p.mode,'converted');assert.equal(p.panels[0].lines[1].points[0].value,100);assert.ok(Math.abs(p.panels[0].lines[1].points[50].value-p.panels[0].lines[0].points[50].value)<.1);assert.equal(model.valueAt(conversionSeries[1],1975),21.06);
assert.equal(model.buildPlan(conversionSeries,review,1975,2025,false).mode,'separate');
assert.equal(model.buildPlan(trio,review,1800,1802,true).mode,'separate');
const g=[{year:2000,value:0},{year:2001,value:null},{year:2002,value:2}];assert.equal(model.segments(g).length,2);assert.equal(model.segments(g)[0][0].value,0);
assert.throws(()=>model.buildPlan([trio[0],trio[0]],review,1995,2025),/Virheellinen/);
assert.match(model.csv(conversionSeries,p),/original_value/);assert.match(model.csv(conversionSeries,p),/21\.06/);
const html=fs.readFileSync(path.join(root,'aikasarjavertailu.html'),'utf8');new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log('PASS: country trio, conditional acceptance, unreviewed and rejected pairs, identical snapshot, verified conversion, missing-value gaps and CSV');

class El{
 constructor(tag,registry){this.tagName=tag;this.registry=registry;this.children=[];this.handlers={};this.style={};this.dataset={};this.value='';this.textContent='';this.className='';this.clientWidth=600;this.clientHeight=260;this.checked=false;this.classList={add:k=>{this.className=k},remove:k=>{this.className=''}};}
 set id(v){this.registry[v]=this;}
 append(n){this.children.push(n);}
 replaceChildren(...n){this.children=n;this.textContent='';this.value='';}
 setAttribute(){}
 addEventListener(k,v){this.handlers[k]=v;}
 getContext(){return new Proxy({}, {get:()=>()=>{},set:()=>true});}
 querySelector(q){let match=q==='tr.selected'?x=>x.tagName==='tr'&&x.className==='selected':x=>String(x.dataset.year)===q.match(/data-year="([^"]+)"/)?.[1];const flat=this.children.flatMap(function walk(n){return [n,...n.children.flatMap(walk)];});return flat.find(match)||null;}
}
async function ui(stale=false,query=''){
 const ids={};for(const x of html.matchAll(/\bid="([^"]+)"/g))ids[x[1]]=new El('div',ids);
 const env=vm.createContext({document:{getElementById:k=>ids[k],createElement:t=>new El(t,ids)},console,TextEncoder,TextDecoder,URL,URLSearchParams,crypto:require('node:crypto').webcrypto,location:{search:query},history:{replaceState(){}},window:{addEventListener(){}},devicePixelRatio:1,
 fetch:async u=>{let buf=fs.readFileSync(path.join(root,u));if(stale&&u.endsWith('nordic-turso.json'))buf=Buffer.concat([buf,Buffer.from(' ')]);return {ok:true,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)};}});
 vm.runInContext(fs.readFileSync(path.join(root,'aikasarja-malli.js'),'utf8'),env);
 await vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],env);
 if(stale){assert.match(ids.error.textContent,/muuttunut/);return;}
 assert.equal(ids.error.textContent,'');assert.equal(ids.mode.dataset.mode,'separate');assert.equal(ids.charts.children.length,query?2:3);
 ids.accept.checked=true;ids.accept.handlers.change();assert.equal(ids.mode.dataset.mode,query?'converted':'conditional');assert.equal(ids.charts.children.length,1);
 ids.from.value='2030';ids.from.handlers.change();assert.equal(ids.csv.disabled,true);assert.match(ids['range-error'].textContent,/Valitse kokonaisluvut/);
}
(async()=>{await ui();await ui(false,'?'+new URLSearchParams({a:conversion.a,b:conversion.b,alku:'1975',loppu:'2025'}));await ui(true);console.log('PASS: DOM boot, selection, chart rendering calls, deep link, invalid range, stale source denial');})().catch(err=>{console.error(err);process.exitCode=1;});
