'use strict';
const ATLAS_EARNINGS_HOUSING_VIEW=(()=>{
 const M=ATLAS_EARNINGS_HOUSING,$=id=>document.getElementById('house68-'+id),ok=Number.isFinite,fmt=(v,n=1)=>ok(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:n}).format(v):'–',el=(tag,txt,parent,cls)=>{const a=document.createElement(tag);if(txt!==null)a.textContent=txt;if(cls)a.className=cls;if(parent)parent.append(a);return a},row=(id,vals)=>{const tr=el('tr',null,$(id));vals.forEach(v=>el('td',v,tr));},option=(id,v,label)=>{const a=el('option',label,$(id));a.value=String(v);},card=(title,value,note)=>{const a=el('article',null,$('cards'),'box');el('h4',title,a);el('strong',value,a);el('p',note,a,'muted');};
 let state=null,cacheYear=null,cacheRows=[];
 for(const y of M.years)option('year',y,y);
 for(const a of M.R.municipalities){option('origin',a,M.R.areas[a]);option('destination',a,M.R.areas[a]);}
 const indexDim=M.D.index.ids.find(k=>k.startsWith('alue_'));
 for(const a of M.D.index.dims[indexDim])option('indexArea',a,M.D.index.labels[indexDim][a]);
 $('year').value='2024';$('origin').value='KU320';$('destination').value='KU853';$('indexArea').value='ksu';$('sort').value='price';
 function defaults(){for(const [k,v] of Object.entries(M.defaults))$(k).value=String(v);}
 defaults();
 const labels={index:'13mz · vanhojen osakeasuntojen hintaindeksit',gross:'11ae · kuntien muuttoliike',age:'11a2 · 20–64-vuotiaiden kuntien välinen muutto',debt:'157w · asuntovelka',tenure:'15gn · asuntokuntien hallintaperuste',nordicPrice:'Eurostat prc_hpi_a · kaikkien asuntojen hintaindeksi',nordicTenure:'Eurostat ilc_lvho02 · väestön hallintaperuste'};
 for(const [k,d] of Object.entries(M.D)){const li=el('li',null,$('sources'));const a=el('a',labels[k],li);a.href=d.url;el('span',d.updated?' · '+d.updated:'',li);}
 const li=el('li',null,$('sources'));const a=el('a','Vaihe 66 · 13mx, 115j, 115b, 11ra: kaupat, työpaikat, työlliset, väestö',li);a.href='#aluekohtanto';
 function render(){
  try{
   const y=Number($('year').value),origin=$('origin').value,destination=$('destination').value,iArea=$('indexArea').value,sort=$('sort').value,p=Object.fromEntries(Object.keys(M.defaults).map(k=>[k,$(k).value===''?NaN:Number($(k).value)]));
   if(!M.years.includes(y)||!M.R.municipalities.includes(origin)||!M.R.municipalities.includes(destination)||!M.D.index.dims[indexDim].includes(iArea)||!['price','netRate','outRate','jobSelf','salesPer1000Households'].includes(sort))throw Error('Virheellinen valinta.');
   if(cacheYear!==y){cacheRows=M.R.municipalities.map(a=>M.municipal(a,y));cacheYear=y;}
   const o=cacheRows.find(r=>r.a===origin),d=cacheRows.find(r=>r.a===destination),s=M.scenario(o,d,p),assoc=M.associations(cacheRows),idx=Array.from({length:38},(_,i)=>M.index(iArea,1988+i)),debt=['SSS',...M.R.regions].map(a=>M.debt(a,y)),nordic=M.countries.map(c=>M.nordic(c,y)),history=M.years.map(y=>({y,origin:M.municipal(origin,y),destination:M.municipal(destination,y)}));
   for(const id of ['cards','selected','scenario','assoc','municipalities','index','debt','nordic','history'])$(id).replaceChildren();
   card('Lähtöalue · '+o.label,fmt(o.price,0)+' €/m²','Vanhojen osakeasuntojen toteutuneet kaupat');
   card('Kohdealue · '+d.label,fmt(d.price,0)+' €/m²','Vanhojen osakeasuntojen toteutuneet kaupat');
   card('Lisärahan tarve',fmt(s.additionalCash,0)+' €','Oletuslaskelma; ei arvio todellisesta kotitaloudesta');
   const fields=r=>[r.label,fmt(r.price,0),fmt(r.sales,0),fmt(r.salesPer1000Households),fmt(r.ownerShare),fmt(r.rentShare),fmt(r.inflow,0),fmt(r.outflow,0),fmt(r.net,0),fmt(r.netRate),fmt(r.ageNet,0),fmt(r.jobs,0),fmt(r.jobSelf),[r.priceFlag,r.salesFlag].filter(Boolean).join(', ')||'–'];
   [o,d].forEach(r=>row('selected',fields(r)));
   if(s.available){for(const [label,k] of [['Lähtöasunnon laskennallinen arvo','oldValue'],['Kohdeasunnon laskennallinen arvo','newValue'],['Lähtöasunnon myyntikulut','saleCost'],['Vanhan velan jälkeen jäävä nettovarallisuus','equity'],['Kohdeasunnon oletettu uusi laina','newLoan'],['Kohdeasunnon ostokulut','purchaseCost'],['Ostoon ja muuttoon tarvittava oma raha','upfront'],['Myynnistä ja säästöistä käytettävissä','cash'],['Jäljelle jäävä / puuttuva raha (+/−)','balance'],['Lisärahan tarve','additionalCash']])row('scenario',[label,fmt(s[k],0)+' €']);}
   const names={netRate:'Nettomuutto / 1000 as.',outRate:'Lähtömuutto / 1000 as.',inRate:'Tulomuutto / 1000 as.',jobSelf:'Työpaikkaomavaraisuus %',salesPer1000Households:'Kaupat / 1000 asuntokuntaa'};
   assoc.forEach(r=>row('assoc',[names[r.metric],fmt(r.r,3),r.n]));
   [...cacheRows].sort((a,b)=>(ok(b[sort])?b[sort]:-Infinity)-(ok(a[sort])?a[sort]:-Infinity)||a.label.localeCompare(b.label,'fi')).forEach(r=>row('municipalities',fields(r)));
   idx.forEach(r=>row('index',[r.y,fmt(r.nominal),fmt(r.real),r.flags.filter(Boolean).join(', ')||'–']));
   debt.forEach(r=>row('debt',[M.R.areas[r.a]||r.a,fmt(r.count,0),fmt(r.share),fmt(r.median,0),fmt(r.mean,0),r.flags.filter(Boolean).join(', ')||'–']));
   nordic.forEach(r=>row('nordic',[{FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'}[r.c],fmt(r.index),fmt(r.owner),fmt(r.mortgage),fmt(r.noMortgage),fmt(r.rent),r.flags.filter(Boolean).join(', ')||'–']));
   history.forEach(r=>row('history',[r.y,fmt(r.origin.price,0),fmt(r.destination.price,0),fmt(r.origin.net,0),fmt(r.destination.net,0),fmt(r.origin.ageNet,0),fmt(r.destination.ageNet,0),fmt(r.origin.jobs,0),fmt(r.destination.jobs,0)]));
   $('status').textContent=s.available?'Valmis · 308 kuntaa. Laskurin oletukset eivät ole havaintoja.':'Valmis · alueen hintahavainto puuttuu; laskuria ei lasketa.';
   state={parameters:{year:y,origin,destination,indexArea:iArea,sort,...p},sourceTables:Object.fromEntries(Object.entries(M.D).map(([k,t])=>[k,{url:t.url,query:t.query,updated:t.updated}])),selected:[o,d],scenario:s,associations:assoc,municipalities:cacheRows,index:idx,debt,nordic,history};
  }catch(e){state=null;for(const id of ['cards','selected','scenario','assoc','municipalities','index','debt','nordic','history'])$(id).replaceChildren();$('status').textContent=e.message;}
 }
 for(const id of ['year','origin','destination','indexArea','sort'])$(id).onchange=render;
 for(const k of Object.keys(M.defaults))$(k).oninput=render;
 $('reset').onclick=()=>{defaults();render();};render();
 return {exportData:()=>{if(!state)throw Error('Korjaa vaiheen 68 valinnat.');return state;}};
})();
