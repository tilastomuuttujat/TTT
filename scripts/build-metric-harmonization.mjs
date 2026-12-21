import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sha=x=>createHash('sha256').update(x).digest('hex');
const unique=(items,k)=>{const m=new Map();for(const x of items){if(typeof x[k]!=='string'||!x[k]||m.has(x[k]))throw Error('Puuttuva tai toistuva tunniste: '+x[k]);m.set(x[k],x);}return m;};
const different=(rows,key)=>new Set(rows.map(r=>String(r[key]||'').trim()).filter(Boolean)).size>1;
export const registryFingerprint=index=>sha(JSON.stringify(index.recordFiles.map(f=>[f.file,f.sha256,f.count])));
export async function readRegister(root=ROOT) {
 const dir=path.join(root,'observatorio/data'), index=JSON.parse(await fs.readFile(path.join(dir,'indikaattorirekisteri.json'),'utf8'));
 if(index.schema!==1||!Array.isArray(index.recordFiles))throw Error('Tuntematon rekisteri');
 const rows=[];
 for(const f of index.recordFiles){
  if(!/^indikaattorirekisteri-[0-9]{3}\.json$/.test(f.file))throw Error('Virheellinen tiedostopolku');
  const bytes=await fs.readFile(path.join(dir,f.file));if(sha(bytes)!==f.sha256)throw Error('Rekisterin tarkiste muuttunut');
  const part=JSON.parse(bytes);if(!Array.isArray(part)||part.length!==f.count)throw Error('Tietuemäärä ei täsmää');rows.push(...part);
 }
 if(rows.length!==index.stats.records)throw Error('Rekisterin tietuemäärä ei täsmää');
 unique(rows,'id');return {index,rows};
}
const summary=r=>({id:r.id,key:r.key,source:r.source,title:r.title,unit:r.unit||'',group:r.group||'',yearBasis:r.yearBasis||'',kind:r.kind,dataClass:r.dataClass,coverage:r.coverage,contentHash:r.contentHash,...(r.sameSnapshotAs?{sameSnapshotAs:r.sameSnapshotAs}:{}),...(r.mirrors?.length?{mirrors:r.mirrors}:{})});
export function build(defs,vocab,index,rows) {
 if(defs.schema!==1||!Array.isArray(defs.families))throw Error('Tuntematon mittarisanasto');
 const themes=unique(vocab.themes,'id'),metrics=unique(vocab.metrics,'id'),families=unique(defs.families,'id'),variants=unique(defs.families.flatMap(f=>f.variants),'id'),byId=unique(rows,'id'),byKey=new Map(),assign=new Map();
 for(const r of rows){if(!byKey.has(r.key))byKey.set(r.key,[]);byKey.get(r.key).push(r);}
 const out=[];
 for(const f of families.values()){
  if(!themes.has(f.theme))throw Error('Tuntematon teema '+f.theme);
  const items=[];
  for(const v of f.variants){
   if(v.metric&&!metrics.has(v.metric))throw Error('Tuntematon mittari '+v.metric);
   if(!v.definition||!Array.isArray(v.keys)||new Set(v.keys).size!==v.keys.length)throw Error('Virheellinen variantti '+v.id);
   let members=[];
   for(const k of v.keys){
    if(assign.has(k))throw Error('Avain useassa variantissa '+k);
    if(!byKey.has(k))throw Error('Avain puuttuu rekisteristä '+k);
    assign.set(k,{family:f.id,variant:v.id});
    members.push(...byKey.get(k).map(summary));
   }
   items.push({...v,records:members,existingMappings:v.metric?vocab.mappings.filter(m=>m.id===v.metric).map(m=>({...m,url:vocab.sources[m.source]?.url,repo:vocab.sources[m.source]?.repo})):[]});
  }
  out.push({...f,variants:items});
 }
 const queue=[];
 for(const o of index.overlaps){
  if(o.status!=='tarkistettava avainosuma')continue;
  const rs=o.ids.map(id=>{const r=byId.get(id);if(!r||r.key!==o.key)throw Error('Virheellinen avainosuma '+id);return r;});
  let flags=['Määritelmä ja perusjoukko tarkistettava'];
  if(rs.some(r=>!r.unit))flags.push('Yksikkötieto puuttuu');
  if(different(rs,'unit'))flags.push('Yksikkömerkinnät poikkeavat');
  if(rs.some(r=>!r.group))flags.push('Lähderyhmä puuttuu');
  if(different(rs,'group'))flags.push('Lähderyhmämerkinnät poikkeavat');
  if(different(rs,'yearBasis'))flags.push('Aikaperustemerkinnät poikkeavat');
  if(rs.some(r=>!r.yearBasis))flags.push('Aikaperuste puuttuu');
  if(new Set(rs.map(r=>r.kind)).size>1)flags.push('Aineistotyypit poikkeavat');
  if(new Set(rs.map(r=>JSON.stringify([r.coverage.start,r.coverage.end]))).size>1)flags.push('Ilmoitetut aikarajaukset poikkeavat');
  queue.push({key:o.key,mapped:assign.get(o.key)||null,flags,records:rs.map(summary),status:'tarkistettava'});
 }
 queue.sort((a,b)=>b.flags.length-a.flags.length||a.key.localeCompare(b.key,'fi'));
 const missing=rows.filter(r=>!r.unit).map(r=>({...summary(r),mapped:assign.get(r.key)||null}));
 if(queue.length!==index.stats.candidateKeys||missing.length!==index.stats.missingUnit)throw Error('Tarkistusjonon määrä ei vastaa rekisteriä');
 return {schema:1,date:defs.date,registryFingerprint:registryFingerprint(index),registryDate:index.date,vocabularyVersion:vocab.version,stats:{families:families.size,variants:variants.size,metricRefs:new Set([...variants.values()].map(v=>v.metric).filter(Boolean)).size,mappedKeys:assign.size,mappedRecords:rows.filter(r=>assign.has(r.key)).length,unmappedRecords:rows.filter(r=>!assign.has(r.key)).length,reviewKeys:queue.length,missingUnitRecords:missing.length},families:out,queue,missingUnits:missing};
}
export async function run(root=ROOT,check=false){
 const dir=path.join(root,'observatorio/data'),defs=JSON.parse(await fs.readFile(path.join(dir,'mittarisanasto.json'),'utf8')),vtext=await fs.readFile(path.join(root,'observatorio/sanasto.js'),'utf8'),vocab=JSON.parse(vtext.slice(vtext.indexOf('{'),vtext.lastIndexOf('}')+1)),{index,rows}=await readRegister(root),report=build(defs,vocab,index,rows),payload=JSON.stringify(report)+'\n',output=path.join(dir,'mittariharmonisointi.json');
 if(check){if(await fs.readFile(output,'utf8')!==payload)throw Error('Mittariharmonisointi on vanhentunut. Rakenna ja tarkista se uudelleen.');}
 else await fs.writeFile(output,payload);
 console.log(JSON.stringify(report.stats));return report;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url)run(ROOT,process.argv.includes('--check')).catch(e=>{console.error(e.message);process.exitCode=1;});
