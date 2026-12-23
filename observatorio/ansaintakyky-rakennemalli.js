'use strict';
const ATLAS_EARNINGS_STRUCTURE=(()=>{
 const D=ATLAS_EARNINGS_STRUCTURE_DATA;
 const valid=(v)=>Number.isFinite(v)&&v>=0;
 function derive(r){
  if(!Number.isSafeInteger(r.population)||r.population<=0||!valid(r.employment)||r.employment>100||!valid(r.wagesMillions)||!valid(r.gvaMillions)||r.gvaMillions===0)throw Error('Virheellinen vertailuaineisto.');
  if(r.medianThresholdShare!==null&&(!valid(r.medianThresholdShare)||r.medianThresholdShare>100))throw Error('Virheellinen mediaanikynnys.');
  return {...r,wagesPerWorkingAge:r.wagesMillions*1e6/r.population,gvaPerWorkingAge:r.gvaMillions*1e6/r.population,wageShare:r.wagesMillions/r.gvaMillions};
 }
 function compare(year){
  const rows=D.rows.filter(r=>r.year===year).map(derive),fi=rows.find(r=>r.country==='FI');
  if(rows.length!==D.nations.length||!fi||new Set(rows.map(r=>r.country)).size!==rows.length)throw Error('Vuosipoikkileikkaus puuttuu.');
  return rows.map(r=>({...r,employmentGap:r.employment-fi.employment,wagesIndex:100*r.wagesPerWorkingAge/fi.wagesPerWorkingAge,gvaIndex:100*r.gvaPerWorkingAge/fi.gvaPerWorkingAge}));
 }
 // W = G * s. Symmetrinen (kahden järjestyksen keskiarvo) tarkka kirjanpidollinen hajotelma.
 function decompose(year,peer){
  const rows=compare(year),a=rows.find(r=>r.country==='FI'),b=rows.find(r=>r.country===peer);
  if(!b||peer==='FI')throw Error('Valitse vertailumaa.');
  const outputComponent=(b.gvaPerWorkingAge-a.gvaPerWorkingAge)*(a.wageShare+b.wageShare)/2;
  const shareComponent=(b.wageShare-a.wageShare)*(a.gvaPerWorkingAge+b.gvaPerWorkingAge)/2;
  return {year,peer,employmentGap:b.employment-a.employment,wageGap:b.wagesPerWorkingAge-a.wagesPerWorkingAge,outputComponent,shareComponent};
 }
 return {D,derive,compare,decompose};
})();
