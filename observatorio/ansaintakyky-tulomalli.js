'use strict';
const ATLAS_EARNINGS_INCOME=(()=>{
 const D=ATLAS_EARNINGS_INCOME_DATA,names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'};
 const sectors=[['S11','Rahoitusalan ulkopuoliset yritykset'],['S12','Rahoituslaitokset'],['S13','Julkisyhteisöt'],['S14_S15','Kotitaloudet ja niitä palvelevat yhteisöt']];
 const valid=v=>Number.isFinite(v),sum=(...a)=>a.every(valid)?a.reduce((x,y)=>x+y,0):null,diff=(a,b)=>valid(a)&&valid(b)?a-b:null,pct=(a,b)=>valid(a)&&valid(b)&&b>0?100*a/b:null;
 function cell(key,c,y){
  if(!Object.hasOwn(D.data,key)||!D.countries.includes(c)||!Number.isInteger(y)||y<D.from||y>D.to)throw Error('Tuntematon sarja, maa tai vuosi.');
  return D.data[key].values[c][y-D.from]??null;
 }
 function row(c,y){
  const v=k=>cell(k,c,y),gdp=v('B1GQ'),gva=v('B1G'),wage=v('D11'),labour=v('D1'),social=v('D12'),surplus=v('B2A3G'),netTax=v('D2X3'),productTax=v('D21X31');
  const taxes=v('tax_D2_D5_D91'),netSocial=v('tax_D61'),taxSocial=sum(taxes,netSocial),population=ATLAS_EARNINGS_DIVERGENCE_DATA.core[c].pop[y-D.from];
  const per=v=>valid(v)&&population>0?v*1e6/population:null;
  const balanceSource=v('gov_B9')!==null?'gov_10a_main':v('edp_eur')!==null?'gov_10dd_edpt1':null;
  const balance=v('gov_B9')??v('edp_eur'),expenditure=v('gov_TE'),revenue=v('gov_TR')??sum(expenditure,balance);
  return {c,y,gdp,gva,wage,labour,social,surplus,netTax,productTax,otherTax:diff(netTax,productTax),residual:diff(gdp,sum(wage,social,surplus,netTax)),
   wageShare:pct(wage,gdp),labourShare:pct(labour,gdp),socialShare:pct(social,gdp),surplusShare:pct(surplus,gdp),netTaxShare:pct(netTax,gdp),
   taxShare:pct(taxes,gdp),netSocialShare:pct(netSocial,gdp),taxSocialShare:pct(taxSocial,gdp),taxSocial,population,gdpPerWorkingAge:per(gdp),taxSocialPerWorkingAge:per(taxSocial),
   payrollTaxShare:pct(v('tax_D29C'),gdp),vatShare:pct(v('tax_D211'),gdp),personalTaxShare:pct(v('tax_D51A'),gdp),corporateTaxShare:pct(v('tax_D51B'),gdp),
   revenue,expenditure,balance,balanceSource,revenueDerived:v('gov_TR')===null&&revenue!==null,
   revenuePct:v('gp_TR')??sum(v('gp_TE'),v('gp_B9')??v('edp_pct')),expenditurePct:v('gp_TE'),balancePct:v('gp_B9')??v('edp_pct'),propertyRevenuePct:v('gp_D4REC'),interestPct:v('gp_D41PAY')};
 }
 function sector(c,y){
  const v=k=>cell(k,c,y),primary=v('B5G_S1'),disposable=v('B6G_S1'),domesticGDP=v('B1GQ'),property=diff(v('D4_RECV'),v('D4_PAID')),distributed=diff(v('D42_RECV'),v('D42_PAID')),reinvested=diff(v('D43_RECV'),v('D43_PAID'));
  const rows=sectors.map(([s,label])=>{const a=v('B5G_'+s),b=v('B6G_'+s);return {s,label,primary:a,disposable:b,primaryShare:pct(a,primary),disposableShare:pct(b,disposable),transfers:diff(b,a)}});
  return {c,y,primary,disposable,gniGDPGap:diff(primary,domesticGDP),property,distributed,reinvested,householdAdjusted:v('B7G_S14_S15'),rows};
 }
 function decompose(peer,y){
  if(peer==='FI')throw Error('Valitse vertailumaa.');
  const a=row('FI',y),b=row(peer,y),pa=a.gdpPerWorkingAge,pb=b.gdpPerWorkingAge,sa=a.taxSocialShare/100,sb=b.taxSocialShare/100;
  if(![pa,pb,a.taxSocialShare,b.taxSocialShare].every(valid))return null;
  return {peer,y,gap:b.taxSocialPerWorkingAge-a.taxSocialPerWorkingAge,production:(pb-pa)*(sa+sb)/2,share:(sb-sa)*(pa+pb)/2};
 }
 const metrics=[['labourShare','Palkansaajakorvaukset / BKT (%)'],['wageShare','Palkkasumma / BKT (%)'],['surplusShare','Bruttotoimintaylijäämä ja sekatulo / BKT (%)'],['taxSocialShare','Verot + nettososiaalimaksut / BKT (%)'],['payrollTaxShare','Palkkasummaverot / BKT (%)'],['corporateTaxShare','Yhteisöjen tuloverot / BKT (%)'],['balancePct','Julkisyhteisöjen rahoitusasema / BKT (%)']];
 function series(metric){if(!metrics.some(m=>m[0]===metric))throw Error('Tuntematon mittari.');return D.countries.map(c=>({c,points:Array.from({length:31},(_,i)=>{const y=i+D.from;return {y,value:row(c,y)[metric],flags:D.flags.filter(f=>f.country===c&&f.year===y&&f.flag==='b').map(f=>f.series)}})}))}
 function exportData(){return {dataset:D,comparisons:[2008,2025].map(y=>({year:y,rows:D.countries.map(c=>row(c,y)),sectors:D.countries.map(c=>sector(c,y)),decompositions:['SE','DK','NO'].map(c=>decompose(c,y))}))}}
 return {D,names,sectors,metrics,cell,row,sector,decompose,series,exportData};
})();
