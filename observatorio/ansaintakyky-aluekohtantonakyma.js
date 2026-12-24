'use strict';
const ATLAS_EARNINGS_REGION_VIEW=(()=>{
 const M=ATLAS_EARNINGS_REGION,$=id=>document.getElementById('region66-'+id),ok=Number.isFinite,fmt=(v,n=1)=>ok(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:n}).format(v):'–';
 const el=(tag,txt,parent,cls)=>{const a=document.createElement(tag);if(txt!==null)a.textContent=txt;if(cls)a.className=cls;if(parent)parent.append(a);return a},row=(t,vals)=>{const tr=el('tr',null,t);vals.forEach(v=>el('td',v,tr));},card=(target,title,value,note)=>{const a=el('article',null,target,'box');el('h4',title,a);el('strong',value,a);el('p',note,a,'muted');};
 let state=null,cacheKey='',cached=null;
 function option(id,v,label){const a=el('option',label,$(id));a.value=String(v);}
 for(let y=1990;y<=2025;y++){option('base',y,y);option('year',y,y);}
 for(const a of M.municipalities){option('area',a,M.areas[a]);option('peer',a,M.areas[a]);}
 option('scenario-area','SSS','Manner-Suomi');for(const a of [...M.regions,...M.municipalities])option('scenario-area',a,M.areas[a]);
 $('base').value='1990';$('year').value='2024';$('area').value='KU853';$('peer').value='KU320';$('scenario-area').value='KU853';$('threshold').value='70';$('sort').value='popChange';
 function setDefaults(){for(const [k,v] of Object.entries(M.defaults))$(k).value=String(v)}
 setDefaults();
 const h=M.historical();for(const y of [1850,1900,1950,2025])card($('history'),String(y),fmt(h[y-1850].pop,0)+' as.','Koko maan väkiluku');card($('history'),'2045',fmt(M.forecast(2045),0)+' as.','Tilastokeskuksen vuoden 2024 ennuste, koko maa');
 const urban=M.urban(2025);card($('history'),'2025 kaupunkialue',fmt(100*urban.KS/urban.SSS,1)+' %','Kaupunki-maaseutu-luokitus; tuntematon mukana nimittäjässä');
 const sourceNames={population:'Väestö ja pinta-ala',history:'Pitkä väkiluku',migration:'Väestönmuutokset',jobs:'Työpaikat',employed:'Työlliset',prices:'Vanhojen osakeasuntojen kaupat',roads:'Maantiepituus ja suorite',gva:'Aluetilinpito: arvonlisä',investment:'Aluetilinpito: investoinnit',buildings:'Rakennusten kerrosala',urban:'Kaupunki-maaseutu',forecast:'Väestöennuste 2024'};
 for(const [k,t] of Object.entries(M.D)){const li=el('li',null,$('sources'));const a=el('a',sourceNames[k]+' – '+t.url.split('/').at(-1),li);a.href=t.url;el('span',' · päivitys '+(t.updated??'–').slice(0,10),li);}
 function render(){
  try{
   const base=Number($('base').value),y=Number($('year').value),threshold=Number($('threshold').value),area=$('area').value,peer=$('peer').value,sarea=$('scenario-area').value,sort=$('sort').value,p=Object.fromEntries(Object.keys(M.defaults).map(k=>[k,$(k).value===''?NaN:Number($(k).value)]));
   if(base>y||threshold<1||threshold>100||!ok(threshold))throw Error('Valitse alkuvuotta myöhempi tai sama loppuvuosi sekä väestöosuus 1–100 %.');
   const key=[base,y,threshold].join('/');
   if(key!==cacheKey){
    const municipalities=M.municipalities.map(a=>M.municipal(a,y,base)),regions=['SSS',...M.regions].map(a=>M.regional(a,y)),trends=Array.from({length:36},(_,i)=>({concentration:M.concentration(1990+i,threshold),mismatch:M.mismatch(1990+i)}));
    cached={municipalities,regions,trends};cacheKey=key;
   }
   const {municipalities,regions,trends}=cached,a=municipalities.find(x=>x.a===area),b=municipalities.find(x=>x.a===peer),s=M.scenario(sarea,p),start=trends[base-1990],end=trends[y-1990];
   if(!a||!b)throw Error('Valitse kunta.');
   for(const id of ['cards','chart','trends','compare','municipalities','regions','scenario','path'])$(id).replaceChildren();
   card($('cards'),'Maapinta-ala '+base,fmt(start.concentration.landShare,2)+' %','Tiheimmät '+fmt(start.concentration.selected?.length,0)+' kuntaa');
   card($('cards'),'Maapinta-ala '+y,fmt(end.concentration.landShare,2)+' %','Tiheimmät '+fmt(end.concentration.selected?.length,0)+' kuntaa');
   card($('cards'),'Jakaumaero '+y,fmt(end.mismatch.index,2)+(end.mismatch.available?' %-yks.':''),'Työpaikka- ja väestöjakauma');
   for(const t of [start,end]){const q=t.concentration,tr=el('div',null,$('chart'),'bar-row');el('span',String(q.y),tr);const track=el('div',null,tr,'stack'),bar=el('div',null,track);bar.style.width=(q.landShare??0)+'%';bar.style.background='#286d78';el('span',fmt(q.landShare,2)+' %',tr);}
   for(const t of trends){const q=t.concentration;row($('trends'),[q.y,fmt(q.selected?.length,0),fmt(q.popShare,2),fmt(q.landShare,2),fmt(t.mismatch.index,2)]);}
   $('area-label').textContent=a.label;$('peer-label').textContent=b.label;
   const metrics=[['Väestö',q=>q.pop,0],['Väestön muutos %',q=>q.popChange,1],['Väestöntiheys as./km²',q=>q.density,2],['Asuinalueella syntyneitä %',q=>q.rooted,1],['Luonnollinen väestönlisäys',q=>q.c.natural,0],['Kuntien välinen nettomuutto',q=>q.c.domestic,0],['Nettomaahanmuutto',q=>q.c.international,0],['Väkiluvun korjaus',q=>q.c.correction,0],['Havaittu väkiluvun muutos',q=>q.c.observed,0],['Täsmäytysero',q=>q.c.residual,0],['Työlliset asuinpaikan mukaan',q=>q.employed,0],['Työpaikat sijainnin mukaan',q=>q.jobs,0],['Työpaikkaomavaraisuus %',q=>q.selfSuff,1],['Työpaikat miinus työlliset',q=>q.netJobs,0],['Vanhojen osakeasuntojen €/m²',q=>q.price,0],['Kauppoja',q=>q.sales,0],['Asuntoja (2025)',q=>q.housing2025.total,0],['Ei vakinaisesti asuttuja (2025)',q=>q.housing2025.non,0],['Ei vakinaisesti asuttuja % (2025)',q=>q.housing2025.nonShare,2],['Maanteitä km',q=>q.km,0],['Maantie km / 1000 as.',q=>q.kmPer1000,2],['Liikennesuorite autokm/km/v',q=>q.trafficPerKm,0]];
   for(const [name,fn,n] of metrics)row($('compare'),[name,fmt(fn(a),n),fmt(fn(b),n)]);
   const sortval=q=>sort==='nonShare'?q.housing2025.nonShare:q[sort];
   for(const q of [...municipalities].sort((a,b)=>(sortval(b)??-Infinity)-(sortval(a)??-Infinity)))row($('municipalities'),[q.label,fmt(q.pop,0),fmt(q.popChange),fmt(q.jobs,0),fmt(q.selfSuff),fmt(q.price,0),fmt(q.sales,0),fmt(q.housing2025.nonShare,2),fmt(q.kmPer1000,2)]);
   const national=regions[0];for(const q of regions)row($('regions'),[q.label,fmt(q.pop/national.pop*100,2),fmt(ok(q.gva)&&national.gva>0?q.gva/national.gva*100:null,2),fmt(q.gvaPerPerson,0),fmt(q.investPerPerson,0),fmt(q.investHousing),fmt(q.investOtherStructures),fmt(q.floorPerPerson),fmt(q.kmPer1000,2)]);
   if(s.available){card($('scenario'),'2025 vuosikustannus',fmt(s.base.annual/1e6,2)+' milj. €',fmt(s.base.perPerson,0)+' €/as./v');card($('scenario'),'2050 vuosikustannus',fmt(s.final.annual/1e6,2)+' milj. €',fmt(s.final.perPerson,0)+' €/as./v');card($('scenario'),'Muutos asukasta kohden',fmt(s.deltaPerPerson,0)+' €/v',fmt(s.final.people,0)+' asukasta 2050');
    for(const q of s.rows)row($('path'),[q.y,fmt(q.people,0),fmt(q.network,2),fmt(q.annual/1e6,2),fmt(q.perPerson,0)]);
   }
   $('scenario-note').textContent=s.available?'Valittu alue: '+(sarea==='SSS'?'Manner-Suomi':M.areas[sarea])+'. Oletuslaskelma, ei todellinen menotieto.':'Alueen maantiedot puuttuvat (esim. Ahvenanmaa).';
   state={parameters:{base,y,threshold,area,peer,sort,sarea,...p},sources:Object.fromEntries(Object.entries(M.D).map(([k,t])=>[k,{url:t.url,query:t.query,updated:t.updated}])),history:h,urban2025:urban,forecast2045:M.forecast(2045),selected:[a,b],municipalities,regions,trends,scenario:s};
   $('status').textContent='Valmis · 308 kuntaa ja 19 maakuntaa. Viiva = tieto puuttuu tai ei sovellu.';
  }catch(e){state=null;for(const id of ['cards','chart','trends','compare','municipalities','regions','scenario','path'])$(id).replaceChildren();$('scenario-note').textContent='';$('status').textContent=e.message;}
 }
 for(const id of ['base','year','area','peer','sort','scenario-area'])$(id).onchange=render;
 for(const id of ['threshold',...Object.keys(M.defaults)])$(id).oninput=render;
 $('reset').onclick=()=>{setDefaults();render();};render();
 return {exportData:()=>{if(!state)throw Error('Korjaa vaiheen 66 valinnat.');return state;}};
})();
