'use strict';
const ATLAS_TIMELINE_SOURCES=(()=>{
 async function bytes(url){const response=await fetch(url,{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);return new Uint8Array(await response.arrayBuffer())}
 const parse=b=>JSON.parse(new TextDecoder().decode(b)),digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
 async function history(){
  const m=parse(await bytes('data/selityslahteet.json')),s=m.files?.find(s=>s.id==='murros');
  if(m.schema!==1||!s||s.local!=='murrosatlas.json'||s.repo!=='TTT'||s.path!=='murrosatlas.json'||! /^[0-9a-f]{40}$/.test(s.commit))throw Error('Murrosatlaksen lähdemääritys puuttuu.');
  const b=await bytes('../murrosatlas.json');if(await digest(b)!==s.sha256)throw Error('Murrosatlaksen tarkiste ei täsmää.');
  const d=parse(b);if(!Array.isArray(d.items)||d.items.length!==s.counts.items)throw Error('Murrosatlaksen tietuemäärä poikkeaa.');
  const map=new Map(d.items.map(x=>[x.id,x]));if(map.size!==d.items.length)throw Error('Murrosatlaksen tunnisteet eivät täsmää.');
  ATLAS_TIMELINE.validateHistory(map);
  if(!Array.isArray(d.relations)||d.relations.some(r=>!map.has(r.from)||!map.has(r.to)))throw Error('Murrosatlaksen relaatiot eivät täsmää.');
  return {map,relations:d.relations,commit:s.commit,url:'https://github.com/tilastomuuttujat/TTT/blob/'+s.commit+'/'+s.path};
 }
 return {history};
})();
