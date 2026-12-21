'use strict';
const ATLAS_PORTFOLIO=(()=>{
 const M=typeof ATLAS_REFORMS==='undefined'?require('./uudistussimulaattori-malli.js'):ATLAS_REFORMS;
 const E=typeof ATLAS_REFORM_EVIDENCE==='undefined'?require('./uudistusten-todentaminen-malli.js'):ATLAS_REFORM_EVIDENCE;
 const ids=M.profiles.filter(p=>p.id!=='baseline').map(p=>p.id);
 const benefits=['need','recovery','renewal','staff','avoided','cash'],physical=['need','recovery','renewal','staff'];
 const keys=[...benefits,'shift','setup','running','cost','net','noncash','reached','benefiting'];
 const empty=()=>Object.fromEntries(keys.map(k=>[k,0]));
 const num=(v,min,max,integer=false)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))throw Error('Virheellinen luku tai vuosiarvo.');return v};
 function example(staggered=false){
  return {items:ids.map((id,i)=>({enabled:true,start:2026+(staggered?i*2:0),scenario:M.scenario(id)})),overlap:25,financialOverlap:25,dependency:{source:'resurssipoolit',target:'tyon-organisointi',gate:false,metric:'renewal',change:0},budget:100000,shiftLimit:1000,scopeConfirmed:false};
 }
 function validate(raw,from,to){
  M.years(from,to);if(!raw||!Array.isArray(raw.items)||raw.items.length!==ids.length)throw Error('Ohjelmassa on oltava viisi uudistusprofiilia.');
  const seen=new Set(),items=raw.items.map(x=>{const s=M.validate(x.scenario);if(!ids.includes(s.profile)||seen.has(s.profile)||typeof x.enabled!=='boolean')throw Error('Virheellinen tai toistuva uudistus.');seen.add(s.profile);return {enabled:x.enabled,start:num(x.start,2026,2050,true),scenario:s}});
  const d=raw.dependency;if(!d||!ids.includes(d.source)||!ids.includes(d.target)||d.source===d.target||!physical.includes(d.metric)||typeof d.gate!=='boolean')throw Error('Virheellinen riippuvuus.');
  const dependency={source:d.source,target:d.target,gate:d.gate,metric:d.metric,change:num(d.change,-100,100)};
  if((d.gate||d.change!==0)&&(!items.find(x=>x.scenario.profile===d.source).enabled||!items.find(x=>x.scenario.profile===d.target).enabled))throw Error('Riippuvuuden molempien uudistusten on oltava käytössä.');
  if(d.gate){const a=items.find(x=>x.scenario.profile===d.source).scenario.assumptions;if(!a.target||!a.coverage)throw Error('Edellytyksen kattavuus ja kohdemäärä eivät voi olla nolla.')}
  return {items,overlap:num(raw.overlap,0,100),financialOverlap:num(raw.financialOverlap,0,100),dependency,budget:num(raw.budget,0,1e16),shiftLimit:num(raw.shiftLimit,0,1e15),scopeConfirmed:raw.scopeConfirmed===true};
 }
 // Lasketaan yhden vuoden saman mittarin positiivisille kertymille. Suurin
 // säilyy, muiden positiivisten kertymien oletettua päällekkäisyyttä vähennetään.
 // Negatiiviset vaikutukset, kustannukset ja lisätyö eivät katoa.
 function combine(values,pct){const positive=values.filter(x=>x>0),sum=positive.reduce((a,b)=>a+b,0),max=Math.max(0,...positive);return {value:values.reduce((a,b)=>a+b,0)-(sum-max)*pct/100,removed:(sum-max)*pct/100}}
 function calculate(raw,from,to){
  const p=validate(raw,from,to),d=p.dependency,active=p.items.filter(x=>x.enabled),starts={};
  for(const x of active)starts[x.scenario.profile]=Math.max(from,x.start);
  if(d.gate){const source=active.find(x=>x.scenario.profile===d.source);starts[d.target]=Math.max(starts[d.target],starts[d.source]+source.scenario.assumptions.ramp);}
  const annual=new Map();
  // Vaiheen 23 yhden vuoden laskentaa vastaa ensimmäinen vuosi kahden vuoden
  // laskelmasta; vuonna 2050 alkavalle hankkeelle käytetään suhteellista aikaa.
  for(const x of active){const start=starts[x.scenario.profile],duration=to-start+1;if(duration<=0)continue;
   const calc=M.calculate(x.scenario,2026,2026+Math.max(1,duration-1));annual.set(x.scenario.profile,new Map(calc.rows.slice(0,duration).map((r,i)=>[start+i,{...r,year:start+i}])));
  }
  const totals=empty(),rawTotals=empty(),removed=Object.fromEntries(benefits.map(k=>[k,0])),rows=[];let cumulativeNet=0,interactionTotal=0;
  for(let year=from;year<=to;year++){
   const by=Object.fromEntries(active.map(x=>[x.scenario.profile,{...empty(),...(annual.get(x.scenario.profile)?.get(year)||{})}]));
   const list=Object.values(by),base=empty(),adjusted=empty(),deduct={};
   for(const r of list)for(const k of keys)base[k]+=r[k]||0;
   base.cost=base.setup+base.running;base.net=base.cash-base.cost;base.noncash=base.avoided-base.cash;
   let interaction=0;
   if(d.change!==0&&by[d.source]?.benefiting>0&&by[d.target]?.benefiting>0){const t=by[d.target];if(t[d.metric]>0){interaction=t[d.metric]*d.change/100;t[d.metric]+=interaction}}
   for(const k of benefits){const a=combine(list.map(r=>r[k]),['avoided','cash'].includes(k)?p.financialOverlap:p.overlap);adjusted[k]=a.value;deduct[k]=a.removed;removed[k]+=a.removed}
   for(const k of ['shift','setup','running','reached','benefiting'])adjusted[k]=base[k];
   adjusted.cost=adjusted.setup+adjusted.running;adjusted.net=adjusted.cash-adjusted.cost;adjusted.noncash=adjusted.avoided-adjusted.cash;
   for(const k of keys){totals[k]+=adjusted[k];rawTotals[k]+=base[k]}cumulativeNet+=adjusted.net;interactionTotal+=interaction;
   rows.push({year,...adjusted,raw:base,removed:deduct,interaction,cumulativeNet,budgetExceeded:adjusted.cost>p.budget,shiftExceeded:adjusted.shift>p.shiftLimit,by});
  }
  const standaloneStarts=active.map(x=>({profile:x.scenario.profile,requested:x.start,effective:starts[x.scenario.profile],fullyRolled:starts[x.scenario.profile]+x.scenario.assumptions.ramp-1,firstBenefits:x.scenario.assumptions.target&&x.scenario.assumptions.coverage&&x.scenario.assumptions.success?starts[x.scenario.profile]+x.scenario.assumptions.lag:null,outside:starts[x.scenario.profile]>to}));
  return {program:p,from,to,rows,totals,rawTotals,removed,interactionTotal,starts:standaloneStarts,limits:{budgetYears:rows.filter(r=>r.budgetExceeded).map(r=>r.year),shiftYears:rows.filter(r=>r.shiftExceeded).map(r=>r.year),peakCost:Math.max(...rows.map(r=>r.cost)),peakShift:Math.max(...rows.map(r=>r.shift)),minimumCumulative:Math.min(0,...rows.map(r=>r.cumulativeNet))}};
 }
 function sensitivity(p,from,to){return [0,25,50,100].map(overlap=>{const r=calculate({...p,overlap,financialOverlap:overlap},from,to);return {overlap,totals:r.totals}})}
 function links(p){return p.items.filter(x=>x.enabled).map(x=>{const id=x.scenario.profile;return {profile:id,dependencies:E.plans[id].dependencies,context:M.context(M.profile(id))}})}
 function exportData(a,b,from,to){return {format:'TTT-uudistusohjelma',version:1,warning:'Havainnollistavat oletukset, eivät ennusteita. Summat vain saman määritelmän, kohderajauksen ja hintatason ehdolla; ei yksilötason deduplikointia.',from,to,programs:[calculate(a,from,to),calculate(b,from,to)],sensitivity:[sensitivity(a,from,to),sensitivity(b,from,to)],sourceContext:[links(a),links(b)]}}
 function parse(text){if(typeof text!=='string'||text.length>3000000)throw Error('Tiedosto on liian suuri.');const v=JSON.parse(text);if(v.format!=='TTT-uudistusohjelma'||v.version!==1||!Array.isArray(v.programs)||v.programs.length!==2)throw Error('Tuntematon ohjelmatiedosto.');M.years(v.from,v.to);return {from:v.from,to:v.to,programs:v.programs.map(x=>validate(x.program,v.from,v.to))}}
 return {ids,physical,benefits,keys,example,validate,combine,calculate,sensitivity,links,exportData,parse};
})();
if(typeof module!=='undefined')module.exports=ATLAS_PORTFOLIO;
