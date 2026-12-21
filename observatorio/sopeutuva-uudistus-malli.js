'use strict';
const ATLAS_ADAPT=(()=>{
 const P=typeof ATLAS_PORTFOLIO==='undefined'?require('./uudistusohjelma-malli.js'):ATLAS_PORTFOLIO;
 const S=typeof ATLAS_STRESS==='undefined'?require('./uudistusstressi-malli.js'):ATLAS_STRESS;
 const num=(v,min,max,integer=false)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))throw Error('Tarkista sääntöjen lukuarvot.');return v};
 function example(stress=S.example()){return {stress,which:1,policy:{enabled:true,high:90,low:55,delay:2,advance:2,interval:1,minRenewal:0,priority:[...P.ids]}}}
 function validate(raw){
  if(!raw||!raw.policy||typeof raw.policy.enabled!=='boolean')throw Error('Virheellinen sopeutumisasetelma.');
  const stress=S.validate(raw.stress),which=num(raw.which,0,1,true),p=raw.policy;
  if(!Array.isArray(p.priority)||p.priority.length!==P.ids.length||new Set(p.priority).size!==P.ids.length||p.priority.some(x=>!P.ids.includes(x)))throw Error('Aseta jokainen uudistus kerran tärkeysjärjestykseen.');
  const policy={enabled:p.enabled,high:num(p.high,1,200),low:num(p.low,0,199),delay:num(p.delay,1,10,true),advance:num(p.advance,1,10,true),interval:num(p.interval,1,10,true),minRenewal:num(p.minRenewal,-1e15,1e15),priority:[...p.priority]};
  if(policy.low>=policy.high)throw Error('Nopeutuksen paineen ylärajan on oltava lykkäysrajaa pienempi.');
  return {stress,which,policy};
 }
 const ratio=(amount,limit)=>limit===0?(amount>0?null:0):Math.max(0,amount)/limit*100;
 function observe(row,program,funding){
  const values={cost:ratio(row.cost,program.budget),shift:ratio(row.shift,program.shiftLimit),funding:ratio(-row.cumulativeNet,funding)};
  return {year:row.year,values,pressure:Object.values(values).some(v=>v===null)?null:Math.max(...Object.values(values)),renewal:row.renewal,cost:row.cost,shift:row.shift,cumulativeNet:row.cumulativeNet};
 }
 const changeStart=(p,id,start)=>({...p,items:p.items.map(x=>x.scenario.profile===id?{...x,start}:x)});
 function simulate(cfg,c){
  const {from,to,funding,floors,programs}=cfg.stress,base=programs[cfg.which],limit=funding[cfg.which],p=cfg.policy;
  const fixed=S.evaluate(base,limit,c,from,to,floors);
  let current=base,calc=P.calculate(S.transform(current,c.factors).program,from,to);
  const decisions=[],history=[];
  const recompute=program=>P.calculate(S.transform(program,c.factors).program,from,to);
  for(let year=from+1;year<=to;year++){
   // Only last year's observed outcome; never inspect a future year's impacts.
   const last=calc.rows[year-from-1];history.push(last);
   if(!p.enabled||(year-from-1)%p.interval!==0)continue;
   const o=observe(last,calc.program,fixed.fundingLimit);
   const high=o.pressure===null||o.pressure>=p.high,low=o.pressure!==null&&o.pressure<=p.low&&o.renewal>=p.minRenewal;
   const event={year,observed:o,signal:high?'pressure':low?'room':'hold',action:'hold',profile:null,old:null,new:null,reason:'Paine on rajojen välissä tai uuden toiminnan ehto ei täyty.',changes:[]};
   if(high||low){
    const prefs=high?[...p.priority].reverse():p.priority;
    const pending=calc.starts.filter(s=>s.effective>=year);
    event.reason=high?'Ei lykättävää tänä vuonna käynnistyvää uudistusta.':'Ei sääntöjen mukaan aikaistettavaa tulevaa uudistusta.';
    for(const id of prefs){
     const s=pending.find(x=>x.profile===id);if(!s)continue;
     if(high&&s.effective!==year||low&&s.effective<=year)continue;
     let proposed;
     if(high){proposed=year+p.delay;if(proposed>2050){event.reason='Lykkäys ylittäisi mallin viimeisen sallitun aloitusvuoden 2050.';continue}}
     else{proposed=Math.max(year,s.effective-p.advance)}
     const trial=changeStart(current,id,proposed),next=recompute(trial),nextStart=next.starts.find(x=>x.profile===id).effective;
     if(high?nextStart<=s.effective:nextStart>=s.effective){event.reason='Ajoitusedellytys estää muutoksen.';continue}
     // Earlier realized rows are immutable. Never allow a changed start in a previous year.
     if(next.starts.some(x=>{const old=calc.starts.find(z=>z.profile===x.profile);return old.effective<year&&old.effective!==x.effective||x.effective<year&&old.effective!==x.effective}))throw Error('Sääntö muuttaisi toteutunutta aloitusta.');
     event.action=high?'delay':'advance';event.profile=id;event.old=s.effective;event.new=nextStart;event.reason=high?'Edellisen vuoden rahoitus- tai työkuormapaine ylittää/saavuttaa rajan.':'Edellisen vuoden paine ja uuden toiminnan ehto sallivat aikaistuksen.';
     event.changes=next.starts.filter(x=>x.effective!==calc.starts.find(z=>z.profile===x.profile).effective).map(x=>({profile:x.profile,old:calc.starts.find(z=>z.profile===x.profile).effective,new:x.effective}));
     current=trial;calc=next;break;
    }
   }
   decisions.push(event);
  }
  const adaptive=S.evaluate(current,limit,c,from,to,floors);
  for(const [i,row] of history.entries())for(const k of [...P.keys,'cumulativeNet'])if(Math.abs(row[k]-adaptive.rows[i][k])>1e-8*Math.max(1,Math.abs(row[k])))throw Error('Sopeutuminen muuttaisi toteutunutta historiaa.');
  return {id:c.id,fixed,adaptive,decisions,program:current,delta:Object.fromEntries(S.axes.map(k=>[k,adaptive.totals[k]-fixed.totals[k]])),actions:decisions.filter(x=>x.action!=='hold').length};
 }
 function solve(raw){const config=validate(raw),results=config.stress.cases.filter(c=>c.enabled).map(c=>simulate(config,c)),stress=results.filter(x=>x.id!=='reference');return {config,results,summary:{fixed:stress.filter(x=>x.fixed.pass).length,adaptive:stress.filter(x=>x.adaptive.pass).length,count:stress.length}}}
 function parse(text){if(typeof text!=='string'||text.length>30000000)throw Error('Tiedosto on liian suuri (enintään 30 Mt).');const v=JSON.parse(text);if(v.format==='TTT-sopeutuva-uudistus'&&v.version===1)return validate(v.config);const s=S.parseInput(text);if(s.source==='stress')return example(s.config);if(s.source==='portfolio')return example({...S.example(),from:s.from,to:s.to,programs:s.programs,funding:s.funding});throw Error('Tuo vaiheen 25, 27 tai 28 JSON-tiedosto. Vaiheen 26 haku tuodaan ensin vaiheeseen 27.')}
 function exportData(result){return {format:'TTT-sopeutuva-uudistus',version:1,warning:'Havainnollistava ehdollinen päätössääntö; ei ennuste, optimointi tai suositus. Tulokset lasketaan uudelleen tuonnissa.',...result}}
 function comparison(result,id){const c=result.results.find(x=>x.id===id);if(!c)throw Error('Valitse skenaario.');return P.exportData(c.fixed.program,c.adaptive.program,result.config.stress.from,result.config.stress.to)}
 return {example,validate,observe,simulate,solve,parse,exportData,comparison};
})();
if(typeof module!=='undefined')module.exports=ATLAS_ADAPT;
