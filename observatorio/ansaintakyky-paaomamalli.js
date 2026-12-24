'use strict';
// Phase 64: separate fixed capital formation and depreciation, then capital-account financing.
const ATLAS_EARNINGS_CAPITAL=(()=>{
 const D=ATLAS_EARNINGS_CAPITAL_DATA,valid=Number.isFinite,sum=xs=>xs.every(valid)?xs.reduce((a,b)=>a+b,0):null,diff=(a,b)=>valid(a)&&valid(b)?a-b:null,pct=(a,b)=>valid(a)&&valid(b)&&b>0?100*a/b:null;
 const labels={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja',S1:'Kansantalous',S11:'Rahoitusalan ulkopuoliset yritykset',S12:'Rahoituslaitokset',S13:'Julkisyhteisöt',S14_S15:'Kotitaloudet ja niitä palvelevat yhteisöt',N111:'Asuinrakennukset',N112:'Muut rakennukset ja rakennelmat',N11M:'Koneet, laitteet ja asejärjestelmät',N115:'Viljellyt biologiset varat',N117:'Henkiset omaisuustuotteet'};
 function account(c,y,s='S1'){
  const r=D.data.accounts[c]?.[y]?.[s]??{},v=k=>r[k]?.[0]??null;
  const saving=v('B8G'),netSaving=v('B8N'),dep=v('P51C'),investment=v('P51G'),formation=v('P5G'),lending=v('B9'),transfers=diff(v('D9_RECV'),v('D9_PAID')),nonProduced=v('NP'),inventory=v('P52'),valuables=v('P53');
  const reconstructed= sum([saving,transfers,valid(formation)?-formation:null,valid(nonProduced)?-nonProduced:null]);
  return {c,y,s,saving,netSaving,dep,investment,netInvestment:diff(investment,dep),formation,lending,transfers,nonProduced,inventory,valuables,reconstructed,lendingResidual:diff(lending,reconstructed),savingResidual:diff(netSaving,diff(saving,dep)),formationResidual:diff(formation,sum([investment,inventory,valuables])),savingInvestmentGap:diff(saving,investment),flags:r};
 }
 function observed(c,y){
  const g=D.data.gdp[c]?.[y]??{},d=D.data['dep-a64'][c]?.[y]??{},k=D.data['capital-history'][c]?.[y]??{},a=D.data['asset-history'][c]?.[y]??{};
  const gdp=g.B1GQ?.[0]??null,gva=g.B1G?.[0]??null,investment=g.P51G?.[0]??null,dep=d.P51C?.[0]??null,stock=k.N11N?.[0]??null,netInvestment=diff(investment,dep),acc=account(c,y);
  const assets=D.assets.map(id=>({id,name:labels[id],investment:a[id+'G']?.[0]??null,stock:k[id+'N']?.[0]??null,investmentShare:pct(a[id+'G']?.[0],a.N11G?.[0]),stockShare:pct(k[id+'N']?.[0],stock)}));
  return {c,y,gdp,gva,investment,dep,stock,netInvestment,investmentPct:pct(investment,gdp),depreciationPct:pct(dep,gdp),netPct:pct(netInvestment,gdp),replacementRatio:pct(dep,investment),netInvestmentRate:pct(netInvestment,stock),stockGdp:pct(stock,gdp),savingPct:pct(acc.saving,gdp),netSavingPct:pct(acc.netSaving,gdp),lendingPct:pct(acc.lending,gdp),account:acc,sourceDifferences:{investment:diff(investment,acc.investment),depreciation:diff(dep,acc.dep)},assets,assetInvestmentResidual:diff(a.N11G?.[0],sum(assets.map(x=>x.investment))),assetStockResidual:diff(stock,sum(assets.map(x=>x.stock))),flags:{g,d,k,a}};
 }
 function period(c,from,to){
  const rr=D.years.filter(y=>y>=from&&y<=to).map(y=>observed(c,y));
  const stats=k=>{const a=rr.map(r=>r[k]).filter(valid);return {mean:a.length?a.reduce((s,v)=>s+v,0)/a.length:null,count:a.length,total:rr.length};};
  return {c,from,to,investment:stats('investmentPct'),depreciation:stats('depreciationPct'),net:stats('netPct'),saving:stats('savingPct'),lending:stats('lendingPct')};
 }
 const periods=[[1995,2007],[2008,2019],[2020,2025]];
 const base=observed('FI',2025);
 if(![base.gdp,base.stock,base.dep,base.investment,base.account.saving].every(valid))throw Error('Suomen vuoden 2025 lähtötaso puuttuu.');
 const defaults={growth:1.0,investmentRate:base.investmentPct,savingRate:base.savingPct,depRate:pct(base.dep,base.stock),targetStockGrowth:1.0};
 function path(input={}){
  const p={...defaults,...input},ranges={growth:[-5,8],investmentRate:[0,50],savingRate:[-10,50],depRate:[0,20],targetStockGrowth:[-3,8]};
  for(const [key,[lo,hi]] of Object.entries(ranges))if(!valid(p[key])||p[key]<lo||p[key]>hi)throw Error('Virheellinen oletus: '+key);
  let stock=base.stock/1000,gdp=base.gdp/1000,cumNet=0,cumGap=0;
  const rows=[];
  for(let y=2026;y<=2050;y++){
   const opening=stock;gdp*=1+p.growth/100;
   const investment=gdp*p.investmentRate/100,saving=gdp*p.savingRate/100,dep=opening*p.depRate/100,net=investment-dep,netSaving=saving-dep,gap=saving-investment,targetInvestment=dep+opening*p.targetStockGrowth/100;
   stock=opening+net;cumNet+=net;cumGap+=gap;
   rows.push({year:y,gdp,opening,investment,saving,dep,net,netSaving,gap,stock,targetInvestment,targetGap:targetInvestment-investment,stockGrowth:pct(net,opening),depInvestment:pct(dep,investment),cumNet,cumGap,balance:stock-opening-net});
  }
  return {parameters:p,base:{year:2025,gdp:base.gdp/1000,stock:base.stock/1000,investment:base.investment/1000,dep:base.dep/1000,saving:base.account.saving/1000},rows,final:rows.at(-1),unit:'2025 constant-price billion EUR (illustrative)'};
 }
 function bridge(distribution){
  const x=distribution?.result;if(!x?.totals?.values)return null;
  const t=x.totals,v=t.values;return {country:x.country,year:x.year,unit:'million EUR in IO-year prices',gva:t.gva,dep:v.depreciation,netValueAdded:t.gva-v.depreciation,netSurplus:v.netSurplus,depShare:pct(v.depreciation,t.gva),warning:'Arvonlisä ja pääoman kuluminen ovat virtoja, eivät investointimäärää tai pääomakantaa. Ei lisätä automaattisesti vuoteen 2050.'};
 }
 return {D,labels,base,defaults,account,observed,period,periods,path,bridge};
})();
