'use strict';
const ATLAS_EARNINGS_INDUSTRY=(()=>{
 const D=ATLAS_EARNINGS_INDUSTRY_DATA,countries=['FIN','SWE','DNK','NOR'],names={FIN:'Suomi',SWE:'Ruotsi',DNK:'Tanska',NOR:'Norja'};
 const sectors=[['C','Valmistava teollisuus'],['J','Informaatio ja viestintä'],['M_N','Ammatilliset, hallinto- ja tukipalvelut']];
 const metrics=[['output','Reaalinen arvonlisä','% muutos'],['hours','Tehdyt työtunnit','% muutos'],['productivity','Arvonlisä / työtunti','% muutos']];
 const positive=v=>Number.isFinite(v)&&v>0;
 function value(id,country,year){
  if(!countries.includes(country)||!Number.isInteger(year)||year<1995||year>2025)throw Error('Virheellinen maa tai vuosi.');
  const s=D.data[id]?.series[country];if(!s)throw Error('Tuntematon sarja.');
  const v=s[1][year-s[0]];return Number.isFinite(v)?v:null;
 }
 function sectorValue(country,sector,year,metric){
  if(!sectors.some(s=>s[0]===sector)||!metrics.some(m=>m[0]===metric))throw Error('Tuntematon toimiala tai mittari.');
  const hours=value('work_hours_index_2008_'+sector,country,year),productivity=value('work_productivity_index_2008_'+sector,country,year);
  if(metric==='hours')return hours;
  if(metric==='productivity')return productivity;
  return positive(hours)&&positive(productivity)?hours*productivity/100:null;
 }
 function growth(a,b){return positive(a)&&positive(b)?100*(b/a-1):null}
 function delta(a,b){return Number.isFinite(a)&&Number.isFinite(b)?b-a:null}
 function sectorGrowth(country,sector,from,to,metric){if(from>=to)throw Error('Valitse kasvava aikaväli.');return growth(sectorValue(country,sector,from,metric),sectorValue(country,sector,to,metric))}
 function sectorIndex(country,sector,year,base,metric){const g=growth(sectorValue(country,sector,base,metric),sectorValue(country,sector,year,metric));return g===null?null:100+g}
 function overview(country,from,to){
  if(from>=to)throw Error('Valitse kasvava aikaväli.');
  const pair=id=>[value(id,country,from),value(id,country,to)];
  const man=pair('estat_gva_man'),emp=pair('estat_emp_man'),rd=pair('wdi_rd_gdp'),exp=pair('uk_exp_vol'),service=pair('uk_serv_share_export');
  return {country,from,to,man,manChange:delta(...man),emp,empChange:delta(...emp),rd,rdChange:delta(...rd),exportsGrowth:growth(...exp),service,serviceChange:delta(...service),sectors:sectors.map(([sector,label])=>({sector,label,...Object.fromEntries(metrics.map(([m])=>[m,sectorGrowth(country,sector,from,to,m)]))}))};
 }
 function decomposition(country,sector,from,to){
  if(from>=to)throw Error('Valitse kasvava aikaväli.');
  const logs=metric=>{const a=sectorValue(country,sector,from,metric),b=sectorValue(country,sector,to,metric);return positive(a)&&positive(b)?100*Math.log(b/a):null};
  return {output:logs('output'),hours:logs('hours'),productivity:logs('productivity')};
 }
 return {D,countries,names,sectors,metrics,value,sectorValue,sectorGrowth,sectorIndex,overview,decomposition};
})();
