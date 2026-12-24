'use strict';
// Stage 66. Regional distributions, not a valuation or a causal estimate.
const ATLAS_EARNINGS_REGION=(()=>{
 const D=ATLAS_EARNINGS_REGION_DATA,U=ATLAS_EARNINGS_USE,ok=Number.isFinite,ratio=(a,b)=>ok(a)&&ok(b)&&b>0?a/b:null,mul=(x,k)=>ok(x)?x*k:null,delta=(a,b)=>ok(a)&&ok(b)?a-b:null,sum=a=>a.every(ok)?a.reduce((s,x)=>s+x,0):null,pct=(a,b)=>mul(ratio(a,b),100);
 const areaKey='alue_23_20260101',areas=D.population.labels[areaKey],municipalities=Object.keys(areas).filter(x=>x.startsWith('KU')),regions=Object.keys(areas).filter(x=>x.startsWith('MK'));
 const index=Object.fromEntries(Object.entries(D).map(([k,t])=>[k,Object.fromEntries(t.ids.map(id=>[id,new Map(t.dims[id].map((x,i)=>[x,i]))]))]));
 function cell(table,area,year,content,asset){
  const t=D[table];let i=0;
  for(const [j,id] of t.ids.entries()){
   const key=id.toLowerCase(),v=key.startsWith('alue_')?(table==='roads'&&area==='SSS'?'MA1':area):key.startsWith('kunta_')?area?.slice(2):key.includes('timeperiod')?String(year):key==='contentscode'?(content??t.dims[id][0]):key.startsWith('varojenluokitus')?(asset??'N0'):key.startsWith('kaup_maaseutu')?(asset??'SSS'):t.dims[id][0];
   const k=index[table][id].get(v);if(k===undefined)return {value:null,flag:'ei luokkaa'};i=i*t.size[j]+k;
  }
  return {value:t.values[i]??null,flag:t.flags[String(i)]??null};
 }
 const val=(...args)=>cell(...args).value;
 function population(a,y){return val('population',a,y,'vaerak-vaesto')}
 function change(a,from,to){
  if(from>to)throw Error('Alkuvuosi ylittää loppuvuoden.');
  const fields={natural:'muutl-luonvalisays',domestic:'muutl-vm43_netto',international:'muutl-vm4142',correction:'muutl-vakorjaus',total:'muutl-kokmuutos'};
  const rows=[];for(let y=from+1;y<=to;y++)rows.push(Object.fromEntries(Object.entries(fields).map(([k,c])=>[k,val('migration',a,y,c)])));
  const result=Object.fromEntries(Object.keys(fields).map(k=>[k,sum(rows.map(r=>r[k]))]));
  const observed=delta(population(a,to),population(a,from));return {...result,observed,residual:delta(observed,sum([result.natural,result.domestic,result.international,result.correction])),from,to};
 }
 function municipal(a,y,base=1990){
  const pop=population(a,y),land=val('population',a,y,'vaerak-maa_pa'),jobs=val('jobs',a,y),employed=val('employed',a,y),p0=population(a,base),km=val('roads',a,y,'tpituus'),traffic=val('roads',a,y,'lsuorite');
  const p=cell('prices',a,y,'keskihinta_aritm_nw'),sales=cell('prices',a,y,y<2020?'lkm_julk19':'lkm_julk20'),housing=U.px(a);
  const c=change(a,base,y);
  return {a,label:areas[a],y,base,pop,land,density:ratio(pop,land),popChange:pct(delta(pop,p0),p0),jobs,employed,jobsPer100:pct(jobs,pop),selfSuff:pct(jobs,employed),netJobs:delta(jobs,employed),c,km,traffic,kmPer1000:mul(ratio(km,pop),1000),trafficPerKm:mul(ratio(traffic,km),1e6),price:p.value,priceFlag:p.flag,sales:sales.value,salesFlag:sales.flag,housing2025:housing,rooted:val('population',a,y,'vaesto_askunta_skunta_p')};
 }
 function regional(a,y){
  const pop=population(a,y),gva=val('gva',a,y,'CP'),invest=val('investment',a,y,'CP','N0'),areaBuildings=val('buildings',a,y,'kerrosala_rakennus'),km= a==='SSS'?null:val('roads',a,y,'tpituus');
  return {a,label:areas[a],y,pop,gva,volumeChange:val('gva',a,y,'altp-vol_muutos'),invest,investHousing:val('investment',a,y,'CP','N111'),investOtherStructures:val('investment',a,y,'CP','N112'),investMachines:val('investment',a,y,'CP','N113'),investOther:val('investment',a,y,'CP','N114TN117'),floor:areaBuildings,gvaPerPerson:mul(ratio(gva,pop),1e6),investPerPerson:mul(ratio(invest,pop),1e6),investShare:pct(invest,gva),floorPerPerson:ratio(areaBuildings,pop),km,kmPer1000:mul(ratio(km,pop),1000)};
 }
 function concentration(y,threshold=70){
  if(!ok(threshold)||threshold<=0||threshold>100)throw Error('Väestöosuus 0–100 %.');
  const rows=municipalities.map(a=>({a,pop:population(a,y),land:val('population',a,y,'vaerak-maa_pa')})),total= sum(rows.map(r=>r.pop)),land=sum(rows.map(r=>r.land));
  if(!ok(total)||!ok(land)||rows.some(r=>!ok(r.land)||r.land<=0||!ok(r.pop)))return {available:false,y,threshold,coverage:rows.filter(r=>ok(r.pop)&&ok(r.land)&&r.land>0).length};
  rows.sort((a,b)=>b.pop/b.land-a.pop/a.land||a.a.localeCompare(b.a));let p=0,k=0;const selected=[];
  for(const r of rows){selected.push(r.a);p+=r.pop;k+=r.land;if(p/total>=threshold/100)break;}
  return {available:true,y,threshold,selected,pop:p,land:k,popShare:pct(p,total),landShare:pct(k,land),total,totalLand:land,coverage:rows.length};
 }
 // Half the absolute differences in shares; normalized independently over municipalities with both observations.
 function mismatch(y){
  const rows=municipalities.map(a=>({a,p:population(a,y),j:val('jobs',a,y)}));
  if(rows.some(r=>!ok(r.p)||!ok(r.j)))return {available:false,y,coverage:rows.filter(r=>ok(r.p)&&ok(r.j)).length};
  const p=sum(rows.map(r=>r.p)),j=sum(rows.map(r=>r.j));if(!(p>0&&j>0))return {available:false,y};
  const detail=rows.map(r=>({...r,pShare:100*r.p/p,jShare:100*r.j/j,gap:100*(r.j/j-r.p/p)}));
  return {available:true,y,index:detail.reduce((s,r)=>s+Math.abs(r.gap),0)/2,pop:p,jobs:j,detail,coverage:detail.length};
 }
 const defaults={growth:0,networkChange:0,cost:10000};
 function scenario(a,params={}){
  const p={...defaults,...params};if(!ok(p.growth)||p.growth<-5||p.growth>5||!ok(p.networkChange)||p.networkChange<-100||p.networkChange>100||!ok(p.cost)||p.cost<0||p.cost>1000000)throw Error('Tarkista skenaarion rajat.');
  // SSS excludes Åland for road comparison; align population denominator to mainland.
  const pa=a==='SSS'?'MA1':a,pop=population(pa,2025),km=val('roads',pa,2025,'tpituus');
  if(!ok(pop)||!ok(km))return {available:false,a,parameters:p};
  const rows=[];for(let y=2025;y<=2050;y++){const n=y-2025,people=pop*(1+p.growth/100)**n,network=km*(1+p.networkChange/100*n/25),annual=network*p.cost;rows.push({y,people,network,annual,perPerson:ratio(annual,people),kmPer1000:mul(ratio(network,people),1000)});}
  return {available:true,a,parameters:p,base:rows[0],final:rows.at(-1),rows,deltaPerPerson:delta(rows.at(-1).perPerson,rows[0].perPerson)};
 }
 function historical(){return Array.from({length:176},(_,i)=>({y:1850+i,pop:val('history',null,1850+i)}));}
 function urban(y){return Object.fromEntries(['SSS','KS','MS','M7','X'].map(k=>[k,val('urban','SSS',y,null,k)]));}
 return {D,areas,municipalities,regions,cell,population,change,municipal,regional,concentration,mismatch,scenario,defaults,historical,urban,forecast:y=>val('forecast','SSS',y)};
})();
