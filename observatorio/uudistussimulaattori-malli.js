'use strict';
// Havainnollistava määrä- ja kassavirtalaskenta. Ei empiirisesti estimoituja vaikutuskertoimia.
const ATLAS_REFORMS=(()=>{
 const F=typeof ATLAS_FEEDBACK==='undefined'?require('./palautekytkennat-malli.js'):ATLAS_FEEDBACK;
 const fields=[
 ['target','Kohdeyksiköitä yhteensä','yks.',0,10000000,1,'scope'],
 ['coverage','Tavoiteltu kattavuus','%',0,100,1,'scope'],
 ['ramp','Käyttöönoton kesto','v',1,25,1,'scope'],
 ['lag','Hyötyjen viive','v',0,25,1,'scope'],
 ['success','Hyötyjen toteutumisaste','%',0,100,1,'scope'],
 ['need','Vältettyjä ratkaisemattomia avuntarpeita','kpl / hyötyvä yksikkövuosi',-10000,10000,.1,'effect'],
 ['recovery','Toimintaan palautuvia tunteja','h / hyötyvä yksikkövuosi',-8760,8760,1,'effect'],
 ['renewal','Uuteen toimintaan käytettäviä tunteja','h / hyötyvä yksikkövuosi',-8760,8760,1,'effect'],
 ['staff','Ammattilaistyön vapautuvia tunteja','h / hyötyvä yksikkövuosi',-8760,8760,1,'effect'],
 ['shift','Läheisille tai muille siirtyvää lisätyötä','h / tavoitettu yksikkövuosi',-8760,8760,1,'effect'],
 ['setup','Kertaluonteinen käynnistyskustannus','€',0,10000000000,1,'finance'],
 ['running','Vuotuinen lisäkustannus','€ / tavoitettu yksikkövuosi',0,10000000,1,'finance'],
 ['avoided','Mahdollisesti vältettävä julkinen meno','€ / hyötyvä yksikkövuosi',0,10000000,1,'finance'],
 ['cash','Vältettävän menon kassaan realisoituva osuus','%',0,100,1,'finance']
 ].map(([id,label,unit,min,max,step,group])=>({id,label,unit,min,max,step,group}));
 const base={target:100,coverage:50,ramp:3,lag:1,success:60,need:1,recovery:20,renewal:5,staff:10,shift:2,setup:10000,running:300,avoided:1000,cash:25};
 const profiles=[
 {id:'baseline',title:'Vertailu: ei uutta toimenpidettä',unit:'henkilö',description:'Lisävaikutusten nollavertailu. Ei tarkoita, että yhteiskunta ilman uudistusta pysyisi muuttumattomana.',links:[],risk:'Vertailun ulkopuolelle jäävät kaikki muu kehitys ja nykyiset menot.',example:Object.fromEntries(fields.map(f=>[f.id,f.id==='ramp'?1:0]))},
 {id:'yhteisokortteli',title:'Yhteisökortteli ja hoivan työnjako',unit:'asukas',description:'Yhdistä asuminen, arkiapu, yhteiset tilat ja ammatillinen hoito. Tutki avun tarpeen ehkäisyä ja työnjakoa.',links:[['hoiva',3],['ennaltaehkaisy',2]],risk:'Hoivan siirtyminen läheisille, esteettömyys, asukasvalikoituminen ja investointikustannukset on huomioitava.',example:{...base}},
 {id:'resurssipoolit',title:'Käyttämättömien voimavarojen resurssipoolit',unit:'osallistuja',description:'Yhteiskäyttöiset tilat, välineet ja osaaminen. Tutki uuden kapasiteetin käyttöä ilman automaattista oletusta rahasäästöstä.',links:[['osaaminen',2],['alue',1]],risk:'Koordinointi, ylläpito, saavutettavuus ja käytön vaihtoehtoiskustannus; vapautuva työaika ei välttämättä muutu rahaksi.',example:{...base,need:0.5,recovery:10,renewal:30,staff:5,shift:3,setup:5000,running:150,avoided:400,cash:20}},
 {id:'tyon-organisointi',title:'Työn organisoinnin uudistaminen',unit:'osallistuja',description:'Sopivan työn muotoilu ja työpanoksen yhdistäminen tehtäviin, joissa osaamista voidaan käyttää.',links:[['tyottomyys',4],['osaaminen',3]],risk:'Työllistyminen edellyttää todellista kysyntää; syrjäytysvaikutukset, työehdot ja työpanoksen pysyvyys on huomioitava.',example:{...base,need:0.5,recovery:40,renewal:25,staff:0,shift:0,setup:8000,running:500,avoided:800,cash:30}},
 {id:'ennaltaehkaisy',title:'Ennaltaehkäisevän toiminnan vahvistaminen',unit:'osallistuja',description:'Oikea-aikainen tuki, jonka tarkoitus on vähentää korjaavan avun todellista tarvetta, ei vain palvelun käyttöä.',links:[['ennaltaehkaisy',0],['ennaltaehkaisy',3]],risk:'Avun tarpeen ja käytön ero, vaikutusviiveet, saavutettavuus ja kiireellisen hoidon syrjäytyminen.',example:{...base,lag:2,need:2,recovery:15,renewal:0,staff:15,shift:1,setup:7000,running:350,avoided:1200,cash:20}},
 {id:'uusi-tuotanto',title:'Uuden tuotannon ja työpaikkojen synty',unit:'osallistuja',description:'Uusi tuotanto, osaamisen hyödyntäminen ja työmahdollisuudet. Tarkastellaan tuotannon ja työn välittymistä toimintavaraksi.',links:[['velka',1],['osaaminen',2]],risk:'Työpaikkojen nettolisäys, tuottavuushyötyjen jakautuminen, markkinakysyntä ja investointien rahoitus eivät ole automaattisia.',example:{...base,ramp:4,lag:2,need:0,recovery:30,renewal:50,staff:0,shift:0,setup:25000,running:800,avoided:300,cash:20}}
 ];
 const keys=['reached','benefiting','need','recovery','renewal','staff','shift','setup','running','avoided','cash','noncash','net'];
 const outputs=[
 {key:'need',title:'Suojaava kyky',label:'Vältettyjä ratkaisemattomia avuntarpeita',unit:'kpl',color:'#507da1'},
 {key:'recovery',title:'Palauttava kyky',label:'Toimintaan palautuvia tunteja',unit:'h',color:'#397c65'},
 {key:'renewal',title:'Uudistava kyky',label:'Uuteen toimintaan käytettäviä tunteja',unit:'h',color:'#9b743f'},
 {key:'net',title:'Rahoittava kyky',label:'Julkinen nettokassavaikutus (säästö − kustannus)',unit:'€',color:'#8263a5'}
 ];
 function profile(id){return profiles.find(p=>p.id===id)||profiles[0]}
 function scenario(id){const p=profile(id);return {profile:p.id,assumptions:{...p.example},basis:'illustrative'}}
 function years(from,to){if(!Number.isInteger(from)||!Number.isInteger(to)||from<2026||to>2050||from>=to)throw Error('Valitse vuodet 2026–2050; alku ennen loppua.');return [from,to]}
 function validate(raw){if(!raw||!profiles.some(p=>p.id===raw.profile)||!['illustrative','edited'].includes(raw.basis))throw Error('Virheellinen skenaario.');
  const assumptions={};for(const f of fields){const n=raw.assumptions?.[f.id];if(typeof n!=='number'||!Number.isFinite(n)||n<f.min||n>f.max||(f.step===1&&!Number.isInteger(n)))throw Error('Tarkista oletus: '+f.label);assumptions[f.id]=n}
  if(raw.profile==='baseline'&&fields.some(f=>assumptions[f.id]!==profile('baseline').example[f.id]))throw Error('Nollavertailun oletuksia ei muuteta; valitse uudistus.');return {profile:raw.profile,basis:raw.basis,assumptions}
 }
 function calculate(raw,from,to){years(from,to);const s=validate(raw),a=s.assumptions,rows=[],totals=Object.fromEntries(keys.map(k=>[k,0]));let cumulativeNet=0;
  const coverage=a.target*a.coverage/100,at=t=>t<0?0:coverage*Math.min(1,(t+1)/a.ramp);
  for(let year=from;year<=to;year++){const t=year-from,reached=at(t),benefiting=at(t-a.lag)*a.success/100,setup=t===0?a.setup:0,running=reached*a.running,avoided=benefiting*a.avoided,cash=avoided*a.cash/100,noncash=avoided-cash,net=cash-setup-running;
   const r={year,reached,benefiting,need:benefiting*a.need,recovery:benefiting*a.recovery,renewal:benefiting*a.renewal,staff:benefiting*a.staff,shift:reached*a.shift,setup,running,avoided,cash,noncash,net};for(const k of keys)totals[k]+=r[k];cumulativeNet+=net;rows.push({...r,cumulativeNet})
  }
  return {scenario:s,from,to,rows,totals}
 }
 function sensitivity(raw,from,to){const s=validate(raw),rate=s.assumptions.success;
  return [-20,0,20].map(change=>{const success=s.profile==='baseline'?0:Math.min(100,Math.max(0,rate+change));return {success,totals:calculate({...s,assumptions:{...s.assumptions,success}},from,to).totals}})
 }
 function links(p){return p.links.map(([id,n])=>{const loop=F.loops.find(l=>l.id===id);if(!loop||!loop.edges[n])throw Error('Palautekytkentä puuttuu: '+id);return {loop,edge:loop.edges[n]}})}
 function context(p){const a=links(p);return {neon:[...new Set(a.flatMap(x=>x.loop.neon))],metrics:[...new Set(a.flatMap(x=>x.loop.metrics))]}}
 function exportData(a,b,from,to,sourceInfo={}){return {format:'TTT-uudistussimulaattori',version:1,method:'Lineaarinen käyttöönotto, viivästetty hyötyvuosikertymä, ei diskonttausta; käyttäjän oletukset tai havainnollistavat esimerkit, ei ennuste.',from,to,sourceInfo,scenarios:[calculate(a,from,to),calculate(b,from,to)],sensitivity:[sensitivity(a,from,to),sensitivity(b,from,to)]}}
 function report(a,b,from,to,note,sourceInfo){if(typeof note!=='string'||!note.trim()||note.length>2000)throw Error('Kirjaa perustelu (1–2000 merkkiä).');const out=exportData(a,b,from,to,sourceInfo);return ['Uudistusten laskennallinen skenaariovertailu '+from+'–'+to,'Ei ennuste. Ei empiirisesti estimoituja kertoimia. Kaikki oletukset tarkistettava. Vertailu ei ole suositus.',...out.scenarios.flatMap((s,i)=>['','Vaihtoehto '+(i?'B':'A')+': '+profile(s.scenario.profile).title,'Kohdeyksikkö: '+profile(s.scenario.profile).unit,'Oletukset: '+JSON.stringify(s.scenario.assumptions),'Kertymät: '+JSON.stringify(s.totals),'Lähdekonteksti: '+JSON.stringify(context(profile(s.scenario.profile))),'Herkkyys (toteutumisaste ±20 prosenttiyksikköä): '+JSON.stringify(out.sensitivity[i].map(x=>({success:x.success,net:x.totals.net})))]),'','Lähdeversiot (konteksti, ei vaikutuskerroin): '+JSON.stringify(sourceInfo),'Oma perustelu: '+note.trim()].join('\n')}
 return {fields,profiles,outputs,keys,profile,scenario,years,validate,calculate,sensitivity,links,context,exportData,report}
})();
if(typeof module!=='undefined')module.exports=ATLAS_REFORMS;
