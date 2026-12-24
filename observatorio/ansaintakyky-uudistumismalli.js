'use strict';
const ATLAS_EARNINGS_RENEWAL=(()=>{
 const D=ATLAS_EARNINGS_RENEWAL_DATA,A=ATLAS_EARNINGS_A64,names=A.names;
 const namesSector={'B-S_X_O_S94':'Yritystalouden tilastoalue','TOTAL':'Kaikki yritys-T&K','C':'Tehdasteollisuus','C21':'Lääketeollisuus','C26':'Elektroniikka ja optiikka','J':'Informaatio ja viestintä','J62':'Ohjelmointi ja konsultointi','ICT':'ICT-toimialat','M':'Ammatilliset ja tieteelliset palvelut','M72':'Tutkimus ja kehittäminen'};
 const map=(rows,columns,n)=>new Map(rows.map(a=>[a.slice(0,n).join('|'),Object.fromEntries(columns.map((k,i)=>[k,a[i]]))]));
 const macroMap=map(D.macro,D.macroColumns,2),bdMap=map(D.business,D.businessColumns,3),berdMap=map(D.berd,D.berdColumns,3);
 const valid=Number.isFinite,ratio=(a,b,k=100)=>valid(a)&&valid(b)&&b>0?a/b*k:null,diff=(a,b)=>valid(a)&&valid(b)?a-b:null,sum=(arr,key)=>arr.reduce((s,r)=>s+r[key],0);
 function macro(c,y){
  const r=macroMap.get([c,y].join('|'));if(!r)throw Error('Tuntematon maa tai vuosi');
  return {...r,investmentRate:ratio(r.investment,r.gdp),nonDwelling:diff(r.investment,r.dwellings),nonDwellingRate:ratio(diff(r.investment,r.dwellings),r.gdp),machineryRate:ratio(r.machinery,r.gdp),ictRate:ratio(r.ictEquipment,r.gdp),ipRate:ratio(r.ip,r.gdp),capitalizedRdRate:ratio(r.capitalizedRd,r.gdp),softwareRate:ratio(r.software,r.gdp),exportRate:ratio(r.exports,r.gdp),goodsRate:ratio(r.goods,r.gdp),servicesRate:ratio(r.services,r.gdp),servicesShare:ratio(r.services,r.exports),digitalRate:ratio(r.digital,r.gdp),digitalShare:ratio(r.digital,r.bopServices),computerShare:ratio(r.computer,r.bopServices),otherBusinessShare:ratio(r.otherBusiness,r.bopServices),ipReceiptShare:ratio(r.ipReceipts,r.bopServices)};
 }
 function business(c,y,s){
  const r=bdMap.get([c,y,s].join('|'));if(!r)throw Error('Tuntematon yritysdemografian maa, vuosi tai toimiala');
  return {...r,birthRate:ratio(r.births,r.enterprises),deathRate:ratio(r.deaths,r.enterprises),birthPersonRate:ratio(r.birthPersons,r.persons),deathPersonRate:ratio(r.deathPersons,r.persons),netBirthDeathPersons:diff(r.birthPersons,r.deathPersons),netBirthDeathEmployees:diff(r.birthEmployees,r.deathEmployees),birthDeathPersonGapRate:ratio(diff(r.birthPersons,r.deathPersons),r.persons)};
 }
 function berd(c,y,s){const r=berdMap.get([c,y,s].join('|'));if(!r)throw Error('Tuntematon yritys-T&K:n maa, vuosi tai toimiala');return r}
 function commonYear(metric){return [...D.years].reverse().find(y=>D.countries.every(c=>valid(macro(c,y)[metric])))??null}
 function avg(c,start,end,key){const x=[];for(let y=start;y<=end;y++){if(!D.years.includes(y))return null;x.push(macro(c,y)[key])}return x.every(valid)?x.reduce((s,v)=>s+v,0)/x.length:null}
 function lagWindows(){
  return [2000,2005,2010,2015,2020].flatMap(start=>D.countries.map(c=>({country:c,inputStart:start-5,inputEnd:start-1,outputStart:start,outputEnd:start+5,rd:avg(c,start-5,start-1,'rd'),berd:avg(c,start-5,start-1,'berd'),nonDwellingRate:avg(c,start-5,start-1,'nonDwellingRate'),productivity:diff(A.official(c,start,start+5),100)})));
 }
 const scopes={all:'Kaikki yhteiset A64-ryhmät',high:'Suomen lähtövuoden keskituntituotoksen ylittävät ryhmät',highExL:'Korkea lähtötason tuntituotos, ilman kiinteistöalaa'};
 function replacement(peer,start,end,scope='highExL'){
  if(!Object.hasOwn(scopes,scope))throw Error('Tuntematon rajaus');
  const matched=A.matched(peer,start,end).filter(r=>r.included).map(r=>r.sector);
  const t=A.get('FI',start,'TOTAL'),threshold=ratio(t.eur,t.hours,1000);
  const selected=matched.filter(s=>{const r=A.get('FI',start,s),p=ratio(r.eur,r.hours,1000);return scope==='all'||(valid(p)&&valid(threshold)&&p>threshold&&(scope!=='highExL'||s!=='L68'))});
  function country(c){
   const initial=A.get(c,start,'TOTAL');let index=100;
   const rows=matched.map(s=>({sector:s,contribution:0,turnoverUp:0,turnoverDown:0,hourChange:0}));
   const series=[{year:start,index,expansion:0,contraction:0,net:0,restKnown:0,residual:0}];
   for(let y=start+1;y<=end;y++){
    const a=A.get(c,y-1,'TOTAL'),b=A.get(c,y,'TOTAL');
    if(!valid(a.nac)||a.nac<=0||!valid(b.pyp)||b.pyp<=0)throw Error('Kokonaistiedot puuttuvat');
    const growth=(b.pyp/a.nac-1)*100,weight=index/100;
    for(const r of rows){const p=A.get(c,y-1,r.sector),q=A.get(c,y,r.sector),inc=(q.pyp-p.nac)/a.nac*100*weight;r.contribution+=inc;r.turnoverUp+=Math.max(inc,0);r.turnoverDown+=Math.max(-inc,0)}
    index*=1+growth/100;
    const active=rows.filter(r=>selected.includes(r.sector)),expansion=active.reduce((a,r)=>a+Math.max(r.contribution,0),0),contraction=active.reduce((a,r)=>a+Math.max(-r.contribution,0),0),net=expansion-contraction,restKnown=sum(rows,'contribution')-net,residual=index-100-net-restKnown;
    series.push({year:y,index,expansion,contraction,net,restKnown,residual});
   }
   for(const r of rows){r.hourChange=A.get(c,end,r.sector).hours-A.get(c,start,r.sector).hours;r.selected=selected.includes(r.sector)}
   const active=rows.filter(r=>r.selected),last=series.at(-1),hourGain=active.reduce((a,r)=>a+Math.max(r.hourChange,0),0),hourLoss=active.reduce((a,r)=>a+Math.max(-r.hourChange,0),0);
   const coverage=D.years.filter(y=>y>=start&&y<=end).map(y=>{const total=A.get(c,y,'TOTAL'),matchedRows=matched.map(s=>A.get(c,y,s)),selectedRows=selected.map(s=>A.get(c,y,s));return {year:y,hours:ratio(sum(matchedRows,'hours'),total.hours),gva:ratio(sum(matchedRows,'nac'),total.nac),selectedHours:ratio(sum(selectedRows,'hours'),total.hours),selectedGva:ratio(sum(selectedRows,'nac'),total.nac)}});
   const official=ratio(A.get(c,end,'TOTAL').volume,initial.volume,100);
   return {country:c,...last,official,chainDifference:diff(last.index,official),replacementRatio:ratio(last.expansion,last.contraction,1),hourGain,hourLoss,hourNet:hourGain-hourLoss,hourGainRate:ratio(hourGain,initial.hours),hourLossRate:ratio(hourLoss,initial.hours),coverage,rows,series};
  }
  const fi=country('FI'),other=country(peer),minHours=Math.min(...fi.coverage.map(r=>r.hours),...other.coverage.map(r=>r.hours));
  return {peer,start,end,scope,threshold,matched,selected,fi,other,minHours};
 }
 function latest(peer,start){return A.latest(peer,start)}
 return {D,A,names,namesSector,scopes,macro,business,berd,commonYear,lagWindows,replacement,latest};
})();
