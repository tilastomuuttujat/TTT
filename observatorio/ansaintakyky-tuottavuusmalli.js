'use strict';
const ATLAS_EARNINGS_PRODUCTIVITY=(()=>{
 const D=ATLAS_EARNINGS_PRODUCTIVITY_DATA, names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'};
 const labels=ATLAS_EARNINGS_JOB_DATA.sectors, sectors=D.sectors.filter(s=>s!=='TOTAL');
 const groups={all:{label:'Kaikki toimialat',sectors},noL:{label:'Ilman kiinteistöalaa (L)',sectors:sectors.filter(s=>s!=='L')},noLOQ:{label:'Ilman kiinteistöalaa ja O–Q:ta',sectors:sectors.filter(s=>!['L','O-Q'].includes(s))},noLBE:{label:'Ilman kiinteistöalaa ja B–E:tä',sectors:sectors.filter(s=>!['L','B-E'].includes(s))}};
 const map=new Map(D.rows.map(a=>[a.slice(0,3).join('|'),Object.fromEntries(D.columns.map((k,i)=>[k,a[i]]))]));
 const prices=new Map(D.prices.map(a=>[a.slice(0,2).join('|'),{eur:a[2],pps:a[3],flags:a[4]}]));
 const sum=(arr,key)=>arr.every(x=>Number.isFinite(x[key]))?arr.reduce((s,x)=>s+x[key],0):null;
 const ratio=(n,d,k=1)=>Number.isFinite(n)&&Number.isFinite(d)&&d>0?n/d*k:null;
 const flags=r=>Object.entries(r.flags).map(([k,v])=>k+': '+v);
 function get(c,y,s){const a=map.get([c,y,s].join('|'));if(!a)throw Error('Tuntematon maa, vuosi tai toimiala');return a}
 function group(g){if(!groups[g])throw Error('Tuntematon toimialarajaus');return groups[g].sectors}
 function snapshot(c,y,g,key){
  const rr=group(g).map(s=>get(c,y,s)),total=g==='all'?get(c,y,'TOTAL'):{hours:sum(rr,'hours'),[key]:sum(rr,key),flags:{}};
  const H=total.hours,V=total[key],P=ratio(V,H,1000);
  if(!Number.isFinite(P)||P<=0||rr.some(r=>!Number.isFinite(r[key])||!Number.isFinite(r.hours)||r.hours<=0))return null;
  return {c,y,g,H,V,P,rows:rr.map(r=>({sector:r.sector,share:r.hours/H,prod:r[key]/r.hours*1000,flags:flags(r)})),flags:flags(total)};
 }
 function midpoint(a,b){
  const rows=a.rows.map((r,i)=>{
   const t=b.rows[i];if(t.sector!==r.sector)throw Error('Toimialajärjestys ei täsmää');
   return {sector:r.sector,share0:r.share,share1:t.share,prod0:r.prod,prod1:t.prod,within:(r.share+t.share)/2*(t.prod-r.prod),structure:(r.prod+t.prod)/2*(t.share-r.share),flags:[...r.flags,...t.flags]};
  });
  const within=sum(rows,'within'),structure=sum(rows,'structure'),gap=b.P-a.P,residual=gap-within-structure;
  return {from:a.P,to:b.P,gap,within,structure,residual,rows,flags:[...a.flags,...b.flags]};
 }
 function level(country,year,g='all',unit='pps'){
  if(!['eur','pps'].includes(unit))throw Error('Tuntematon hintataso');
  const a=snapshot(country,year,g,'eur');if(!a)return null;
  if(unit==='eur')return a;
  const price=prices.get([country,year].join('|'));const factor=ratio(price?.pps,price?.eur);
  if(!Number.isFinite(factor)||factor<=0)return null;
  return {...a,P:a.P*factor,V:a.V*factor,rows:a.rows.map(r=>({...r,prod:r.prod*factor})),factor,flags:[...a.flags,...Object.entries(price.flags).map(([k,v])=>'BKT '+k+': '+v)]};
 }
 function compare(peer,year,g='all',unit='pps'){
  if(!['SE','DK','NO'].includes(peer))throw Error('Valitse vertailumaa');
  const a=level('FI',year,g,unit),b=level(peer,year,g,unit);
  if(!a||!b)return null;
  const result=midpoint(a,b);
  return {...result,peer,year,group:g,unit,fiFactor:a.factor??1,peerFactor:b.factor??1,counterfactualFiPeerShares:sum(result.rows.map(r=>({v:r.share1*r.prod0})),'v'),counterfactualPeerFiShares:sum(result.rows.map(r=>({v:r.share0*r.prod1})),'v')};
 }
 function annual(c,y,g='all'){
  if(y<=D.years[0])throw Error('Lähtövuosi puuttuu');
  const a=snapshot(c,y-1,g,'nac'),b=snapshot(c,y,g,'pyp');
  if(!a||!b)return null;
  const m=midpoint(a,b),scale=100/a.P;
  return {year:y,growth:m.gap*scale,within:m.within*scale,reallocation:m.structure*scale,residual:m.residual*scale,rows:m.rows.map(r=>({...r,within:r.within*scale,reallocation:r.structure*scale})),flags:m.flags};
 }
 function trend(c,start,end,g='all'){
  if(!D.years.includes(start)||!D.years.includes(end)||end<=start)throw Error('Valitse nouseva vuosiväli 1995–2025');
  group(g);let index=100,within=0,reallocation=0,residual=0;
  const series=[{year:start,index,within,reallocation,residual,growth:null,flags:[]}],details=[],sectorTotals=Object.fromEntries(group(g).map(s=>[s,{sector:s,within:0,reallocation:0}]));
  for(let y=start+1;y<=end;y++){
   const a=annual(c,y,g);if(!a)return {country:c,start,end,group:g,complete:false,missingYear:y,series,details,sectorTotals:null};
   const weight=index/100;
   within+=weight*a.within;reallocation+=weight*a.reallocation;residual+=weight*a.residual;
   for(const r of a.rows){sectorTotals[r.sector].within+=weight*r.within;sectorTotals[r.sector].reallocation+=weight*r.reallocation}
   index*=1+a.growth/100;
   series.push({year:y,index,within,reallocation,residual,growth:a.growth,flags:a.flags});details.push(a);
  }
  const b=get(c,start,'TOTAL'),e=get(c,end,'TOTAL'),vol=ratio(e.volume,b.volume),hours=ratio(e.hours,b.hours),official=g==='all'?ratio(vol,hours,100):null;
  return {country:c,start,end,group:g,complete:true,index,growth:index-100,within,reallocation,residual,official,chainDifference:Number.isFinite(official)?index-official:null,series,details,sectorTotals:Object.values(sectorTotals)};
 }
 function trendGap(peer,start,end,g='all'){
  if(!['SE','DK','NO'].includes(peer))throw Error('Valitse vertailumaa');
  const fi=trend('FI',start,end,g),other=trend(peer,start,end,g);
  if(!fi.complete||!other.complete)return {fi,peer:other,complete:false};
  const rows=fi.sectorTotals.map((r,i)=>({sector:r.sector,within:other.sectorTotals[i].within-r.within,reallocation:other.sectorTotals[i].reallocation-r.reallocation}));
  return {fi,peer:other,complete:true,growth:other.growth-fi.growth,within:other.within-fi.within,reallocation:other.reallocation-fi.reallocation,residual:other.residual-fi.residual,rows};
 }
 function capital(c,y,s='TOTAL',start=2008){
  const r=get(c,y,s),b=get(c,start,s),capitalHour=ratio(r.capital,r.hours,1000),baseCapitalHour=ratio(b.capital,b.hours,1000);
  return {country:c,year:y,sector:s,base:start,investment:r.investment,investmentShare:ratio(r.investment,r.eur,100),capitalHour,capitalIndex:ratio(capitalHour,baseCapitalHour,100),productivityIndex:ratio(ratio(r.volume,b.volume),ratio(r.hours,b.hours),100),flags:[...flags(r),...flags(b)]};
 }
 return {D,names,labels,groups,get,compare,annual,trend,trendGap,capital};
})();
