'use strict';
// Neljä analyyttista kykyä, ei laskennallista kokonaisindeksiä.
const ATLAS_CAPABILITIES=(()=>{
 const capabilities=[
 {id:'protect',title:'Suojaava kyky',question:'Kuinka hyvin toimeentulo, terveys ja palvelujen saavutettavuus turvataan?',color:'#507da1'},
 {id:'recover',title:'Palauttava kyky',question:'Kuinka nopeasti ja kattavasti työ, toimeentulo ja tuotanto palautuvat häiriöistä?',color:'#397c65'},
 {id:'renew',title:'Uudistava kyky',question:'Kuinka hyvin osaaminen, investoinnit ja tuotantorakenne uudistuvat?',color:'#9b743f'},
 {id:'fund',title:'Rahoittava kyky',question:'Riittävätkö taloudelliset voimavarat toimintakyvyn ylläpitoon ja uudistumiseen?',color:'#8263a5'}];
 const prefix='ttt-turso:eurostat.erkaantuminen.';
 const indicators={
 protect:[['ilc_li02.e14','Tuloturvan näkökulma; suhteellinen köyhyys ei mittaa kaikkia toimeentulon puutteita.'],['ilc_lvho07a.e16','Asumisen taloudellinen kuormitus.'],['hlth_silc_08.e12','Hoitoon pääsy; jonot eivät kata kaikkia hoidon esteitä.']],
 recover:[['lfsa_ergan.e1','Työllisyyden taso, ei itsessään toipumisnopeus.'],['une_ltu_a.e4','Pitkittynyt työttömyys voi kertoa palautumisen vaikeuksista.'],['__gdp','BKT asukasta kohden; talouden palautumisen osittainen mittari.']],
 renew:[['edat_lfse_03.e20','Nuorten aikuisten tutkintotaso; ei suoraan mittaa osaamisen hyödyntämistä.'],['rd_e_gerdtot.e6','T&K-panostus, ei innovaatioiden tulos.'],['nama_10_lp_ulc.e5','Työn tuottavuus, ei yksin osoita uuden työn syntymistä.']],
 fund:[['gov_10dd_edpt1.e24','Julkisen talouden vuotuinen rahoitusjäämä.'],['gov_10a_main.e25','Julkisten tulojen suhde tuotantoon; ei suoraan veronkantokyky.'],['__debt','Velkasuhde lähteen alkuperäisessä yksikössä; ei yksin mittaa rahoitustilaa.']]
 };
 for(const k of Object.keys(indicators))indicators[k]=indicators[k].map(([id,note])=>({id:id==='__gdp'?'muutos-skanneri:owid.finland.gdp-per-capita-maddison-project-database.v20261026':id==='__debt'?'ttt-turso:gmd.2026_09.gen_govdebt_gdp':prefix+id,note}));
 const directions={unknown:'Ei arvioitu',strengthen:'Mahdollisesti vahvistaa',weaken:'Mahdollisesti heikentää',mixed:'Kaksisuuntainen / ehdollinen'};
 const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
 const str=(v,max)=>{if(typeof v!=='string'||v.length>max)throw Error('Virheellinen tai liian pitkä tekstikenttä.');return v.trim()};
 function range(from,to){if(!Number.isInteger(from)||!Number.isInteger(to)||from<1850||to>2050||from>=to)throw Error('Valitse vuodet 1850–2050; alku ennen loppua.');return [from,to]}
 const blank=(from=2008,to=2025)=>({version:1,from,to,target:{kind:'',id:'',title:'',revision:''},effects:Object.fromEntries(capabilities.map(c=>[c.id,{direction:'unknown',reason:'',evidence:[]}]))});
 function validate(a){
  if(!a||a.version!==1)throw Error('Tuntematon kykyarvion versio.');range(a.from,a.to);
  const t=a.target;if(!t||!['desk','atlas'].includes(t.kind)||!id(t.id)||!str(t.title,200)||!str(t.revision,250))throw Error('Valitse arvioitava lähdemekanismi tai tutkimuspöydän kirjaus.');
  const effects={};for(const c of capabilities){const x=a.effects?.[c.id];if(!x||!Object.hasOwn(directions,x.direction)||!Array.isArray(x.evidence)||x.evidence.length>3)throw Error('Virheellinen kykyarvio.');
   const reason=str(x.reason,700);if(x.direction!=='unknown'&&!reason)throw Error('Perustele jokainen arvioitu kyky.');const evidence=x.evidence.map(e=>{if(!e||!id(e.id)||!str(e.revision,40)||!Number.isFinite(Date.parse(e.revision)))throw Error('Virheellinen havaintoviite.');return {id:e.id,revision:e.revision}});
   if(t.kind==='desk'&&evidence.some(e=>e.id===t.id))throw Error('Kohde ei voi olla oma havaintoviitteensä.');if(new Set(evidence.map(e=>e.id)).size!==evidence.length)throw Error('Sama havainto kahdesti samassa kyvyssä.');effects[c.id]={direction:x.direction,reason,evidence};
  }
  if(!Object.values(effects).some(x=>x.direction!=='unknown'))throw Error('Arvioi vähintään yksi kyky.');
  return {version:1,from:a.from,to:a.to,target:{kind:t.kind,id:t.id,title:t.title,revision:t.revision},effects};
 }
 function seriesWindow(s,from,to){
  range(from,to);const points=[];for(let i=0;i<s.values.length;i++){const year=s.start+i,value=s.values[i];if(year>=from&&year<=to&&typeof value==='number'&&Number.isFinite(value))points.push({year,value})}
  return {first:points[0]||null,last:points.at(-1)||null,points,available:points.length,missing:to-from+1-points.length,delta:points.length>1?points.at(-1).value-points[0].value:null};
 }
 function inspect(a,records,atlas){
  const map=new Map(records.map(r=>[r.id,r])),target=a.target.kind==='desk'?map.get(a.target.id):atlas.get(a.target.id),targetState=!target?'puuttuu':a.target.revision!==(a.target.kind==='desk'?target.updated:target.version)?'muuttunut':'saatavilla';
  const effects=capabilities.map(c=>{const x=a.effects[c.id],evidence=x.evidence.map(e=>{const r=map.get(e.id);return {...e,record:r||null,state:!r?'puuttuu':r.updated!==e.revision?'muuttunut':r.status==='lahde-tarkistettu'&&(r.source||r.url)?'itse tarkistettu':'tarkistettava'}});
   return {...c,...x,evidence};});
  const plus=effects.filter(x=>x.direction==='strengthen'),minus=effects.filter(x=>x.direction==='weaken');
  const tensions=plus.flatMap(p=>minus.map(m=>({from:p.id,to:m.id,description:p.title+' ↔ '+m.title})));
  return {a,target,targetState,effects,tensions};
 }
 function overview(records,atlas,from,to){
  range(from,to);const assessments=[],warnings=[];
  for(const r of records){if(r.capabilityAssessment===undefined)continue;try{const a=validate(JSON.parse(r.capabilityAssessment));if(a.from<=to&&a.to>=from)assessments.push({record:r,...inspect(a,records,atlas)})}catch(e){warnings.push({id:r.id,title:r.title,message:e.message})}}
  const counts=capabilities.map(c=>({id:c.id,...Object.fromEntries(Object.keys(directions).map(k=>[k,assessments.filter(a=>a.a.effects[c.id].direction===k).length]))}));
  const tensions=assessments.flatMap(a=>a.tensions.map(t=>({...t,assessment:a.record.id,title:a.a.target.title})));
  return {assessments,counts,tensions,warnings};
 }
 function report(a,records,atlas){a=validate(a);const v=inspect(a,records,atlas),refs=[...new Set([a.target.kind==='desk'?a.target.id:'',...v.effects.flatMap(e=>e.evidence.map(r=>r.id))].filter(Boolean))];
  const lines=['Neljän kyvyn käyttäjäarvio: '+a.target.title,'Kohde: '+a.target.kind+' · '+a.target.id+' · '+a.target.revision,'Rajaus '+a.from+'–'+a.to+' (ei tapahtuman ajoitus)','Kohteen tila: '+v.targetState,'Arvio on tarkistettava tulkinta, ei mitattu vaikutus tai kausaalitodiste.'];
  for(const x of v.effects){lines.push('',x.title+': '+directions[x.direction],x.reason||'Ei perustelua');for(const e of x.evidence)lines.push('Viite: '+(e.record?.title||'Puuttuva kirjaus')+' ['+e.id+'] · '+e.state+' · '+e.revision);if(!x.evidence.length)lines.push('Ei liitettyä havaintoa.')}
  lines.push('','Mahdolliset jännitteet: '+(v.tensions.map(t=>t.description).join('; ')||'Ei kirjattua vastakkaissuuntaista arviota.'));
  return {text:lines.join('\n'),refs};
 }
 return {capabilities,indicators,directions,blank,range,validate,seriesWindow,inspect,overview,report};
})();
if(typeof module!=='undefined')module.exports=ATLAS_CAPABILITIES;
