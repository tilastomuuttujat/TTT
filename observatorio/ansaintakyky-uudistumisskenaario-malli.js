'use strict';
// Vaihe 60: toteumien kirjanpidollinen vertailu ja ehdollinen erotuslaskelma, ei ennuste.
const ATLAS_EARNINGS_REFORM=(()=>{
 const A=ATLAS_EARNINGS_A64,I=ATLAS_EARNINGS_INCOME,J=ATLAS_EARNINGS_JOB,C=ATLAS_EARNINGS_CHAIN;
 const first=2008,last=2025,end=2050,names=A.names,countries=['FI','SE','DK','NO'],peers=countries.slice(1);
 const valid=Number.isFinite,ratio=(a,b)=>valid(a)&&valid(b)&&b>0?a/b:null,compound=(g,n)=>Math.pow(1+g/100,n),cagr=(x,n)=>valid(x)&&x>0&&n>0?100*(Math.pow(x,1/n)-1):null;
 const income=I.row('FI',last),total=A.get('FI',last,'TOTAL'),persons=J.observation('FI','TOTAL',last).persons*1000,taxRate=C.actual('FI',last).tax;
 const base=Object.freeze({year:last,gva:total.eur/1000,gdp:income.gdp/1000,wage:income.wage/1000,hours:total.hours/1000,persons,taxRate,tax:income.gdp/1000*taxRate/100,balance:income.balance/1000,annualHours:total.hours*1000/persons,gdpFactor:income.gdp/income.gva,wageRate:income.wage/income.gva*100});
 function history(country,start=first,stop=last){
  if(!countries.includes(country)||!Number.isInteger(start)||!Number.isInteger(stop)||start<1995||stop>last||start>=stop)throw Error('Virheellinen vertailujakso');
  const a=A.get(country,start,'TOTAL'),b=A.get(country,stop,'TOTAL'),p=ratio(b.volume,a.volume),h=ratio(b.hours,a.hours),v=ratio(p,h);
  return {country,start,stop,output:p===null?null:p*100,hours:h===null?null:h*100,productivity:v===null?null:v*100,productivityGrowth:cagr(v,stop-start),hoursGrowth:cagr(h,stop-start),outputGrowth:cagr(p,stop-start),flags:{start:a.flags,end:b.flags}};
 }
 function comparison(peer,start=first,stop=last){
  if(!peers.includes(peer))throw Error('Valitse verrokkimaa');
  const f=history('FI',start,stop),p=history(peer,start,stop);
  // P ja H ovat suhteellisia muutoksia; symmetrinen kahden tekijän hajotelma.
  const fp=f.productivity/100,fh=f.hours/100,pp=p.productivity/100,ph=p.hours/100;
  const observed=A.get('FI',stop,'TOTAL'),fiGva=observed.eur/1000,validEnd=[f.output,f.hours,f.productivity,p.output,p.hours,p.productivity,fiGva].every(x=>valid(x)&&x>0);
  if(!validEnd)return {peer,start,stop,fi:f,other:p,outputGap:null,productivityEffect:null,hoursEffect:null,productivityOnlyGva:null,productivityOnlyGap:null,combinedGva:null,combinedGap:null};
  const scale=fiGva/(fp*fh);
  return {peer,start,stop,fi:f,other:p,outputGap:p.output-f.output,productivityEffect:(pp-fp)*(ph+fh)/2*100,hoursEffect:(ph-fh)*(pp+fp)/2*100,
   fiGva,productivityOnlyGva:scale*pp*fh,productivityOnlyGap:scale*(pp-fp)*fh,combinedGva:scale*pp*ph,combinedGap:scale*(pp*ph-fp*fh)};
 }
 const fixed=history('FI');
 const fields=[
  {id:'baseProductivity',label:'Vertailupolun tuottavuuskasvu, %/v',min:-2,max:4,step:.01},
  {id:'baseHours',label:'Vertailupolun työtuntien muutos, %/v',min:-2,max:2,step:.01},
  {id:'catchup',label:'Historiallisen tuottavuuskasvueron osuus, %',min:0,max:100,step:5},
  {id:'ramp',label:'Tuottavuuslisän käyttöönotto, v',min:1,max:15,step:1},
  {id:'extraHours',label:'Lisätyötunnit vuonna 2050, % vertailupolusta',min:0,max:20,step:.5},
  {id:'wageRate',label:'Lisäarvonlisästä palkkasummaan, %',min:0,max:100,step:.1},
  {id:'taxRate',label:'Lisä-BKT:sta veroihin ja pakollisiin maksuihin, %',min:0,max:100,step:.1},
  {id:'publicCostRate',label:'Lisä-BKT:sta uusiin julkisiin käyttömenoihin, %',min:0,max:100,step:1},
  {id:'transition',label:'Uudistuksen vuosikustannus, mrd. €',min:0,max:10,step:.1},
  {id:'transitionYears',label:'Uudistuskustannuksen kesto, v',min:0,max:25,step:1},
  {id:'realInterest',label:'Rahoituseron reaalikorko, %/v',min:0,max:5,step:.1}
 ];
 const round=(v,n=2)=>Number(v.toFixed(n));
 const defaults=Object.freeze({baseProductivity:round(fixed.productivityGrowth),baseHours:round(fixed.hoursGrowth),catchup:100,ramp:5,extraHours:0,wageRate:round(base.wageRate,1),taxRate:base.taxRate,publicCostRate:10,transition:.5,transitionYears:10,realInterest:1.5});
 const presets={half:{...defaults,catchup:50},match:{...defaults},combined:{...defaults,extraHours:5}};
 const presetNames={half:'Puolet kasvuerosta',match:'Verrokin kasvueron tavoittelu',combined:'Kasvu + 5 % lisää työtunteja'};
 function calculate(peer,input,start=first){
  const h=comparison(peer,start,last);
  const p={};for(const f of fields){const x=input[f.id];if(!valid(x)||x<f.min||x>f.max||(['ramp','transitionYears'].includes(f.id)&&!Number.isInteger(x)))throw Error(f.label+': virheellinen arvo');p[f.id]=x}
  if(!valid(h.fi.productivityGrowth)||!valid(h.other.productivityGrowth))throw Error('Vertailun tuottavuustieto puuttuu');
  const historicalGap=h.other.productivityGrowth-h.fi.productivityGrowth;
  const uplift=Math.max(0,historicalGap)*p.catchup/100;
  let mult=1,cumulative=0,financing=0;
  const rows=[];
  for(let y=last;y<=end;y++){
   const t=y-last,phase=t===0?0:Math.min(t/p.ramp,1),extraRate=uplift*phase;
   if(t>0)mult*=((1+(p.baseProductivity+extraRate)/100)/(1+p.baseProductivity/100));
   const bHours=base.hours*compound(p.baseHours,t),bProductivity=compound(p.baseProductivity,t),bGva=base.gva*bProductivity*bHours/base.hours;
   const hoursFactor=1+p.extraHours/100*t/(end-last),sHours=bHours*hoursFactor,sGva=bGva*mult*hoursFactor;
   const extraGva=sGva-bGva,prodEffect=bGva*(mult-1)*(1+hoursFactor)/2,workEffect=bGva*(hoursFactor-1)*(1+mult)/2;
   const bGdp=bGva*base.gdpFactor,extraGdp=extraGva*base.gdpFactor;
   const extraWage=extraGva*p.wageRate/100,extraTax=extraGdp*p.taxRate/100,extraPublicCost=extraGdp*p.publicCostRate/100;
   const transitionCost=t>0&&t<=p.transitionYears?p.transition:0,net=extraTax-extraPublicCost-transitionCost;
   cumulative+=net;financing=financing*(1+p.realInterest/100)+net;
   rows.push({year:y,extraRate,productivityIndex:100*bProductivity*mult,baseProductivityIndex:100*bProductivity,
    baseHours:bHours,hours:sHours,extraHours:sHours-bHours,baseEmployment:bHours*1e6/base.annualHours,employment:sHours*1e6/base.annualHours,extraEmployment:(sHours-bHours)*1e6/base.annualHours,
    baseGva:bGva,gva:sGva,extraGva,prodEffect,workEffect,baseGdp:bGdp,gdp:bGdp+extraGdp,extraGdp,
    baseWage:base.wage*bGva/base.gva,wage:base.wage*bGva/base.gva+extraWage,extraWage,
    baseTax:base.tax*bGdp/base.gdp,tax:base.tax*bGdp/base.gdp+extraTax,extraTax,extraPublicCost,transitionCost,net,cumulative,financing});
  }
  const lastRow=rows.at(-1),firstPositive=rows.find(r=>r.year>last&&r.net>=0)?.year??null;
  const sustained=rows.find((r,i)=>r.year>last&&rows.slice(i).every(x=>x.cumulative>=-1e-10))?.year??null;
  return {peer,start,parameters:p,historicalGap,uplift,rows,last:lastRow,firstPositive,sustained};
 }
 function sensitivity(peer,p,start=first){
  return [0,25,50,75,100].map(catchup=>{
   const r=calculate(peer,{...p,catchup},start);
   return {catchup,uplift:r.uplift,extraGva:r.last.extraGva,extraGdp:r.last.extraGdp,extraEmployment:r.last.extraEmployment,extraWage:r.last.extraWage,extraTax:r.last.extraTax,net:r.last.net,cumulative:r.last.cumulative,financing:r.last.financing};
  });
 }
 return {base,fields,defaults,presets,presetNames,countries,peers,names,history,comparison,calculate,sensitivity};
})();
