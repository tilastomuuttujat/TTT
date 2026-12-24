'use strict';
const ATLAS_EARNINGS_CAPITAL_VIEW=(()=>{
 const M=ATLAS_EARNINGS_CAPITAL,$=id=>document.getElementById('capital64-'+id),names=M.labels;
 const fmt=(v,n=1)=>Number.isFinite(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:n}).format(v):'–',b=v=>fmt(Number.isFinite(v)?v/1000:null,2);
 const el=(tag,txt,parent,cls)=>{const a=document.createElement(tag);if(txt!==null)a.textContent=txt;if(cls)a.className=cls;if(parent)parent.append(a);return a},row=(t,vals)=>{const tr=el('tr',null,t);vals.forEach(v=>el('td',v,tr));};
 let state=null,bridge=null;
 function render(){
  try{
   const year=Number($('year').value),country=$('country').value,p=Object.fromEntries(Object.keys(M.defaults).map(k=>[k,$(k).value===''?NaN:Number($(k).value)])),r=M.path(p),baseline=M.path(),obs=M.D.countries.map(c=>M.observed(c,year)),selected=obs.find(q=>q.c===country);
   if(!selected||!M.D.years.includes(year))throw Error('Virheellinen maa tai vuosi.');
   for(const id of ['cards','compare','assets','accounts','history','path','chart','periods'])$(id).replaceChildren();
   const f=r.final;
   for(const [label,value] of [['2050 pääomakanta',f.stock],['2050 nettoinvestoinnit',f.net],['2050 säästämisen ja kiinteiden investointien erotus',f.gap],['2050 tavoiteinvestoinnin vajaus (− = ylitys)',f.targetGap],['2026–2050 kumulatiivinen nettoinvestointi',f.cumNet],['2050 pääomakannan ero vertailuun',f.stock-baseline.final.stock]]){
    const c=el('div',null,$('cards'),'box');el('span',label,c);el('strong',fmt(value,2)+' mrd. €',c,'big');
   }
   for(const q of obs)row($('compare'),[names[q.c],b(q.gdp),b(q.investment),b(q.dep),b(q.netInvestment),fmt(q.replacementRatio),fmt(q.netPct),b(q.stock),fmt(q.savingPct),fmt(q.lendingPct)]);
   for(const q of obs){const tr=el('div',null,$('chart'),'bar-row');el('span',names[q.c],tr);const track=el('div',null,tr,'stack');const inv=el('div',null,track);inv.style.width=Math.max(0,Math.min(100,q.replacementRatio??0))+'%';inv.style.background='#aa7b42';const rest=el('div',null,track);rest.style.width=Math.max(0,100-(q.replacementRatio??100))+'%';rest.style.background='#327e89';el('span',fmt(q.replacementRatio)+' %',tr);}
   for(const x of selected.assets)row($('assets'),[x.name,b(x.investment),fmt(x.investmentShare),b(x.stock),fmt(x.stockShare)]);
   const accounts=M.D.sectors.map(s=>M.account(country,year,s));
   for(const a of accounts)row($('accounts'),[names[a.s],b(a.saving),b(a.dep),b(a.netSaving),b(a.investment),b(a.netInvestment),b(a.formation),b(a.transfers),b(a.nonProduced),b(a.lending),b(a.lendingResidual)]);
   const periods=M.periods.flatMap(([a,b])=>M.D.countries.map(c=>M.period(c,a,b)));
   const avg=x=>fmt(x.mean,2)+' ('+x.count+'/'+x.total+')';
   for(const x of periods)row($('periods'),[x.from+'–'+x.to,names[x.c],avg(x.investment),avg(x.depreciation),avg(x.net),avg(x.saving),avg(x.lending)]);
   for(const y of M.D.years){const rr=M.D.countries.map(c=>M.observed(c,y));row($('history'),[y,...rr.map(x=>fmt(x.netPct,2)),...rr.map(x=>fmt(x.savingPct,2))]);}
   for(const x of r.rows)row($('path'),[x.year,...['gdp','opening','investment','dep','net','saving','netSaving','gap','stock','targetInvestment','targetGap','cumNet'].map(k=>fmt(x[k],2)),fmt(x.stockGrowth,2)]);
   $('asset-note').textContent='Valittu '+names[country]+' '+year+'. Varalajien investointien ja kokonaisrivin erotus '+b(selected.assetInvestmentResidual)+' mrd. €; pääomakannan erotus '+b(selected.assetStockResidual)+' mrd. €. Viiva = tieto puuttuu.';
   $('audit').textContent='Päätilinpidon ja sektoritilin investointieron (päätilinpito − sektoritili) määrä '+b(selected.sourceDifferences.investment)+' mrd. €; kulumisen ero '+b(selected.sourceDifferences.depreciation)+' mrd. €. Eri päivitysajankohdat voivat muuttaa lukuja. Sektoritaulukon rahoitusasema lasketaan sen omista riveistä ja erotus raportoidaan.';
   $('base').textContent='Vuoden 2025 lähtötaso: BKT '+fmt(r.base.gdp,2)+', nettopääomakanta '+fmt(r.base.stock,2)+', bruttoinvestoinnit '+fmt(r.base.investment,2)+', kuluminen '+fmt(r.base.dep,2)+', bruttosäästäminen '+fmt(r.base.saving,2)+' mrd. €. Vertailupolku käyttää lähtötason investointi-, säästämis- ja kulumisasteita sekä 1 % BKT-kasvuoletusta.';
   $('bridge-status').textContent=bridge?names[bridge.country]+' '+bridge.year+': arvonlisä '+fmt(bridge.gva,2)+', kuluminen '+fmt(bridge.dep,2)+', nettoarvonlisä '+fmt(bridge.netValueAdded,2)+' milj. €. '+bridge.warning:'Vaiheen 63 skenaariota ei ole kopioitu.';
   $('status').textContent='Laskelma valmis. Kaikki skenaariomäärät ovat vuoden 2025 hintatason havainnollistavia euroja.';
   state={parameters:{country,year,path:p},observations:obs,accounts,assets:selected.assets,selected,history:M.D.countries.map(c=>({country:c,rows:M.D.years.map(y=>M.observed(c,y))})),periods,scenario:r,baseline,bridge,sources:M.D.sources};
  }catch(e){state=null;$('status').textContent=e.message;for(const id of ['cards','compare','assets','accounts','history','path','chart','periods'])$(id).replaceChildren();}
 }
 for(const [k,v] of Object.entries(M.defaults)){$(k).value=String(v);$(k).oninput=render;}
 $('country').value='FI';$('year').value='2025';$('country').onchange=render;$('year').onchange=render;
 $('reset').onclick=()=>{for(const [k,v] of Object.entries(M.defaults))$(k).value=String(v);render();};
 $('copy').onclick=()=>{bridge=M.bridge(ATLAS_EARNINGS_DISTRIBUTION_VIEW.exportData());render();};
 render();
 return {exportData:()=>state??{error:'Virheelliset syötteet'}};
})();
