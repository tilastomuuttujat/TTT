'use strict';
const ATLAS_STRATEGIES=(()=>{
 const P=typeof ATLAS_PORTFOLIO==='undefined'?require('./uudistusohjelma-malli.js'):ATLAS_PORTFOLIO;
 const S=typeof ATLAS_STRESS==='undefined'?require('./uudistusstressi-malli.js'):ATLAS_STRESS;
 const A=typeof ATLAS_ADAPT==='undefined'?require('./sopeutuva-uudistus-malli.js'):ATLAS_ADAPT;
 const ids=['fixed','finance','capacity','production','prevention','balance'];
 const specs=[
 ['fixed','Kiinteä vertailu','Ei aloitusten muutoksia.'],
 ['finance','Rahoituksen vakauttaminen','Tiukempi painekynnys, pidempi lykkäys ja varovaisempi aikaistus. Resurssipoolit ensimmäisenä.'],
 ['capacity','Toimintakyvyn vahvistaminen','Hoivan työnjako ja työn organisointi etusijalla.'],
 ['production','Tuotanto ja työllisyys','Uusi tuotanto, työn organisointi ja resurssipoolit etusijalla.'],
 ['prevention','Ennaltaehkäisy','Ennaltaehkäisy ja yhteisökortteli etusijalla.'],
 ['balance','Neljän kyvyn tasapaino','Porrastetun ohjelman vaiheen 28 oletussääntö; ei laskennallista tasapainon takausta.']
 ].map(([id,title,description])=>({id,title,description}));
 const by=id=>specs.find(s=>s.id===id);
 function example(base=A.example()){
  const b=A.validate(base),policy=A.example().policy,order=(...p)=>[...p,...P.ids.filter(id=>!p.includes(id))];
  const policies=[
   {...policy,enabled:false},
   {...policy,high:70,low:20,delay:3,advance:1,minRenewal:200,priority:order('resurssipoolit','ennaltaehkaisy')},
   {...policy,high:95,low:65,priority:order('yhteisokortteli','tyon-organisointi','ennaltaehkaisy')},
   {...policy,high:95,low:65,priority:order('uusi-tuotanto','tyon-organisointi','resurssipoolit')},
   {...policy,high:95,low:65,priority:order('ennaltaehkaisy','yhteisokortteli')},
   {...b.policy,enabled:true}
  ];
  return {stress:b.stress,which:b.which,strategies:ids.map((id,i)=>({id,policy:policies[i]}))};
 }
 function validate(raw){
  if(!raw||!Array.isArray(raw.strategies)||raw.strategies.length!==ids.length)throw Error('Virheellinen strategiavertailu.');
  const seen=new Set(),strategies=raw.strategies.map(s=>{
   if(!ids.includes(s.id)||seen.has(s.id)||s.policy?.enabled!==(s.id!=='fixed'))throw Error('Virheellinen strategia tai kiinteä vertailu.');seen.add(s.id);
   return {id:s.id,policy:A.validate({stress:raw.stress,which:raw.which,policy:s.policy}).policy};
  });
  return {stress:S.validate(raw.stress),which:raw.which,strategies:ids.map(id=>strategies.find(s=>s.id===id))};
 }
 const better=(a,b)=>a>b+1e-8*Math.max(1,Math.abs(a),Math.abs(b));
 function dominates(a,b){const x=[a.passed,...S.axes.map(k=>a.worst[k].value)],y=[b.passed,...S.axes.map(k=>b.worst[k].value)];return x.every((v,i)=>!better(y[i],v))&&x.some((v,i)=>better(v,y[i]))}
 function solve(raw){
  const config=validate(raw);
  const strategies=config.strategies.map(s=>{
   const r=A.solve({stress:config.stress,which:config.which,policy:s.policy});
   const results=r.results.map(c=>({id:c.id,outcome:c.adaptive,decisions:c.decisions,actions:c.actions,delta:c.delta}));
   const stress=results.filter(c=>c.id!=='reference'),worst=Object.fromEntries(S.axes.map(k=>{const a=stress.reduce((a,b)=>a.outcome.totals[k]<=b.outcome.totals[k]?a:b);return [k,{value:a.outcome.totals[k],case:a.id}]}));
   return {id:s.id,results,passed:r.summary.adaptive,count:r.summary.count,referencePass:results.find(c=>c.id==='reference').outcome.pass,worst};
  });
  // Regret is the gap to the best *of these compared strategies* in the identical case,
  // even when that strategy breaches constraints. No probabilities or mixed-unit scores.
  const cases=config.stress.cases.filter(c=>c.enabled).map(c=>{
   const values=strategies.map(s=>({id:s.id,result:s.results.find(r=>r.id===c.id)}));
   const best=Object.fromEntries(S.axes.map(k=>{const value=Math.max(...values.map(v=>v.result.outcome.totals[k]));return [k,{value,ids:values.filter(v=>!better(value,v.result.outcome.totals[k])).map(v=>v.id)}]}));
   for(const v of values)v.result.regret=Object.fromEntries(S.axes.map(k=>[k,Math.max(0,best[k].value-v.result.outcome.totals[k])]));
   return {id:c.id,best};
  });
  for(const s of strategies){
   const stress=s.results.filter(r=>r.id!=='reference');
   s.maxRegret=Object.fromEntries(S.axes.map(k=>{const r=stress.reduce((a,b)=>a.regret[k]>=b.regret[k]?a:b);return [k,{value:r.regret[k],case:r.id}]}));
   s.dominatedBy=strategies.filter(t=>t!==s&&dominates(t,s)).map(t=>t.id);
  }
  return {config,strategies,cases};
 }
 function parse(text){
  if(typeof text!=='string'||text.length>30000000)throw Error('Tiedosto on liian suuri (enintään 30 Mt).');const v=JSON.parse(text);
  if(v.format==='TTT-uudistumisstrategiat'&&v.version===1)return validate(v.config);
  return example(A.parse(text));
 }
 function exportData(result){return {format:'TTT-uudistumisstrategiat',version:1,warning:'Havainnollistava vertailu; ei ennuste, suositus eikä optimoitu strategia. Kertoimet ja päätössäännöt ovat oletuksia.',...result}}
 function comparison(result,strategy,id){const fixed=result.strategies.find(s=>s.id==='fixed')?.results.find(c=>c.id===id),selected=result.strategies.find(s=>s.id===strategy)?.results.find(c=>c.id===id);if(!fixed||!selected)throw Error('Valitse strategia ja toimintaympäristö.');return P.exportData(fixed.outcome.program,selected.outcome.program,result.config.stress.from,result.config.stress.to)}
 return {ids,specs,by,example,validate,dominates,solve,parse,exportData,comparison};
})();
if(typeof module!=='undefined')module.exports=ATLAS_STRATEGIES;
