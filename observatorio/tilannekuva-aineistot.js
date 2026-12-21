'use strict';
// Sama lukittu aikasarjaotos kuin vaiheissa 14–16.
const ATLAS_SITUATION_SOURCES=(()=>{
 async function bytes(url){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);return new Uint8Array(await r.arrayBuffer());}
 const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join(''),parse=b=>JSON.parse(new TextDecoder().decode(b));
 async function series(){let rows=[],by=new Map(),index,review,manifest,sourceMap=new Map();
 const [mb,ib,rb]=await Promise.all(['aikasarjavertailu.json','indikaattorirekisteri.json','vertailukelpoisuus.json'].map(f=>bytes('data/'+f)));manifest=parse(mb);index=parse(ib);review=parse(rb);
 if(manifest.schema!==1||index.schema!==1||review.schema!==1||await digest(rb)!==manifest.reviewSha256)throw Error('Vertailuraportti on vanhentunut');
 const fp=await digest(new TextEncoder().encode(JSON.stringify(index.recordFiles.map(f=>[f.file,f.sha256,f.count]))));
 if(fp!==manifest.registryFingerprint||fp!==review.registryFingerprint)throw Error('Rekisteri on muuttunut');
 const recordArrays=await Promise.all(index.recordFiles.map(async f=>{if(!/^indikaattorirekisteri-\d{3}\.json$/.test(f.file))throw Error('Virheellinen rekisteripolku');const b=await bytes('data/'+f.file);if(await digest(b)!==f.sha256)throw Error('Rekisteriosa muuttunut');const rows=parse(b);if(rows.length!==f.count)throw Error('Tietuemäärä muuttunut');return rows;}));
 const records=new Map(recordArrays.flat().map(r=>[r.id,r]));
 if(records.size!==index.stats.records)throw Error('Rekisteri ei täsmää');sourceMap=new Map(index.sources.map(s=>[s.id,s]));
 for(const file of manifest.files){
  const src=sourceMap.get(file.source);
  if(!['ttt-turso','muutos-skanneri','nordic-turso'].includes(file.source)||file.file!=='aikasarjat/'+file.source+'.json'||!src||src.commit!==file.commit||src.contentHash!==file.sourceContentHash)throw Error('Tuntematon lähde');
  const b=await bytes('data/'+file.file);if(await digest(b)!==file.sha256)throw Error('Lähdeotos on muuttunut');const d=parse(b);if(d.series.length!==file.rows)throw Error('Lähteen sarjamäärä poikkeaa');
  for(const v of d.series){const scan=file.source==='muutos-skanneri',id=file.source+':'+(scan?v.k:v.key),r=records.get(id),start=scan?v.y0:v.from,values=scan?v.v:v.values;
   if(!r||r.kind!=='arvot julkaistu'||by.has(id)||!Array.isArray(values)||start!==r.coverage.start||start+values.length-1!==r.coverage.end||values.some(v=>v!==null&&!Number.isFinite(v))||values.filter(Number.isFinite).length!==r.coverage.available)throw Error('Sarja ei täsmää: '+id);
   const item={...r,start,values,commit:file.commit};rows.push(item);by.set(id,item);
  }
 }
 if(rows.length!==manifest.stats.series)throw Error('Sarjamäärä ei täsmää');rows.sort((a,b)=>a.title.localeCompare(b.title,'fi'));

 return {by,manifest,sourceMap};
 }
 async function mechanisms(){
  const manifest=parse(await bytes('data/selityslahteet.json')),s=manifest.files?.find(s=>s.id==='selitys');
  if(manifest.schema!==1||!s||s.local!=='atlas/selitysatlas.json'||s.repo!=='TTT'||s.path!=='atlas/selitysatlas.json'||! /^[0-9a-f]{40}$/.test(s.commit))throw Error('Selitysatlaksen lähdemääritys puuttuu.');
  const b=await bytes('../atlas/selitysatlas.json');if(await digest(b)!==s.sha256)throw Error('Selitysatlaksen tarkiste ei täsmää.');
  const data=parse(b);if(!Array.isArray(data.mechanisms)||data.mechanisms.length!==s.counts.mechanisms)throw Error('Selitysatlaksen mekanismimäärä poikkeaa.');
  const map=new Map(data.mechanisms.map(m=>[m.id,{id:m.id,title:m.name,summary:m.summary,state:m.evidence,version:s.commit,url:'https://github.com/tilastomuuttujat/TTT/blob/'+s.commit+'/'+s.path}]));if(map.size!==data.mechanisms.length)throw Error('Mekanismitunnisteet eivät täsmää.');
  return map;
 }
 return {series,mechanisms};
})();
