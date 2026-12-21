'use strict';
const ATLAS_CENTRE=(()=>{
 const T=typeof ATLAS_STRATEGIES==='undefined'?require('./uudistumisstrategiat-malli.js'):ATLAS_STRATEGIES,A=typeof ATLAS_ADAPT==='undefined'?require('./sopeutuva-uudistus-malli.js'):ATLAS_ADAPT,S=typeof ATLAS_STRESS==='undefined'?require('./uudistusstressi-malli.js'):ATLAS_STRESS,P=typeof ATLAS_PORTFOLIO==='undefined'?require('./uudistusohjelma-malli.js'):ATLAS_PORTFOLIO,M=typeof ATLAS_REFORMS==='undefined'?require('./uudistussimulaattori-malli.js'):ATLAS_REFORMS,E=typeof ATLAS_REFORM_EVIDENCE==='undefined'?require('./uudistusten-todentaminen-malli.js'):ATLAS_REFORM_EVIDENCE,C=typeof ATLAS_CAPABILITIES==='undefined'?require('./tilannekuva-malli.js'):ATLAS_CAPABILITIES,H=typeof ATLAS_TIMELINE==='undefined'?require('./tasapainoaikajana-malli.js'):ATLAS_TIMELINE,J=typeof ATLAS_TENSIONS==='undefined'?require('./jannitekartta-malli.js'):ATLAS_TENSIONS,F=typeof ATLAS_FEEDBACK==='undefined'?require('./palautekytkennat-malli.js'):ATLAS_FEEDBACK;
 const capabilityAxes=Object.fromEntries(C.capabilities.map((c,i)=>[c.id,S.axes[i]]));
 function example(){return {config:T.example(),selection:{period:'2008',strategy:'balance',case:'compound',year:2035},origin:'Vaiheen 29 havainnollistava oletusasetelma'} }
 function validate(raw){
  const config=T.validate(raw.config),s=raw.selection;
  if(!s||!H.periods.some(p=>p.id===s.period&&!p.scenario)||!T.ids.includes(s.strategy)||!config.stress.cases.some(c=>c.id===s.case&&c.enabled)||!Number.isInteger(s.year)||s.year<config.stress.from||s.year>config.stress.to)throw Error('Virheellinen tarkasteluvalinta.');
  return {config,selection:{period:s.period,strategy:s.strategy,case:s.case,year:s.year},origin:typeof raw.origin==='string'?raw.origin.slice(0,200):'Tuotu asetelma'};
 }
 function parse(text){
  if(typeof text!=='string'||text.length>30000000)throw Error('Tiedosto on liian suuri (enintään 30 Mt).');const v=JSON.parse(text);
  if(v.format==='TTT-uudistumiskeskus'&&v.version===1)return validate(v.state);
  let config,origin;
  if(v.format==='TTT-uudistuspriorisointi'){
   const p=S.parseInput(text);if(!p.ranked.length)throw Error('Vaiheen 26 haussa ei ole hyväksyttyä ohjelmaa. Tuontia ei tehty.');
   config=T.example(A.example({...S.example(),from:p.from,to:p.to,programs:p.programs,funding:p.funding}));origin='Vaihe 26: A lähtöohjelma, B uudelleenlasketun haun ensimmäinen hyväksytty vaihtoehto; esimerkkiskenaariot.';
  }else{config=T.parse(text);origin=v.format==='TTT-uudistusohjelma'?'Vaihe 25: uudet alijäämärajat 2 milj. euroa ja esimerkkiskenaariot.':v.format==='TTT-sopeutuva-uudistus'?'Vaihe 28: tuotu päätössääntö tasapainostrategian lähtökohdaksi (käytössä).':'Tuotu ja uudelleenlaskettu asetelma';}
  return validate({config,selection:{period:'2008',strategy:'balance',case:config.stress.cases.find(c=>c.enabled&&c.id==='compound')?.id||config.stress.cases.find(c=>c.enabled&&c.id!=='reference').id,year:Math.min(config.stress.to,Math.max(config.stress.from,2035))},origin});
 }
 function historical(period,series,neon,history){
  const p=H.periods.find(x=>x.id===period&&!x.scenario);if(!p)throw Error('Valitse historiallinen jakso.');
  const caps=C.capabilities.map(c=>({...c,theme:p.cells[c.id].title,anchors:p.cells[c.id].anchors.map(id=>({id,item:history?.get(id)||null})),metrics:H.indicators[c.id].map(i=>{const s=series?.get(i.id);return {...i,series:s||null,window:s?C.seriesWindow(s,p.from,p.to):null}})}));
  const tests=J.pairs.flatMap(pair=>pair.tests.map(spec=>({pair:pair.id,pairTitle:pair.title,spec,...J.test(spec,series,p.from,p.to)})));
  const loops=F.loops.map(l=>({id:l.id,title:l.title,caps:l.caps,neon:l.neon.map(id=>({id,item:neon?.get(id)||null})),questions:l.edges.map(e=>e.check)}));
  return {period:p,caps,tests,loops};
 }
 function summarize(result,selection){
  const s=result.strategies.find(x=>x.id===selection.strategy),caseResult=s?.results.find(x=>x.id===selection.case),fixed=result.strategies[0].results.find(x=>x.id===selection.case),year=selection.year;
  if(!s||!caseResult||!fixed||!Number.isInteger(year)||year<result.config.stress.from||year>result.config.stress.to)throw Error('Virheellinen laskennan valinta.');
  const r=caseResult.outcome,b=fixed.outcome,rows=r.rows.filter(x=>x.year<=year),base=b.rows.filter(x=>x.year<=year),last=rows.at(-1),sum=(rs,k)=>rs.reduce((a,x)=>a+x[k],0);
  const capabilities=C.capabilities.map(c=>{const k=capabilityAxes[c.id],value=sum(rows,k),reference=sum(base,k);return {...c,key:k,value,reference,delta:value-reference,total:r.totals[k],worst:s.worst[k],floor:result.config.stress.floors[k]}});
  const checks=[
   {id:'budget',title:'Vuotuinen lisäkustannus',value:last.cost,limit:r.program.budget,unit:'€',years:rows.filter(x=>x.cost>r.program.budget).map(x=>x.year)},
   {id:'shift',title:'Vuotuinen nettotyösiirtymä',value:last.shift,limit:r.program.shiftLimit,unit:'h',years:rows.filter(x=>x.shift>r.program.shiftLimit).map(x=>x.year)},
   {id:'funding',title:'Kumulatiivinen lisäkassan alijäämä',value:Math.max(0,-last.cumulativeNet),limit:r.fundingLimit,unit:'€',years:rows.filter(x=>-x.cumulativeNet>r.fundingLimit).map(x=>x.year)}
  ].map(c=>({...c,exceeded:c.value>c.limit}));
  const programs=r.starts.map(x=>{const y=b.starts.find(s=>s.profile===x.profile),p=M.profile(x.profile),plan=E.plans[x.profile];return {...x,fixed:y.effective,title:p.title,stage:x.effective>year?'Ei aloitettu':x.fullyRolled>year?'Käyttöönotto':'Täysi tavoitekattavuus',dependencies:plan.dependencies,risk:plan.risk,pilot:plan.pilot,links:M.links(p).map(v=>({id:v.loop.id,edge:v.edge.id,title:v.loop.title,check:v.edge.check}))}});
  const decisions=caseResult.decisions,now=decisions.find(x=>x.year===year)||null,next=decisions.find(x=>x.year>year)||null;
  return {strategy:s,caseResult,fixed,year,capabilities,checks,programs,gate:r.program.dependency,now,next,history:decisions.filter(x=>x.year<=year),futureFailures:r.failures,rows:r.rows,fixedRows:b.rows};
 }
 function exportData(state,view,sourceInfo){return {format:'TTT-uudistumiskeskus',version:1,warning:'Lukittu historiallinen konteksti ja ehdollinen mallilaskenta erillään; ei ennuste tai suositus.',state:validate(state),sourceInfo,summary:{year:view.year,capabilities:view.capabilities,checks:view.checks,programs:view.programs,now:view.now,next:view.next,history:view.history,futureFailures:view.futureFailures}}}
 return {capabilityAxes,example,validate,parse,historical,summarize,exportData};
})();
if(typeof module!=='undefined')module.exports=ATLAS_CENTRE;
