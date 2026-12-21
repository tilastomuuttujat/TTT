'use strict';
// Versionoitu paikallinen tutkimuspöytä. Ei lähetä kirjauksia verkkoon.
const ATLAS_DESK = (() => {
 const VERSION=5,KEY='ttt.observatorio.tutkimuspoyta.v1',MAX=2000;
 const TYPES=[['tilasto','Tilastohavainto'],['historia','Historiallinen tapahtuma'],['mekanismi','Mahdollinen mekanismi'],['naytto','Tutkimusnäyttö'],['vastanaytto','Vastanäyttö'],['hypoteesi','Hypoteesi'],['paatelma','Päätelmä'],['skenaario','Skenaario / oletus']];
 const STATUSES=[['tarkistettava','Tarkistettava'],['kirjattu','Kirjattu'],['lahde-tarkistettu','Lähde tarkistettu itse']];
 const REL_TYPES=[['tukee','Tukee'],['haastaa','Haastaa'],['mahdollinen-vaikutus','Mahdollinen vaikutus'],['ajallinen','Ajallinen yhteys'],['tarkentaa','Tarkentaa'],['liittyy','Liittyy']];
 const REL_STATUS=[['ehdotettu','Ehdotettu'],['tarkistettava','Tarkistettava'],['lahde-tarkistettu','Lähde tarkistettu itse']];
 const entries=[...ATLAS_VOCABULARY.concepts,...ATLAS_VOCABULARY.metrics,...ATLAS_VOCABULARY.themes];
 const module=id=>ATLAS_MODULES.find(m=>m.id===id);
 const label=(rows,id)=>rows.find(r=>r[0]===id)?.[1]||id;
 const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 const safeUrl=v=>{if(!v)return '';try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
 const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
 const date=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():'';
 function contextValue(v){if(!v||typeof v!=='object')throw Error('Tutkimuskonteksti puuttuu.');const n=ATLAS_CONTEXT.normalize(v);if(['theme','from','to','region','peers'].some(k=>n[k]!==v[k]))throw Error('Virheellinen tutkimuskonteksti.');return n}
 function validateRelation(raw,owner){
  if(!raw||!validId(raw.id)||!validId(raw.target)||raw.target===owner)throw Error('Suhteen tunniste tai kohde on virheellinen.');
  if(!REL_TYPES.some(x=>x[0]===raw.type)||!REL_STATUS.some(x=>x[0]===raw.status))throw Error('Virheellinen suhdetyyppi tai tarkistustila.');
  for(const [k,n] of Object.entries({reason:4000,source:1500,url:2000})){if(raw[k]!==undefined&&(typeof raw[k]!=='string'||raw[k].length>n))throw Error('Virheellinen tai liian pitkä suhteen kenttä: '+k);}
  const reason=clean(raw.reason,4000),source=clean(raw.source,1500),url=safeUrl(clean(raw.url,2000));
  if(!reason)throw Error('Kirjaa suhteelle perustelu.');if(raw.url&&!url)throw Error('Lähdelinkin on oltava http- tai https-osoite.');
  if(raw.status==='lahde-tarkistettu'&&!source&&!url)throw Error('Lisää lähde ennen tarkistetuksi merkitsemistä.');
  const created=date(raw.created),updated=date(raw.updated);if(!created||!updated)throw Error('Suhteen kirjauspäivä ei kelpaa.');
  return {id:raw.id,target:raw.target,type:raw.type,status:raw.status,reason,source,url,created,updated};
 }
 function validate(raw){
  if(!raw||typeof raw!=='object'||!validId(raw.id))throw Error('Kirjauksen tunniste puuttuu tai on virheellinen.');
  for(const [k,n] of Object.entries({title:200,body:12000,source:1500,url:2000,limits:4000,moduleId:300,pathId:100,stepId:100,term:150})){if(raw[k]!==undefined&&(typeof raw[k]!=='string'||raw[k].length>n))throw Error('Virheellinen tai liian pitkä kenttä: '+k);}
  const title=clean(raw.title,200),body=clean(raw.body,12000),source=clean(raw.source,1500),url=safeUrl(clean(raw.url,2000)),limits=clean(raw.limits,4000);
  if(!title||!body)throw Error('Otsikko ja sisältö ovat pakollisia.');
  if(raw.url&&!url)throw Error('Lähdelinkin on oltava http- tai https-osoite.');
  if(!TYPES.some(x=>x[0]===raw.type)||!STATUSES.some(x=>x[0]===raw.status))throw Error('Kirjaustyyppi tai tarkistustila on virheellinen.');
  if(raw.status==='lahde-tarkistettu'&&!source&&!url)throw Error('Lisää lähde ennen kuin merkitset sen tarkistetuksi.');
  const context=contextValue(raw.context), effective=contextValue(raw.effective||raw.context);
  const moduleId=clean(raw.moduleId,300),pathId=clean(raw.pathId,100),stepId=clean(raw.stepId,100),term=clean(raw.term,150);
  const created=date(raw.created),updated=date(raw.updated);
  if(!created||!updated)throw Error('Kirjauspäivä puuttuu tai on virheellinen.');
  if(raw.refs!==undefined&&(!Array.isArray(raw.refs)||raw.refs.length>MAX||raw.refs.some(id=>!validId(id))))throw Error('Viittaukset eivät ole luettelo.');
  const refs=[...new Set((raw.refs||[]).filter(validId))].filter(id=>id!==raw.id).slice(0,MAX);
  if(raw.relations!==undefined&&(!Array.isArray(raw.relations)||raw.relations.length>MAX))throw Error('Virheellinen suhdeluettelo.');
  const relations=(raw.relations||[]).map(r=>validateRelation(r,raw.id));if(new Set(relations.map(r=>r.id)).size!==relations.length)throw Error('Suhdetunniste esiintyy kahdesti samassa kirjauksessa.');
  let origin=null;if(raw.origin!=null){if(typeof raw.origin!=='object'||!['Turso','Neon'].includes(raw.origin.provider))throw Error('Virheellinen aineistoprovenienssi.');const o=raw.origin;for(const [k,n] of Object.entries({kind:80,id:400,version:250,locator:400})){if(typeof o[k]!=='string'||!o[k].trim()||o[k].length>n)throw Error('Virheellinen aineistoprovenienssi: '+k)}origin={provider:o.provider,kind:o.kind,id:o.id,version:o.version,locator:o.locator}}
  // Rakenteinen, muuttumaton vertailuotos. Tavallinen editori säilyttää sen erillään muokattavasta tekstikoosteesta.
  let comparison;if(raw.comparison!==undefined){if(typeof raw.comparison!=='string'||raw.comparison.length>60000)throw Error('Virheellinen vertailuotos.');let v;try{v=JSON.parse(raw.comparison)}catch{throw Error('Vertailuotos ei ole JSON-muotoinen.')}if(v?.version!==1||!Array.isArray(v.hypotheses)||v.hypotheses.length<2||v.hypotheses.length>4)throw Error('Tuntematon vertailuotoksen rakenne.');comparison=raw.comparison;}
  let capabilityAssessment;if(raw.capabilityAssessment!==undefined){if(typeof raw.capabilityAssessment!=='string'||raw.capabilityAssessment.length>20000)throw Error('Virheellinen kykyarvio.');let v;try{v=JSON.parse(raw.capabilityAssessment)}catch{throw Error('Kykyarvio ei ole JSON-muotoinen.')}if(v?.version!==1||!v.target||!v.effects)throw Error('Tuntematon kykyarvion rakenne.');capabilityAssessment=raw.capabilityAssessment;}
  return {id:raw.id,type:raw.type,status:raw.status,title,body,source,url,limits,context,effective,moduleId,pathId,stepId,term,refs,relations,origin,created,updated,...(comparison===undefined?{}:{comparison}),...(capabilityAssessment===undefined?{}:{capabilityAssessment})};
 }
 function parse(text){
  const v=JSON.parse(text);if(!v||![1,2,3,4,VERSION].includes(v.version)||!Array.isArray(v.records)||v.records.length>MAX)throw Error('Tuntematon tiedostoversio tai liian suuri aineisto.');
  const records=v.records.map(validate);if(new Set(records.map(r=>r.id)).size!==records.length)throw Error('Tiedostossa on päällekkäisiä tunnisteita.');return records;
 }
 function pack(records){return JSON.stringify({format:'TTT-tutkimuspoyta',version:VERSION,records},null,2)}
 function merge(current,incoming){const known=new Map(current.map(r=>[r.id,r])),added=[],conflicts=[];let identical=0;
  for(const r of incoming){const old=known.get(r.id);if(!old){added.push(r);known.set(r.id,r)}else if(JSON.stringify(old)===JSON.stringify(r))identical++;else conflicts.push(r.id)}
  if(current.length+added.length>MAX)throw Error('Kirjausten enimmäismäärä ylittyy.');return {records:[...current,...added],added:added.length,identical,conflicts};
 }
 // Lähtölinkkiin välitetään vain konteksti ja rekisteritunnisteet, ei muistiinpanoja.
 function link(search,context,moduleId='',fromPath=false){
  const q=new URLSearchParams(ATLAS_CONTEXT.write(search,context));q.delete('moduuli');q.delete('lahdepolku');if(moduleId)q.set('moduuli',moduleId);if(fromPath)q.set('lahdepolku','1');return 'tutkimuspoyta.html?'+q;
 }
 function scope(search){const q=new URLSearchParams(search),context=ATLAS_CONTEXT.read(search);let pathId='',stepId='',effective=context,mod=module(q.get('moduuli'));
  if(q.get('lahdepolku')==='1'&&ATLAS_PATH_STATE.byId(q.get('polku'))){const state=ATLAS_PATH_STATE.read(search),step=state.path.steps.find(s=>s.id===state.step);if(step&&mod&&mod.id===step.module){pathId=state.path.id;stepId=step.id;effective=ATLAS_PATH_STATE.stepContext(state,step)}}
  q.delete('moduuli');q.delete('lahdepolku');const compass='index.html?'+q+(mod?'#'+mod.direction:'');return {context,effective,moduleId:mod?.id||'',pathId,stepId,compass,back:pathId?'polut.html?'+q:compass};
 }
 function filter(records,f){const q=(f.query||'').trim().toLocaleLowerCase('fi');return records.filter(r=>(!f.theme||r.context.theme===f.theme)&&(!f.type||r.type===f.type)&&(!f.path||r.pathId===f.path)&&(!f.status||r.status===f.status)&&(!q||[r.title,r.body,r.source,r.limits,r.term,r.moduleId,r.url,r.context.theme].join(' ').toLocaleLowerCase('fi').includes(q))).sort((a,b)=>b.updated.localeCompare(a.updated))}
 function edges(records){
  const out=[];for(const r of records){for(const target of r.refs||[])out.push({from:r.id,target,type:'viite',status:'luokittelematon',id:'',legacy:true,reason:'Aiempi luokittelematon kirjausviittaus; ei näyttöväite.',source:'',url:''});for(const rel of r.relations||[])out.push({...rel,from:r.id,legacy:false})}return out;
 }
 function upsertRelation(records,from,raw){
  const owner=records.find(r=>r.id===from);if(!owner)throw Error('Lähtökirjaus puuttuu.');const rel=validateRelation(raw,from);
  if(!records.some(r=>r.id===rel.target))throw Error('Kohdekirjaus puuttuu.');const current=owner.relations||[],old=current.find(r=>r.id===rel.id);
  if(current.some(r=>r.id!==rel.id&&r.target===rel.target&&r.type===rel.type))throw Error('Sama suhdetyyppi on jo kirjattu näiden kirjausten välille.');
  return records.map(r=>r.id===from?validate({...r,updated:rel.updated,relations:old?current.map(x=>x.id===rel.id?rel:x):[...current,rel]}):r);
 }
 function removeRelation(records,from,id,updated){return records.map(r=>r.id===from?validate({...r,updated,relations:(r.relations||[]).filter(x=>x.id!==id)}):r)}
 function neighbourhood(records,focus,filter={}){
  const map=new Map(records.map(r=>[r.id,r]));
  const all=edges(records).filter(e=>e.from===focus||e.target===focus);
  const links=all.filter(e=>(!filter.type||e.type===filter.type)&&(!filter.status||e.status===filter.status));
  const missing=links.filter(e=>!map.has(e.from)||!map.has(e.target));
  const present=links.filter(e=>map.has(e.from)&&map.has(e.target));
  const incoming=[],outgoing=[];
  for(const e of present){const dest=e.target===focus?incoming:outgoing,id=e.target===focus?e.from:e.target;let group=dest.find(g=>g.id===id);if(!group){group={id,record:map.get(id),edges:[]};dest.push(group)}group.edges.push(e)}
  const sort=(a,b)=>a.record.title.localeCompare(b.record.title,'fi');incoming.sort(sort);outgoing.sort(sort);
  return {all,links,missing,incoming,outgoing};
 }
 function report(records){const out=['# Tutkimuspöytä','', 'Käyttäjän kirjaamia havaintoja ja tulkintoja. Tarkistustila ei ole riippumaton varmennus.'];for(const [type,name] of TYPES){const group=records.filter(r=>r.type===type);if(!group.length)continue;out.push('','## '+name);for(const r of group){out.push('','### '+r.title,'Tunniste: '+r.id,'Tila: '+label(STATUSES,r.status),'Tutkimuskonteksti: '+ATLAS_CONTEXT.summary(r.context));if(JSON.stringify(r.effective)!==JSON.stringify(r.context))out.push('Vaiheen rajaus: '+ATLAS_CONTEXT.summary(r.effective));if(r.moduleId)out.push('Väline: '+(module(r.moduleId)?.title||r.moduleId)+' ('+r.moduleId+')');if(r.pathId)out.push('Polku / vaihe: '+r.pathId+' / '+r.stepId);if(r.term)out.push('Sanasto: '+r.term);if(r.origin)out.push('Aineistoprovenienssi: '+r.origin.provider+' · '+r.origin.kind+' · '+r.origin.id+' · '+r.origin.locator+' · '+r.origin.version);out.push('',r.body,'','Lähde: '+(r.source||'Ei kirjattu')+(r.url?' · '+r.url:''),'Rajaukset ja epävarmuus: '+(r.limits||'Ei kirjattu'));if(r.refs.length)out.push('Liittyvät kirjaukset: '+r.refs.join(', '));for(const e of r.relations||[]){const to=records.find(x=>x.id===e.target);out.push('Suhde → '+(to?.title||e.target)+' ['+e.target+']: '+label(REL_TYPES,e.type)+' · '+label(REL_STATUS,e.status),'Perustelu: '+e.reason,'Suhteen lähde: '+(e.source||'Ei kirjattu')+(e.url?' · '+e.url:''))}}}return out.join('\n')+'\n'}
 return {KEY,MAX,TYPES,STATUSES,REL_TYPES,REL_STATUS,validateRelation,edges,upsertRelation,removeRelation,neighbourhood,entries,module,label,safeUrl,validate,parse,pack,merge,link,scope,filter,report};
})();
