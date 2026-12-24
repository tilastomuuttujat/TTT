'use strict';
const ATLAS_EARNINGS_IMPACT=(()=>{
 const D=ATLAS_EARNINGS_IMPACT_DATA, prior=ATLAS_EARNINGS_DELAY, cases=prior.D.cases;
 const dimensions={access:'Saatavuus ja palvelut',finance:'Julkistalous ja resurssit',structure:'Hallinnollinen toteutus',employment:'Työ ja eläkkeelle siirtyminen',equity:'Mahdollisuuksien tasa-arvo'};
 const methods={observed:'Havaittu mittari / toimeenpano',causal:'Kvasikokeellinen vaikutusarvio',review:'Asiantuntijoiden väliarvio',model:'Mallinnettu vastinura',missing:'Vertailukelpoinen jälkiarvio puuttuu'};
 const statuses={matched:'Määrällinen tavoite saavutettu',implemented:'Rakenne toteutui',direction:'Tavoitteen suuntainen havainto',mixed:'Rinnakkaiset / ristiriitaiset vaikutukset',open:'Avoin tavoitevertailu',cancelled:'Hanke keskeytetty'};
 const defaults={start:2026,planned:100,realized:80,resourceShare:75,otherPublic:25,otherResource:80,household:15,hours:1,price:20,quality:-10,transition:50,fade:2,discount:3};
 function target(t){if(!t||t.year!==t.actualYear||!Number.isFinite(t.actual)||!Number.isFinite(t.value))return null;const delta=t.actual-t.value;return {...t,delta,met:t.direction==='min'?delta>=-1e-9:t.direction==='max'?delta<=1e-9:Math.abs(delta)<1e-9};}
 function results(filters={}){return D.outcomes.map(o=>({...o,reform:cases.find(c=>c.id===o.case),comparison:target(o.target)})).filter(o=>Object.entries(filters).every(([k,v])=>v==='ALL'||(k==='country'?o.reform.country:k==='theme'?o.reform.theme:o[k])===v));}
 function scenario(p={}){
  const o={...defaults,...p};const range=(key,min,max,int=false)=>{const x=o[key];if(!Number.isFinite(x)||x<min||x>max||int&&!Number.isInteger(x))throw Error('Virheellinen oletus: '+key);};
  range('start',2026,2050,true);range('planned',0,100000);range('realized',0,200);range('resourceShare',0,100);range('otherPublic',0,100000);range('otherResource',0,100);range('household',0,100000);range('hours',0,1000);range('price',0,1000);range('quality',-100000,100000);range('transition',0,100000);range('fade',0,100);range('discount',0,20);
  let rows=[],pv={gross:0,resourceGross:0,otherPublic:0,otherResource:0,household:0,time:0,quality:0,transition:0,fiscal:0,social:0,annuity:0}, breakBase=0;
  for(let year=2026;year<=2050;year++){
   const active=year>=o.start,elapsed=year-o.start,retention=active?(1-o.fade/100)**Math.max(0,elapsed):0,df=(1+o.discount/100)**(-(year-2026)),gross=o.planned*o.realized/100*retention,resourceGross=gross*o.resourceShare/100,otherPublic=active?o.otherPublic:0,otherResource=otherPublic*o.otherResource/100,household=active?o.household:0,time=active?o.hours*o.price:0,quality=active?o.quality:0,transition=year===o.start?o.transition:0,fiscal=gross-otherPublic-transition,social=resourceGross-otherResource-household-time+quality-transition;
   const r={year,retention,gross,resourceGross,otherPublic,otherResource,household,time,quality,transition,fiscal,social};for(const k of Object.keys(pv))if(k!=='annuity')pv[k]+=r[k]*df;pv.annuity+=active?df:0;breakBase+=o.planned*retention*df*o.resourceShare/100;
   rows.push({...r,cumulativeFiscal:pv.fiscal,cumulativeSocial:pv.social});
  }
  return {assumptions:o,pv,rows,breakEvenRealization:breakBase>0?100*(pv.otherResource+pv.household+pv.time-pv.quality+pv.transition)/breakBase:null,breakEvenExtraHousehold:pv.annuity>0?pv.social/pv.annuity:null};
 }
 function sensitivity(p){return [0,25,50,75,100,125,150,175,200].map(realized=>{let s=scenario({...p,realized});return {realized,fiscal:s.pv.fiscal,social:s.pv.social};});}
 return {D,prior,dimensions,methods,statuses,defaults,results,target,scenario,sensitivity};
})();
