'use strict';
const ATLAS_EARNINGS_CURRENCY_VIEW=(()=>{
 const M=ATLAS_EARNINGS_CURRENCY,$=id=>document.getElementById('currency69-'+id),ok=Number.isFinite,fmt=(v,n=1)=>ok(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:n}).format(v):'–',el=(tag,txt,parent,cls)=>{const a=document.createElement(tag);if(txt!==null)a.textContent=txt;if(cls)a.className=cls;if(parent)parent.append(a);return a},row=(id,vals)=>{const tr=el('tr',null,$(id));vals.forEach(v=>el('td',v,tr));},option=(id,v,label)=>{const a=el('option',label,$(id));a.value=String(v);},card=(title,value,note)=>{const a=el('article',null,$('cards'),'box');el('h4',title,a);el('strong',value,a);el('p',note,a,'muted');};
 let state=null;
 for(const y of M.D.years){option('from',y,y);option('to',y,y);}
 for(const [i,w] of M.windows.entries())option('window',i,w.label);
 for(const c of M.countries)option('country',c,M.names[c]);
 $('from').value='2007';$('to').value='2015';$('window').value=String(M.windows.findIndex(w=>w.from===2007&&w.to===2015));$('country').value='FI';$('metric').value='gdp';
 function defaults(){for(const [k,v] of Object.entries(M.defaults))$(k).value=String(v);}
 defaults();
 for(const x of M.events){const tr=el('tr',null,$('events'));[x.y,M.names[x.c],x.event,fmt(x.devaluation)].forEach(v=>el('td',v,tr));const td=el('td',null,tr),a=el('a','Lähde',td);a.href=x.source;}
 const source=(label,url,note)=>{const li=el('li',null,$('sources'));const a=el('a',label,li);a.href=url;if(note)el('span',' · '+note,li);};
 for(const [k,d] of Object.entries(M.D.wdi))source('WDI '+d.dataset+' · '+d.label,d.url,d.updated);
 for(const [k,d] of Object.entries(M.D.eurostat))source('Eurostat '+d.dataset,d.url,d.updated);
 for(const [k,u] of Object.entries(M.sources))source({bof:'Suomen Pankki: valuuttajärjestelmien historia, liite 2',redenomination:'Suomen Pankki: rahayksikön muutos 1963',etla:'ETLA: markan ulkoisen arvon muutokset, taulukko 2',kiky:'Suomen Pankki: kilpailukykysopimus ja kustannuskilpailukyky',ecb:'EKP: euron kiinteät muuntokurssit',se1:'Riksbank: devalvaatioiden jakso',se2:'Riksbank: inflaatiotavoitteen historia',dk:'Danmarks Nationalbank: kiinteä valuuttakurssi',no1:'Norges Bank: historia',no2:'Norges Bank: rahapolitiikan käsikirja',fx:'WDI: valuuttakurssin määritelmä',reer:'Euroopan komissio: efektiivisten valuuttakurssien laskenta'}[k],u);
 const measures={gdp:'Reaalinen BKT, %',exports:'Viennin määrä, %',fxDepreciation:'Valuutan arvon lasku USD:n suhteen, %',reerULC:'Reaalinen efektiivinen kurssi (ULC), %',reerCPI:'Reaalinen efektiivinen kurssi (CPI), %',unemployment:'Työttömyysaste, %-yks.',employment:'Työllisyysaste 20–64 v., %-yks.',productivity:'Työn tuottavuus/h, %'};
 function render(){
  try{
   const a=Number($('from').value),b=Number($('to').value),c=$('country').value,metric=$('metric').value,p=Object.fromEntries(Object.keys(M.defaults).map(k=>[k,$(k).value===''?NaN:Number($(k).value)]));
   if(!M.countries.includes(c)||!(metric in measures))throw Error('Virheellinen vertailuvalinta.');
   const comparisons=M.countries.map(c=>M.interval(c,a,b)),sc=M.scenario(p),fi=comparisons[0],history=M.D.years.map(y=>M.observed(c,y));
   for(const id of ['cards','compare','decomposition','bars','annual','scenario','allwindows'])$(id).replaceChildren();
   card('Suomi – reaalinen BKT',fmt(fi.gdp)+' %',a+'–'+b+' · WDI, kumulatiivinen kasvu');
   card('Suomi – viennin määrä',fmt(fi.exports)+' %','Kumulatiivinen tavaroiden ja palveluiden vienti');
   card('Suomi – ULC-REER',fmt(fi.reerULC)+' %','Positiivinen = kustannuskilpailukyvyn heikkeneminen indeksin mukaan');
   for(const q of comparisons){
    row('compare',[M.names[q.c],M.regimes[q.c],fmt(q.fxDepreciation),fmt(q.neer),fmt(q.reerCPI),fmt(q.reerULC),fmt(q.ulc),fmt(q.productivity),fmt(q.gdp),fmt(q.exports),fmt(q.goods),fmt(q.services),fmt(q.inflation),fmt(q.unemployment),fmt(q.employment),fmt(q.currentAccount)]);
    const x=q.decomposition;row('decomposition',[M.names[q.c],fmt(x.neer,2),fmt(x.relativeULC,2),fmt(x.reerULC,2),fmt(x.relativeCPI,2),fmt(x.reerCPI,2),fmt(x.compensation,2),fmt(x.productivity,2),fmt(x.domesticULC,2),fmt(x.identityResidual,3)]);
   }
   $('barTitle').textContent=measures[metric]+' · '+a+'–'+b;
   const max=Math.max(1,...comparisons.map(q=>ok(q[metric])?Math.abs(q[metric]):0));
   for(const q of comparisons){const tr=el('div',null,$('bars'),'bar-row');el('span',M.names[q.c],tr);const track=el('div',null,tr,'stack');track.style.position='relative';track.style.background='linear-gradient(to right,transparent 49.7%,#687780 49.7%,#687780 50.3%,transparent 50.3%)';if(ok(q[metric])){const bar=el('div',null,track);bar.style.position='absolute';bar.style.height='100%';bar.style.width=(Math.abs(q[metric])/max*50)+'%';bar.style.left=(q[metric]>=0?50:50-Math.abs(q[metric])/max*50)+'%';bar.style.background=q[metric]>=0?'#286d78':'#ac7445';}el('span',fmt(q[metric]),tr);}
   const base=history.find(x=>x.y===a)?.fx;
   for(const x of history)row('annual',[x.y,fmt(x.fxRaw,3),fmt(ok(base)&&base>0&&ok(x.fx)?100*x.fx/base:null,2),fmt(x.neer),fmt(x.reerCPI),fmt(x.reerULC),fmt(x.ulc),fmt(x.productivity),fmt(x.gdpGrowth),fmt(x.exportsGrowth),fmt(x.inflation),fmt(x.unemployment),fmt(x.employment),fmt(x.currentAccount),[...new Set(Object.values(x.flags).filter(v=>v&&v!=='ei luokkaa'))].join(', ')||'–']);
   for(const w of M.windows){for(const k of M.countries){const q=M.interval(k,w.from,w.to);row('allwindows',[w.label,M.names[k],fmt(q.fxDepreciation),fmt(q.reerULC),fmt(q.gdp),fmt(q.exports),fmt(q.unemployment)]);}}
   for(const [label,k] of [['Vientihinta ulkomaankaupan valuutassa (indeksi)','foreignPrice'],['Vientihinta kotimaan rahassa','domesticPrice'],['Viennin määrä (indeksi)','volume'],['Tuontipanoksen hinta (indeksi)','importPrice'],['Yksikkökustannus (lähtötuote = 100)','unitCost'],['Liikevaihto (lähtötilanne = 100)','revenue'],['Kokonaiskustannus','cost'],['Ylijäämä ennen muita eriä','surplus'],['Ylijäämän osuus liikevaihdosta %','margin']])row('scenario',[label,fmt(sc.external[k],2),fmt(sc.internal[k],2)]);
   $('scenarioNote').textContent='Valuutan arvon oletettu lasku '+fmt(sc.currencyValueFall,2)+' %; molemmille tavoille sama ulkomainen myyntihinta ja määrä. Lähtötilanteen ylijäämä '+fmt(sc.base.surplus,2)+' / liikevaihto 100.';
   state={parameters:{from:a,to:b,country:c,metric,...p},comparison:comparisons,history,historicalEvents:M.events,windows:M.windows.map(w=>({...w,rows:M.countries.map(c=>M.interval(c,w.from,w.to))})),scenario:sc,sources:{wdi:Object.fromEntries(Object.entries(M.D.wdi).map(([k,t])=>[k,{dataset:t.dataset,url:t.url,updated:t.updated}])),eurostat:Object.fromEntries(Object.entries(M.D.eurostat).map(([k,t])=>[k,{dataset:t.dataset,url:t.url,updated:t.updated}])),history:M.sources}};
   $('status').textContent='Valmis · 4 maata. Tilastohavainnot ja laskurin oletukset erikseen.';
  }catch(e){state=null;for(const id of ['cards','compare','decomposition','bars','annual','scenario','allwindows'])$(id).replaceChildren();$('status').textContent=e.message;$('scenarioNote').textContent='';$('barTitle').textContent='';}
 }
 $('window').onchange=()=>{const w=M.windows[Number($('window').value)];if(w){$('from').value=String(w.from);$('to').value=String(w.to);render();}};
 for(const k of ['from','to'])$(k).onchange=()=>{$('window').value='';render();};
 for(const k of ['country','metric'])$(k).onchange=render;
 for(const k of Object.keys(M.defaults))$(k).oninput=render;
 $('reset').onclick=()=>{defaults();render();};render();
 return {exportData:()=>{if(!state)throw Error('Korjaa vaiheen 69 valinnat.');return state;}};
})();
