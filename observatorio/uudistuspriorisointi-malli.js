'use strict';
const ATLAS_PRIORITY=(()=>{
 const P=typeof ATLAS_PORTFOLIO==='undefined'?require('./uudistusohjelma-malli.js'):ATLAS_PORTFOLIO;
 const M=typeof ATLAS_REFORMS==='undefined'?require('./uudistussimulaattori-malli.js'):ATLAS_REFORMS;
 const E=typeof ATLAS_REFORM_EVIDENCE==='undefined'?require('./uudistusten-todentaminen-malli.js'):ATLAS_REFORM_EVIDENCE;
 const axes=['need','recovery','renewal','net'];
 const levels=['Ei kirjattua näyttöä','Taustahavainto','Kuvaileva ennen–jälkeen','Vertailuryhmällinen, käyttäjän tarkistama'];
 const num=(v,min,max,integer=false)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))throw Error('Tarkista luku ja rajaus.');return v};
 const sameAssumptions=(a,b)=>a.profile===b.profile&&M.fields.every(f=>a.assumptions[f.id]===b.assumptions[f.id]);
 function readEvidence(text,program){
  if(typeof text!=='string'||text.length>3000000)throw Error('Näyttötiedosto on liian suuri.');
  const v=JSON.parse(text);if(v.format!=='TTT-uudistusten-todentaminen'||v.version!==1)throw Error('Valitse vaiheen 24 JSON-vienti.');
  const raw=v.result?.record,s=M.validate(v.result?.scenario);const x=program.items.find(i=>i.scenario.profile===s.profile);
  if(!x||!sameAssumptions(s,x.scenario))throw Error('Näyttötiedoston oletukset eivät vastaa ohjelman profiilia.');
  const r=E.compare(raw,s);const level=r.eligible?3:r.record.design==='before'||r.record.design==='comparison'?2:1;
  return {profile:s.profile,metric:r.metric.id,level,source:r.record.source,url:r.record.url,scope:r.record.scope,limits:r.record.limits,from:r.record.from,to:r.record.to,scenario:s,record:r.record};
 }
 function example(){
  return {from:2026,to:2050,slots:[2026,2030,2034],program:P.example(),fundingLimit:2000000,weights:{need:25,recovery:25,renewal:25,net:25},minimumEvidence:0,evidence:[],mustInclude:[]};
 }
 function validate(raw){
  if(!raw)throw Error('Hakuehdot puuttuvat.');
  const [from,to]=M.years(raw.from,raw.to),program=P.validate(raw.program,from,to);
  if(!Array.isArray(raw.slots)||raw.slots.length<1||raw.slots.length>3)throw Error('Valitse 1–3 aloitusvuotta.');
  const slots=[...new Set(raw.slots.map(v=>num(v,from,to,true)))].sort((a,b)=>a-b);
  if(slots.length!==raw.slots.length)throw Error('Aloitusvuosien pitää olla erillisiä.');
  const weights=Object.fromEntries(axes.map(k=>[k,num(raw.weights?.[k],0,100)]));if(!Object.values(weights).some(v=>v>0))throw Error('Vähintään yhden painon on oltava positiivinen.');
  const minimumEvidence=num(raw.minimumEvidence,0,3,true);
  if(!Array.isArray(raw.evidence)||raw.evidence.length>30)throw Error('Virheellinen näyttöluettelo.');
  // Uudelleenlasketaan vaihe 24:n alkuperäisestä kirjauksesta: ei luoteta
  // tuodun tiedoston näyttötasoon tai kalibrointiehdotukseen.
  const evidence=raw.evidence.map(e=>readEvidence(JSON.stringify({format:'TTT-uudistusten-todentaminen',version:1,result:{record:e.record,scenario:e.scenario}}),program));
  if(!Array.isArray(raw.mustInclude)||new Set(raw.mustInclude).size!==raw.mustInclude.length||raw.mustInclude.some(id=>!program.items.some(x=>x.scenario.profile===id&&x.enabled)))throw Error('Pakollisen uudistuksen on oltava sallittu.');
  return {from,to,slots,program,fundingLimit:num(raw.fundingLimit,0,1e16),weights,minimumEvidence,evidence,mustInclude:[...raw.mustInclude]};
 }
 function evidenceLevels(p){return Object.fromEntries(P.ids.map(id=>[id,Math.max(0,...p.evidence.filter(e=>e.profile===id).map(e=>e.level))]))}
 function dominates(a,b){return axes.every(k=>a.totals[k]>=b.totals[k])&&axes.some(k=>a.totals[k]>b.totals[k])}
 function solve(raw){
  const cfg=validate(raw),{from,to,slots,program}=cfg,levelsBy=evidenceLevels(cfg),feasible=[],rejected={evidence:0,dependency:0,outside:0,budget:0,shift:0,funding:0},choices=program.items.map(x=>x.enabled?(cfg.mustInclude.includes(x.scenario.profile)?slots:[null,...slots]):[null]);
  let tried=0;
  function walk(i,starts){
   if(i<choices.length){for(const v of choices[i])walk(i+1,[...starts,v]);return}
   tried++;const items=program.items.map((x,j)=>({...x,enabled:starts[j]!==null,start:starts[j]??from})),active=items.filter(x=>x.enabled),ids=active.map(x=>x.scenario.profile),d={...program.dependency};
   if(d.gate&&ids.includes(d.target)&&!ids.includes(d.source)){rejected.dependency++;return}
   if(!ids.includes(d.source)||!ids.includes(d.target)){d.gate=false;d.change=0}
   if(ids.some(id=>levelsBy[id]<cfg.minimumEvidence)){rejected.evidence++;return}
   let r;try{r=P.calculate({...program,items,dependency:d},from,to)}catch{rejected.dependency++;return}
   if(r.starts.some(x=>x.outside)){rejected.outside++;return}
   if(r.limits.budgetYears.length){rejected.budget++;return}if(r.limits.shiftYears.length){rejected.shift++;return}
   if(-r.limits.minimumCumulative>cfg.fundingLimit){rejected.funding++;return}
   // Gate may push several requested schedules to the identical effective start.
   const key=r.starts.map(x=>x.profile+':'+x.effective).join('|')||'baseline';
   feasible.push({key,program:r.program,starts:r.starts,totals:r.totals,limits:r.limits,levels:Object.fromEntries(ids.map(id=>[id,levelsBy[id]])),count:ids.length});
  }
  walk(0,[]);
  const unique=[...new Map(feasible.map(x=>[x.key,x])).values()];
  // Normalization has a fixed zero anchor and preserves each metric's sign.
  const scale=Object.fromEntries(axes.map(k=>[k,Math.max(1,...unique.map(x=>Math.abs(x.totals[k])))]));
  const weightSum=Object.values(cfg.weights).reduce((a,b)=>a+b,0);
  for(const x of unique){x.score=axes.reduce((a,k)=>a+cfg.weights[k]/weightSum*x.totals[k]/scale[k],0);x.pareto=!unique.some(y=>dominates(y,x))}
  unique.sort((a,b)=>b.score-a.score||b.totals.net-a.totals.net||a.key.localeCompare(b.key));
  const baseline=unique.find(x=>x.count===0)||null;
  return {config:cfg,tried,feasible:unique.length,duplicate:feasible.length-unique.length,rejected,scale,levelsBy,baseline,ranked:unique.filter(x=>x.count>0),front:unique.filter(x=>x.pareto)};
 }
 function comparison(result,choice){const c=result.config;if(!result.ranked.some(x=>x.key===choice.key))throw Error('Valitse laskettu vaihtoehto.');return P.exportData(c.program,choice.program,c.from,c.to)}
 function exportData(result){return {format:'TTT-uudistuspriorisointi',version:1,warning:'Rajattu skenaariohaku, ei ennuste tai suositus. Käyttäjän painot, suhteellinen normalisointi ja ilmoitettu tutkimusasetelma eivät osoita vaikutusten luotettavuutta.',...result}}
 return {axes,levels,example,validate,readEvidence,evidenceLevels,dominates,solve,comparison,exportData};
})();
if(typeof module!=='undefined')module.exports=ATLAS_PRIORITY;
