'use strict';
const ATLAS_EARNINGS_A64=(()=>{
 const D=ATLAS_EARNINGS_A64_META,data={FI:ATLAS_EARNINGS_A64_FI,SE:ATLAS_EARNINGS_A64_SE,DK:ATLAS_EARNINGS_A64_DK,NO:ATLAS_EARNINGS_A64_NO};
 const names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'},sectors=Object.keys(D.sectors),valid=Number.isFinite;
 const ratio=(n,d,k=1)=>valid(n)&&valid(d)&&d>0?n/d*k:null;
 const sum=(rows,k)=>rows.reduce((s,r)=>s+r[k],0);
 function get(c,y,s){
  if(!data[c]||!D.years.includes(y)||!data[c][s])throw Error('Tuntematon maa, vuosi tai toimiala');
  return Object.fromEntries(D.columns.map((k,i)=>[k,data[c][s][y-1995][i]]));
 }
 function flags(r){return Object.entries(r.flags).map(([k,v])=>k+': '+v)}
 function check(peer,start,end){if(!['SE','DK','NO'].includes(peer)||!D.years.includes(start)||!D.years.includes(end)||start>=end)throw Error('Valitse vertailumaa ja nouseva vuosiväli 1995–2025')}
 const available=(r,first)=>valid(r.nac)&&valid(r.hours)&&r.hours>0&&(first||valid(r.pyp));
 function matched(peer,start,end){
  check(peer,start,end);
  return sectors.map(s=>{
   const missing=[];
   for(const c of ['FI',peer])for(let y=start;y<=end;y++){if(!available(get(c,y,s),y===start))missing.push(c+' '+y)}
   return {sector:s,included:!missing.length,missing};
  });
 }
 function coverage(c,y,ss){
  const t=get(c,y,'TOTAL'),rr=ss.map(s=>get(c,y,s));
  return {country:c,year:y,hours:ratio(sum(rr,'hours'),t.hours,100),gva:ratio(sum(rr,'nac'),t.nac,100)};
 }
 function official(c,start,end){
  const a=get(c,start,'TOTAL'),b=get(c,end,'TOTAL');
  return ratio(ratio(b.volume,a.volume),ratio(b.hours,a.hours),100);
 }
 function trend(c,start,end,ss){
  const total0=get(c,start,'TOTAL');if(!available(total0,true))throw Error('Kokonaistiedot puuttuvat');
  let index=100,within=0,shift=0,residual=0;
  const rows=ss.map(s=>({sector:s,within:0,shift:0,flags:[]})),series=[{year:start,index,official:100,within,shift,residual,annual:null}];
  for(let y=start+1;y<=end;y++){
   const ta=get(c,y-1,'TOTAL'),tb=get(c,y,'TOTAL'),aP=ratio(ta.nac,ta.hours),bP=ratio(tb.pyp,tb.hours);
   if(!valid(aP)||aP<=0||!valid(bP)||bP<=0)throw Error('Kokonaistiedot puuttuvat: '+y);
   const annual=(bP/aP-1)*100,weight=index/100;
   let w=0,t=0;
   for(const r of rows){
    const a=get(c,y-1,r.sector),b=get(c,y,r.sector),s0=a.hours/ta.hours,s1=b.hours/tb.hours,p0=a.nac/a.hours,p1=b.pyp/b.hours;
    const i=(s0+s1)/2*(p1-p0)/aP*100,j=(p0+p1)/2*(s1-s0)/aP*100;
    r.within+=weight*i;r.shift+=weight*j;w+=i;t+=j;
    r.flags.push(...flags(a),...flags(b));
   }
   const rem=annual-w-t;
   within+=weight*w;shift+=weight*t;residual+=weight*rem;index*=1+annual/100;
   series.push({year:y,index,official:official(c,start,y),within,shift,residual,annual,annualWithin:w,annualShift:t,annualResidual:rem});
  }
  for(const r of rows)r.flags=[...new Set(r.flags)];
  return {country:c,index,growth:index-100,within,shift,residual,official:official(c,start,end),chainDifference:index-official(c,start,end),rows,series,coverage:D.years.filter(y=>y>=start&&y<=end).map(y=>coverage(c,y,ss))};
 }
 function compare(peer,start,end){
  const matches=matched(peer,start,end),ss=matches.filter(r=>r.included).map(r=>r.sector),fi=trend('FI',start,end,ss),other=trend(peer,start,end,ss);
  const rows=fi.rows.map((r,i)=>{
   const p=other.rows[i],within=p.within-r.within,shift=p.shift-r.shift;
   return {sector:r.sector,within,shift,total:within+shift,fiWithin:r.within,peerWithin:p.within,flags:[...new Set([...r.flags,...p.flags])]};
  });
  const series=fi.series.map((r,i)=>{const a=other.series[i];return {year:r.year,fi:r.index,peer:a.index,fiOfficial:r.official,peerOfficial:a.official,gap:a.index-r.index,within:a.within-r.within,shift:a.shift-r.shift,residual:a.residual-r.residual}});
  const minHours=Math.min(...fi.coverage.map(r=>r.hours),...other.coverage.map(r=>r.hours));
  const result={peer,start,end,scope:ss,matches,fi,other,rows,series,minHours,gap:other.growth-fi.growth,within:other.within-fi.within,shift:other.shift-fi.shift,residual:other.residual-fi.residual};
  result.widening=series.slice(1).map((r,i)=>({year:r.year,gap:r.gap-series[i].gap})).sort((a,b)=>b.gap-a.gap)[0];
  return result;
 }
 function latest(peer,start){
  for(let y=2025;y>start;y--){const a=compare(peer,start,y);if(a.scope.length>=50&&a.minHours>=85)return y}
  return null;
 }
 function periods(peer,start,end){
  check(peer,start,end);
  const boundaries=[start,...[2000,2007,2013,2019,2022,2024].filter(y=>y>start&&y<end),end];
  return boundaries.slice(1).map((y,i)=>{const from=boundaries[i],f=official('FI',from,y),p=official(peer,from,y);return {start:from,end:y,fi:valid(f)?f-100:null,peer:valid(p)?p-100:null,gap:valid(f)&&valid(p)?p-f:null}});
 }
 function productivity(c,s,start,end){
  const a=get(c,start,s),b=get(c,end,s);
  const volume=ratio(b.volume,a.volume),hours=ratio(b.hours,a.hours);
  return ratio(volume,hours,100);
 }
 function sectorResearch(peer,start,end){
  check(peer,start,end);const total=get('FI',start,'TOTAL'),threshold=ratio(total.eur,total.hours,1000);
  return sectors.map(s=>{
   const a=get('FI',start,s),b=get('FI',end,s),p=get(peer,end,s);
   const fIndex=productivity('FI',s,start,end),pIndex=productivity(peer,s,start,end),baseProd=ratio(a.eur,a.hours,1000);
   const high=valid(baseProd)&&valid(threshold)?baseProd>threshold:null;
   const fiVolume=ratio(b.volume,a.volume,100),fiHours=ratio(b.hours,a.hours,100);
   const path=D.years.filter(y=>y>=start&&y<=end).map(y=>({year:y,v:get('FI',y,s).volume}));
   const peak=path.every(r=>valid(r.v)&&r.v>0)?path.reduce((a,b)=>b.v>a.v?b:a):null;
   const peakDecline=peak&&valid(b.volume)&&b.volume>0?100*(b.volume/peak.v-1):null;
   const benchmark=valid(fIndex)&&fIndex>0&&valid(pIndex)&&pIndex>0&&valid(b.eur)&&b.eur>0?b.eur*(pIndex/fIndex-1):null;
   return {sector:s,baseProd,high,fiIndex:fIndex,peerIndex:pIndex,productivityGap:valid(fIndex)&&valid(pIndex)?pIndex-fIndex:null,fiVolume,fiHours,peakYear:peak?.year??null,peakDecline,benchmark,fiGva:b.eur,peerGva:p.eur,flags:[...new Set([...flags(a),...flags(b),...flags(get(peer,start,s)),...flags(p)])]};
  });
 }
 function research(peer,start,end){
  const rows=sectorResearch(peer,start,end),usable=rows.filter(r=>valid(r.benchmark));
  return {rows,benchmarkCount:usable.length,fiGvaCoverage:ratio(sum(usable,'fiGva'),get('FI',end,'TOTAL').eur,100)};
 }
 return {D,data,names,sectors,get,matched,compare,latest,periods,official,sectorResearch,research};
})();
