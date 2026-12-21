'use strict';
const ATLAS_FEEDBACK_SOURCES=(()=>{
 async function bytes(url){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);return new Uint8Array(await r.arrayBuffer())}
 const parse=b=>JSON.parse(new TextDecoder().decode(b)),digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
 async function neon(){
  const m=parse(await bytes('data/selityslahteet.json')),s=m.files?.find(s=>s.id==='neon');
  if(m.schema!==1||!s||s.local!=='observatorio/data/neon-ilmiot.json'||s.repo!=='hyvinvointivaltion-atlas'||s.path!=='public/data/reasoning-chain.json'||! /^[0-9a-f]{40}$/.test(s.commit))throw Error('Neon-lähdemääritys puuttuu.');
  const b=await bytes('data/neon-ilmiot.json');if(await digest(b)!==s.sha256)throw Error('Neon-otoksen tarkiste ei täsmää.');
  const d=parse(b);if(!Array.isArray(d.phenomena)||d.phenomena.length!==s.counts.phenomena||!Array.isArray(d.transitions)||d.transitions.length!==s.counts.transitions)throw Error('Neon-otoksen tietuemäärä poikkeaa.');
  const map=new Map(d.phenomena.map(x=>[x.id,x]));if(map.size!==d.phenomena.length)throw Error('Neon-tunnisteet eivät täsmää.');ATLAS_FEEDBACK.validateSources(map,null,null);
  return {map,commit:s.commit,url:'https://github.com/tilastomuuttujat/'+s.repo+'/blob/'+s.commit+'/'+s.path};
 }
 return {neon}
})();
