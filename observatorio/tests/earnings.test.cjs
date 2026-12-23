'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx=vm.createContext({URLSearchParams,URL,Intl,console});
for(const f of ['ansaintakyky-aineisto.js','ansaintakyky-malli.js','ansaintakyky-veroaineisto.js','ansaintakyky-veromalli.js'])vm.runInContext(read(f),ctx,{filename:f});
const M=vm.runInContext('ATLAS_EARNINGS',ctx),plain=x=>JSON.parse(JSON.stringify(x));
assert.equal(M.comparison.length,4);assert.deepEqual(plain(M.comparison.map(c=>c.fullTime)),[64.5,67.5,61.4,63.5]);for(const c of M.comparison)assert(Math.abs(c.fullTime+c.partPopulation+c.notEmployed-100)<.11);
assert.deepEqual(plain(M.read('?alku=1995&loppu=2050&verrokit=se-dk')),{from:1995,to:2050,selected:['FIN','SWE','DNK']});assert.equal(M.read('?alku=2050&loppu=1991').from,1990);
for(const s of M.D.historical)for(const c of M.D.countries){assert.equal(M.points(s,c.id,2008,2008)[0].value,100);assert.equal(M.points(s,c.id,2026,2050).length,0);assert(M.points(s,c.id,1990,2025).every(p=>p.year<=2024))}
for(const s of M.D.finland)assert(M.points(s,'FIN',1990,2050).length>=30);assert.equal(M.D.finland.find(s=>s.id.includes('wages_real')).values.at(-1),114500);
const raw={country:'FIN',year:2025,population:100,median:42000,counts:[20,10,10,10,20,20,10]},d=M.distribution(raw);assert.equal(d.thresholds.find(p=>p.threshold===75).count,50);assert.equal(d.thresholds.find(p=>p.threshold===100).share,30);assert.equal(d.shares.reduce((a,b)=>a+b),100);
for(const bad of [{population:99},{median:0},{year:2050},{counts:[20,10,10,10,20,20,NaN]},{counts:[-1,31,10,10,20,20,10]}])assert.throws(()=>M.distribution({...raw,...bad}));
const r=M.scenario({population:10000,additionalRate:3,annualEarnings:30000,taxShare:25,transferReduction:4000,annualCost:3000});assert.equal(r.persons,300);assert.equal(r.gross,9000000);assert.equal(r.net,2550000);assert.equal(M.scenario({additionalRate:0}).net,0);assert.equal(M.normalize({additionalRate:100}).additionalRate,23.7);assert.equal(M.normalize({annualEarnings:''}).annualEarnings,30000);
const html=read('ansaintakyky.html'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size);
class El{constructor(){this.children=[];this.value='';this.style={};this.attrs={}}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}checkValidity(){return true}}
const els=Object.fromEntries(ids.map(i=>[i,new El()]));Object.assign(ctx,{document:{getElementById:id=>els[id],createElement:()=>new El(),createElementNS:()=>new El()},location:{search:'',pathname:'/observatorio/ansaintakyky.html'},history:{replaceState(){}}});
vm.runInContext(read('ansaintakyky.js'),ctx);assert.equal(els.headline.children.length,4);assert.equal(els.bars.children.length,4);assert.equal(els.charts.children.length,2);assert.equal(els['fi-history'].children.length,4);assert.equal(els['bin-fields'].children.length,7);assert.equal(els['scenario-results'].children.length,4);assert.equal(els['dist-comparison'].children.length,0);els['from'].value='2026';els['to'].value='2050';els['apply-range'].onclick();assert.match(els.charts.children[0].children[2].textContent,/Ei havaintoja/);
console.log('PASS: ansaintakyky, source series, threshold validation, scenario, context and UI smoke');

const T=vm.runInContext('ATLAS_EARNINGS_TAX',ctx),last=T.D.distributions.at(-1),first=T.D.distributions[0];
assert.equal(T.D.wages.at(-1).persons,2978621);assert.equal(T.D.wages.at(-1).median,35767);
assert.equal(T.changes(T.D.wages[0],T.D.wages[2]).persons,-26611);
for(const d of T.D.distributions){assert.equal(d.bins.reduce((a,b)=>a+b.count,0),d.total)}
const exact=T.thresholdBounds(last.bins,last.total,40000),split=T.thresholdBounds(last.bins,last.total,35767);
assert.equal(exact.min,1597883);assert.equal(exact.max,exact.min);assert.equal(split.min,exact.min);assert.equal(split.max,3231141);assert(!split.exact);
assert.equal(T.thresholdBounds(first.bins,first.total,40000).min,1533264);
assert.equal(T.thresholdBounds(last.bins,last.total,200000).min,14241);
assert.throws(()=>T.thresholdBounds(last.bins,last.total+1,40000));assert.throws(()=>T.thresholdBounds(last.bins.map((b,i)=>({...b,count:i===0?null:b.count})),last.total,40000));assert.throws(()=>T.thresholdBounds(last.bins.map((b,i)=>({...b,lo:i===1?19999:b.lo})),last.total,40000));
els['tax-year'].value='2025';els['tax-threshold'].value='40000';vm.runInContext(read('ansaintakyky-veronakyma.js'),ctx);
assert.equal(els['tax-wage-head'].children.length,4);assert.equal(els['tax-wages'].children.length,3);assert.equal(els['tax-bands'].children.length,7);assert.equal(els['tax-registry'].children.length,6);assert.equal(els['tax-bound'].children.length,2);
els['tax-median'].onclick();assert.equal(Number(els['tax-threshold'].value),35767);assert.match(els['tax-bound-note'].textContent,/leikkaa/);
els['tax-year'].value='2024';els['tax-year'].onchange();assert.equal(els['tax-bands'].children.length,7);
els['tax-threshold'].value='';els['tax-threshold'].oninput();assert.equal(els['tax-bound'].children.length,0);
console.log('PASS: Verohallinto observations, bounds, sources, UI');
