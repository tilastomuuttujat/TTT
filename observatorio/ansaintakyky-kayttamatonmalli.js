'use strict';
// Vaihe 54: vertailuakselit pidetään erillisinä. Vain ikä × koulutus on yhteisluokitus.
const ATLAS_EARNINGS_UNUSED=(()=>{
 const D=ATLAS_EARNINGS_UNUSED_DATA,S=ATLAS_EARNINGS_SIMULATION,B=S.base;
 const names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'},eduNames={'ED0-2':'Enintään perusaste','ED3_4':'Toinen aste / muu keskiasteen jälkeinen','ED5-8':'Korkea-aste'},regionNames={FI19:'Länsi-Suomi',FI1B:'Helsinki-Uusimaa',FI1C:'Etelä-Suomi',FI1D:'Pohjois- ja Itä-Suomi',FI20:'Ahvenanmaa'},slackNames={UNE:'Työttömät',UEMP_PT:'Alityöllistetyt osa-aikaiset',SEEK_NAVL:'Työtä hakevat, eivät heti käytettävissä',NSEEK_AVL:'Työhön käytettävissä, eivät hae työtä',SLACK:'Työvoiman vajaus yhteensä'};
 const cellMap=new Map(D.cells.map(x=>[x.slice(0,4).join('|'),x])),valid=Number.isFinite,sum=(a,k)=>a.reduce((s,x)=>s+x[k],0);
 function confirm(peer,y){if(peer==='FI'||!D.countries.includes(peer))throw Error('Valitse vertailumaa.');if(!D.years.includes(y))throw Error('Valitse tilastovuosi.')}
 function cell(c,y,a,e){const x=cellMap.get([c,y,a,e].join('|'));if(!x)throw Error('Tuntematon tilastosolu.');const [country,year,age,edu,popThousands,rate,popFlag,rateFlag]=x;return {country,year,age,edu,population:valid(popThousands)?popThousands*1000:null,rate,popFlag,rateFlag}}
 function compare(peer,y){
  confirm(peer,y);
  const rows=D.ages.flatMap(a=>D.education.map(e=>{
   const f=cell('FI',y,a,e),p=cell(peer,y,a,e),covered=[f.population,p.population,f.rate,p.rate].every(valid);
   return {age:a,edu:e,fiPopulation:f.population,peerPopulation:p.population,fiRate:f.rate,peerRate:p.rate,flags:[f.popFlag,f.rateFlag,p.popFlag,p.rateFlag].filter(Boolean),covered,
     gap:covered?f.population*(p.rate-f.rate)/100:null,positive:covered?Math.max(0,f.population*(p.rate-f.rate)/100):null,notEmployed:covered?f.population*(100-f.rate)/100:null,delta:covered?p.rate-f.rate:null}
  }));
  const r=rows.filter(x=>x.covered),n=sum(r,'fiPopulation'),pn=sum(r,'peerPopulation'),total=cell('FI',y,'Y20-64','TOTAL'),peerTotal=cell(peer,y,'Y20-64','TOTAL');
  const aggregate=(key,values)=>values.map(v=>{const a=r.filter(x=>x[key]===v);return {id:v,gap:sum(a,'gap'),positive:sum(a,'positive'),population:sum(a,'fiPopulation'),count:a.length}});
  // Peer minus Finland, symmetric Kitagawa decomposition on the same complete cells.
  const fiRate=r.reduce((s,x)=>s+x.fiPopulation/n*x.fiRate,0),peerRate=r.reduce((s,x)=>s+x.peerPopulation/pn*x.peerRate,0);
  const within=r.reduce((s,x)=>s+(x.fiPopulation/n+x.peerPopulation/pn)/2*(x.peerRate-x.fiRate),0);
  const composition=r.reduce((s,x)=>s+(x.peerPopulation/pn-x.fiPopulation/n)*(x.fiRate+x.peerRate)/2,0);
  const coarse=D.education.map(e=>{const f=cell('FI',y,'Y20-64',e),p=cell(peer,y,'Y20-64',e);return [f.population,f.rate,p.rate].every(valid)?f.population*(p.rate-f.rate)/100:null});
  return {peer,year:y,rows,net:sum(r,'gap'),positiveOnly:sum(r,'positive'),notEmployed:sum(r,'notEmployed'),coveredPopulation:n,coveredPeerPopulation:pn,totalPopulation:total.population,coverage:100*n/total.population,uncovered:total.population-n,peerCoverage:100*pn/peerTotal.population,coarseNet:coarse.every(valid)?coarse.reduce((s,x)=>s+x,0):null,
   age:aggregate('age',D.ages),education:aggregate('edu',D.education),decomposition:{gap:peerRate-fiRate,within,composition,fiRate,peerRate}};
 }
 function regions(peer){confirm(peer,2025);const benchmark=cell(peer,2025,'Y20-64','TOTAL').rate;const rows=D.regions.map(([id,n,r,nf,rf])=>{const population=valid(n)&&valid(r)&&r>0?n*1000/(r/100):null;return {id,name:regionNames[id],employed:valid(n)?n*1000:null,rate:r,population,gap:valid(population)?population*(benchmark-r)/100:null,flags:[nf,rf].filter(Boolean)}});
  return {peer,benchmark,rows,net:rows.every(r=>valid(r.gap))?sum(rows,'gap'):null};
 }
 function slack(c){if(!D.countries.includes(c))throw Error('Tuntematon maa.');const rows=D.slack.filter(x=>x[0]===c).map(([country,id,n,rate,nf,rf])=>({id,label:slackNames[id],persons:valid(n)?n*1000:null,rate,flags:[nf,rf].filter(Boolean)})),total=rows.find(x=>x.id==='SLACK'),parts=rows.filter(x=>x.id!=='SLACK');return {country:c,parts,total,residual:valid(total.persons)&&parts.every(r=>valid(r.persons))?total.persons-sum(parts,'persons'):null}}
 function disability(y){if(![2024,2025].includes(y))throw Error('Valitse 2024 tai 2025.');return D.disability.filter(x=>x[1]===y).map(([country,year,level,gap,flag])=>({country,year,level,gap,flag}))}
 const defaults=Object.freeze({capture:25,hours:1200,productivity:75,marginalTax:Math.round(B.taxShare*10)/10,netCost:2000});
 function bounded(x,a,b,label){if(typeof x!=='number'||!valid(x)||x<a||x>b)throw Error(label+': anna luku välillä '+a+'–'+b+'.');return x}
 // 2025 static comparator; only positive gaps in the mutually exclusive age × education cells.
 function fiscal(peer,input=defaults){
  const c=compare(peer,2025),p={capture:bounded(input.capture,0,100,'Toteutumisaste'),hours:bounded(input.hours,0,2200,'Lisätunnit'),productivity:bounded(input.productivity,0,150,'Suhteellinen arvonlisäys'),marginalTax:bounded(input.marginalTax,0,70,'Lisätuotannon tulokertymä'),netCost:bounded(input.netCost,-20000,50000,'Julkinen nettomeno henkilöä kohden')};
  const hours2025=ATLAS_EARNINGS_DIVERGENCE_DATA.core.FI.hours[30]*1000,gdpPerHour=B.gdp*1e6/hours2025,persons=c.positiveOnly*p.capture/100,hours=persons*p.hours,output=hours*gdpPerHour*p.productivity/100/1e6,revenue=output*p.marginalTax/100,expense=persons*p.netCost/1e6,net=revenue-expense;
  return {peer,assumptions:p,positiveGap:c.positiveOnly,persons,hours,gdpPerHour,output,revenue,expense,net,baseBalance:B.balance,newBalance:B.balance+net,deficitCoverage:100*net/(-B.balance),workVolume:100*hours/hours2025};
 }
 function exportData({peer='SE',year=2025,disabilityYear=2025,inputs=defaults}={}){return {data:D,comparison:compare(peer,year),regional:regions(peer),slack:D.countries.map(slack),disability:disability(disabilityYear),fiscal:fiscal(peer,inputs),note:'Rinnakkaiset peitot eivät ole yhteenlaskettavia. Rahoituslaskelma käyttää vain positiivisia ikä × koulutussolueroja vuonna 2025.'}}
 return {D,names,eduNames,regionNames,slackNames,cell,compare,regions,slack,disability,defaults,fiscal,exportData};
})();
