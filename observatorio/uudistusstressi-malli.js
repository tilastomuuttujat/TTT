'use strict';
const ATLAS_STRESS=(()=>{
 const P=typeof ATLAS_PORTFOLIO==='undefined'?require('./uudistusohjelma-malli.js'):ATLAS_PORTFOLIO;
 const M=typeof ATLAS_REFORMS==='undefined'?require('./uudistussimulaattori-malli.js'):ATLAS_REFORMS;
 const Q=typeof ATLAS_PRIORITY==='undefined'?require('./uudistuspriorisointi-malli.js'):ATLAS_PRIORITY;
 const axes=['need','recovery','renewal','net'];
 // Kertoimet ovat suhteellisia, eivät makrotalous- tai väestöennusteita.
 const fields=[
 ['success','Hyötyjen toteutumisaste','%',0,200,100],
 ['ramp','Lisävuodet käyttöönottoon','v',0,10,0],
 ['lag','Lisävuodet hyötyjen viiveeseen','v',0,10,0],
 ['need','Vältettävän avuntarpeen yksikkövaikutus','%',0,200,100],
 ['recovery','Palautuvan toiminta-ajan yksikkövaikutus','%',0,200,100],
 ['renewal','Uuden toiminnan yksikkövaikutus','%',0,200,100],
 ['staff','Vapautuvan ammattilaistyön yksikkövaikutus','%',0,200,100],
 ['shift','Muille siirtyvän lisätyön yksikkövaikutus','%',0,200,100],
 ['cost','Käynnistys- ja käyttökustannus','%',0,200,100],
 ['avoided','Mahdollisesti vältettävä yksikkömeno','%',0,200,100],
 ['cash','Kassaan realisoituva osuus','%',0,200,100],
 ['budget','Vuotuinen kustannusraja','%',0,200,100],
 ['shiftLimit','Vuotuinen nettotyösiirtymän raja','%',0,200,100],
 ['funding','Kumulatiivisen lisäkassan alijäämäraja','%',0,200,100]
 ].map(([id,label,unit,min,max,base])=>({id,label,unit,min,max,base}));
 const neutral=Object.fromEntries(fields.map(f=>[f.id,f.base]));
 const specs=[
 ['reference','Perusura','Ohjelman alkuperäiset oletukset ja rajat.',{}],
 ['growth','Hidas talouskasvu','Oletetaan vaikeampi toteutuminen, vähemmän kassaan realisoituvia hyötyjä ja niukempi rahoitus.',{success:80,cash:80,budget:90,funding:90}],
 ['age','Ikääntymisen paine','Havainnollista suurempaa ehkäisyn mahdollisuutta ja samalla suurempaa työkuormaa sekä kustannusta.',{need:120,staff:80,shift:140,cost:115,shiftLimit:80}],
 ['labor','Työvoiman niukkuus','Oletetaan hitaampi käyttöönotto, heikompi toteutuminen ja enemmän muille siirtyvää työtä.',{success:75,ramp:2,lag:1,staff:80,shift:130,cost:120,shiftLimit:80}],
 ['ai','Tekoäly ja automaatio','Oletetaan uuden toiminnan ja palautuvan ajan yksikkövaikutusten kasvua, mutta hyötyjen realisoituminen voi viipyä.',{renewal:140,recovery:115,staff:115,lag:1,cash:90}],
 ['finance','Kiristyvä julkinen rahoitus','Oletetaan pienemmät vuosittaiset kustannus- ja kumulatiiviset alijäämärajat.',{budget:70,funding:60,cash:80}],
 ['compound','Yhdistelmäpaine','Erillinen havainnollistava oletuskokonaisuus; ei muiden skenaarioiden tulo tai summa.',{success:65,ramp:2,lag:2,need:110,recovery:85,renewal:85,staff:75,shift:150,cost:125,cash:70,budget:75,shiftLimit:70,funding:65}]
 ];
 const cases=specs.map(([id,title,description,adjust])=>({id,title,description,factors:{...neutral,...adjust}}));
 const num=(v,min,max,integer=false)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))throw Error('Virheellinen luku tai vuosiarvo.');return v};
 function example(){return {from:2026,to:2050,programs:[{...P.example(),budget:150000},{...P.example(true),budget:150000}],funding:[3000000,3000000],cases:cases.map(c=>({id:c.id,enabled:true,factors:{...c.factors}})),floors:{need:null,recovery:null,renewal:null,net:null}}}
 function validate(raw){
  if(!raw||!Array.isArray(raw.programs)||raw.programs.length!==2||!Array.isArray(raw.funding)||raw.funding.length!==2||!Array.isArray(raw.cases)||raw.cases.length!==cases.length)throw Error('Virheellinen stressitestiasetelma.');
  const [from,to]=M.years(raw.from,raw.to),programs=raw.programs.map(p=>P.validate(p,from,to)),seen=new Set();
  const validated=raw.cases.map(c=>{if(!cases.some(x=>x.id===c.id)||seen.has(c.id)||typeof c.enabled!=='boolean')throw Error('Virheellinen skenaario.');seen.add(c.id);const factors=Object.fromEntries(fields.map(f=>[f.id,num(c.factors?.[f.id],f.min,f.max,f.unit==='v')]));if(c.id==='reference'&&(!c.enabled||fields.some(f=>factors[f.id]!==neutral[f.id])))throw Error('Perusura on aina käytössä eikä sen kertoimia muuteta.');return {id:c.id,enabled:c.enabled,factors}});
  if(!validated.some(c=>c.id!=='reference'&&c.enabled))throw Error('Valitse vähintään yksi stressiskenaario.');
  const floors=Object.fromEntries(axes.map(k=>[k,raw.floors?.[k]===null?null:num(raw.floors?.[k],-1e18,1e18)]));
  return {from,to,programs,funding:raw.funding.map(n=>num(n,0,1e16)),cases:validated,floors};
 }
 function transform(p,f){
  const clips=[],items=p.items.map(x=>{
   const a={...x.scenario.assumptions},id=x.scenario.profile;
   if(!x.enabled)return {...x,scenario:{...x.scenario,assumptions:a}};
   function set(k,value){
    const def=M.fields.find(y=>y.id===k),bounded=Math.min(def.max,Math.max(def.min,value)),rounded=def.step===1?Math.round(bounded):bounded;
    if(bounded!==value)clips.push({profile:id,parameter:k,requested:value,applied:rounded});
    a[k]=rounded;
   }
   for(const k of ['success','avoided','cash'])set(k,a[k]*f[k]/100);
   for(const k of ['ramp','lag'])set(k,a[k]+f[k]);
   for(const k of ['need','recovery','renewal','staff','shift'])if(a[k]>0)set(k,a[k]*f[k]/100);
   for(const k of ['setup','running'])set(k,a[k]*f.cost/100);
   return {...x,scenario:{...x.scenario,assumptions:a,basis:fields.every(k=>f[k.id]===neutral[k.id])?x.scenario.basis:'edited'}};
  });
  const upper=(key,n,max)=>{if(n>max)clips.push({profile:'program',parameter:key,requested:n,applied:max});return Math.min(n,max)};
  return {program:{...p,items,budget:upper('budget',p.budget*f.budget/100,1e16),shiftLimit:upper('shiftLimit',p.shiftLimit*f.shiftLimit/100,1e15)},clips};
 }
 function evaluate(p,funding,c,from,to,floors){
  const f=c.factors,{program,clips}=transform(p,f),r=P.calculate(program,from,to),fundingRaw=funding*f.funding/100,limit=Math.min(1e16,fundingRaw);
  if(limit!==fundingRaw)clips.push({profile:'program',parameter:'funding',requested:fundingRaw,applied:limit});
  const failures=[];
  if(r.limits.budgetYears.length)failures.push({id:'budget',years:r.limits.budgetYears});
  if(r.limits.shiftYears.length)failures.push({id:'shift',years:r.limits.shiftYears});
  const badFunding=r.rows.filter(x=>-x.cumulativeNet>limit).map(x=>x.year);
  if(badFunding.length)failures.push({id:'funding',years:badFunding});
  const outside=r.starts.filter(x=>x.outside).map(x=>x.profile);
  if(outside.length)failures.push({id:'outside',profiles:outside});
  for(const k of axes)if(floors[k]!==null&&r.totals[k]<floors[k])failures.push({id:k,actual:r.totals[k],floor:floors[k]});
  return {id:c.id,program:r.program,totals:r.totals,rows:r.rows,starts:r.starts,limits:r.limits,fundingLimit:limit,clips,failures,pass:failures.length===0};
 }
 function solve(raw){
  const cfg=validate(raw),selected=cfg.cases.filter(c=>c.enabled);
  const programs=cfg.programs.map((p,i)=>{
   const results=selected.map(c=>evaluate(p,cfg.funding[i],c,cfg.from,cfg.to,cfg.floors)),ref=results.find(r=>r.id==='reference'),stress=results.filter(r=>r.id!=='reference');
   const worst=Object.fromEntries(axes.map(k=>{const a=results.reduce((a,b)=>a.totals[k]<=b.totals[k]?a:b);return [k,{value:a.totals[k],case:a.id,delta:a.totals[k]-ref.totals[k]}]}));
   for(const r of results)r.delta=Object.fromEntries(axes.map(k=>[k,r.totals[k]-ref.totals[k]]));
   const worstDeficit=results.reduce((a,b)=>a.limits.minimumCumulative<=b.limits.minimumCumulative?a:b);
   return {results,referencePass:ref.pass,stressPassed:stress.filter(x=>x.pass).length,stressCount:stress.length,allPass:results.every(x=>x.pass),worst,worstDeficit:{value:-worstDeficit.limits.minimumCumulative,case:worstDeficit.id},context:P.links(p)};
  });
  return {config:cfg,programs};
 }
 function parseInput(text){
  if(typeof text!=='string'||text.length>30000000)throw Error('Tiedosto on liian suuri (enintään 30 Mt).');const v=JSON.parse(text);
  if(v.format==='TTT-uudistusohjelma'){const p=P.parse(text);return {...p,funding:[2000000,2000000],source:'portfolio'}}
  if(v.format==='TTT-uudistuspriorisointi'&&v.version===1){const r=Q.solve(v.config);return {from:r.config.from,to:r.config.to,programs:[r.config.program,r.ranked[0]?.program||r.config.program],funding:[r.config.fundingLimit,r.config.fundingLimit],source:'priority',ranked:r.ranked.map(x=>({key:x.key,program:x.program,starts:x.starts,score:x.score}))}}
  if(v.format==='TTT-uudistusstressi'&&v.version===1)return {source:'stress',config:validate(v.config)};
  throw Error('Valitse vaiheen 25, 26 tai 27 JSON-vienti.');
 }
 function exportData(result){return {format:'TTT-uudistusstressi',version:1,warning:'Havainnollistavat, ehdolliset oletukset. Ei ennusteita eikä todennäköisyyksiä; läpäisy ei osoita todellista kestävyyttä.',...result}}
 function comparison(result,id){const [a,b]=result.programs.map(p=>p.results.find(r=>r.id===id));if(!a||!b)throw Error('Valitse laskettu skenaario.');return P.exportData(a.program,b.program,result.config.from,result.config.to)}
 return {axes,fields,cases,neutral,example,validate,transform,evaluate,solve,parseInput,exportData,comparison};
})();
if(typeof module!=='undefined')module.exports=ATLAS_STRESS;
