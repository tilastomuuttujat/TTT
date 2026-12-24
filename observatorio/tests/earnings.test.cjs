'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx=vm.createContext({URLSearchParams,URL,Intl,console});
for(const f of ['ansaintakyky-aineisto.js','ansaintakyky-malli.js','ansaintakyky-veroaineisto.js','ansaintakyky-veromalli.js','ansaintakyky-rakenneaineisto.js','ansaintakyky-rakennemalli.js','ansaintakyky-eriytymisaineisto.js','ansaintakyky-eriytymismalli.js','ansaintakyky-teollisuusaineisto.js','ansaintakyky-teollisuusmalli.js','ansaintakyky-vientiaineisto.js','ansaintakyky-vientimalli.js','ansaintakyky-tuloaineisto.js','ansaintakyky-tulomalli.js','ansaintakyky-menot-aineisto.js','ansaintakyky-menot-malli.js','ansaintakyky-rahoitusmalli.js','ansaintakyky-simulaatiomalli.js','ansaintakyky-kalibrointiaineisto.js','ansaintakyky-kalibrointimalli.js','ansaintakyky-kayttamatonaineisto.js','ansaintakyky-kayttamatonmalli.js','ansaintakyky-kantokykyaineisto.js','ansaintakyky-kantokykymalli.js','ansaintakyky-tuottavuusaineisto.js','ansaintakyky-tuottavuusmalli.js','ansaintakyky-a64-meta.js','ansaintakyky-a64-fi.js','ansaintakyky-a64-se.js','ansaintakyky-a64-dk.js','ansaintakyky-a64-no.js','ansaintakyky-a64-malli.js','ansaintakyky-uudistumisaineisto.js','ansaintakyky-uudistumismalli.js','ansaintakyky-ketjuaineisto.js','ansaintakyky-ketjumalli.js','ansaintakyky-uudistumisskenaario-malli.js','ansaintakyky-veturiaineisto.js','ansaintakyky-veturimalli.js','ansaintakyky-arvoketjuaineisto-fi.js','ansaintakyky-arvoketjuaineisto-dk.js','ansaintakyky-arvoketjumalli.js','ansaintakyky-arvonjakoaineisto.js','ansaintakyky-arvonjakomalli.js','ansaintakyky-paaomaaineisto.js','ansaintakyky-paaomamalli.js','ansaintakyky-kayttoarvoaineisto.js','ansaintakyky-kayttoarvomalli.js','ansaintakyky-aluekohtantoaineisto.js','ansaintakyky-aluekohtantomalli.js','ansaintakyky-asutuskustannusaineisto.js','ansaintakyky-asutuskustannusmalli.js','ansaintakyky-asuntoloukkuaineisto.js','ansaintakyky-asuntoloukkumalli.js','ansaintakyky-valuuttaaineisto.js','ansaintakyky-valuuttamalli.js','ansaintakyky-palvelurakenneaineisto.js','ansaintakyky-palvelurakennemalli.js','ansaintakyky-instituutioaineisto.js','ansaintakyky-instituutiomalli.js','ansaintakyky-uudistusviiveaineisto.js','ansaintakyky-uudistusviivemalli.js','ansaintakyky-uudistusvaikutusaineisto.js','ansaintakyky-uudistusvaikutusmalli.js','ansaintakyky-vastuu-tilastot.js','ansaintakyky-vastuu-aineisto.js','ansaintakyky-vastuu-malli.js'])vm.runInContext(read(f),ctx,{filename:f});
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

const S=vm.runInContext('ATLAS_EARNINGS_STRUCTURE',ctx);
assert.equal(S.D.rows.length,8);
for(const year of [2024,2025]){
 const rows=S.compare(year);assert.equal(rows.length,4);assert(rows.every(r=>r.medianThresholdShare===null));
 assert.equal(rows[0].wagesIndex,100);assert.equal(rows[0].gvaIndex,100);
 for(const r of rows)assert(Math.abs(r.wagesPerWorkingAge-r.gvaPerWorkingAge*r.wageShare)<1e-8);
 for(const peer of ['SE','DK','NO']){const d=S.decompose(year,peer);assert(Math.abs(d.wageGap-d.outputComponent-d.shareComponent)<1e-8)}
}
const fi25=S.compare(2025)[0];assert.equal(fi25.population,3166179);assert.equal(fi25.employment,76.3);assert.equal(Math.round(fi25.wagesPerWorkingAge),36201);assert.equal(Math.round(fi25.gvaPerWorkingAge),77777);
const sw25=S.compare(2025).find(r=>r.country==='SE');assert.equal(sw25.employment,81.8);assert.equal(Math.round(sw25.wagesPerWorkingAge),39184);assert.equal(Math.round(sw25.gvaPerWorkingAge),90166);
assert.equal(Math.round(S.decompose(2025,'SE').wageGap),2983);
assert.throws(()=>S.derive({...fi25,population:0}));assert.throws(()=>S.derive({...fi25,medianThresholdShare:101}));assert.throws(()=>S.compare(2050));assert.throws(()=>S.decompose(2025,'FI'));
els['structure-year'].value='2025';els['structure-peer'].value='SE';vm.runInContext(read('ansaintakyky-rakennenakyma.js'),ctx);
assert.equal(els['structure-cards'].children.length,4);assert.equal(els['structure-table'].children.length,4);assert.equal(els['structure-bars'].children.length,4);assert.equal(els['structure-decomposition'].children.length,4);assert.equal(els['structure-sources'].children.length,3);
assert.match(els['structure-equation'].textContent,/Hajotelma/);assert.match(els['structure-table'].children[0].children[3].textContent,/ei tietoa/);
const oldEquation=els['structure-equation'].textContent;els['structure-peer'].value='DK';els['structure-peer'].onchange();assert.notEqual(els['structure-equation'].textContent,oldEquation);const oldYear=els['structure-equation'].textContent;els['structure-year'].value='2024';els['structure-year'].onchange();assert.notEqual(els['structure-equation'].textContent,oldYear);
console.log('PASS: working-age economic structure, common denominator, missing median, exact decomposition and UI');

const V=vm.runInContext('ATLAS_EARNINGS_DIVERGENCE',ctx);
for(const c of V.countries){
 for(const [k,v] of Object.entries(V.D.core[c])){assert.equal(v.length,31);assert.equal(v.filter(x=>x===null).length,k==='hicp'?1:0)}
 assert.equal(V.raw(c,1995).wage,null);assert.equal(V.index(c,1995,2008,'wage'),null);
 for(const m of V.metrics)assert.equal(V.index(c,2008,2008,m.id),100);
 for(const y of V.D.sectorYears){assert.equal(V.sectorShares(c,y).length,10);assert(Math.abs(V.sectorShares(c,y).reduce((a,b)=>a+b.share,0)-100)<0.02)}
 for(let y=1995;y<=2025;y++){const r=V.raw(c,y);assert(Math.abs(r.output-r.work*r.productivity/1000)<1e-12)}
}
assert.equal(V.D.core.FI.pop.at(-1),3166179);assert.equal(V.D.core.FI.wages.at(-1),114619);assert.equal(V.D.core.FI.gva.at(-1),105.047);
assert(Math.abs(V.growth('FI',2008,2025,'output')-4.479757607)<1e-6);
assert(Math.abs(V.growth('DK',2008,2025,'productivity')-25.66993334)<1e-6);
for(const c of ['SE','DK','NO'])for(const [a,b] of [[1996,2008],[2008,2025],[2015,2025]]){const d=V.decomposition(c,a,b);assert(Math.abs(d.output-d.work-d.productivity)<1e-9)}
assert.equal(V.series('wage',2008).find(s=>s.country==='FI').points.find(p=>p.year===2010).break,true);
assert(V.breakCrossed(2008,2015));assert(!V.breakCrossed(2010,2025));assert.throws(()=>V.raw('FI',2050));assert.throws(()=>V.growth('FI',2025,2008,'wage'));
els['div-from'].value='2008';els['div-to'].value='2025';els['div-peer'].value='SE';els['div-metric'].value='output';
vm.runInContext(read('ansaintakyky-eriytymisnakyma.js'),ctx);
assert.equal(els['div-growth'].children.length,4);assert.equal(els['div-components'].children.length,3);assert.equal(els['div-periods'].children.length,4);assert.equal(els['div-sectors'].children.length,10);assert.equal(els['div-sources'].children.length,6);
assert.match(els['div-status'].textContent,/2010/);els['div-metric'].value='wage';els['div-metric'].onchange();assert.match(els['div-chart'].children[0].textContent,/Reaalinen palkkasumma/);
els['div-from'].value='2019';els['div-to'].value='2015';els['div-to'].onchange();assert.equal(els['div-growth'].children.length,0);assert.match(els['div-status'].textContent,/Valitse/);
console.log('PASS: 1995–2025 real earnings, hours, GVA, productivity, sector shares, missing data and UI');

const I=vm.runInContext('ATLAS_EARNINGS_INDUSTRY',ctx);
assert.equal(Object.keys(I.D.data).length,11);
for(const c of I.countries){
 for(const [id,s] of Object.entries(I.D.data)){
  const [start,arr]=s.series[c];
  assert.equal(start+arr.length-1,id==='wdi_rd_gdp'?2023:2024);
  assert(arr.every(v=>v===null||Number.isFinite(v)));
  assert.equal(I.value(id,c,2025),null);
 }
 for(const [sector] of I.sectors)for(const [metric] of I.metrics)assert(Math.abs(I.sectorIndex(c,sector,2008,2008,metric)-100)<1e-8);
 for(const [sector] of I.sectors)for(const [a,b] of [[1995,2008],[2008,2024],[2015,2023]]){
  const d=I.decomposition(c,sector,a,b);assert(Math.abs(d.output-d.hours-d.productivity)<1e-8);
 }
}
const ifi=I.overview('FIN',2008,2024),idk=I.overview('DNK',2008,2024);
assert(Math.abs(ifi.sectors[0].output+24.713)<.01);
assert(Math.abs(idk.sectors[0].output-105.156)<.01);
assert(Math.abs(ifi.sectors[0].hours+21.794)<.01);
assert.equal(ifi.rd[1],null);assert.equal(I.D.rd2024.values.NOR,null);
assert.throws(()=>I.value('x','FIN',2008));assert.throws(()=>I.sectorGrowth('FIN','C',2024,2008,'hours'));assert.throws(()=>I.sectorValue('FIN','C21',2008,'output'));
els['ind-from'].value='2008';els['ind-to'].value='2024';
vm.runInContext(read('ansaintakyky-teollisuusnakyma.js'),ctx);
assert.equal(els['ind-man'].children.length,4);assert.equal(els['ind-services'].children.length,8);assert.equal(els['ind-trade'].children.length,4);assert.equal(els['ind-rd'].children.length,4);assert.equal(els['ind-decomp'].children.length,3);assert.equal(els['ind-cases'].children.length,3);assert.equal(els['ind-sources'].children.length,7);
assert.match(els['ind-chart'].children[0].textContent,/Valmistava teollisuus/);
els['ind-sector'].value='J';els['ind-sector'].onchange();assert.match(els['ind-chart'].children[0].textContent,/Informaatio/);
els['ind-from'].value='2019';els['ind-to'].value='2015';els['ind-to'].onchange();assert.equal(els['ind-man'].children.length,0);assert.match(els['ind-status'].textContent,/Valitse/);
console.log('PASS: industry series, missing data, output reconstruction, growth, log decomposition and UI');

const E=vm.runInContext('ATLAS_EARNINGS_EXPORT',ctx);
assert.equal(E.D.countries.length,4);
for(const c of E.D.countries){
 for(const y of [2008,2020]){const r=E.history(c.id,y);assert.equal(r.domestic+r.foreign,100);assert(r.relativeValuePerWorker>0);assert.equal(r.compensation,null);assert.equal(r.publicNet,null)}
 for(const [s] of E.D.snapshot.sectors){const r=E.snapshot(c.id,s);assert.equal(r.foreign+r.domestic,100)}
}
assert.equal(E.history('FIN',2020).persons,610000);assert.equal(E.history('FIN',2008).persons,null);
assert.equal(E.change('FIN').employment,-3.2);assert.equal(E.change('DNK').employment,.1);
assert.equal(E.snapshot('FIN','TOTAL').domestic,64.9);assert.equal(E.snapshot('DNK','C21').domestic,83.6);
assert.equal(E.levels('FIN','C26')[2],3602.2);assert.equal(E.levels('DNK','C21'),null);
assert.throws(()=>E.history('FIN',2022));assert.throws(()=>E.snapshot('FIN','BAD'));assert.throws(()=>E.history('BAD',2020));
const exParams={id:'FIN',sector:'TOTAL',gross:1000,labourShare:50,surplusShare:40,labourRate:30,surplusRate:15};
const ex=E.scenario(exParams);assert(Math.abs(ex.domestic-649)<1e-8);assert(Math.abs(ex.domestic+ex.foreign-ex.gross)<1e-8);assert(Math.abs(ex.labour+ex.surplus+ex.other-ex.domestic)<1e-8);assert(Math.abs(ex.receipts-136.29)<1e-8);assert.equal(ex.netPublic,null);
for(const bad of [{gross:NaN},{gross:-1},{labourShare:80},{surplusRate:101},{labourRate:-1}])assert.throws(()=>E.scenario({...exParams,...bad}));
assert.equal(E.exportData().comparison.length,4);
vm.runInContext(read('ansaintakyky-vientinakyma.js'),ctx);
assert.equal(els['ex-bars'].children.length,4);assert.equal(els['ex-table'].children.length,4);assert.equal(els['ex-historical'].children.length,4);assert.equal(els['ex-levels'].children.length,16);assert.equal(els['ex-gaps'].children.length,3);assert.equal(els['ex-sources'].children.length,11);assert.equal(els['ex-scenario-result'].children.length,6);
els['ex-sector'].value='C21';els['ex-sector'].onchange();assert.match(els['ex-table'].children[0].children[1].textContent,/84,0/);
els['ex-labour'].value='80';els['ex-labour'].oninput();assert.equal(els['ex-scenario-result'].children.length,0);assert.match(els['ex-scenario-status'].textContent,/summa/);
console.log('PASS: export value added, foreign final demand employment, editions, missing observations, scenario identity and UI');

const F=vm.runInContext('ATLAS_EARNINGS_INCOME',ctx);
assert.equal(Object.keys(F.D.data).length,56);
for(const s of Object.values(F.D.data))for(const c of F.D.countries)assert.equal(s.values[c].length,31);
for(const c of F.D.countries)for(let y=1995;y<=2025;y++){
 const r=F.row(c,y);assert(Math.abs(r.residual)<.21);assert(Math.abs(r.wage+r.social-r.labour)<.21);
 assert(Math.abs(r.taxSocialPerWorkingAge-r.gdpPerWorkingAge*r.taxSocialShare/100)<1e-8);
 if(c!=='FI'){const d=F.decompose(c,y);assert(Math.abs(d.gap-d.production-d.share)<1e-8)}
}
const f25=F.row('FI',2025),s25=F.row('SE',2025),dk25=F.row('DK',2025);
assert.equal(f25.gdp,281714);assert.equal(f25.labour,137257);assert.equal(f25.taxSocial,119435);
assert.equal(f25.balancePct,-3.8);assert.equal(s25.balancePct,-1.6);assert.equal(dk25.balancePct,2.9);assert.equal(dk25.revenueDerived,true);assert.equal(dk25.balanceSource,'gov_10dd_edpt1');
assert.equal(F.sector('NO',2025).primary,null);assert.equal(F.sector('FI',2025).primary,282278);assert.equal(F.sector('FI',2025).rows[3].disposable,165036);
assert.equal(F.cell('tax_D91','SE',2025),null);assert.throws(()=>F.row('FI',2050));assert.throws(()=>F.cell('oops','FI',2025));assert.throws(()=>F.decompose('FI',2025));assert.equal(F.series('labourShare')[0].points.length,31);
assert.equal(F.exportData().comparisons.length,2);
vm.runInContext(read('ansaintakyky-tulonakyma.js'),ctx);
assert.equal(els['inc-summary'].children.length,3);assert.equal(els['inc-gdp'].children.length,4);assert.equal(els['inc-tax'].children.length,4);assert.equal(els['inc-budget'].children.length,4);assert.equal(els['inc-sector'].children.length,16);assert.equal(els['inc-owners'].children.length,4);assert.equal(els['inc-decomp'].children.length,3);assert.equal(els['inc-sources'].children.length,8);
els['inc-metric'].value='labourShare';els['inc-metric'].onchange();assert.match(els['inc-chart'].children[0].textContent,/Palkansaajakorvaukset/);
els['inc-year'].value='2008';els['inc-year'].onchange();assert.match(els['inc-status'].textContent,/2008/);
console.log('PASS: income accounts, 1995–2025 coverage, fiscal identity, sector missing data, EDP fallback, decomposition and UI');

const C=vm.runInContext('ATLAS_EARNINGS_COST',ctx);
assert.equal(Object.keys(C.D.data).length,80);
assert.equal(Object.values(C.D.data).flatMap(s=>Object.values(s.values)).flat().filter(Number.isFinite).length,9112);
assert.equal(C.D.flags.length,62);
for(const c of C.D.countries)for(let y=1995;y<=2024;y++){
 const r=C.row(c,y);assert(Number.isFinite(r.total));assert(Math.abs(r.residual)<.6);assert(r.population>r.working);assert(r.old>=r.old80);
 if(c!=='FI'){const g=C.gap(c,y),a=C.ageing(c,y);assert(Math.abs(g.total-g.components.reduce((s,v)=>s+v.gap,0)-g.residual)<1e-8);if(a)assert(Math.abs(a.gap-a.age-a.intensity)<1e-8)}
}
assert.equal(C.row('FI',2024).total,57.7);assert.equal(C.row('SE',2024).total,50);assert.equal(C.row('FI',2024).oldCost,15.5);assert.equal(C.row('FI',2024).pensions,11.89);
for(const c of C.D.countries){assert.equal(C.row(c,2025).total,null);assert.equal(C.row(c,2025).pensions,null);assert.equal(C.row(c,2025).perWorking,null);assert(Number.isFinite(C.row(c,2025).fiscalTotal))}
assert.equal(C.ageing('SE',2025),null);assert.equal(C.gap('SE',2025).total,null);
assert.throws(()=>C.row('FI',2050));assert.throws(()=>C.gap('FI',2024));assert.equal(C.exportData().comparisons.length,3);
vm.runInContext(read('ansaintakyky-menot-nakyma.js'),ctx);
assert.equal(els['cost-functions'].children.length,12);assert.equal(els['cost-summary'].children.length,3);assert.equal(els['cost-age-gap'].children.length,3);assert.equal(els['cost-fiscal'].children.length,4);assert.equal(els['cost-local'].children.length,8);assert.equal(els['cost-sources'].children.length,7);
els['cost-year'].value='2025';els['cost-year'].onchange();assert.match(els['cost-status'].textContent,/puuttuvat/);assert.equal(els['cost-age-gap'].children.length,1);
els['cost-metric'].value='GF07';els['cost-metric'].onchange();assert.match(els['cost-chart'].children[0].textContent,/Terveydenhuolto/);
console.log('PASS: welfare cost structure, missing data, rounding residual, ageing decomposition, UI');

const J=vm.runInContext('ATLAS_EARNINGS_FISCAL',ctx),near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,`${a} vs ${b}`);
for(const c of J.countries)for(let y=1995;y<=2025;y++){
 const r=J.row(c,y);for(const k of ['revenue','expense','balance','tax','other','interest','primaryExpense'])assert(Number.isFinite(r[k]),c+' '+y+' '+k);
 near(r.balance,r.tax+r.other-r.primaryExpense-r.interest+r.residual);
 near(r.balancePerWorking,r.revenuePerWorking-r.expensePerWorking,1); // source precision
 if(y>1995){const x=J.change(c,1995,y);near(x.check,0)}
 if(c!=='FI'){
  const g=J.peerGap(c,y);near(g.check,0);const h=J.capacity(c,y);for(const p of h.parts)near(p.gap,p.base+p.ratio,1e-7);
  near(h.gap,h.parts.reduce((s,p)=>s+p.gap,0)+h.residual,1e-7);
  const z=J.benchmark(c,y);near(z[0].change,0);near(z[3].balance,J.row(c,y).revenue-J.row(c,y).expense);near(z[3].change,z[1].change+z[2].change,1e-7);
  if(y>1995){const d=J.divergence(c,1995,y);near(d.gap,J.peerGap(c,y).gap-J.peerGap(c,1995).gap);near(d.check,0)}
 }
}
assert.equal(J.row('FI',2025).oldCost,null);assert.equal(J.row('FI',2025,1995).realWage,null);assert.equal(J.row('DK',2025).revenueDerived,true);
assert.equal(J.exportData().rows.length,124);assert.throws(()=>J.change('FI',2025,2008));assert.throws(()=>J.peerGap('FI',2024));assert.throws(()=>J.series('unknown',2008));
vm.runInContext(read('ansaintakyky-rahoitusnakyma.js'),ctx);
assert.equal(els['fisc-overview'].children.length,4);assert.equal(els['fisc-revision'].children.length,8);assert.equal(els['fisc-bridge'].children.length,6);assert.equal(els['fisc-decomp'].children.length,5);assert.equal(els['fisc-benchmark'].children.length,4);assert.equal(els['fisc-summary'].children.length,4);assert.match(els['fisc-status'].textContent,/COFOG/);
els['fisc-to'].value='2024';els['fisc-to'].onchange();assert.equal(els['fisc-cost'].children.length,4);
els['fisc-from'].value='1995';els['fisc-metric'].value='realWage';els['fisc-metric'].onchange();assert.match(els['fisc-chart'].children[1].textContent,/Ei havaintoja/);
els['fisc-from'].value='2025';els['fisc-from'].onchange();assert.equal(els['fisc-overview'].children.length,0);assert.match(els['fisc-status'].textContent,/Valitse/);
console.log('PASS: fiscal synthesis, common denominator, signed bridges, peer divergence, exact per-working-age decomposition, benchmark and UI');

const Z=vm.runInContext('ATLAS_EARNINGS_SIMULATION',ctx);
assert.equal(Z.base.gdp,281714);assert.equal(Z.base.revenue,151221);assert.equal(Z.base.expense,161966);assert.equal(Z.base.balance,-10745);
assert.equal(Z.base.working,3166179);assert.equal(Z.base.interest,4559);
near(Z.base.primary,Z.base.oldExpense+Z.base.healthExpense+Z.base.otherExpense,1e-8);
for(const p of Object.values(Z.presets)){
 const s=Z.simulate(p);assert.equal(s.rows.length,26);assert.equal(s.rows[0].year,2025);assert.equal(s.rows.at(-1).year,2050);
 for(const r of s.rows){assert(r.population>=r.working+r.old);assert(r.gdp>0);near(r.expense,r.oldExpense+r.healthExpense+r.otherExpense+r.transition+r.interest,1e-7);near(r.balance,r.revenue-r.expense);near(r.balancePct,r.revenuePct-r.expensePct,1e-8)}
 const a=s.rows[0];near(a.gdp,Z.base.gdp);near(a.revenue,Z.base.revenue);near(a.expense,Z.base.expense);near(a.balance,Z.base.balance);
 const d=Z.attribution(p);near(d.gap,d.parts.reduce((n,x)=>n+x.value,0),1e-7);
 const q=Z.breakEven(p);const b=Z.simulate({...p,productivity:q.requiredProductivity}).rows.at(-1);near(b.balance,0,1e-6);
}
const p52=Z.presets.reform,ref52=Z.simulate(Z.presets.continuation),rev52=Z.simulate(p52);
assert(rev52.rows.at(-1).balance>ref52.rows.at(-1).balance);
assert.equal(rev52.rows[1].transition,500);assert.equal(rev52.rows[10].transition,500);assert.equal(rev52.rows[11].transition,0);
assert(rev52.rows.at(-1).healthExpense<ref52.rows.at(-1).healthExpense);
assert(rev52.rows.at(-1).otherExpense<ref52.rows.at(-1).otherExpense);
assert.equal(rev52.rows.at(-1).oldExpense,ref52.rows.at(-1).oldExpense);
for(const invalid of [{productivity:NaN},{working:'0'},{healthEfficiency:31},{working:2,population:-1,ageing:3}])assert.throws(()=>Z.simulate({...p52,...invalid}));
assert.equal(Z.exportData(p52,2035).selectedYear,2035);
vm.runInContext(read('ansaintakyky-simulaationakyma.js'),ctx);
assert.equal(els['sim52-summary'].children.length,4);assert.equal(els['sim52-presets'].children.length,4);assert.equal(els['sim52-attribution'].children.length,7);assert.equal(els['sim52-annual'].children.length,26);
els['sim52-year'].value='2035';els['sim52-year'].onchange();assert.match(els['sim52-status'].textContent,/2035/);
els['sim52-preset'].value='sweden';els['sim52-preset'].onchange();assert.equal(Number(els['sim52-productivity'].value),Z.presets.sweden.productivity);
els['sim52-productivity'].value='';els['sim52-productivity'].onchange();assert.equal(els['sim52-summary'].children.length,0);assert.match(els['sim52-status'].textContent,/anna luku/);
assert.equal(vm.runInContext('ATLAS_EARNINGS_SIMULATION_VIEW.exportData().selected',ctx),null);
els['sim52-preset'].value='reform';els['sim52-preset'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_SIMULATION_VIEW.exportData().selected.assumptions.workVolume',ctx),5);
console.log('PASS: 2025 anchor, 2050 scenarios, budget identity, demographic validation, transition costs, Shapley and break-even, export and UI');

const K=vm.runInContext('ATLAS_EARNINGS_CALIBRATION',ctx);
assert.equal(Object.keys(K.D.projection).length,7);
for(const id of Object.keys(K.labels)){
 const raw=K.projection(id),p=K.path(id);assert.equal(raw.length,26);assert.equal(p.length,26);near(p[0].population,Z.base.population);near(p[0].old,Z.base.old);
 const s=K.scenario(id,'reform');for(const r of s.simulation.rows){assert(r.working+r.old<=r.population);near(r.balance,r.revenue-r.expense);near(r.balancePct,r.revenuePct-r.expensePct,1e-8)}
 near(s.simulation.rows[0].balance,Z.base.balance);assert.equal(s.simulation.demography,'externalPath');
 const r=s.simulation.rows.at(-1),q=s.breakEven;near(Z.simulate({...s.simulation.assumptions,productivity:q.requiredProductivity},p).rows.at(-1).balance,0,1e-6);
}
assert.equal(K.projection('BSL').at(-1).population,5598580);assert.equal(K.projection('BSL').at(-1).old80,573550);assert.equal(K.projection('NMIGR').at(-1).working,2745400);
assert.throws(()=>K.projection('x'));assert.throws(()=>Z.simulate(Z.presets.reform,[]));
const malformed=plain(K.path('BSL'));malformed[0].old+=1;assert.throws(()=>Z.simulate(Z.presets.reform,malformed));
const ed=K.education('SE');assert.equal(ed.rows.length,3);near(ed.rows[0].persons,368600*(59.7-47.9)/100);near(ed.net,ed.rows.reduce((s,r)=>s+r.persons,0));assert(K.education('DK').positiveOnly>K.education('DK').net);
const wk=K.work({eligible:20000,success:25,annualHours:1000},'BSL');assert.equal(wk.persons,5000);assert.equal(wk.extraHours,5000000);near(K.scenario('BSL','reform',wk.workVolume).simulation.rows.at(-1).workIndex,100+wk.workVolume);
assert.throws(()=>K.work({eligible:173001,success:25,annualHours:1000},'BSL'));
const project=K.project({investment:500,benefit:100,cost:30,delay:1,discount:3});assert.equal(project.rows.length,24);assert.equal(project.rows[0].flow,-500);assert.equal(project.rows[1].flow,0);assert.equal(project.rows[2].flow,70);
const zero=K.project({investment:500,benefit:project.requiredAnnualBenefit,cost:30,delay:1,discount:3});near(zero.npv,0,1e-8);
const loss=K.project({investment:500,benefit:10,cost:30,delay:0,discount:0});assert.equal(loss.discountedPayback,null);assert(loss.npv<0);assert.throws(()=>K.project({investment:500,benefit:100,cost:30,delay:23,discount:3}));
vm.runInContext(read('ansaintakyky-kalibrointinakyma.js'),ctx);
assert.equal(els['cal53-summary'].children.length,4);assert.equal(els['cal53-projections'].children.length,7);assert.equal(els['cal53-annual'].children.length,26);assert.equal(els['cal53-education'].children.length,3);assert.equal(els['cal53-evidence'].children.length,10);assert.equal(els['cal53-work'].children.length,3);assert.equal(els['cal53-project-annual'].children.length,24);
els['cal53-projection'].value='NMIGR';els['cal53-projection'].onchange();assert.match(els['cal53-status'].textContent,/Ei muuttoliikettä/);
els['cal53-apply'].checked=true;els['cal53-apply'].onchange();assert.match(els['cal53-status'].textContent,/korvaa/);
els['cal53-investment'].value='';els['cal53-investment'].onchange();assert.match(els['cal53-project-status'].textContent,/anna luku/);
els['cal53-investment'].value='500';els['cal53-investment'].onchange();
assert.equal(vm.runInContext('ATLAS_EARNINGS_CALIBRATION_VIEW.exportData().projectionId',ctx),'NMIGR');
console.log('PASS: official projection paths, education comparison, work conversion, project NPV, evidence and UI');

const U=vm.runInContext('ATLAS_EARNINGS_UNUSED',ctx);
assert.equal(U.D.cells.length,640);assert.equal(U.D.regions.length,5);assert.equal(U.D.disability.length,24);assert.equal(U.D.slack.length,20);
for(const peer of ['SE','DK','NO'])for(const y of U.D.years){
 const r=U.compare(peer,y);assert.equal(r.rows.length,27);near(r.net,r.age.reduce((s,x)=>s+x.gap,0),1e-6);near(r.net,r.education.reduce((s,x)=>s+x.gap,0),1e-6);near(r.decomposition.gap,r.decomposition.within+r.decomposition.composition,1e-8);
 assert(r.positiveOnly>=r.net);assert(r.positiveOnly<=r.notEmployed+1e-6);assert(r.coverage>95&&r.coverage<101);
}
const u=U.compare('SE',2025);near(u.net,159257.8,1e-5);near(u.positiveOnly,163244.1,1e-5);near(u.coarseNet,150418.3,1e-5);
assert.equal(U.slack('FI').total.persons,461000);assert.equal(U.slack('FI').residual,0);assert.equal(U.regions('SE').rows.length,5);assert.equal(U.disability(2025).find(x=>x.country==='FI'&&x.level==='SEV').gap,48.8);
const f54=U.fiscal('SE'),zero54=U.fiscal('SE',{...U.defaults,capture:0});near(f54.net,f54.revenue-f54.expense);near(f54.newBalance,f54.baseBalance+f54.net);assert.equal(zero54.net,0);assert.equal(zero54.newBalance,Z.base.balance);assert.throws(()=>U.fiscal('SE',{...U.defaults,capture:101}));assert.throws(()=>U.compare('FI',2025));
vm.runInContext(read('ansaintakyky-kayttamatonnakyma.js'),ctx);
assert.equal(els['unused54-heat'].children.length,10);assert.equal(els['unused54-cells'].children.length,27);assert.equal(els['unused54-summary'].children.length,4);assert.equal(els['unused54-history'].children.length,4);assert.equal(els['unused54-regions'].children.length,5);assert.equal(els['unused54-slack'].children.length,4);assert.equal(els['unused54-disability'].children.length,4);assert.equal(els['unused54-fiscal'].children.length,6);
els['unused54-year'].value='2021';els['unused54-year'].onchange();assert.match(els['unused54-status'].textContent,/Lähdelippuja/);
els['unused54-capture'].value='';els['unused54-capture'].onchange();assert.equal(els['unused54-fiscal'].children.length,0);assert.match(els['unused54-fiscal-status'].textContent,/anna luku/);
els['unused54-capture'].value='25';els['unused54-capture'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_UNUSED_VIEW.exportData().comparison.year',ctx),2021);
console.log('PASS: joint age/education cells, nonoverlap, decomposition, LFS slack, regional and disability lenses, fiscal assumption and UI');
{const J=vm.runInContext('ATLAS_EARNINGS_JOB',ctx);
assert.equal(J.D.rows.length,336);
const j55=J.observation('FI','TOTAL',2025);near(j55.annualWage,114619/2463.3*1000);near(j55.gvaHour,246255/4221600*1000);near(j55.partShare,433.2/2494.7*100);
assert.equal(J.observation('FI','C',2025).partShare,null);assert.equal(J.observation('FI','TOTAL',1995).partShare,null);
for(const c of J.D.countries)for(const y of J.D.years){const r=J.observation(c,'TOTAL',y);near(r.gvaShare,100);near(r.hourShare,100);if(y===2008)near(r.realProductivityIndex,100)}
const a55=J.scenario(J.defaults,j55.gvaHour);near(a55.net,a55.receipts+a55.transfers-a55.publicPayroll-a55.other);near(a55.net,167500000);near(J.scenario({...J.defaults,publicShare:100},j55.gvaHour).net,-252500000);assert.equal(J.scenario({...J.defaults,persons:0},j55.gvaHour).net,0);assert.throws(()=>J.scenario({...J.defaults,hours:-1},j55.gvaHour));assert.equal(J.scenario({...J.defaults,transferReduction:0,otherCost:3000},j55.gvaHour).breakEven.direction,'minimum');assert.equal(J.scenario({...J.defaults,publicShare:100},j55.gvaHour).breakEven.direction,'maximum');
vm.runInContext(read('ansaintakyky-kantokykynakyma.js'),ctx);
assert.equal(els['job55-summary'].children.length,4);assert.equal(els['job55-compare'].children.length,4);assert.equal(els['job55-industries'].children.length,12);assert.equal(els['job55-history'].children.length,7);assert.equal(els['job55-ses'].children.length,4);assert.equal(els['job55-flows'].children.length,6);
els['job55-wage'].value='';els['job55-wage'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_JOB_VIEW.exportData().scenario',ctx),null);els['job55-use-anchor'].onclick();assert(Number(els['job55-wage'].value)>0);els['job55-reset'].onclick();
console.log('PASS: industry wage and value-added denominators, LFS, real productivity, public-budget flows, break-even, export and UI');}
{
const P=vm.runInContext('ATLAS_EARNINGS_PRODUCTIVITY',ctx);
assert.equal(P.D.rows.length,1364);assert.equal(P.D.prices.length,124);assert.equal(P.groups.all.sectors.length,10);assert(!P.groups.all.sectors.includes('C'));
for(const peer of ['SE','DK','NO'])for(const g of Object.keys(P.groups))for(const year of P.D.years)for(const unit of ['eur','pps']){
 const a=P.compare(peer,year,g,unit);assert(a);assert.equal(a.rows.length,P.groups[g].sectors.length);
 near(a.gap,a.within+a.structure+a.residual,1e-8);
 near(a.within,a.rows.reduce((s,r)=>s+r.within,0),1e-8);
 near(a.structure,a.rows.reduce((s,r)=>s+r.structure,0),1e-8);
 if(g!=='all')near(a.residual,0,1e-8);
}
for(const c of P.D.countries)for(const g of Object.keys(P.groups)){
 const t=P.trend(c,1995,2025,g);assert(t.complete);
 near(t.growth,t.within+t.reallocation+t.residual,1e-8);
 near(t.within,t.sectorTotals.reduce((s,r)=>s+r.within,0),1e-8);
 near(t.reallocation,t.sectorTotals.reduce((s,r)=>s+r.reallocation,0),1e-8);
 for(const r of t.series)near(r.index-100,r.within+r.reallocation+r.residual,1e-8);
 if(g==='all')assert(Math.abs(t.chainDifference)<0.02);
}
const p56=P.trendGap('SE',2008,2025);near(p56.growth,12.66705157136948,1e-6);near(p56.growth,p56.within+p56.reallocation+p56.residual,1e-8);
near(P.trend('FI',2008,2025).growth,4.3249297917591605,1e-8);near(P.trend('DK',2008,2025).growth,25.67000988579116,1e-8);
near(P.compare('SE',2025,'all','eur').from,246255/4221600*1000,1e-8);
near(P.compare('SE',2025,'all','pps').from,49.690474874822456,1e-8);
assert.equal(P.capital('SE',2025).capitalIndex,null);assert.equal(P.capital('NO',2025).investmentShare,null);near(P.capital('FI',2008).capitalIndex,100);
assert.throws(()=>P.trend('FI',2025,2008));assert.throws(()=>P.compare('FI',2025));assert.throws(()=>P.compare('SE',2025,'bad'));assert.throws(()=>P.compare('SE',2025,'all','bad'));
vm.runInContext(read('ansaintakyky-tuottavuusnakyma.js'),ctx);
assert.equal(els['prod56-summary'].children.length,4);assert.equal(els['prod56-levels'].children.length,3);assert.equal(els['prod56-growth'].children.length,4);assert.equal(els['prod56-growth-sectors'].children.length,10);assert.equal(els['prod56-series'].children.length,18);assert.equal(els['prod56-capital'].children.length,4);
els['prod56-group'].value='noL';els['prod56-group'].onchange();assert.equal(els['prod56-growth-sectors'].children.length,9);assert.equal(els['prod56-level-sectors'].children.length,9);
els['prod56-start'].value='2024';els['prod56-end'].value='2023';els['prod56-end'].onchange();assert.equal(els['prod56-growth'].children.length,0);assert.match(els['prod56-growth-status'].textContent,/päättymisvuosi/);
els['prod56-start'].value='2008';els['prod56-end'].value='2025';els['prod56-peer'].value='DK';els['prod56-peer'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_PRODUCTIVITY_VIEW.exportData().parameters.peer',ctx),'DK');
console.log('PASS: A10 exclusivity, PPS and nominal level identity, annual previous-year price chaining, official CLV validation, capital missing data, sensitivity filters and UI');
}
{
const A=vm.runInContext('ATLAS_EARNINGS_A64',ctx);
assert.equal(A.sectors.length,64);assert(!A.sectors.includes('C'));assert(!A.sectors.includes('L68A'));assert(!A.sectors.includes('B-E'));
for(const c of A.D.countries){assert.equal(Object.keys(A.data[c]).length,65);for(const s of ['TOTAL',...A.sectors])assert.equal(A.data[c][s].length,31)}
assert.equal(A.latest('SE',2008),2024);assert.equal(A.latest('NO',2008),2023);assert.equal(A.latest('DK',2008),2025);
for(const peer of ['SE','DK','NO'])for(const [start,end] of [[1995,2025],[2008,2024],[2008,2025],[2015,2020]]){
 const a=A.compare(peer,start,end);
 near(a.gap,a.within+a.shift+a.residual,1e-8);
 near(a.within,a.rows.reduce((s,r)=>s+r.within,0),1e-8);near(a.shift,a.rows.reduce((s,r)=>s+r.shift,0),1e-8);
 assert.equal(a.scope.length+a.matches.filter(r=>!r.included).length,64);
 assert(Math.abs(a.fi.chainDifference)<0.02);if(peer==='NO'&&end===2025){assert(Math.abs(a.other.chainDifference)>0.4);assert(Math.abs(a.other.chainDifference)<0.7)}else assert(Math.abs(a.other.chainDifference)<0.02);
 for(const r of a.series)near(r.gap,r.within+r.shift+r.residual,1e-8);
 }
const a57=A.compare('SE',2008,2024);assert.equal(a57.scope.length,57);near(a57.gap,11.336382153439573,1e-8);near(a57.residual,2.4652273836756056,1e-8);
assert(A.compare('SE',2008,2025).scope.length<10);assert(A.compare('NO',2008,2025).scope.length<30);
assert.equal(A.get('SE',2024,'C20').nac,null);assert.equal(A.get('FI',2024,'U99').hours,null);
const r57=A.research('SE',2008,2024).rows.find(r=>r.sector==='J62_J63');near(r57.benchmark,r57.fiGva*(r57.peerIndex/r57.fiIndex-1),1e-8);near(r57.benchmark,4779.320261812464,1e-6);
assert.equal(A.research('SE',2008,2024).rows.find(r=>r.sector==='C20').benchmark,null);assert.equal(A.research('SE',2008,2024).rows.find(r=>r.sector==='U99').peakYear,null);
assert.throws(()=>A.compare('SE',2025,2008));assert.throws(()=>A.compare('FI',2008,2024));
vm.runInContext(read('ansaintakyky-a64-nakyma.js'),ctx);
assert.equal(els['a64-summary'].children.length,4);assert.equal(els['a64-contribution'].children.length,57);assert.equal(els['a64-research'].children.length,64);assert.equal(els['a64-coverage'].children.length,4);assert.equal(els['a64-chart'].children.length,2);
els['a64-end'].value='2025';els['a64-end'].onchange();assert.match(els['a64-status'].textContent,/VAROITUS/);els['a64-latest'].onclick();assert.equal(els['a64-end'].value,'2024');
els['a64-filter'].value='high';els['a64-filter'].onchange();assert(els['a64-research'].children.length<64);els['a64-peer'].value='NO';els['a64-peer'].onchange();assert.equal(els['a64-end'].value,'2023');assert.equal(vm.runInContext('ATLAS_EARNINGS_A64_VIEW.exportData().parameters.peer',ctx),'NO');
console.log('PASS: A64 exclusivity, matched coverage and missing data, decomposition and chaining, benchmark identity, chart and UI');
}
{
const R=vm.runInContext('ATLAS_EARNINGS_RENEWAL',ctx);
assert.equal(R.D.macro.length,124);assert.equal(R.D.business.length,320);assert.equal(R.D.berd.length,672);assert.equal(R.D.countries.length,4);
const f58=R.macro('FI',2025);near(f58.rd,3.32);near(f58.berd,2.24);near(f58.nonDwellingRate,17.658689309015525);near(f58.digitalShare,32.64829870520927);assert.equal(f58.flags.rd,'p');
assert.equal(R.macro('NO',2025).nonDwellingRate,null);assert.equal(R.macro('FI',1995).digitalShare,null);assert.equal(R.commonYear('nonDwellingRate'),2023);
const b58=R.business('FI',2024,'B-S_X_O_S94');near(b58.birthRate,b58.births/b58.enterprises*100);near(b58.birthPersonRate,b58.birthPersons/b58.persons*100);assert.equal(b58.netBirthDeathPersons,b58.birthPersons-b58.deathPersons);near(b58.highGrowthRate,14.63);
assert.equal(R.business('FI',2010,'B-S_X_O_S94').birthPersonRate,null);assert.equal(R.business('FI',2024,'ICT').highGrowthRate,null);
for(const peer of ['SE','DK','NO'])for(const scope of Object.keys(R.scopes))for(const [start,end] of [[1995,2025],[2008,2024],[2008,2025],[2015,2020]]){
 const q=R.replacement(peer,start,end,scope);
 for(const a of [q.fi,q.other]){
  near(a.net,a.expansion-a.contraction,1e-8);near(a.index-100,a.net+a.restKnown+a.residual,1e-8);
  near(a.net,a.rows.filter(r=>r.selected).reduce((s,r)=>s+r.contribution,0),1e-8);near(a.hourNet,a.hourGain-a.hourLoss,1e-8);
  if(a.contraction>0)near(a.replacementRatio,a.expansion/a.contraction,1e-8);else assert.equal(a.replacementRatio,null);
  for(const r of a.series)near(r.index-100,r.net+r.restKnown+r.residual,1e-8);
 }
 if(scope==='highExL')assert(!q.selected.includes('L68'));
}
const q58=R.replacement('SE',2008,2024);assert.equal(q58.selected.length,25);assert.equal(q58.matched.length,57);near(q58.fi.net,-0.1369417028709652,1e-8);near(q58.other.net,11.887061841362048,1e-8);near(q58.fi.replacementRatio,0.9785308252653002,1e-8);near(q58.other.replacementRatio,6.149511442342255,1e-8);
assert.equal(R.lagWindows().length,20);assert.equal(R.latest('SE',2008),2024);assert.throws(()=>R.replacement('SE',2025,2008));assert.throws(()=>R.replacement('SE',2008,2024,'bad'));
vm.runInContext(read('ansaintakyky-uudistumisnakyma.js'),ctx);
assert.equal(els['renew58-summary'].children.length,4);assert.equal(els['renew58-inputs'].children.length,4);assert.equal(els['renew58-exports'].children.length,4);assert.equal(els['renew58-business'].children.length,4);assert.equal(els['renew58-berd'].children.length,4);assert.equal(els['renew58-lag'].children.length,20);assert.equal(els['renew58-contribution'].children.length,25);
els['renew58-end'].value='2025';els['renew58-end'].onchange();assert.match(els['renew58-status'].textContent,/VAROITUS/);els['renew58-latest'].onclick();assert.equal(els['renew58-end'].value,'2024');els['renew58-peer'].value='DK';els['renew58-peer'].onchange();assert.equal(els['renew58-end'].value,'2025');
assert.equal(vm.runInContext('ATLAS_EARNINGS_RENEWAL_VIEW.exportData().parameters.peer',ctx),'DK');
console.log('PASS: GERD/BERD investment and export denominators, business demography and missing values, A64 replacement identity, lag windows and UI');
}
{
const C=vm.runInContext('ATLAS_EARNINGS_CHAIN',ctx);
assert.equal(C.D.rows.length,32);assert.equal(C.D.actual.length,104);assert.equal(C.stages.length,5);
const ids=C.stages.flatMap(s=>s.items.map(i=>i[0]));assert.equal(ids.length,23);assert.equal(new Set(ids).size,23);
for(const peer of ['SE','DK','NO'])for(const year of C.D.years)for(const mode of ['observed','official']){
 const r=C.comparison(peer,year,mode);
 for(const s of r.rows){
  const kept=s.indicators.filter(i=>i.included);assert.equal(s.count,kept.length);
  for(const i of kept){near(i.gap,i.other-i.fi);if(mode==='observed')assert(i.rawBoth)}
  if(kept.length>=2){near(s.mean,kept.reduce((a,i)=>a+i.gap,0)/kept.length);const v=kept.map(i=>i.gap).sort((a,b)=>a-b);near(s.median,(v[Math.floor((v.length-1)/2)]+v[Math.ceil((v.length-1)/2)])/2)}else assert.equal(s.median,null);
 }
}
const f=C.actual('FI',2025);near(f.education,38.2);near(f.employment,76.3);near(f.tax,42.3);assert.equal(f.newCompanyJobs,null);
assert.equal(C.actual('FI',2000).productivity,100);assert.throws(()=>C.comparison('FI',2026));assert.throws(()=>C.actual('FI',2026));
const r=C.comparison('SE',2026);near(r.rows[0].indicators[1].fi,78.146);
console.log('Phase 59 results:',JSON.stringify(['SE','DK','NO'].map(p=>C.comparison(p,2026).rows.map(s=>[s.id,s.median,s.mean,s.count]))));
vm.runInContext(read('ansaintakyky-ketjunakyma.js'),ctx);
assert.equal(els['chain59-cards'].children.length,5);assert.equal(els['chain59-stages'].children.length,5);assert.equal(els['chain59-indicators'].children.length,23);assert.equal(els['chain59-history'].children.length,8);assert.equal(els['chain59-actual'].children.length,4);
els['chain59-peer'].value='DK';els['chain59-peer'].onchange();els['chain59-mode'].value='official';els['chain59-mode'].onchange();els['chain59-actual-year'].value='2024';els['chain59-actual-year'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_CHAIN_VIEW.exportData().parameters.actualYear',ctx),2024);
console.log('PASS: EIS 2026 fixed-base scores, disjoint chain, actual indicators, median and mean, coverage, UI and year selection');
}
{
const R=vm.runInContext('ATLAS_EARNINGS_REFORM',ctx);
near(R.base.gva,246.255);near(R.base.gdp,281.714);near(R.base.wage,114.619);near(R.base.persons,2741000);near(R.base.taxRate,42.3);
for(const peer of R.peers)for(const start of [2008,2010,2015]){
 const h=R.comparison(peer,start,2025);near(h.outputGap,h.productivityEffect+h.hoursEffect,1e-8);
 near(h.combinedGap,h.fiGva*(h.other.output/h.fi.output-1),1e-8);
 near(h.productivityOnlyGap,h.fiGva*(h.other.productivity/h.fi.productivity-1),1e-8);
 for(const p of [R.defaults,R.presets.half,R.presets.combined,{...R.defaults,catchup:0,extraHours:0,transition:0,publicCostRate:0}]){
  const q=R.calculate(peer,p,start);assert.equal(q.rows.length,26);near(q.rows[0].gva,R.base.gva);near(q.rows[0].employment,R.base.persons);near(q.rows[0].net,0);
  q.rows.forEach((v,i)=>{near(v.extraGva,v.prodEffect+v.workEffect,1e-8);near(v.extraGdp,v.extraGva*R.base.gdpFactor,1e-8);near(v.extraTax,v.extraGdp*p.taxRate/100,1e-8);near(v.extraWage,v.extraGva*p.wageRate/100,1e-8);near(v.net,v.extraTax-v.extraPublicCost-v.transitionCost,1e-8);if(i){near(v.cumulative,q.rows[i-1].cumulative+v.net,1e-8);near(v.financing,q.rows[i-1].financing*(1+p.realInterest/100)+v.net,1e-8)}})
  if(p.extraHours===0)near(q.last.extraEmployment,0,1e-8);
  if(p.catchup===0&&p.extraHours===0&&p.transition===0){near(q.last.extraGva,0,1e-8);near(q.last.cumulative,0,1e-8)}
 }
}
const q60=R.calculate('SE',R.defaults);assert(q60.last.extraGva>0);assert(q60.last.extraEmployment===0);near(q60.rows[10].transitionCost,.5);near(q60.rows[11].transitionCost,0);
const comb=R.calculate('SE',R.presets.combined);near(comb.last.extraEmployment,comb.last.baseEmployment*.05,1e-8);assert(comb.last.extraGva>q60.last.extraGva);
assert.throws(()=>R.calculate('SE',{...R.defaults,ramp:0}));assert.throws(()=>R.calculate('FI',R.defaults));assert.throws(()=>R.calculate('SE',{...R.defaults,transitionYears:3.5}));
const sens=R.sensitivity('SE',R.defaults);assert.equal(sens.length,5);near(sens[4].extraGva,q60.last.extraGva);assert(sens.every((v,i)=>i===0||v.extraGva>sens[i-1].extraGva));
console.log('Phase 60: ',JSON.stringify({historic:R.comparison('SE'),default:q60.last,half:R.calculate('SE',R.presets.half).last,combined:comb.last,parameters:R.defaults}));
vm.runInContext(read('ansaintakyky-uudistumisskenaario-nakyma.js'),ctx);
assert.equal(els['reform60-cards'].children.length,6);assert.equal(els['reform60-historic'].children.length,4);assert.equal(els['reform60-history'].children.length,18);assert.equal(els['reform60-annual'].children.length,26);assert.equal(els['reform60-sensitivity'].children.length,5);assert.equal(els['reform60-preset-table'].children.length,3);assert.equal(els['reform60-chart'].children.length,1);
els['reform60-peer'].value='DK';els['reform60-peer'].onchange();els['reform60-year'].value='2035';els['reform60-year'].onchange();els['reform60-preset'].value='combined';els['reform60-apply'].onclick();
assert.equal(vm.runInContext('ATLAS_EARNINGS_REFORM_VIEW.exportData().parameters.extraHours',ctx),5);
assert.equal(vm.runInContext('ATLAS_EARNINGS_REFORM_VIEW.exportData().parameters.year',ctx),2035);
console.log('PASS: historical counterfactual identities, scenario production and labour, fiscal flow and accumulation, sensitivity and UI');
}
{
const D=vm.runInContext('ATLAS_EARNINGS_DRIVERS',ctx),R=vm.runInContext('ATLAS_EARNINGS_REFORM',ctx);
assert.equal(D.groups.length,17);assert.equal(D.groups.flatMap(g=>g.codes).length,64);assert.equal(new Set(D.groups.flatMap(g=>g.codes)).size,64);
near(D.D.values.TOTAL[0],60816);near(D.D.values.C21[0],419);
const snap=D.snapshot();near(snap.reduce((a,r)=>a+r.gva,0),246.255);near(snap.reduce((a,r)=>a+r.investment.amount,0),60.816,1e-8);
near(snap.find(r=>r.id==='pharma').investment.rate,419/1823*100,1e-8);
for(const peer of D.peers)for(const start of [2008,2010,2015]){
 const e=D.evidence(peer,start);assert.equal(e.rows.length,17);assert(e.coverage>50&&e.coverage<=100.000001);
 for(const portfolio of Object.keys(D.portfolios))for(const method of ['size','gap','equal']){
  let w;try{w=D.weights(peer,start,portfolio,method)}catch(err){assert.equal(method,'gap');continue}near(Object.values(w).reduce((a,b)=>a+b,0),100,1e-8);
  for(const scenario of ['half','match','combined']){
   const q=D.calculate(peer,start,scenario,w),t=q.totals;near(t.extraGva,q.macroTarget.extraGva,1e-8);near(t.extraHours+t.unusedHours,q.macroTarget.extraHours,1e-8);near(t.extraGva,t.labourGva+t.productivityGva,1e-8);near(t.extraGva,t.foreignGva+t.domesticGva,1e-8);
   near(q.rows.reduce((a,r)=>a+r.baseGva,0),t.baseGva,1e-8);near(q.rows.reduce((a,r)=>a+r.baseHours,0),t.baseHours,1e-8);
   for(const r of q.rows){near(r.gva,r.baseGva+r.extraGva,1e-8);near(r.gva,r.productivity*r.hours/1000,1e-8);near(r.extraInvestment,r.extraGva*r.investment.rate/100,1e-8);near(r.extraGva,r.labourGva+r.productivityGva,1e-8);assert(r.productivityLift>=-1e-8)}
   assert.equal(q.path.length,24);for(const y of q.path){near(y.extraGva,y.rows.reduce((a,r)=>a+r.extraGva,0),1e-8);near(y.extraHours,y.rows.reduce((a,r)=>a+r.extraHours,0),1e-8)}
   for(const r of q.rows){const x=q.path.at(-1).rows.find(y=>y.id===r.id);near(x.extraGva,r.extraGva,1e-8);near(x.extraHours,r.extraHours,1e-8)}
  }
 }
}
const w=D.weights('SE',2008),q=D.calculate('SE',2008,'match',w);near(q.totals.extraGva,43.44241892339102,1e-8);near(q.totals.extraInvestment,12.386498452206043,1e-8);near(q.totals.foreignGva,22.618515927242765,1e-8);
assert.equal(q.totals.extraHours,0);assert.equal(q.evidence.comparable,14);
const custom=D.calculate('SE',2008,'custom',w,D.defaultForeign,0,{...R.defaults,catchup:0,extraHours:0,transition:0});near(custom.totals.extraGva,0);near(custom.totals.extraInvestment,0);near(custom.totals.fullHours,0);
assert.throws(()=>D.calculate('SE',2008,'match',Object.fromEntries(D.groups.map(g=>[g.id,0]))));
vm.runInContext(read('ansaintakyky-veturinakyma.js'),ctx);
assert.equal(els['drivers61-inputs'].children.length,17);assert.equal(els['drivers61-evidence'].children.length,17);assert.equal(els['drivers61-results'].children.length,17);assert.equal(els['drivers61-cards'].children.length,6);assert.equal(els['drivers61-annual'].children.length,24);assert.equal(els['drivers61-trade'].children.length,4);
els['drivers61-copy'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_DRIVERS_VIEW.exportData().parameters.scenario',ctx),'custom');assert.equal(vm.runInContext('ATLAS_EARNINGS_DRIVERS_VIEW.exportData().parameters.peer',ctx),'DK');
els['drivers61-scenario'].value='combined';els['drivers61-scenario'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_DRIVERS_VIEW.exportData().parameters.scenario',ctx),'combined');
console.log('PASS: exhaustive disjoint groups, detailed GFCF source, comparison coverage, normalized portfolio, output and hours identity, annual allocation, copied scenario, UI');
}
{
const D=vm.runInContext('ATLAS_EARNINGS_CHAINS',ctx),V=vm.runInContext('ATLAS_EARNINGS_DRIVERS',ctx);
for(const c of D.countries)for(const y of D.years){
 const a=D.audit(c,y);assert.equal(a.sectors,64);assert(Math.abs(a.outputSum-a.reportedOutput)<.2);assert(Math.abs(a.gvaSum-a.reportedGva)<.2);assert(a.maxColumnResidual<.2);
 for(const g of D.groups){
  const q=D.calculate(c,y,D.single(g.id)),t=q.totals;near(t.demand,1000,1e-8);near(t.directOutput,1000,1e-8);
  near(t.demand,t.gva+t.imports+t.productTaxes+t.rounding,1e-6);near(t.gva,t.directGva+t.indirectGva,1e-7);
  near(t.output,t.directOutput+t.indirectOutput,1e-7);near(t.indirectOutput,q.links.reduce((x,r)=>x+r.value,0),1e-6);near(t.fte,t.knownHours*1e6/1600,1e-8);near(t.receiptEstimate,t.gva*.35,1e-8);
  assert(q.solver.aMax<1);assert(q.solver.error<1e-8);assert.equal(q.rows.length,17);assert.equal(q.sectors.length,64);assert(t.hourCoverage>99.9);
  const target=D.calculate(c,y,D.single(g.id),1,'gva');near(target.totals.gva,1000,1e-6);near(target.totals.demand,1000/t.gvaMultiplier,1e-6);
 }
}
const q62=D.calculate('FI',2023,D.single('machines'));near(q62.totals.gva,607.9744715655947,1e-7);near(q62.totals.imports,382.5890269829075,1e-7);
assert.equal(D.audit('FI',2022).negativeFlows.length,1);near(D.audit('FI',2022).negativeFlows[0].value,-.01);
assert(D.audit('FI',2020).negativeGva.length>0);assert(D.audit('FI',2023).missingWages.includes('L68A'));
const zero62=D.calculate('FI',2023,D.single('machines'),0);near(zero62.totals.gva,0);near(zero62.totals.demand,0);
assert.throws(()=>D.calculate('SE',2023,D.single('machines')));assert.throws(()=>D.calculate('FI',2023,D.single('machines'),-1));
const stage61=V.calculate('SE',2008,'match',V.weights('SE',2008)),pct=Object.fromEntries(stage61.rows.map(r=>[r.id,r.extraGva/stage61.totals.extraGva*100]));
const fit=D.calculate('FI',2023,pct,stage61.totals.extraGva,'gva');near(fit.totals.gva,stage61.totals.extraGva*1000,1e-5);
console.log('Phase 62 example',JSON.stringify({target:fit.totals,links:fit.links.slice(0,4),groups:D.unitResults('FI',2023).filter(r=>['forest','pharma','machines','digital','knowledge','technology','process'].includes(r.id)).map(r=>[r.id,r.gvaRate,r.importRate,r.outputMultiplier,r.fte])}));
vm.runInContext(read('ansaintakyky-arvoketjunakyma.js'),ctx);
assert.equal(els['chains62-weights'].children.length,17);assert.equal(els['chains62-results'].children.length,17);assert.equal(els['chains62-cards'].children.length,8);assert.equal(els['chains62-unit'].children.length,17);assert.equal(els['chains62-links'].children.length,20);assert.equal(els['chains62-audit'].children.length,2);
els['chains62-copy'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_CHAINS_VIEW.exportData().parameters.mode',ctx),'gva');assert.equal(vm.runInContext('ATLAS_EARNINGS_CHAINS_VIEW.exportData().parameters.country',ctx),'FI');near(vm.runInContext('ATLAS_EARNINGS_CHAINS_VIEW.exportData().result.totals.gva',ctx),vm.runInContext('ATLAS_EARNINGS_CHAINS.targetAtYear(ATLAS_EARNINGS_DRIVERS_VIEW.exportData().result.totals.extraGva,2023).converted*1000',ctx),1e-5);
els['chains62-country'].value='DK';els['chains62-country'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_CHAINS_VIEW.exportData().parameters.country',ctx),'DK');
console.log('PASS: six observed IO matrices, Leontief and accounting identities, negative and missing observations, target inversion, stage 61 bridge, comparisons and UI');
}

{
const M=vm.runInContext('ATLAS_EARNINGS_DISTRIBUTION',ctx),C=vm.runInContext('ATLAS_EARNINGS_CHAINS',ctx);
for(const c of C.countries)for(const y of C.years){
 const obs=M.observed(c,y);assert.equal(obs.rows.length,64);near(obs.totals.balance,0,1e-8);
 assert(obs.rows.every(r=>Math.abs(r.grossCheck??0)<.1));
 for(const g of C.groups){const q=C.calculate(c,y,C.single(g.id)),r=M.scenario(q);
  near(r.totals.gva,q.totals.gva,1e-7);near(r.totals.balance,0,1e-7);near(r.owner.balance,0,1e-9);
  near(r.totals.positiveNet+r.totals.negativeNet,r.totals.values.netSurplus,1e-7);
  for(const k of M.keys)near(r.groups.reduce((s,x)=>s+x.values[k],0),r.totals.values[k],1e-7);
 }
}
assert(M.observed('FI',2023).totals.derivedNet.includes('O'));assert(M.observed('FI',2023).totals.missing.some(r=>r.code==='L68A'));
for(const c of M.countries)for(const y of M.nationalYears){const z=M.national(c,y);assert.equal(z.y,y);for(const r of M.crossBorder(c,y).flows)if(r.net!==null)near(r.incoming-r.outgoing,r.net,1e-8);}
near(M.ownership('FI',2023).metrics[0].foreignShare,33293.79/134322.94*100,1e-8);near(M.crossBorder('FI',2023).flows[0].net,487);
for(const c of M.countries)for(const m of M.ownership(c,2023).metrics)assert(Math.abs(m.balance)<.03);
const r=M.scenario(C.calculate('FI',2023,C.single('machines')));assert.throws(()=>M.scenario(C.calculate('FI',2023,C.single('machines')),{external:101}));
console.log('Phase 63 example',JSON.stringify({observed:M.observed('FI',2023).totals,scenario:r.totals,fiscal:r.fiscal,owner:r.owner,ownership:M.ownership('FI',2023),crossBorder:M.crossBorder('FI',2023)}));
vm.runInContext(read('ansaintakyky-arvonjakonakyma.js'),ctx);
assert.equal(els['distribution63-parts'].children.length,7);assert.equal(els['distribution63-groups'].children.length,17);assert.equal(els['distribution63-flows'].children.length,16);assert.equal(els['distribution63-history'].children.length,31);
els['distribution63-copy'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_DISTRIBUTION_VIEW.exportData().parameters.chain.country',ctx),'DK');
els['distribution63-external'].value='100';els['distribution63-external'].oninput();near(vm.runInContext('ATLAS_EARNINGS_DISTRIBUTION_VIEW.exportData().result.owner.domestic',ctx),0);
console.log('PASS: observed income identity, missing and derived fields, multi-sector allocation, external income direction, FATS, fiscal sensitivity, UI and copy');
}

{
const M=vm.runInContext('ATLAS_EARNINGS_CAPITAL',ctx);
const fi=M.observed('FI',2025);near(fi.investment,60985);near(fi.dep,57624);near(fi.netInvestment,3361);near(fi.stock,996332);near(fi.account.saving,65421);near(fi.sourceDifferences.investment,-754);near(fi.sourceDifferences.depreciation,298);
near(M.account('FI',2023).lendingResidual,0);near(M.account('FI',2023).savingResidual,0);
assert.equal(M.observed('NO',2025).account.saving,null);near(M.observed('NO',2025).dep,88697.6);
for(const c of M.D.countries)for(const y of M.D.years){const q=M.observed(c,y);if(q.netInvestment!==null)near(q.netInvestment,q.investment-q.dep);for(const sec of M.D.sectors){const a=M.account(c,y,sec);if(a.lendingResidual!==null)near(a.lending,a.reconstructed+a.lendingResidual);}}
for(const p of [{},{growth:0,investmentRate:0,savingRate:0,depRate:0,targetStockGrowth:0},{growth:-5,investmentRate:0,depRate:20},{growth:2,investmentRate:28,savingRate:25,targetStockGrowth:2}]){
 const r=M.path(p);assert.equal(r.rows.length,25);for(const x of r.rows){near(x.stock,x.opening+x.investment-x.dep,1e-8);near(x.netSaving,x.saving-x.dep);near(x.gap,x.netSaving-x.net);near(x.targetGap,x.targetInvestment-x.investment);near(x.balance,0,1e-8);assert(x.stock>0);}
 near(r.final.stock,r.base.stock+r.final.cumNet,1e-8);
}
assert.throws(()=>M.path({investmentRate:55}));
const bridge=M.bridge(vm.runInContext('ATLAS_EARNINGS_DISTRIBUTION_VIEW.exportData()',ctx));near(bridge.netValueAdded,bridge.gva-bridge.dep);assert.equal(bridge.country,'DK');
console.log('Phase 64 example',JSON.stringify({countries:M.D.countries.map(c=>{const q=M.observed(c,2025);return [c,q.investment,q.dep,q.netInvestment,q.replacementRatio,q.netPct,q.stock,q.savingPct]}),base:M.path().base,final:M.path().final,accounts:M.account('FI',2025),assets:fi.assets}));
vm.runInContext(read('ansaintakyky-paaomanakyma.js'),ctx);
assert.equal(els['capital64-compare'].children.length,4);assert.equal(els['capital64-accounts'].children.length,5);assert.equal(els['capital64-path'].children.length,25);assert.equal(els['capital64-assets'].children.length,5);assert.equal(els['capital64-history'].children.length,31);assert.equal(els['capital64-periods'].children.length,12);assert.equal(M.period('NO',2020,2025).saving.count,0);assert.equal(M.period('FI',1995,2007).net.count,13);
els['capital64-copy'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_CAPITAL_VIEW.exportData().bridge.country',ctx),'DK');
els['capital64-investmentRate'].value='27';els['capital64-investmentRate'].oninput();near(vm.runInContext('ATLAS_EARNINGS_CAPITAL_VIEW.exportData().scenario.parameters.investmentRate',ctx),27);
els['capital64-country'].value='NO';els['capital64-country'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_CAPITAL_VIEW.exportData().selected.account.saving',ctx),null);
console.log('PASS: observed investment and consumption of fixed capital, capital accounts, vintages, stock-flow identity, missing values, 2050 scenarios, bridge and UI');
}

{
const M=vm.runInContext('ATLAS_EARNINGS_USE',ctx);
const fi=M.observed('FI',2025);near(fi.stock,996332);near(fi.gva,246255);near(fi.dep,57624);near(fi.productivity,246255/996332);near(fi.netProductivity,(246255-57624)/996332);
assert.equal(M.observed('NO',2025).stock,null);assert.equal(M.observed('SE',2025).productivity,null);
for(const c of M.D.countries)for(const y of M.D.years){const r=M.trend(c,y,2008);if(r.logs)near(r.logs.gva,r.logs.stock+r.logs.productivity,1e-8);}
for(const c of ['SE','DK','NO'])for(const y of M.D.years){const r=M.decomposition(c,y);if(r.available){near(r.gap,r.mix+r.within,1e-8);near(r.rows.reduce((s,x)=>s+x.total,0),r.gap,1e-8);}}
assert(M.decomposition('SE',2022).available);assert(!M.decomposition('NO',2025).available);
near(M.dwelling('FI',2021).non,357609);near(M.dwelling('FI',2021).residual,-3);near(M.dwelling('FI',2011).non,270308);assert.equal(M.dwelling('NO',2021).flags.DW_NOC[1],'du');assert.equal(M.D.regions.length,19);
near(M.px().total,3258449);near(M.px().non,393781);near(M.px().residual,0);assert.equal(Object.keys(M.areas).length,309);assert.equal(Object.keys(M.ages).length,12);
const r=M.scenario();near(r.extraGva,fi.gva/1000*.2*.1);assert.equal(r.potential,Math.floor(393781*.25));assert.throws(()=>M.scenario({lift:101}));
const p=vm.runInContext('ATLAS_EARNINGS_CAPITAL_VIEW.exportData().scenario',ctx),c=M.scenario({},p);near(c.stock,p.final.stock);assert.equal(c.stockYear,2050);
console.log('Phase 65 example',JSON.stringify({countries:M.D.countries.map(c=>{const q=M.observed(c,2022),t=M.trend(c,2022,2008);return [c,q.stock,q.gva,q.productivity,q.netProductivity,t.ratioIndex]}),decomp:M.decomposition('SE',2022),dwellings:[2011,2021].flatMap(y=>M.D.countries.map(c=>M.dwelling(c,y))),px:M.px(),ages:Object.keys(M.ages).map(a=>M.px('SSS','SSS',a)),scenario:r}));
vm.runInContext(read('ansaintakyky-kayttoarvonakyma.js'),ctx);
assert.equal(els['use65-compare'].children.length,4);assert.equal(els['use65-sectors'].children.length,10);assert.equal(els['use65-decomposition'].children.length,10);assert.equal(els['use65-census'].children.length,8);assert.equal(els['use65-regions'].children.length,19);assert.equal(els['use65-ages'].children.length,12);assert.equal(els['use65-municipalities'].children.length,308);
els['use65-copy'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_USE_VIEW.exportData().scenario.stockYear',ctx),2050);
els['use65-area'].value='KU049';els['use65-area'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_USE_VIEW.exportData().parameters.area',ctx),'KU049');assert.equal(els['use65-type'].disabled,true);
els['use65-year'].value='2025';els['use65-year'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_USE_VIEW.exportData().decomposition.available',ctx),false);
console.log('PASS: observed capital and output, real growth identity, A10 decomposition, census flags and rounding, municipality and age, utilization sensitivity, stage 64 bridge and UI');
}
{
const M=vm.runInContext('ATLAS_EARNINGS_REGION',ctx);
assert.equal(M.municipalities.length,308);assert.equal(M.regions.length,19);
assert.equal(M.historical()[0].pop,1636900);assert.equal(M.forecast(2045),6090802);
const a=M.municipal('KU853',2024),b=M.municipal('KU320',2024);
assert.equal(a.jobs,109671);assert.equal(a.pop,206073);assert.equal(b.km,512);assert.equal(b.price,580);
near(a.c.observed,a.c.natural+a.c.domestic+a.c.international+a.c.correction);
assert.equal(M.municipal('KU853',2025).jobs,null);assert.equal(M.municipal('KU853',1990).price,null);
assert.equal(M.regional('SSS',2024).invest,60816);assert.equal(M.regional('SSS',2024).gva,241766);
const c=M.concentration(1990),d=M.concentration(2025);near(c.landShare,17.669955825874684);near(d.landShare,10.589564253248108);assert(c.popShare>=70&&d.popShare>=70);
for(let y=1990;y<=2025;y++){const r=M.concentration(y);assert.equal(r.coverage,308);assert(M.concentration(y,100).landShare>99.99);const v=M.mismatch(y);if(v.available){near(v.detail.reduce((s,x)=>s+x.gap,0),0,1e-8);assert(v.index>=0&&v.index<=100);}}
assert(!M.mismatch(2025).available);
const s=M.scenario('SSS',{growth:-1,networkChange:-10,cost:12000});assert.equal(s.base.network,77828);assert.equal(s.base.people,5622045);near(s.final.network,77828*.9);near(s.final.people,s.base.people*.99**25);near(s.final.annual,s.final.network*12000);assert.equal(s.rows.length,26);
assert.equal(M.scenario('KU853',{cost:0}).final.annual,0);assert(!M.scenario('MK21').available);assert.throws(()=>M.scenario('SSS',{growth:-6}));assert.throws(()=>M.concentration(2025,0));
vm.runInContext(read('ansaintakyky-aluekohtantonakyma.js'),ctx);
assert.equal(els['region66-municipalities'].children.length,308);assert.equal(els['region66-regions'].children.length,20);assert.equal(els['region66-trends'].children.length,36);assert.equal(els['region66-path'].children.length,26);
els['region66-year'].value='2025';els['region66-year'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_REGION_VIEW.exportData().selected[0].jobs',ctx),null);
els['region66-cost'].value='';els['region66-cost'].oninput();assert.throws(()=>vm.runInContext('ATLAS_EARNINGS_REGION_VIEW.exportData()',ctx));
els['region66-reset'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_REGION_VIEW.exportData().scenario.parameters.cost',ctx),10000);
console.log('PASS: stage 66 official population, migration, jobs, housing, roads, regional production and investment, concentration, mismatch, missing values, 2050 scenarios and UI');
}
{
const M=vm.runInContext('ATLAS_EARNINGS_SETTLEMENT',ctx);
const fi=M.territory('FI',2024),se=M.territory('SE',2024),dk=M.territory('DK',2024),no=M.territory('NO',2024);
assert.equal(fi.n.pop,5603851);assert.equal(fi.n.area,303109);assert.equal(fi.rural.pop,1148971);assert.equal(fi.rural.area,173531);near(fi.rural.popShare,20.50323964716407);near(fi.rural.landShare,57.25036208096758);near(se.rural.popShare,6.894818061191427);near(dk.rural.density,76.53083573487032);assert.equal(no.areaResidual,null);
for(const c of M.countries){const t=M.territory(c,2024);near(t.popResidual,0);near(t.populationShares.reduce((a,b)=>a+b,0),1);for(const y of M.years){const r=M.roads(c,y);if(r.total!==null)near(r.total,r.nonMotorway+r.motorway);const f=M.fiscal(c,y);for(const x of f.rows)if(x.perPerson!==null)near(x.perPerson,x.eurMillion*1e6/f.n.average,1e-8);}}
const fr=M.roads('FI',2024);assert.equal(fr.total,null);assert.equal(fr.state,77455);assert.equal(fr.fiMainland,77827);assert.equal(M.roads('SE',2024).total,199189);assert.equal(M.roads('DK',2024).total,75030);
const f=M.fiscal('FI',2024);assert.equal(f.q.GF0405.eurMillion,7698);assert.equal(f.q.GF0405.gdpShare,2.8);assert.equal(M.fiscal('SE',2024).q.GF0405.gdpShare,3.5);
assert.equal(M.services('FI',2024).unmetDistance,0.1);assert.equal(M.services('FI',2024).unmetWait,8.3);assert.equal(M.services('FI',2024).flags.beds.flag,'e');
assert.equal(M.maintenance('FI',2024).amount,381);assert.equal(M.maintenance('SE',2023).amount,1247);assert.equal(M.maintenance('DK',2023).amount,null);assert.equal(M.maintenance('NO',2023).amount,null);
const d=M.scenario('FI',2024),p=M.scenario('FI',2024,{growth:-1,responsiveness:100,discount:0}),q=M.scenario('FI',2024,{growth:-1,responsiveness:0,discount:0});
assert.equal(d.rows.length,27);near(d.base.perPerson,298.71229624056747);near(d.final.annual,d.base.annual);near(p.final.pop,p.base.pop*.99**26,1e-7);near(p.final.km,p.base.km*.99**26,1e-7);near(p.final.perPerson,p.base.perPerson);near(q.final.km,q.base.km);near(q.final.pv,q.final.cumulative,1e-5);
for(const x of p.rows)near(x.annual,x.maintenance+x.renewalReserve,1e-6);
const cf=M.counterfactual('SE',2024);near(cf.baseDifference,325301976.34974194,1e-5);near(cf.perPersonDifference,58.04971908598961);
near(M.counterfactual('SE',2024,{urbanKm:10,intermediateKm:10,ruralKm:10}).baseDifference,0,1e-5);
assert.throws(()=>M.scenario('FI',2024,{life:0}));assert.throws(()=>M.scenario('FI',2024,{growth:-6}));assert(!M.scenario('FI',1990).available);
vm.runInContext(read('ansaintakyky-asutuskustannusnakyma.js'),ctx);
assert.equal(els['settle67-territory'].children.length,4);assert.equal(els['settle67-type-detail'].children.length,12);assert.equal(els['settle67-roads'].children.length,4);assert.equal(els['settle67-maintenance'].children.length,8);assert.equal(els['settle67-path'].children.length,27);
els['settle67-peer'].value='NO';els['settle67-peer'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_SETTLEMENT_VIEW.exportData().counter.peer',ctx),'NO');
els['settle67-life'].value='';els['settle67-life'].oninput();assert.throws(()=>vm.runInContext('ATLAS_EARNINGS_SETTLEMENT_VIEW.exportData()',ctx));
els['settle67-reset'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_SETTLEMENT_VIEW.exportData().parameters.life',ctx),30);
console.log('PASS: stage 67 territorial shares, road gaps, COFOG, services, ITF observations, lifecycle, present value, composition counterfactual, controls');
}
{
const H=vm.runInContext('ATLAS_EARNINGS_HOUSING',ctx);
const o=H.municipal('KU320',2024),d=H.municipal('KU853',2024);
assert.equal(o.price,580);assert.equal(d.jobs,109671);
assert.equal(o.inflow-o.outflow,o.net);assert.equal(d.ageIn-d.ageOut,d.ageNet);
assert.equal(H.municipal('KU853',2025).jobs,null);assert.equal(H.municipal('KU853',2019).ageNet,null);
assert.equal(H.index('ksu',2015).nominal,100);assert.equal(H.index('ksu',2015).real,100);
assert.equal(H.debt('SSS',2025).count,794220);
for(const c of H.countries){const n=H.nordic(c,2024);assert(Number.isFinite(n.owner));near(n.owner+n.rent,100,.2);near(n.owner,n.mortgage+n.noMortgage,.2);}
const s=H.scenario(o,d);near(s.oldValue,40600);near(s.equity,40600*.97-40000);near(s.additionalCash,Math.max(0,s.upfront-s.cash));
assert.throws(()=>H.scenario(o,d,{area:0}));assert(!H.scenario({price:null},d).available);
assert.equal(H.pearson([{a:1,b:2},{a:2,b:4},{a:3,b:6}],'a','b').r,1);
const rows=H.R.municipalities.map(a=>H.municipal(a,2024)),assoc=H.associations(rows);assert.equal(rows.length,308);assert(assoc.every(a=>a.n>100&&Math.abs(a.r)<=1));
console.log('Phase 68 findings',JSON.stringify({o,d,s,assoc,nordic:H.countries.map(c=>H.nordic(c,2024)),index:[H.index('pks',2025),H.index('msu',2025)]}));
vm.runInContext(read('ansaintakyky-asuntoloukkunakyma.js'),ctx);
assert.equal(els['house68-municipalities'].children.length,308);assert.equal(els['house68-index'].children.length,38);assert.equal(els['house68-nordic'].children.length,4);assert.equal(els['house68-debt'].children.length,20);
els['house68-area'].value='';els['house68-area'].oninput();assert.throws(()=>vm.runInContext('ATLAS_EARNINGS_HOUSING_VIEW.exportData()',ctx));
els['house68-reset'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_HOUSING_VIEW.exportData().scenario.parameters.area',ctx),70);
console.log('PASS: stage 68 housing, mobility, debt, tenure, source indices, scenario, correlations and UI');
}
{
const C=vm.runInContext('ATLAS_EARNINGS_CURRENCY',ctx);
assert.equal(C.countries.length,4);assert.equal(C.D.years.length,66);
near(C.fx('FI',1998),C.wb('fx','FI',1998)/5.94573);
near(C.fx('FI',1999),C.wb('fx','FI',1999));
assert.equal(C.observed('FI',1960).reerULC,null);assert.equal(C.observed('FI',1990).employment,null);
assert.equal(C.observed('FI',2015).reerULC,100);
assert.equal(C.observed('SE',2015).neer,100);
assert.equal(C.observed('FI',2025).unemployment,9.461);
for(const c of C.countries)for(const w of C.windows){const t=C.interval(c,w.from,w.to),q=t.decomposition;if(Number.isFinite(q.reerULC)&&Number.isFinite(q.neer))near(q.reerULC,q.neer+q.relativeULC,1e-8);}
assert.throws(()=>C.interval('FI',2007,2007));assert.throws(()=>C.scenario({productivity:-100}));
const s=C.scenario(),eq=C.scenario({fxIncrease:0,wageExternal:0,wageInternal:0,productivity:0});
near(s.external.foreignPrice,s.internal.foreignPrice);near(s.external.volume,s.internal.volume);near(s.external.revenue-s.external.cost,s.external.surplus);
near(eq.external.revenue,100);near(eq.external.cost,80);near(eq.external.surplus,20);near(eq.internal.surplus,20);
console.log('Phase 69 findings',JSON.stringify({windows:[C.windows.find(w=>w.from===1991),C.windows.find(w=>w.from===2007),C.windows.find(w=>w.from===2015)].map(w=>({w,rows:C.countries.map(c=>{const x=C.interval(c,w.from,w.to);return {c,gdp:x.gdp,exports:x.exports,fx:x.fxDepreciation,reerULC:x.reerULC,reerCPI:x.reerCPI,neer:x.neer,ulc:x.ulc,productivity:x.productivity,unemployment:x.unemployment,employment:x.employment,decomposition:x.decomposition}})})),s}));
vm.runInContext(read('ansaintakyky-valuuttanakyma.js'),ctx);
assert.equal(els['currency69-compare'].children.length,4);assert.equal(els['currency69-annual'].children.length,66);assert.equal(els['currency69-events'].children.length,C.events.length);
els['currency69-from'].value='2025';els['currency69-from'].onchange();assert.throws(()=>vm.runInContext('ATLAS_EARNINGS_CURRENCY_VIEW.exportData()',ctx));
els['currency69-from'].value='2007';els['currency69-from'].onchange();els['currency69-reset'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_CURRENCY_VIEW.exportData().scenario.parameters.fxIncrease',ctx),10);
console.log('PASS: stage 69 historical regimes, FX unit harmonisation, WDI/Eurostat observations, intervals, decomposition, scenarios and UI');
}
{
const S=vm.runInContext('ATLAS_EARNINGS_SERVICE',ctx);
assert.equal(S.school('SSS',2005).n,3347);assert.equal(S.school('SSS',2025).n,1922);assert.equal(S.school('SSS',2025).pupils,519756);
assert.equal(S.age('SSS',2025).total,5652881);assert.equal(S.finFiscal(2022,'GF07','S13131').million,16320);assert.equal(S.finFiscal(2023,'GF07','S13132').million,15640);
assert.equal(S.providers(2025,'sotepeja').balance,52);assert.equal(S.providers(2025,'mupaja').balance,-684);
assert.equal(S.euroFiscal('FI',2024,'GF07').gdp,6.3);assert.equal(S.euroFiscal('FI',2025,'GF07').gdp,null);
const d=S.D.projectionAge.rows;assert.equal(S.age('KU507',2045,'projectionAge').total,d['KU507:2045'][0]+d['KU588:2045'][0]);
assert.equal(S.forecast('SSS',2025).total,5652881);assert.equal(S.forecast('SSS',2045).total,6090802);
near(S.forecast('SSS',2050).total,2*S.forecast('SSS',2045).total-S.forecast('SSS',2040).total);
const s=S.scenario('SSS'),z=S.scenario('SSS',{responsiveness:0,adminSaving:0});assert.equal(s.rows.length,26);assert.equal(s.base.school.sites,1922);near(z.final.school.unchanged,z.final.school.adaptive);near(z.final.school.cumulativeAdaptive,0);assert.throws(()=>S.scenario('SSS',{fixed:-1}));assert.throws(()=>S.forecast('SSS',2051));
const rows=S.R.municipalities.map(a=>S.paired(a,2005,2025)),assoc=S.association(rows,'childChange','schoolChange');assert.equal(rows.length,308);assert(assoc.n>250&&Math.abs(assoc.r)<=1);
console.log('Phase 70 findings',JSON.stringify({national:S.paired('SSS',2005,2025),assoc,nordic:S.countries.map(c=>{const x=S.nordic(c,2024);return {c,count:x.count2025,pop:x.popJan2025,mean:x.meanMunicipality2025,fiscal:x.fiscal.filter(r=>['TOTAL','GF07','GF09','GF10','GF0103'].includes(r.f))}}),projection:s.rows.filter(x=>[2025,2045,2050].includes(x.y)),providers:[2023,2024,2025].flatMap(y=>['sotepeja','mupaja'].map(k=>S.providers(y,k))),examples:['KU320','KU853','KU091'].map(a=>S.paired(a,2005,2025)),schoolDecline:rows.filter(r=>r.schoolChange<0).length}));
vm.runInContext(read('ansaintakyky-palvelurakennenakyma.js'),ctx);
assert.equal(els['service70-municipalities'].children.length,308);assert.equal(els['service70-nordic'].children.length,4);assert.equal(els['service70-path'].children.length,26);assert.equal(els['service70-fiscaltrend'].children.length,36);assert.equal(els['service70-providers'].children.length,6);
els['service70-fixed'].value='';els['service70-fixed'].oninput();assert.throws(()=>vm.runInContext('ATLAS_EARNINGS_SERVICE_VIEW.exportData()',ctx));
els['service70-reset'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_SERVICE_VIEW.exportData().scenario.parameters.fixed',ctx),450000);
console.log('PASS: stage 70 school network, cohorts, area harmonisation, government sector and provider accounts, Nordic comparison, scenario identity and UI');
}
{
const I=vm.runInContext('ATLAS_EARNINGS_INSTITUTIONS',ctx);
assert.equal(I.point('density','FI',1960).value,29.7);assert.equal(I.point('density','FI',2024).value,51.4);assert.equal(I.point('coverage','FI',2022).value,88.8);assert.equal(I.point('coverage','FI',2024).value,null);assert.equal(I.point('density','DK',1990).value,null);
assert.equal(I.profile('FI').sameYearDensity.value,53.8);near(I.profile('FI').gap,35);assert.equal(I.profile('FI').trust.voice,21);assert.equal(I.point('density','FI',2008).flag,'B');assert.equal(I.profile('DK').density.value,60.4);assert.equal(I.profile('NO').coverage.y,2023);
near(I.interval('FI',2000,2024).changes.density,-22.2);
assert.equal(I.interval('FI',2000,2024).changes.coverage,null);
assert.throws(()=>I.interval('FI',2024,2024));assert.throws(()=>I.scenario({riskA:101}));assert.throws(()=>I.scenario({prepA:2.5}));
const e=I.scenario({prepA:1,prepB:1,consultA:5,consultB:5,riskA:20,riskB:20});near(e.netDifference,0);
const p=I.scenario({prepA:0,riskA:0,cost:0,consultA:0,benefit:100,ramp:1,discount:0});near(p.A.final.pv,2500);near(p.A.final.cumulative,2500);
const q=I.scenario({prepA:0,riskA:100,extraDelay:2,cost:100,consultA:5,rework:20,ramp:1,benefit:100,discount:0});near(q.A.rows[0].cost,25);near(q.A.rows[2].net,0);near(q.A.final.pv,2175);
const r=I.scenario();if(r.breakEvenFeasible)near(I.scenario({riskB:r.breakEvenRisk}).netDifference,0);
console.log('Phase 71 findings',JSON.stringify({profiles:I.countries.map(I.profile),period:I.countries.map(c=>I.interval(c,2008,2024).changes),scenario:{A:r.A.final,B:r.B.final,netDifference:r.netDifference,breakEvenRisk:r.breakEvenRisk}}));
vm.runInContext(read('ansaintakyky-instituutionakyma.js'),ctx);
assert.equal(els['inst71-profiles'].children.length,4);assert.equal(els['inst71-trust'].children.length,4);assert.equal(els['inst71-annual'].children.length,25);assert.equal(els['inst71-scenario-table'].children.length,25);
els['inst71-metric'].value='coverage';els['inst71-metric'].onchange();assert.equal(els['inst71-comparison'].children.length,4);
els['inst71-benefit'].value='';els['inst71-benefit'].oninput();assert.throws(()=>vm.runInContext('ATLAS_EARNINGS_INSTITUTIONS_VIEW.exportData()',ctx));
els['inst71-reset'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_INSTITUTIONS_VIEW.exportData().scenario.parameters.benefit',ctx),100);
console.log('PASS: stage 71 observed institutional series, missing values, breaks, matched years, survey, reform timing risk scenario and UI');
}
{
const D=vm.runInContext('ATLAS_EARNINGS_DELAY',ctx);
assert.equal(D.D.cases.length,10);
for(const c of D.D.cases){for(const e of c.events)assert(D.D.sources[e[3]]);assert(D.D.sources[c.assessment.source]);assert(c.launch==null||c.launch>=c.start);}
const fi=D.D.cases.find(c=>c.id==='fi-sote'),se=D.D.cases.find(c=>c.id==='se-region'),dk=D.D.cases.find(c=>c.id==='dk-pension');
assert.equal(D.timing(fi).startToLaunch,18);assert.equal(D.timing(fi,'specific').startToLaunch,4);assert.equal(D.timing(se).startToLaunch,null);assert.equal(D.timing(se).startToTermination,2);assert.equal(D.timing(dk).planDifference,-5);
const r=D.scenario();near(r.netLoss,r.earlierPV-r.laterPV);near(D.scenario({quality:r.breakEvenQuality}).netLoss,0);
near(D.scenario({delay:0,quality:0,extraCost:0}).netLoss,0);
near(D.scenario({earlier:2026,delay:5,benefit:100,cost:150,prep:10,discount:0,ramp:1}).netLoss,550);
assert.equal(D.scenario({benefit:0}).breakEvenQuality,null);assert.throws(()=>D.scenario({earlier:2049,delay:2}));assert.throws(()=>D.scenario({quality:-101}));assert.equal(D.sensitivity(D.defaults).length,25);
console.log('Phase 72 scenario', JSON.stringify({netLoss:r.netLoss,earlier:r.earlierPV,later:r.laterPV,breakEven:r.breakEvenQuality,grossLost:r.grossLost,investmentDeferral:r.investmentDeferral,prepExtra:r.prepExtra}));
vm.runInContext(read('ansaintakyky-uudistusviivenakyma.js'),ctx);
assert.equal(els['delay72-table'].children.length,10);assert.equal(els['delay72-annual'].children.length,25);
els['delay72-country'].value='SE';els['delay72-country'].onchange();assert.equal(els['delay72-table'].children.length,3);
els['delay72-benefit'].value='';els['delay72-benefit'].oninput();assert.equal(vm.runInContext('ATLAS_EARNINGS_DELAY_VIEW.exportData().scenario',ctx),null);
els['delay72-reset'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_DELAY_VIEW.exportData().scenario.assumptions.benefit',ctx),100);
console.log('PASS: stage 72 sourced reform timing, cancelled cases, start sensitivity, discounted decomposition and UI');
}
{
const I=vm.runInContext('ATLAS_EARNINGS_IMPACT',ctx);
const res=I.results();assert.equal(res.length,15);assert.equal(new Set(res.map(x=>x.case)).size,10);assert.equal(new Set(res.map(x=>x.id)).size,15);
for(const o of res){assert(o.reform);assert(I.D.sources[o.goalSource]);if(o.source)assert(I.D.sources[o.source]);if(o.follow)assert(I.D.sources[o.follow]);assert(I.methods[o.method]);assert(I.statuses[o.status]);assert(I.dimensions[o.dimension]);}
for(const s of I.D.series){for(const p of s.points)assert(I.D.sources[p[2]]);}
assert.equal(res.filter(o=>o.comparison).length,2);near(res.find(o=>o.id==='fi-pension-age').comparison.delta,.8);assert.equal(res.find(o=>o.id==='dk-pension-age').comparison.delta,0);assert.equal(res.find(o=>o.id==='fi-pension-fiscal').comparison,null);assert.equal(I.target({year:2025,actualYear:2024,value:1,actual:1}),null);
assert.equal(I.results({country:'SE',method:'causal'}).length,1);assert.equal(I.results({theme:'school'}).length,2);assert.equal(I.results({status:'cancelled'})[0].case,'se-region');
let x=I.scenario(),v=x.pv;near(v.fiscal,v.gross-v.otherPublic-v.transition);near(v.social,v.resourceGross-v.otherResource-v.household-v.time+v.quality-v.transition);assert.equal(x.rows.length,25);assert(v.fiscal>0&&v.social<0);
near(I.scenario({realized:x.breakEvenRealization}).pv.social,0);
let t=I.scenario({start:2026,planned:100,realized:100,resourceShare:100,otherPublic:0,household:0,hours:0,quality:0,transition:0,fade:0,discount:0});near(t.pv.fiscal,2500);near(t.pv.social,2500);
let z=I.scenario({start:2050,planned:100,realized:100,resourceShare:0,otherPublic:0,household:0,hours:0,quality:0,transition:0,fade:0,discount:0});near(z.pv.fiscal,100);near(z.pv.social,0);assert.equal(z.breakEvenRealization,null);assert.equal(z.rows[23].gross,0);
assert.throws(()=>I.scenario({resourceShare:101}));assert.throws(()=>I.scenario({start:2051}));assert.throws(()=>I.scenario({quality:NaN}));assert.equal(I.sensitivity(I.defaults).length,9);
console.log('Phase 73 scenario',JSON.stringify({pv:v,breakEvenRealization:x.breakEvenRealization}));
vm.runInContext(read('ansaintakyky-uudistusvaikutusnakyma.js'),ctx);
assert.equal(els['impact73-table'].children.length,15);assert.equal(els['impact73-target-table'].children.length,2);assert.equal(els['impact73-annual'].children.length,25);assert.equal(els['impact73-series-rows'].children.length,5);
els['impact73-country'].value='SE';els['impact73-country'].onchange();assert.equal(els['impact73-table'].children.length,3);assert.equal(els['impact73-target-table'].children.length,0);
els['impact73-series'].value='no-count';els['impact73-series'].onchange();assert.equal(els['impact73-series-rows'].children.length,3);
els['impact73-planned'].value='';els['impact73-planned'].oninput();assert.equal(vm.runInContext('ATLAS_EARNINGS_IMPACT_VIEW.exportData().scenario',ctx),null);
els['impact73-reset'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_IMPACT_VIEW.exportData().scenario.assumptions.planned',ctx),100);
console.log('PASS: stage 73 goal/evidence pairs, source integrity, unmatched targets, persistence points, resource/fiscal accounting, scenario and UI');
}
{
const R=vm.runInContext('ATLAS_EARNINGS_RESPONSIBILITY',ctx);
assert.equal(R.D.events.length,13);for(const e of R.D.events)assert(R.D.sources[e.source]);
const h=R.household(2022);assert.equal(h.combined,58145);assert.equal(h.volunteer,5080);near(h.share,21.8);
console.log('Phase 74 health',JSON.stringify(R.countries.map(c=>({c,oop:R.health(c,2022).items.HF3.share}))));
console.log('Phase 74 balances',JSON.stringify(R.balances('FI',2024)));
console.log('Phase 74 redistribution',JSON.stringify(R.redistribution('FI',2024)));
assert.equal(R.balances('NO',2024).rows[0].balance,null);
assert(R.countries.every(c=>Number.isFinite(R.health(c,2022).items.HF3.share.value)));
const i=R.incidence();near(i.cash,20);near(i.publicNet,75);near(i.resources,-10);near(i.social,-20);near(i.transferResidual,0);
near(R.incidence({payment:0}).resources,i.resources);assert.throws(()=>R.incidence({from:'county',to:'county'}));
const d=R.financing();near(d.borrowing,600);near(d.interestSum,216);near(d.after2035,696);near(d.finalDebt,0);assert(d.rows.every(r=>Number.isFinite(r.payerCost)));
near(R.financing({share:0}).pvDebt,R.financing({share:0}).pvNow);assert.throws(()=>R.financing({start:2040,repay:2030}));
vm.runInContext(read('ansaintakyky-vastuu-nakyma.js'),ctx);
assert.equal(els['respons74-history'].children.length,13);assert.equal(els['respons74-health'].children.length,4);assert.equal(els['respons74-debt-table'].children.length,25);
els['respons74-theme'].value='care';els['respons74-theme'].onchange();assert.equal(els['respons74-history'].children.length,7);
els['respons74-cut'].value='';els['respons74-cut'].oninput();assert.equal(vm.runInContext('ATLAS_EARNINGS_RESPONSIBILITY_VIEW.exportData().incidence',ctx),null);
els['respons74-incidence-reset'].onclick();assert.equal(vm.runInContext('ATLAS_EARNINGS_RESPONSIBILITY_VIEW.exportData().incidence.social',ctx),-20);
console.log('PASS: stage 74 source snapshots, resource and financing identities, year filters, missing data and UI');
}
// Phase 75 integrated snapshot and incremental accounting.
{
 vm.runInContext(read('ansaintakyky-kokonaisrahoitusmalli.js'),ctx);
 const M=vm.runInContext('ATLAS_EARNINGS_TOTAL_FINANCE',ctx),close=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
 assert.equal(M.history().flatMap(p=>p.events).length,13);assert.equal(M.history().at(-1).events.length,0);
 assert.equal(M.snapshot(2024).length,4);assert.equal(M.snapshot(2024).find(r=>r.c==='NO').householdBalance,null);assert.equal(M.snapshot(1995)[0].healthDirect,null);assert.throws(()=>M.snapshot(2026));
 assert.equal(M.capacityAnchors().slack.length,4);assert.equal(M.capacityAnchors().dwellings.length,4);
 const r=M.scenario(M.presets.real.values),s=M.scenario(M.presets.shift.values),p=M.scenario(M.presets.prevent.values);
 assert.equal(r.rows.length,25);assert.equal(r.rows[0].publicNet,0);close(r.pvPublic,r.pvResources);assert(s.pvPublic>0&&s.pvSocial<0);close(s.rows[1].resources,-10);close(s.rows[1].social,-20);
 assert.equal(p.rows.find(r=>r.y===2029).prevention,0);assert.equal(p.rows.find(r=>r.y===2030).prevention,25);assert.equal(p.rows.find(r=>r.y===2033).prevention,100);
 for(const a of [r,s,p,M.scenario({fade:100,discount:0}),M.scenario({start:2050,delay:24})]){close(a.identity,0);close(a.pvSocial,a.pvResources+a.pvQuality);for(const q of a.rows)close(q.resources,q.direct-q.shift+q.activation+q.prevention-q.programResource);}
 close(M.scenario({...M.presets.real.values,discount:0}).pvPublic,2400);assert.throws(()=>M.scenario({delay:-1}));assert.throws(()=>M.scenario({released:101}));assert.throws(()=>M.scenario({start:2027.5}));
 vm.runInContext(read('ansaintakyky-kokonaisrahoitusnakyma.js'),ctx);
 assert.equal(els['total75-history'].children.length,6);assert.equal(els['total75-observations'].children.length,4);assert.equal(els['total75-anchors'].children.length,4);assert.equal(els['total75-annual'].children.length,25);
 els['total75-year'].value='2022';els['total75-year'].onchange();els['total75-preset'].value='prevent';els['total75-preset'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_TOTAL_FINANCE_VIEW.exportData().scenario.assumptions.cut',ctx),0);
 console.log('Phase 75 examples',JSON.stringify([r,s,p].map(v=>({public:v.pvPublic,resources:v.pvResources,social:v.pvSocial,publicPayback:v.publicPayback,socialPayback:v.socialPayback}))));
 console.log('PASS: stage 75 history, comparable snapshots, missing data, incremental resource and fiscal accounting, options and UI');
}
// Phase 76: physical matching, real vs cash, conditional payments and clearing.
{
 vm.runInContext(read('ansaintakyky-voimavaramalli.js'),ctx);
 const A=vm.runInContext('ATLAS_EARNINGS_ACTIVATION',ctx),close=(a,b)=>assert(Math.abs(a-b)<1e-6*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
 assert.equal(A.cases.length,10);assert(A.cases.every(c=>c.length===7&&c[6].startsWith('https://')));
 assert.equal(Object.keys(A.pools).length,5);
 for(const id of Object.keys(A.pools)){
  const v=A.calculate(id),p=v.assumptions;
  assert.equal(v.rows.length,25);assert.equal(v.rows[0].deliveries,0);assert.equal(v.rows[0].resources,-p.setup);
  close(v.rows[3].deliveries,Math.min(p.eligible*p.access/100,p.demand)*p.match/100);
  close(v.rows[3].incremental,v.rows[3].deliveries*p.additional/100);
  for(const [i,r] of v.rows.entries()){close(r.resources,r.resourceGross-r.realCost);close(r.publicNet+r.participants+r.operator,r.cash);close(r.outcome,v.rows[i-p.lag]?.earned??0);}
  close(v.pv.public+v.pv.participants+v.pv.operator,v.pv.cash);close(v.identity,0);
  close(v.pending,v.rows.slice(-p.lag).reduce((s,r)=>s+r.earned,0));
  close(v.bridge,Math.max(0,...v.rows.map(r=>-r.cumulativeOperator)));
  close(A.calculate(id,{grant:0,support:0,fee:0,outcome:0}).pv.resources,v.pv.resources);
  assert(A.calculate(id,{additional:0}).pv.resources<0);
 }
 const v=A.calculate('care',{lag:0,discount:0});close(v.pending,0);close(v.rows[4].earned,v.rows[4].outcome);
 assert.throws(()=>A.calculate('care',{access:101}));assert.throws(()=>A.calculate('care',{lag:2.5}));assert.throws(()=>A.calculate('care',{eligible:NaN}));
 const c=A.clearing(),u=A.clearing(100,50,80);close(c.cleared,9000);close(c.remaining,0);close(u.remaining,80);close(u.netSettlement,50);assert.deepEqual(plain(u.positions),[-20,50,-30]);assert.deepEqual(plain(u.after),[50,0,30]);assert.throws(()=>A.clearing(-1,0,0));
 vm.runInContext(read('ansaintakyky-voimavaranakyma.js'),ctx);
 assert.equal(els['activation76-cases'].children.length,10);assert.equal(els['activation76-pools'].children.length,5);assert.equal(els['activation76-annual'].children.length,25);assert.equal(els['activation76-clearing'].children.length,4);
 els['activation76-pool'].value='energy';els['activation76-pool'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_ACTIVATION_VIEW.exportData().scenario.id',ctx),'energy');
 els['activation76-a'].value='';els['activation76-a'].oninput();assert.equal(vm.runInContext('ATLAS_EARNINGS_ACTIVATION_VIEW.exportData().clearing',ctx),null);
 els['activation76-a'].value='3000';els['activation76-a'].oninput();
 console.log('Phase 76 examples',JSON.stringify(Object.keys(A.pools).map(id=>{const r=A.calculate(id);return {id,pv:r.pv,bridge:r.bridge,pending:r.pending,deliveries:r.rows[4].deliveries,additional:r.rows[4].incremental};})));
 console.log('PASS: stage 76 resource pools, additionality, cash identities, lagged payments, clearing and UI');
}
// Phase 77: portfolio, dependency gates, budget allocation and horizon.
{
 vm.runInContext(read('ansaintakyky-uudistusohjelmamalli.js'),ctx);
 const P=vm.runInContext('ATLAS_EARNINGS_PROGRAM',ctx),close=(a,b)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
 assert.equal(P.actions.length,12);assert.equal(Object.keys(P.sources).length,10);assert.equal(P.periods.length,4);
 for(const k of Object.keys(P.abilities))assert.equal(P.actions.filter(a=>a.ability===k).length,3);
 for(const a of P.actions){assert(a.sourceIds.every(k=>P.sources[k].url.startsWith('https://')));assert(a.depends.every(id=>P.actions.indexOf(P.byId[id])<P.actions.indexOf(a)&&P.byId[id].end<a.start));}
 const r=P.calculate();assert.equal(r.rows.length,24);assert.equal(r.count,12);assert.equal(r.ready,0);assert.equal(r.scaleReady,0);close(r.sums.scale,0);close(r.sums.pilot,P.actions.reduce((s,a)=>s+a.sites*(a.setup+a.annual*(a.end-a.start+1)),0));
 for(const q of r.rows){close(q.total,q.public+q.other);close(q.public,q.existing+q.additional);close(q.over,Math.max(0,q.additional-r.assumptions.annualLimit));close(q.total,q.detail.reduce((s,d)=>s+d.pilot+d.scale,0));}
 close(r.sums.total,Object.values(r.abilityCosts).reduce((s,a)=>s+a.pilot+a.scale,0));close(P.calculate({annualLimit:0}).gap,r.sums.additional);close(P.calculate({publicShare:0}).sums.additional,0);close(P.calculate({reallocated:100}).sums.additional,0);close(P.calculate({costFactor:120}).sums.total,r.sums.total*1.2);
 const checks=Object.fromEntries(P.actions.map(a=>[a.id,Object.fromEntries(Object.keys(P.gates).map(k=>[k,true]))]));
 const early=P.calculate({checks,asOf:2027});assert.equal(early.scaleReady,0);close(early.sums.scale,0);
 const old=P.calculate({checks,asOf:2035});assert.equal(old.scaleReady,12);assert(old.sums.scale>0);assert(old.states.every(s=>s.scaleStart===2036));assert(old.rows.filter(q=>q.y<2036).every(q=>q.scale===0));
 const blocked=P.calculate({checks,asOf:2035,sites:{S1:0}});assert.equal(blocked.states.find(s=>s.id==='S2').canScale,false);assert.equal(blocked.states.find(s=>s.id==='S3').missing[0],'S1');assert(blocked.states.find(s=>s.id==='U3').canScale);
 const withheld=P.calculate({checks:{...checks,R1:{...checks.R1,rights:false}},asOf:2035});assert.equal(withheld.states.find(s=>s.id==='R2').canScale,false);assert.equal(withheld.states.find(s=>s.id==='U3').canScale,false);
 close(P.calculate({checks,asOf:2050}).sums.scale,0);close(P.calculate({checks,asOf:2035,scaleSites:0}).sums.scale,0);assert.throws(()=>P.calculate({sites:{F1:1.5}}));assert.throws(()=>P.calculate({checks:{F1:{rights:'yes'}}}));assert.throws(()=>P.calculate({annualLimit:NaN}));
 vm.runInContext(read('ansaintakyky-uudistusohjelmanakyma.js'),ctx);
 assert.equal(els['program77-actions'].children.length,12);assert.equal(els['program77-periods'].children.length,4);assert.equal(els['program77-annual'].children.length,24);assert.equal(els['program77-status-table'].children.length,12);assert.equal(els['program77-sources'].children.length,10);
 const fields=els['program77-fields'].children,siteFields=els['program77-site-fields'].children;siteFields[0].children[0].value='0';siteFields[0].children[0].oninput();assert.equal(vm.runInContext('ATLAS_EARNINGS_PROGRAM_VIEW.exportData().scenario.count',ctx),11);
 fields[0].children[0].value='';fields[0].children[0].oninput();assert.equal(vm.runInContext('ATLAS_EARNINGS_PROGRAM_VIEW.exportData().scenario',ctx),null);
 els['program77-reset'].onclick();els['program77-check-action'].value='S1';els['program77-check-action'].onchange();assert.equal(vm.runInContext('ATLAS_EARNINGS_PROGRAM_VIEW.exportData().scenario.count',ctx),12);
 console.log('Phase 77 examples',JSON.stringify({baseline:{sums:r.sums,peak:r.peak,gap:r.gap,abilities:r.abilityCosts,over:r.overYears,sites:Object.values(r.assumptions.sites).reduce((s,v)=>s+v,0)},conditional:{sums:old.sums,peak:old.peak,gap:old.gap,over:old.overYears}}));
 console.log('PASS: stage 77 action portfolio, DAG, evaluation gates, funding identities, horizon and UI');
}
// Test the actual page-level JSON export handler with a Blob capture.
let captured;
ctx.Blob=Blob;ctx.URL={createObjectURL(blob){captured=blob;return 'blob:local-test'},revokeObjectURL(){}};ctx.setTimeout=()=>0;
ctx.document.body=new El();El.prototype.click=function(){};El.prototype.remove=function(){};
els.export.onclick();assert(captured instanceof Blob,els['export-status'].textContent);
captured.text().then(raw=>{const data=JSON.parse(raw);assert.equal(data.schema,35);assert.equal(data.renewalProgram.selectedCheckAction,"S1");assert.equal(data.renewalProgram.scenario.rows.length,24);assert.equal(data.renewalProgram.scenario.scaleReady,0);assert.equal(data.resourceActivation.selectedPool,"energy");assert.equal(data.resourceActivation.scenario.rows.length,25);assert.equal(data.resourceActivation.clearing.cleared,9000);assert.equal(data.totalFinancingCapacity.selectedYear,2022);assert.equal(data.totalFinancingCapacity.selectedPreset,"prevent");assert.equal(data.totalFinancingCapacity.scenario.rows.length,25);assert.equal(data.responsibilityTransfers.financing.rows.length,25);assert.equal(data.responsibilityTransfers.filters.theme,"care");assert.equal(data.reformImpacts.filters.country,"SE");assert.equal(data.reformImpacts.selectedSeries.id,"no-count");assert.equal(data.reformImpacts.scenario.rows.length,25);assert.equal(data.reformDelays.filters.country,"SE");assert.equal(data.reformDelays.scenario.rows.length,25);assert.equal(data.institutionalRenewal.parameters.metric,"coverage");assert.equal(data.settlementLifecycle.parameters.year,2024);assert.equal(data.housingMobility.parameters.year,2024);assert.equal(data.exchangeAdjustment.parameters.from,2007);assert.equal(data.serviceStructure.parameters.area,"SSS");assert.equal(data.regionalAlignment.parameters.area,"KU853");assert.equal(data.valueChains.parameters.country,"DK");assert.equal(data.valueDistribution.parameters.chain.country,"DK");assert.equal(data.renewalFinance.parameters.country,"NO");assert.equal(data.capitalUse.parameters.area,"KU049");assert.equal(data.capitalUse.scenario.stockYear,2050);assert.equal(data.renewalFinance.scenario.rows.length,25);assert.equal(data.valueDistribution.result.rows.length,64);assert.equal(data.valueChains.result.sectors.length,64);assert.equal(data.renewalDrivers.parameters.peer,"DK");assert.equal(data.renewalDrivers.result.rows.length,17);assert.equal(data.renewalScenario.parameters.peer,"DK");assert.equal(data.renewalScenario.parameters.year,2035);assert.equal(data.renewalScenario.scenario.rows.length,26);assert.equal(data.renewalChain.parameters.peer,"DK");assert.equal(data.renewalChain.parameters.mode,"official");assert.equal(data.renewalCapacity.parameters.peer,"DK");assert.equal(data.productivityAnatomy.parameters.peer,"NO");assert.equal(data.productivityDecomposition.parameters.peer,"DK");assert.equal(data.workCapacity.selected.sector,"TOTAL");assert.equal(data.unusedEarningCapacity.comparison.year,2021);assert.equal(data.researchCalibration.projectionId,'NMIGR');assert.equal(data.fiscalSimulation.selectedYear,2035);assert.equal(data.fiscalSimulation.selected.rows.length,26);assert.equal(data.fiscalSimulation.selected.assumptions.workVolume,5);console.log('PASS: full JSON export schema 35 with selected simulator state')}).catch(e=>{console.error(e);process.exitCode=1});
