'use strict';
// Stage 65: capital/output accounting, not an estimate of capital services or causal utilization.
const ATLAS_EARNINGS_USE=(()=>{
 const D=ATLAS_EARNINGS_USE_DATA,valid=Number.isFinite,div=(a,b)=>valid(a)&&valid(b)&&b>0?a/b:null,sub=(a,b)=>valid(a)&&valid(b)?a-b:null,sum=a=>a.every(valid)?a.reduce((x,y)=>x+y,0):null,pct=(a,b)=>{const x=div(a,b);return x===null?null:100*x;};
 const labels={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja',TOTAL:'Kansantalous',A:'Maa-, metsä- ja kalatalous','B-E':'Teollisuus ja energia',F:'Rakentaminen','G-I':'Kauppa, liikenne ja majoitus',J:'Informaatio ja viestintä',K:'Rahoitus ja vakuutus',L:'Kiinteistöala',M_N:'Asiantuntija- ja tukipalvelut','O-Q':'Hallinto, koulutus ja terveys','R-U':'Muut palvelut'};
 function observed(c,y,n='TOTAL'){
  const s=D.data.stock[c]?.[y]?.[n]??{},o=D.data.output[c]?.[y]?.[n]??{},stock=s.stock?.[0]??null,gva=o.gva?.[0]??null,dep=o.dep?.[0]??null,stockVolume=s.volume?.[0]??null,gvaVolume=o.volume?.[0]??null,net=sub(gva,dep);
  return {c,y,n,stock,gva,dep,net,stockVolume,gvaVolume,productivity:div(gva,stock),netProductivity:div(net,stock),depStock:pct(dep,stock),depGva:pct(dep,gva),volumeProductivity:div(gvaVolume,stockVolume),flags:{s,o}};
 }
 function trend(c,y,base=2008,n='TOTAL'){
  const a=observed(c,base,n),b=observed(c,y,n),gvaIndex=pct(b.gvaVolume,a.gvaVolume),stockIndex=pct(b.stockVolume,a.stockVolume),ratioIndex=pct(b.volumeProductivity,a.volumeProductivity);
  const logs=[gvaIndex,stockIndex,ratioIndex].every(v=>valid(v)&&v>0)?{gva:100*Math.log(gvaIndex/100),stock:100*Math.log(stockIndex/100),productivity:100*Math.log(ratioIndex/100)}:null;
  return {c,y,n,base,gvaIndex,stockIndex,ratioIndex,logs,baseObservation:a,observation:b};
 }
 function industry(c,y){
  const rr=D.nace.slice(1).map(n=>observed(c,y,n)),total=observed(c,y),stock=sum(rr.map(r=>r.stock)),gva=sum(rr.map(r=>r.gva));
  return {country:c,year:y,total,stock,gva,ratio:div(gva,stock),stockResidual:sub(total.stock,stock),gvaResidual:sub(total.gva,gva),rows:rr.map(r=>({...r,stockShare:div(r.stock,stock),gvaShare:div(r.gva,gva)}))};
 }
 function decomposition(peer,y){
  const a=industry('FI',y),b=industry(peer,y);
  if(![a.ratio,b.ratio].every(valid)||!a.rows.every((r,i)=>[r.stockShare,r.productivity,b.rows[i].stockShare,b.rows[i].productivity].every(valid)))return {peer,y,available:false,finland:a,comparison:b};
  const rows=a.rows.map((r,i)=>{const q=b.rows[i],mix=(q.stockShare-r.stockShare)*(r.productivity+q.productivity)/2,within=(q.productivity-r.productivity)*(r.stockShare+q.stockShare)/2;return {n:r.n,mix,within,total:mix+within,finland:r,comparison:q};});
  const mix=sum(rows.map(r=>r.mix)),within=sum(rows.map(r=>r.within)),gap=b.ratio-a.ratio;
  return {peer,y,available:true,gap,mix,within,residual:gap-mix-within,rows,finland:a,comparison:b};
 }
 function dwelling(c,y=2021,b='TOTAL'){
  const r=D.census[y]?.[c],d=r?.building[b]??{},v=k=>d[k]?.[0]??null,total=v('DW'),occupied=v('DW_OC'),non=v('DW_NOC'),unknown=v('UNK');
  return {c,y,b,label:r?.label??c,total,occupied,non,unknown,nonShare:pct(non,total),occupiedShare:pct(occupied,total),residual:sub(total,sum([occupied,non,unknown])),flags:d};
 }
 const areaCode='alue_23_20260101',typeCode='talotyyppi_4_20210101',ageCode='rak_valm_v_10_20210101',areas=D.px.labels[areaCode],types=D.px.labels[typeCode],ages=D.px.labels[ageCode];
 function px(area='SSS',type='SSS',age='SSS'){
  const r=(area==='SSS'?D.px['px-types'][area]?.[type]:D.px['px-regions'][area]?.[type])?.[age]??[],[total,occupied,non]=r.map(v=>v[0]);
  return {area,type,age,label:areas[area],ageLabel:ages[age],typeLabel:types[type],total:total??null,occupied:occupied??null,non:non??null,nonShare:pct(non,total),residual:sub(total,sum([occupied,non])),flags:r};
 }
 const defaults={eligible:20,lift:10,activation:25};
 function scenario(params={},capitalPath=null,area='SSS'){
  const p={...defaults,...params};for(const k of Object.keys(defaults))if(!valid(p[k])||p[k]<0||p[k]>100)throw Error('Oletukset 0–100 %.');
  const a=observed('FI',2025),base=capitalPath?.final?.stock??a.stock/1000;
  if(!valid(base)||base<=0)throw Error('Pääomakanta puuttuu.');
  const currentGva=a.productivity*base,eligibleStock=base*p.eligible/100,extra=eligibleStock*a.productivity*p.lift/100,homes=px(area),potential=valid(homes.non)?Math.floor(homes.non*p.activation/100):null;
  return {parameters:p,stock:base,stockYear:capitalPath?2050:2025,baseGva:currentGva,eligibleStock,extraGva:extra,totalGva:currentGva+extra,ratio:(currentGva+extra)/base,baseRatio:a.productivity,area,homes,potential,capitalPath:capitalPath?{parameters:capitalPath.parameters,final:capitalPath.final}:null,unit:'mrd. euroa, 2025 hintataso; havainnollistava laskelma'};
 }
 return {D,labels,areas,types,ages,ageOrder:D.px.ageOrder,typeOrder:D.px.typeOrder,defaults,observed,trend,industry,decomposition,dwelling,px,scenario};
})();
