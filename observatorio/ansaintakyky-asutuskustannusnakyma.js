'use strict';
const ATLAS_EARNINGS_SETTLEMENT_VIEW=(()=>{
 const M=ATLAS_EARNINGS_SETTLEMENT,$=id=>document.getElementById('settle67-'+id),ok=Number.isFinite,fmt=(v,n=1)=>ok(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:n}).format(v):'–',scale=(x,k)=>ok(x)?x*k:null,el=(tag,txt,parent,cls)=>{const a=document.createElement(tag);if(txt!==null)a.textContent=txt;if(cls)a.className=cls;if(parent)parent.append(a);return a},row=(t,vals)=>{const tr=el('tr',null,t);vals.forEach(v=>el('td',v,tr));},card=(target,title,value,note)=>{const a=el('article',null,target,'box');el('h4',title,a);el('strong',value,a);el('p',note,a,'muted');};
 let state=null;
 for(const y of M.years){const a=el('option',String(y),$('year'));a.value=String(y);}
 $('year').value='2024';$('peer').value='SE';$('unit').value='gdpShare';
 function defaults(){for(const [k,v] of Object.entries(M.defaults))$(k).value=String(v);}
 defaults();
 const names={population:'Väestö 1.1.',area:'Maapinta-ala',density:'Väestöntiheys',typologyPopulation:'Aluetyyppien väestö',typologyArea:'Aluetyyppien maapinta-ala',road:'Tieverkon pituus ilman moottoriteitä',motorway:'Moottoritiet',cofog:'Julkiset menot tehtävittäin',gdp:'BKT ja ostovoimapariteetti',beds:'Sairaalavuoteet',unmet:'Tyydyttämätön terveyspalvelujen tarve'};
 function source(title,url,note){const l=el('li',null,$('sources'));const a=el('a',title,l);a.href=url;if(note)el('span',' · '+note,l);}
 for(const [k,d] of Object.entries(M.D))source(names[k]+' – '+d.dataset,'https://ec.europa.eu/eurostat/databrowser/view/'+d.dataset+'/default/table?lang=en',d.updated);
 source('Eurostat: road_if metatiedot','https://ec.europa.eu/eurostat/cache/metadata/en/road_if_esms.htm');source('ERF 2025: kunnossapitomenot 2017–2023 (ITF)',M.maintenanceSource);source('OECD/ITF: Suomen kunnossapito 2024',M.maintenanceFI2024);
 const trends=M.years.map(y=>({y,rows:M.countries.map(c=>M.territory(c,y))}));
 for(const t of trends)row($('trends'),[t.y,...t.rows.map(r=>fmt(r.n.density)),...t.rows.map(r=>fmt(r.rural.popShare,2))]);
 const maintenance=Array.from({length:8},(_,i)=>({y:2017+i,rows:M.countries.map(c=>M.maintenance(c,2017+i))}));
 for(const t of maintenance)row($('maintenance'),[t.y,...t.rows.map(r=>fmt(r.amount,0))]);
 function render(){
  try{
   const y=Number($('year').value),peer=$('peer').value,unit=$('unit').value,p=Object.fromEntries(Object.keys(M.defaults).map(k=>[k,$(k).value===''?NaN:Number($(k).value)]));
   if(!M.years.includes(y)||!['SE','DK','NO'].includes(peer)||!['gdpShare','perPerson','ppsPerPerson','eurMillion'].includes(unit))throw Error('Virheellinen vertailuvalinta.');
   const territories=M.countries.map(c=>M.territory(c,y)),roads=M.countries.map(c=>M.roads(c,y)),fiscal=M.countries.map(c=>M.fiscal(c,y)),services=M.countries.map(c=>M.services(c,y)),scenarios=M.countries.map(c=>M.scenario(c,2024,p)),counter=M.counterfactual(peer,2024,p);
   for(const id of ['cards','territory','bars','type-detail','roads','fiscal','services','scenario-cards','scenario','path'])$(id).replaceChildren();
   const fi=territories[0],ref=territories.find(q=>q.c===peer);
   card($('cards'),'Suomen maaseutualueet',fmt(fi.rural.popShare,1)+' % väestöstä',fmt(fi.rural.landShare,1)+' % maapinta-alasta');
   card($('cards'),M.label[peer]+' – maaseutualueet',fmt(ref.rural.popShare,1)+' % väestöstä',fmt(ref.rural.landShare,1)+' % maapinta-alasta');
   card($('cards'),'Suomen asutus maaseutualueilla',fmt(fi.rural.density,2)+' as./km²','Vertailumaa '+fmt(ref.rural.density,2)+' as./km²');
   for(const t of territories){row($('territory'),[M.label[t.c],fmt(t.n.pop,0),fmt(t.n.area,0),fmt(t.n.density),...t.rows.map(x=>fmt(x.popShare,2)),fmt(t.rural.landShare,2),fmt(t.rural.density,2)]);
    const tr=el('div',null,$('bars'),'bar-row');el('span',M.label[t.c],tr);const track=el('div',null,tr,'stack');for(const [i,x] of t.rows.entries()){if(ok(x.popShare)){const b=el('div',null,track);b.style.width=x.popShare+'%';b.style.background=['#286d78','#a7b5ae','#a77c40'][i];b.title=M.label[x.t]+' '+fmt(x.popShare,1)+' %';}}el('span',fmt(t.rural.popShare,1)+' % maaseutu',tr);
    for(const x of t.rows)row($('type-detail'),[M.label[t.c],M.label[x.t],fmt(x.pop,0),fmt(x.area,0),fmt(x.density,2),Object.values(x.flags).filter(Boolean).join(', ')||'–']);
   }
   $('residual').textContent='Kansallinen rivi − kolmen aluetyypin summa: '+territories.map(t=>M.label[t.c]+': väestö '+fmt(t.popResidual,0)+', maa-ala '+fmt(t.areaResidual,0)+' km²').join(' · ');
   for(const q of roads)row($('roads'),[M.label[q.c],fmt(q.state,0),fmt(q.provincial,0),fmt(q.communal,0),fmt(q.motorway,0),fmt(q.nonMotorway,0),fmt(q.total,0),fmt(q.per1000,2),fmt(q.partsResidual,0)]);
   $('fi-road').textContent='Vaihe 66 · Manner-Suomen maantiet '+y+': '+fmt(roads[0].fiMainland,0)+' km (ei katuja, yksityisteitä eikä Ahvenanmaata).';
   for(const f of M.functions)row($('fiscal'),[M.fnLabel[f],...fiscal.map(q=>fmt(q.q[f][unit],unit==='gdpShare'?2:0))]);
   for(const q of services)row($('services'),[M.label[q.c],fmt(q.bedsPer100k),fmt(q.unmetDistance),fmt(q.unmetCost),fmt(q.unmetWait),fmt(q.unmetCombined),[q.flags.beds.flag,q.flags.per.flag,...Object.values(q.flags.unmet).map(x=>x.flag)].filter(Boolean).join(', ')||'–']);
   const s=scenarios[0],sr=scenarios.find(q=>q.c===peer);
   for(const q of scenarios)row($('scenario'),[M.label[q.c],fmt(q.weightedKm,2),fmt(q.base?.km,0),fmt(q.base?.perPerson,0),fmt(q.final?.perPerson,0),fmt(scale(q.final?.annual,1e-6),2),fmt(scale(q.final?.pv,1e-9),2)]);
   card($('scenario-cards'),'Yhteinen oletuskustannus',fmt(s.annualEquivalent,0)+' €/km/v','Ylläpito + tasainen uusimisvaraus');
   card($('scenario-cards'),'Suomi 2050',fmt(s.final?.perPerson,0)+' €/as./v','Mallinnettu vuosirasitus, ei havainto');
   card($('scenario-cards'),'Suomen mallinnettu rakenne-ero',fmt(counter.perPersonDifference,0)+' €/as./v','2050 suhteessa '+M.label[peer]+'n aluetyyppijakaumaan');
   $('counter').textContent=counter.available?'Suomen oma aluetyyppijakauma miinus '+M.label[peer]+'n jakauma samalla Suomen väkiluvulla: vuoden 2050 vuositaso '+fmt(counter.finalDifference/1e6,2)+' milj. €, 2025–2050 diskontattu erotus '+fmt(counter.pvDifference/1e9,2)+' mrd. €. Pelkkä oletusmallin koostumusvaikutus.':'Aluetyyppien väestötiedot puuttuvat, vertailua ei lasketa.';
   if(s.available&&sr.available)for(const [i,x] of s.rows.entries())row($('path'),[x.y,fmt(x.pop,0),fmt(x.km,0),fmt(x.maintenance/1e6,2),fmt(x.renewalReserve/1e6,2),fmt(x.perPerson,0),fmt(sr.rows[i].perPerson,0)]);
   state={parameters:{year:y,peer,unit,scenarioBase:2024,...p},sources:Object.fromEntries(Object.entries(M.D).map(([k,t])=>[k,{dataset:t.dataset,url:t.url,updated:t.updated}])),territories,roads,fiscal,services,maintenance,trends,scenarios,counter};
   $('status').textContent='Valmis · 4 maata, havainto- ja skenaariotiedot erillään.';
  }catch(e){state=null;for(const id of ['cards','territory','bars','type-detail','roads','fiscal','services','scenario-cards','scenario','path'])$(id).replaceChildren();$('status').textContent=e.message;$('counter').textContent='';}
 }
 for(const id of ['year','peer','unit'])$(id).onchange=render;for(const k of Object.keys(M.defaults))$(k).oninput=render;
 $('reset').onclick=()=>{defaults();render();};render();
 return {exportData:()=>{if(!state)throw Error('Korjaa vaiheen 67 valinnat.');return state;}};
})();
