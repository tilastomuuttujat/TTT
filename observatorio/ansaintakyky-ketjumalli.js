'use strict';
const ATLAS_EARNINGS_CHAIN=(()=>{
 const D=ATLAS_EARNINGS_CHAIN_DATA,R=ATLAS_EARNINGS_RENEWAL,A=ATLAS_EARNINGS_A64;
 const stages=[
  {id:'skills',label:'Osaaminen ja koulutus',items:[['1.1.1','Uudet tohtorit'],['1.1.2','Korkeakoulutettu väestö'],['1.1.3','Elinikäinen oppiminen'],['1.3.2','Perustason ylittävä digiosaaminen']]},
  {id:'research',label:'Tutkimus ja innovaatiot',items:[['1.2.1','Kansainväliset yhteisjulkaisut'],['1.2.2','Viitatuin 10 % julkaisuista'],['2.1.1','Julkisen sektorin T&K'],['2.2.1','Yrityssektorin T&K'],['3.2.2','Julkisen ja yksityisen sektorin yhteisjulkaisut'],['3.3.1','PCT-patenttihakemukset']]},
  {id:'commercial',label:'Kaupallistaminen ja rahoitus',items:[['2.1.2','Riskipääomasijoitukset'],['2.1.3','Julkinen tuki yritysten T&K:lle'],['2.2.2','Muut innovaatiomenot kuin T&K'],['3.3.2','Tavaramerkkihakemukset'],['3.3.3','Mallioikeushakemukset']]},
  {id:'scale',label:'Tuotantoon siirtyminen ja vienti',items:[['3.1.1','Tuoteinnovaatioita tehneet pk-yritykset'],['3.1.2','Prosessi-innovaatioita tehneet pk-yritykset'],['3.2.1','Yhteistyötä tekevät innovatiiviset pk-yritykset'],['4.2.1','Keski- ja korkean teknologian tavaravienti'],['4.2.2','Osaamisintensiivinen palveluvienti']]},
  {id:'results',label:'Taloudelliset tulokset',items:[['4.1.1','Uusien tuotteiden ja palveluiden innovatiivinen myynti'],['4.1.2','Työllisyys innovatiivisissa yrityksissä'],['4.3.3','Työn tuottavuus']]}
 ];
 const records=new Map(D.rows.map(([c,y,raw,score])=>[c+'|'+y,{raw,score}]));
 const actuals=new Map(D.actual.map(([c,y,v])=>[c+'|'+y,v]));
 const valid=Number.isFinite,median=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n?n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2:null},mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
 function comparison(peer,year,mode='observed'){
  if(!['SE','DK','NO'].includes(peer)||!D.years.includes(year)||!['observed','official'].includes(mode))throw Error('Tuntematon valinta');
  const f=records.get('FI|'+year),p=records.get(peer+'|'+year);
  const rows=stages.map(s=>{
   const indicators=s.items.map(([code,label])=>{
    const fi=f.score[code],other=p.score[code],rawBoth=valid(f.raw[code])&&valid(p.raw[code]),included=valid(fi)&&valid(other)&&(mode==='official'||rawBoth);
    return {code,label,officialName:D.codes[code],fi,other,rawBoth,included,fiRawAvailable:valid(f.raw[code]),peerRawAvailable:valid(p.raw[code]),gap:included?other-fi:null};
   });
   const gaps=indicators.filter(x=>x.included).map(x=>x.gap);
   return {id:s.id,label:s.label,indicators,count:gaps.length,total:indicators.length,median:gaps.length>=2?median(gaps):null,mean:gaps.length>=2?mean(gaps):null};
  });
  const candidates=rows.filter(r=>valid(r.median)&&r.median>0).sort((a,b)=>b.median-a.median);
  return {peer,year,mode,rows,largest:candidates[0]?.id??null};
 }
 function history(peer,mode){return D.years.map(y=>comparison(peer,y,mode))}
 function actual(c,y){
  if(!D.countries.includes(c)||!Number.isInteger(y)||y<2000||y>2025)throw Error('Tuntematon tilastovuosi tai maa');
  const v=actuals.get(c+'|'+y),macro=R.macro(c,y);
  const b=y>=2009&&y<=2024?R.business(c,y,'B-S_X_O_S94'):null;
  return {country:c,year:y,...Object.fromEntries(Object.entries(v).map(([k,a])=>[k,a[0]])),flags:Object.fromEntries(Object.entries(v).filter(([k,a])=>a[1]).map(([k,a])=>[k,a[1]])),rd:macro.rd,berd:macro.berd,exportRate:macro.exportRate,nonDwellingRate:macro.nonDwellingRate,productivity:A.official(c,2000,y),newCompanyJobs:b?.birthPersonRate??null,highGrowth:b?.highGrowthRate??null};
 }
 return {D,stages,comparison,history,actual};
})();
