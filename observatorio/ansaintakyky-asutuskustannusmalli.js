'use strict';
// Stage 67: descriptive comparison and explicitly parameterised lifecycle model.
const ATLAS_EARNINGS_SETTLEMENT=(()=>{
 const D=ATLAS_EARNINGS_SETTLEMENT_DATA,countries=['FI','SE','DK','NO'],label={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja',URB:'Pääosin kaupunkimainen',INT:'Välialue',RUR:'Pääosin maaseutumainen'},types=['URB','INT','RUR'],functions=['TOTAL','GF0405','GF05','GF06','GF07','GF09','GF10'],fnLabel={TOTAL:'Julkiset menot yhteensä',GF0405:'Liikenne',GF05:'Ympäristönsuojelu',GF06:'Asuminen ja yhdyskuntapalvelut',GF07:'Terveys',GF09:'Koulutus',GF10:'Sosiaaliturva'},years=Array.from({length:36},(_,i)=>1990+i),ok=Number.isFinite,div=(a,b)=>ok(a)&&ok(b)&&b>0?a/b:null,mul=(a,k)=>ok(a)&&ok(k)?a*k:null,pct=(a,b)=>mul(div(a,b),100),sum=a=>a.every(ok)?a.reduce((s,x)=>s+x,0):null,sub=(a,b)=>ok(a)&&ok(b)?a-b:null;
 const index=Object.fromEntries(Object.entries(D).map(([k,t])=>[k,Object.fromEntries(t.ids.map(id=>[id,new Map(t.dims[id].map((x,i)=>[x,i]))]))]));
 function cell(table,c,y,opts={}){
  const t=D[table];let i=0;
  for(const [j,id] of t.ids.entries()){const v=id==='geo'?c:id==='time'?String(y):opts[id]??t.dims[id][0],pos=index[table][id].get(v);if(pos===undefined)return {value:null,flag:'ei luokkaa'};i=i*t.size[j]+pos;}
  return {value:t.values[i]??null,flag:t.flags[i]??null};
 }
 const v=(...args)=>cell(...args).value;
 function demographics(c,y){
  const pop=v('population',c,y),area=v('area',c,y),next=v('population',c,y+1),average=ok(pop)&&ok(next)?(pop+next)/2:null;
  return {c,y,pop,average,area,density:v('density',c,y),densityCalculated:div(pop,area),flags:{population:cell('population',c,y).flag,area:cell('area',c,y).flag,density:cell('density',c,y).flag}};
 }
 function territory(c,y){
  const n=demographics(c,y),rows=types.map(t=>{const p=cell('typologyPopulation',c,y,{terrtypo:t}),a=cell('typologyArea',c,y,{terrtypo:t});return {t,pop:p.value,area:a.value,popShare:pct(p.value,n.pop),landShare:pct(a.value,n.area),density:div(p.value,a.value),flags:{population:p.flag,area:a.flag}};});
  const totalPop=sum(rows.map(r=>r.pop)),totalArea=sum(rows.map(r=>r.area));
  return {c,y,n,rows,totalPop,totalArea,popResidual:sub(n.pop,totalPop),areaResidual:sub(n.area,totalArea),rural:rows[2],populationShares:ok(totalPop)&&totalPop>0?rows.map(r=>r.pop/totalPop):null};
 }
 function roads(c,y){
  const n=demographics(c,y),k=Object.fromEntries(['TOTAL','RD_STA','RD_PRO','RD_COM'].map(t=>[t,cell('road',c,y,{tra_infr:t})])),m=cell('motorway',c,y),all=sum([k.TOTAL.value,m.value]),parts=sum([k.RD_STA.value,k.RD_PRO.value,k.RD_COM.value]);
  const fi= c==='FI'?ATLAS_EARNINGS_REGION.cell('roads','MA1',y,'tpituus').value:null;
  return {c,y,n,nonMotorway:k.TOTAL.value,state:k.RD_STA.value,provincial:k.RD_PRO.value,communal:k.RD_COM.value,motorway:m.value,total:all,partsResidual:sub(k.TOTAL.value,parts),per1000:mul(div(all,n.pop),1000),motorwayPer1000:mul(div(m.value,n.pop),1000),fiMainland:fi,flags:{...k,motorway:m}};
 }
 function fiscal(c,y){
  const n=demographics(c,y),gdp=v('gdp',c,y,{unit:'CP_MEUR'}),gdpPps=v('gdp',c,y,{unit:'CP_MPPS_EU27_2020'}),factor=div(gdpPps,gdp);
  const rows=functions.map(f=>{const e=cell('cofog',c,y,{cofog99:f,unit:'MIO_EUR'}),share=cell('cofog',c,y,{cofog99:f,unit:'PC_GDP'}),per=mul(div(e.value,n.average),1e6);return {f,eurMillion:e.value,gdpShare:share.value,perPerson:per,ppsPerPerson:mul(per,factor),flags:{eur:e.flag,gdpShare:share.flag}};});
  const q=Object.fromEntries(rows.map(r=>[r.f,r]));return {c,y,n,gdp,gdpPps,rows,q};
 }
 function services(c,y){
  const beds=cell('beds',c,y,{unit:'NR'}),per=cell('beds',c,y,{unit:'P_HTHAB'}),u=Object.fromEntries(['TFAR','TXP','WLIST','TXP_TFAR_WLIST'].map(k=>[k,cell('unmet',c,y,{reason:k})]));
  return {c,y,beds:beds.value,bedsPer100k:per.value,unmetDistance:u.TFAR.value,unmetCost:u.TXP.value,unmetWait:u.WLIST.value,unmetCombined:u.TXP_TFAR_WLIST.value,flags:{beds,per,unmet:u}};
 }
 // Additional reported maintenance observations. ERF 2025 tables describe reporting scope, no conversion to €/km.
 const maintenanceSource='https://erf.be/statistics/road-maintenance-and-investment-2025/',maintenanceFI2024='https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.ITF&df%5Bds%5D=DisseminateFinalDMZ&df%5Bid%5D=DSD_INFRINV%40DF_INFRINV&dq=FIN.A.MNT.EUR.ROAD.V&lo=12&lom=LASTNPERIODS&to%5BTIME_PERIOD%5D=false&vw=tb';
 const maintenanceData={FI:[304,316,321,349,351,378,391,381],SE:[1035,1033,1000,1028,1230,1209,1247,null],DK:[1118,1151,null,null,null,null,null,null],NO:[null,null,null,null,null,null,null,null]};
 function maintenance(c,y){const amount=maintenanceData[c]?.[y-2017]??null;return {c,y,amount,perPerson:mul(div(amount,demographics(c,y).average),1e6),source:y===2024&&c==='FI'?maintenanceFI2024:maintenanceSource};}
 const defaults={urbanKm:5,intermediateKm:15,ruralKm:30,maint:10000,renew:300000,life:30,growth:0,responsiveness:0,discount:3};
 const bounds={urbanKm:[0,200],intermediateKm:[0,200],ruralKm:[0,200],maint:[0,1000000],renew:[0,10000000],life:[1,150],growth:[-5,5],responsiveness:[0,100],discount:[0,15]};
 function scenario(c,y,params={},composition=c){
  const p={...defaults,...params};for(const k of Object.keys(defaults))if(!ok(p[k])||p[k]<bounds[k][0]||p[k]>bounds[k][1])throw Error('Tarkista skenaarion oletus: '+k);
  if(!countries.includes(c)||!countries.includes(composition)||!years.includes(y)||y>=2050)throw Error('Virheellinen maa tai vuosi.');
  const d=territory(c,y),q=territory(composition,y),share=q.populationShares;
  if(!ok(d.n.pop)||!share)return {available:false,c,y,composition,parameters:p};
  const intensities=[p.urbanKm,p.intermediateKm,p.ruralKm],weightedKm=share.reduce((s,x,i)=>s+x*intensities[i],0),baseKm=d.n.pop/1000*weightedKm,annualEquivalent=p.maint+p.renew/p.life,rows=[];let pv=0,cumulative=0;
  for(let t=y;t<=2050;t++){const elapsed=t-y,pop=d.n.pop*(1+p.growth/100)**elapsed,km=baseKm*(1+p.responsiveness/100*(pop/d.n.pop-1)),maintenance=km*p.maint,renewalReserve=km*p.renew/p.life,annual=maintenance+renewalReserve;if(elapsed){pv+=annual/(1+p.discount/100)**elapsed;cumulative+=annual;}rows.push({y:t,pop,km,maintenance,renewalReserve,annual,perPerson:div(annual,pop),pv,cumulative});}
  return {available:true,c,y,composition,parameters:p,shares:share,weightedKm,annualEquivalent,base:rows[0],final:rows.at(-1),rows};
 }
 function counterfactual(peer,y,p={}){
  const actual=scenario('FI',y,p),reference=scenario('FI',y,p,peer);if(!actual.available||!reference.available)return {available:false,actual,reference};
  return {available:true,peer,y,actual,reference,baseDifference:actual.base.annual-reference.base.annual,finalDifference:actual.final.annual-reference.final.annual,pvDifference:actual.final.pv-reference.final.pv,perPersonDifference:actual.final.perPerson-reference.final.perPerson};
 }
 return {D,countries,label,types,functions,fnLabel,years,defaults,bounds,cell,demographics,territory,roads,fiscal,services,maintenance,maintenanceSource,maintenanceFI2024,scenario,counterfactual};
})();
