'use strict';
const ATLAS_EARNINGS_EXPORT=(()=>{
 const D=ATLAS_EARNINGS_EXPORT_DATA;
 const round=(n)=>Math.round(n*1e8)/1e8;
 function country(id){const c=D.countries.find(x=>x.id===id);if(!c)throw Error('Tuntematon maa.');return c}
 function history(id,year){
  const c=country(id),v=c.history[year];if(!v)throw Error('Vuotta ei ole poimittu tästä aineistoversiosta.');
  const [foreign,demand,employment]=v;
  return {id,year,foreign,domestic:round(100-foreign),demand,employment,persons:year===2020?c.employment2020:null,
   relativeValuePerWorker:round(demand/employment),compensation:null,surplus:null,publicNet:null};
 }
 function change(id){const a=history(id,2008),b=history(id,2020);return {id,...Object.fromEntries(['domestic','demand','employment'].map(k=>[k,round(b[k]-a[k])]))}}
 function snapshot(id,sector){const c=country(id);if(!Object.hasOwn(c.snapshot,sector))throw Error('Tuntematon toimiala.');const foreign=c.snapshot[sector];return {id,sector,year:2022,foreign,domestic:round(100-foreign)}}
 function levels(id,sector){country(id);if(!Object.hasOwn(D.sectorLevels.labels,sector))throw Error('Tuntematon toimiala.');return D.sectorLevels.rows.find(r=>r.country===id&&r.sector===sector)?.values??null}
 function scenario(p){
  const {id,sector,gross,labourShare,surplusShare,labourRate,surplusRate}=p;
  if(!Number.isFinite(gross)||gross<0||gross>1e7||[labourShare,surplusShare,labourRate,surplusRate].some(v=>!Number.isFinite(v)||v<0||v>100)||labourShare+surplusShare>100)throw Error('Anna voimassa olevat luvut: 0–10 000 000 milj. €, osuudet 0–100 %, kahden arvonlisäkomponentin summa enintään 100 %.');
  const obs=snapshot(id,sector),domestic=gross*obs.domestic/100,foreign=gross-domestic,
   labour=domestic*labourShare/100,surplus=domestic*surplusShare/100,other=domestic-labour-surplus,
   labourReceipts=labour*labourRate/100,surplusReceipts=surplus*surplusRate/100;
  return {gross,domestic,foreign,labour,surplus,other,labourReceipts,surplusReceipts,receipts:labourReceipts+surplusReceipts,netPublic:null,assumptions:{...p},observation:obs};
 }
 function exportData(){return {dataset:D,comparison:D.countries.map(c=>({id:c.id,history:D.history.years.map(y=>history(c.id,y)),change:change(c.id),snapshot:D.snapshot.sectors.map(([s])=>snapshot(c.id,s))}))}}
 return {D,history,change,snapshot,levels,scenario,exportData};
})();
