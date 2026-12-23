'use strict';
// Vaihe 52: ehdollinen reaalinen vuosibudjetti; ei ennuste eikä velkamalli.
const ATLAS_EARNINGS_SIMULATION=(()=>{
 const I=ATLAS_EARNINGS_INCOME,C=ATLAS_EARNINGS_COST,V=ATLAS_EARNINGS_DIVERGENCE,start=2025,end=2050;
 const r=I.row('FI',start),c=C.row('FI',start),c24=C.row('FI',2024),interest=I.cell('gov_D41PAY','FI',start);
 const primary=r.expenditure-interest,oldWeight=C.national('GF1002','FI',2024,'MIO_EUR')/C.national('TOTAL','FI',2024,'MIO_EUR'),healthWeight=C.national('GF07','FI',2024,'MIO_EUR')/C.national('TOTAL','FI',2024,'MIO_EUR');
 const historicProductivity=Object.fromEntries(['FI','SE','DK','NO'].map(k=>[k,100*(Math.pow(V.index(k,2025,2008,'productivity')/100,1/17)-1)]));
 const round2=x=>Math.round(x*100)/100;
 const base=Object.freeze({year:start,gdp:r.gdp,revenue:r.revenue,tax:r.taxSocial,otherRevenue:r.revenue-r.taxSocial,expense:r.expenditure,interest,primary,balance:r.balance,population:c.population,working:c.working,old:c.population*c.old/100,oldShare:c.old,oldWeight,healthWeight,
  oldExpense:primary*oldWeight,healthExpense:primary*healthWeight,otherExpense:primary*(1-oldWeight-healthWeight),cofogYear:c24.y,taxShare:100*r.taxSocial/r.gdp,otherShare:100*(r.revenue-r.taxSocial)/r.gdp,interestShare:100*interest/r.gdp});
 // Oletukset eivät ole väestöennusteita tai politiikkavaikutusten estimaatteja.
 const fields=[
  {id:'productivity',label:'Työn tuottavuus, kasvu vuodessa (%)',min:-1,max:4,step:.01},
  {id:'working',label:'20–64-vuotiaat, muutos vuodessa (%)',min:-2,max:2,step:.1},
  {id:'population',label:'Koko väestö, muutos vuodessa (%)',min:-1,max:2,step:.1},
  {id:'ageing',label:'65+ väestö, muutos vuodessa (%)',min:-1,max:3,step:.1},
  {id:'workVolume',label:'Työtunnit / työikäinen, muutos vuoteen 2050 (%)',min:-20,max:30,step:.5},
  {id:'oldIntensity',label:'Vanhuusmenot / 65+, reaalikasvu vuodessa (%)',min:-1,max:3,step:.1},
  {id:'healthIntensity',label:'Terveydenhuollon yksikkömenojen reaalikasvu vuodessa (%)',min:-1,max:3,step:.1},
  {id:'healthOldWeight',label:'65+ osuus terveysmenoista, oletus (%)',min:0,max:100,step:5},
  {id:'otherIntensity',label:'Muut ensisijaiset menot / asukas, reaalikasvu vuodessa (%)',min:-1,max:3,step:.1},
  {id:'healthEfficiency',label:'Terveysmenojen nettovähennys 2050 vertailupolusta (%)',min:0,max:30,step:.5},
  {id:'otherEfficiency',label:'Muiden ensisijaisten menojen nettovähennys 2050 (%)',min:0,max:30,step:.5},
  {id:'taxChange',label:'Verojen ja nettososiaalimaksujen BKT-osuuden muutos 2050 (pp)',min:-5,max:5,step:.1},
  {id:'interestTarget',label:'Korkomenot / BKT vuonna 2050 (%)',min:0,max:6,step:.01},
  {id:'transition',label:'Uudistusten ylimääräinen vuosimeno 2026–2035 (mrd. €)',min:0,max:10,step:.1}
 ];
 const continuation=Object.freeze({productivity:round2(historicProductivity.FI),working:-.2,population:.1,ageing:.8,workVolume:0,oldIntensity:.5,healthIntensity:.8,healthOldWeight:40,otherIntensity:.5,healthEfficiency:0,otherEfficiency:0,taxChange:0,interestTarget:round2(base.interestShare),transition:0});
 const presets=Object.freeze({continuation,sweden:Object.freeze({...continuation,productivity:round2(historicProductivity.SE)}),reform:Object.freeze({...continuation,productivity:round2(historicProductivity.SE),workVolume:5,healthEfficiency:5,otherEfficiency:3,transition:.5})});
 const labels={continuation:'Hitaan kasvun vertailupolku',sweden:'Ruotsin historiallinen tuottavuuskasvu',reform:'Yhdistetty uudistusskenaario'};
 const finite=Number.isFinite,compound=(g,n)=>Math.pow(1+g/100,n);
 function validate(input,path=null){
  if(!input||typeof input!=='object')throw Error('Anna skenaarion oletukset.');
  const p={};for(const f of fields){const v=input[f.id];if(typeof v!=='number'||!finite(v)||v<f.min||v>f.max)throw Error(f.label+': anna luku välillä '+f.min+'–'+f.max+'.');p[f.id]=v}
  if(path!==null){
   if(!Array.isArray(path)||path.length!==26)throw Error('Väestöpolun on katettava vuodet 2025–2050.');
   path.forEach((v,n)=>{if(v.year!==start+n||![v.population,v.working,v.old].every(x=>finite(x)&&x>0)||v.working+v.old>v.population)throw Error('Virheellinen väestöpolku vuonna '+(start+n));});
   for(const k of ['population','working','old'])if(Math.abs(path[0][k]-base[k])>1e-6)throw Error('Väestöpolun on alettava vuoden 2025 lähtötilanteesta.');
  }else for(let n=0;n<=25;n++){const total=base.population*compound(p.population,n),working=base.working*compound(p.working,n),old=base.old*compound(p.ageing,n);if(working+old>total)throw Error('Väestöoletukset ovat ristiriidassa vuonna '+(start+n)+': työikäiset ja 65+ ylittävät kokonaisväestön.')}
  return p;
 }
 function simulate(input,path=null){
  const p=validate(input,path);
  const rows=Array.from({length:26},(_,n)=>{
   const y=start+n,f=n/25,working=path?path[n].working:base.working*compound(p.working,n),pop=path?path[n].population:base.population*compound(p.population,n),old=path?path[n].old:base.old*compound(p.ageing,n),work=1+p.workVolume/100*f,prod=compound(p.productivity,n);
   const gdp=base.gdp*(working/base.working)*work*prod;
   const taxShare=base.taxShare+p.taxChange*f,interestShare=base.interestShare+(p.interestTarget-base.interestShare)*f;
   const tax=gdp*taxShare/100,otherRevenue=gdp*base.otherShare/100,revenue=tax+otherRevenue;
   const oldExpense=base.oldExpense*(old/base.old)*compound(p.oldIntensity,n);
   const healthDemography=(p.healthOldWeight/100)*(old/base.old)+(1-p.healthOldWeight/100)*((pop-old)/(base.population-base.old));
   const healthExpense=base.healthExpense*healthDemography*compound(p.healthIntensity,n)*(1-p.healthEfficiency/100*f);
   const otherExpense=base.otherExpense*(pop/base.population)*compound(p.otherIntensity,n)*(1-p.otherEfficiency/100*f);
   const transition=y>=2026&&y<=2035?p.transition*1000:0,primary=oldExpense+healthExpense+otherExpense+transition,interest=gdp*interestShare/100,expense=primary+interest,balance=revenue-expense;
   return {year:y,population:pop,working,old,oldShare:100*old/pop,workIndex:100*work,productivityIndex:100*prod,gdp,tax,otherRevenue,revenue,oldExpense,healthExpense,otherExpense,transition,primary,interest,expense,balance,balancePct:100*balance/gdp,revenuePct:100*revenue/gdp,expensePct:100*expense/gdp,primaryBalancePct:100*(revenue-primary)/gdp,taxShare,interestShare};
  });
  return {assumptions:p,demography:path===null?'compound':'externalPath',rows};
 }
 const groups=[['Tuottavuus',['productivity']],['Väestörakenne',['working','population','ageing']],['Työpanos',['workVolume']],['Menojen yksikkökasvu ja rakenne',['oldIntensity','healthIntensity','healthOldWeight','otherIntensity']],['Palvelujen nettomenojen muutos',['healthEfficiency','otherEfficiency']],['Rahoituksen osuudet ja uudistusmeno',['taxChange','interestTarget','transition']]];
 // Järjestyksestä riippumaton Shapley-hajotelma. Väestöoletukset vaihdetaan yhdessä.
 function attribution(input,year=end){
  const p=validate(input);if(!Number.isInteger(year)||year<start||year>end)throw Error('Tuntematon vuosi.');
  const n=groups.length,all=(1<<n)-1,vals=[];
  for(let mask=0;mask<=all;mask++){
   const v={...continuation};groups.forEach((g,i)=>{if(mask&(1<<i))for(const id of g[1])v[id]=p[id]});
   vals[mask]=simulate(v).rows[year-start].balance;
  }
  const fact=n=>n<=1?1:n*fact(n-1);
  const parts=groups.map(([label],i)=>{let value=0;for(let mask=0;mask<=all;mask++){if(mask&(1<<i))continue;const count=mask.toString(2).replace(/0/g,'').length;value+=fact(count)*fact(n-count-1)/fact(n)*(vals[mask|(1<<i)]-vals[mask])}return {label,value}});
  return {year,reference:vals[0],selected:vals[all],gap:vals[all]-vals[0],parts};
 }
 function breakEven(input,year=end,path=null){
  const p=validate(input,path);if(!Number.isInteger(year)||year<=start||year>end)throw Error('Tuntematon skenaariovuosi.');
  const r=simulate(p,path).rows[year-start],netShare=(r.taxShare+base.otherShare-r.interestShare)/100;
  if(netShare<=0)return null;
  const requiredGDP=r.primary/netShare,requiredProductivity=100*(Math.pow(requiredGDP/(base.gdp*(r.working/base.working)*(r.workIndex/100)),1/(year-start))-1);
  return {year,requiredGDP,requiredProductivity,additionalProductivity:requiredProductivity-p.productivity};
 }
 function exportData(input=continuation,year=end){const p=validate(input);return {model:'real annual budget in 2025 euros, conditional, not a forecast or debt model',sourceRefs:['fiscalSynthesis','incomeFormation','costStructure','divergence'],base,historicProductivity,presets,selectedYear:year,selected:simulate(p),reference:simulate(continuation),attribution:attribution(p,year),breakEven:breakEven(p,year)}}
 return {base,start,end,fields,presets,labels,historicProductivity,validate,simulate,attribution,breakEven,exportData};
})();
