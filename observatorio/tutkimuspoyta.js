'use strict';
// Versionoitu paikallinen tutkimuspöytä. Ei lähetä kirjauksia verkkoon.
const ATLAS_DESK = (() => {
 const VERSION=1,KEY='ttt.observatorio.tutkimuspoyta.v1',MAX=2000;
 const TYPES=[['tilasto','Tilastohavainto'],['historia','Historiallinen tapahtuma'],['mekanismi','Mahdollinen mekanismi'],['naytto','Tutkimusnäyttö'],['vastanaytto','Vastanäyttö'],['hypoteesi','Hypoteesi'],['paatelma','Päätelmä'],['skenaario','Skenaario / oletus']];
 const STATUSES=[['tarkistettava','Tarkistettava'],['kirjattu','Kirjattu'],['lahde-tarkistettu','Lähde tarkistettu itse']];
 const entries=[...ATLAS_VOCABULARY.concepts,...ATLAS_VOCABULARY.metrics,...ATLAS_VOCABULARY.themes];
 const module=id=>ATLAS_MODULES.find(m=>m.id===id);
 const label=(rows,id)=>rows.find(r=>r[0]===id)?.[1]||id;
 const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 const safeUrl=v=>{if(!v)return '';try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
 const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
 const date=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():'';
 function contextValue(v){if(!v||typeof v!=='object')throw Error('Tutkimuskonteksti puuttuu.');const n=ATLAS_CONTEXT.normalize(v);if(['theme','from','to','region','peers'].some(k=>n[k]!==v[k]))throw Error('Virheellinen tutkimuskonteksti.');return n}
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
  return {id:raw.id,type:raw.type,status:raw.status,title,body,source,url,limits,context,effective,moduleId,pathId,stepId,term,refs,created,updated};
 }
 function parse(text){
  const v=JSON.parse(text);if(!v||v.version!==VERSION||!Array.isArray(v.records)||v.records.length>MAX)throw Error('Tuntematon tiedostoversio tai liian suuri aineisto.');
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
 function report(records){const out=['# Tutkimuspöytä','', 'Käyttäjän kirjaamia havaintoja ja tulkintoja. Tarkistustila ei ole riippumaton varmennus.'];for(const [type,name] of TYPES){const group=records.filter(r=>r.type===type);if(!group.length)continue;out.push('','## '+name);for(const r of group){out.push('','### '+r.title,'Tunniste: '+r.id,'Tila: '+label(STATUSES,r.status),'Tutkimuskonteksti: '+ATLAS_CONTEXT.summary(r.context));if(JSON.stringify(r.effective)!==JSON.stringify(r.context))out.push('Vaiheen rajaus: '+ATLAS_CONTEXT.summary(r.effective));if(r.moduleId)out.push('Väline: '+(module(r.moduleId)?.title||r.moduleId)+' ('+r.moduleId+')');if(r.pathId)out.push('Polku / vaihe: '+r.pathId+' / '+r.stepId);if(r.term)out.push('Sanasto: '+r.term);out.push('',r.body,'','Lähde: '+(r.source||'Ei kirjattu')+(r.url?' · '+r.url:''),'Rajaukset ja epävarmuus: '+(r.limits||'Ei kirjattu'));if(r.refs.length)out.push('Liittyvät kirjaukset: '+r.refs.join(', '))}}return out.join('\n')+'\n'}
 return {KEY,MAX,TYPES,STATUSES,entries,module,label,safeUrl,validate,parse,pack,merge,link,scope,filter,report};
})();
