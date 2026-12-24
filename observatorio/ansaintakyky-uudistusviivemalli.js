'use strict';
const ATLAS_EARNINGS_DELAY=(()=>{
 const D=ATLAS_EARNINGS_DELAY_DATA,names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'},themes={services:'Palvelu- ja aluerakenne',pension:'Eläkejärjestelmä',school:'Koulutus'},diff=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)?b-a:null;
 const defaults={earlier:2026,delay:5,benefit:100,cost:150,prep:10,quality:0,extraCost:0,ramp:3,discount:3};
 function timing(c,mode='broad'){let start=mode==='specific'&&c.altStart!=null?c.altStart:c.start;return {...c,selectedStart:start,startToLaw:diff(start,c.law),lawToLaunch:diff(c.law,c.launch),startToLaunch:diff(start,c.launch),launchToRollout:diff(c.launch,c.rollout),launchToEvaluation:diff(c.launch,c.evaluation),startToTermination:diff(start,c.terminated),planDifference:diff(c.plannedLaunch,c.launch)};}
 function scenario(p={}){
  const o={...defaults,...p};const range=(key,min,max,int=false)=>{const x=o[key];if(!Number.isFinite(x)||x<min||x>max||(int&&!Number.isInteger(x)))throw Error('Virheellinen oletus: '+key);};
  range('earlier',2026,2050,true);range('delay',0,2050-o.earlier,true);for(const k of ['benefit','cost','prep'])range(k,0,100000);range('quality',-100,500);range('extraCost',-100,500);range('ramp',1,25,true);range('discount',0,20);
  let rows=[],f=0,d=0,grossLost=0,investmentDeferral=0,prepExtra=0,qualityGain=0,extraImplementation=0,baseDelayed=0;
  let later=o.earlier+o.delay;
  for(let year=2026;year<=2050;year++){
   let factor=(1+o.discount/100)**(-(year-2026)),benefitAt=start=>year<start?0:o.benefit*Math.min(1,(year-start+1)/o.ramp),a=benefitAt(o.earlier),b=benefitAt(later),q=b*o.quality/100,ac=year===o.earlier?o.cost:0,bc=year===later?o.cost:0,x=bc*o.extraCost/100,prep=year>=o.earlier&&year<later?o.prep:0;
   // At zero delay, quality and cost are still alternate specifications, not arising automatically from time.
   f+=(a-ac)*factor;d+=(b+q-bc-x-prep)*factor;grossLost+=(a-b)*factor;investmentDeferral+=(ac-bc)*factor;prepExtra+=prep*factor;qualityGain+=q*factor;extraImplementation+=x*factor;baseDelayed+=b*factor;
   rows.push({year,earlierBenefit:a,laterBenefit:b+q,earlierCost:ac,laterCost:bc+x+prep,earlierPV:f,laterPV:d});
  }
  let netLoss=grossLost-investmentDeferral+prepExtra+extraImplementation-qualityGain;
  return {assumptions:o,later,earlierPV:f,laterPV:d,grossLost,investmentDeferral,prepExtra,qualityGain,extraImplementation,netLoss,breakEvenQuality:baseDelayed>0?100*(grossLost-investmentDeferral+prepExtra+extraImplementation)/baseDelayed:null,rows};
 }
 function sensitivity(p){return Array.from({length:2051-p.earlier},(_,delay)=>{const q=scenario({...p,delay});return {delay,netLoss:q.netLoss,breakEvenQuality:q.breakEvenQuality};});}
 return {D,names,themes,defaults,timing,scenario,sensitivity};
})();
