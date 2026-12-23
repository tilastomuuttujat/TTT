'use strict';
const ATLAS_EARNINGS_DIVERGENCE=(()=>{
 const D=ATLAS_EARNINGS_DIVERGENCE_DATA,countries=['FI','SE','DK','NO'],names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'};
 const metrics=[
 {id:'wage',title:'Reaalinen palkkasumma / työikäinen',description:'D11 / HICP / 20–64-vuotiaat. Kansallinen ostovoimakehitys, ei maiden tasovertailu.'},
 {id:'output',title:'Reaalinen arvonlisä / työikäinen',description:'Ketjutettu B1G-volyymi-indeksi / 20–64-vuotiaat.'},
 {id:'work',title:'Työtunnit / työikäinen',description:'Kotimaisen tuotannon tehdyt työtunnit / 20–64-vuotiaat.'},
 {id:'productivity',title:'Reaalinen arvonlisä / työtunti',description:'Ketjutettu B1G-volyymi-indeksi / tehdyt työtunnit; työn tuottavuuden muutos.'}];
 const positive=x=>Number.isFinite(x)&&x>0,ratio=(a,b)=>positive(a)&&positive(b)?a/b:null;
 function raw(country,year){
  if(!countries.includes(country)||!Number.isInteger(year)||year<D.from||year>D.to)throw Error('Maa tai vuosi ei ole aineistossa.');
  const d=D.core[country],i=year-D.from;const {wages,gva,hours,hicp,pop}=Object.fromEntries(Object.entries(d).map(([k,v])=>[k,v[i]]));
  return {country,year,wage:positive(wages)&&positive(hicp)&&positive(pop)?wages*1e8/hicp/pop:null,output:ratio(gva,pop),work:positive(hours)&&positive(pop)?hours*1000/pop:null,productivity:ratio(gva,hours)};
 }
 function index(country,year,base,metric){
  if(!metrics.some(m=>m.id===metric))throw Error('Tuntematon mittari.');
  const a=raw(country,year)[metric],b=raw(country,base)[metric],r=ratio(a,b);return r===null?null:100*r;
 }
 function series(metric,base){return countries.map(country=>({country,points:Array.from({length:D.to-D.from+1},(_,i)=>({year:D.from+i,value:index(country,D.from+i,base,metric),break:metric==='wage'&&country==='FI'&&D.from+i===2010}))}))}
 function growth(country,from,to,metric){if(from>=to)throw Error('Valitse kasvava aikaväli.');const v=index(country,to,from,metric);return v===null?null:v-100}
 function gap(peer,from,to,metric){
  if(peer==='FI'||!countries.includes(peer))throw Error('Valitse vertailumaa.');
  const a=growth('FI',from,to,metric),b=growth(peer,from,to,metric);return a===null||b===null?null:b-a;
 }
 function decomposition(peer,from,to){
  if(from>=to||peer==='FI'||!countries.includes(peer))throw Error('Virheellinen vertailu.');
  const log=(country,metric)=>100*Math.log(index(country,to,from,metric)/100);
  const component=metric=>log(peer,metric)-log('FI',metric);
  return {peer,from,to,output:component('output'),work:component('work'),productivity:component('productivity')};
 }
 const breakCrossed=(from,to)=>Math.min(from,to)<2010&&Math.max(from,to)>=2010;
 function sectorShares(country,year){
  const k=D.sectorYears.indexOf(year),row=D.sector[country]?.[k];if(!row||row.length!==11||!positive(row[0]))throw Error('Toimialavuosi ei ole aineistossa.');
  return D.sectors.map(([id,label],i)=>({id,label,share:row[i+1]/row[0]*100}));
 }
 function sectorChange(country,from,to){
  if(from>=to)throw Error('Valitse kasvava aikaväli.');
  const a=sectorShares(country,from),b=sectorShares(country,to);
  return a.map((x,i)=>({...x,end:b[i].share,change:b[i].share-x.share}));
 }
 return {D,countries,names,metrics,raw,index,series,growth,gap,decomposition,breakCrossed,sectorShares,sectorChange};
})();
