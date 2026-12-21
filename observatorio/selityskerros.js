'use strict';
const $=id=>document.getElementById(id);
function el(tag,txt,parent){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(parent)parent.append(n);return n;}
function link(parent,label,url){try{const u=new URL(url,location.href);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return;const a=el('a',label,parent);a.href=u.href;return a;}catch{}}
async function bytes(url){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);return new Uint8Array(await r.arrayBuffer());}
const hash=async (b,alg='SHA-256')=>[...new Uint8Array(await crypto.subtle.digest(alg,b))].map(x=>x.toString(16).padStart(2,'0')).join('');
const digest=hash,parse=b=>JSON.parse(new TextDecoder().decode(b)),enc=s=>new TextEncoder().encode(s);
let rows=[],by=new Map(),index,review,manifest,sourceMap=new Map(),sources,items=[],signal=null,limit=24,approved=false;
const p=new URLSearchParams(location.search),labels={history:'Historia',law:'Säädöksiin liittyvä',mechanism:'Mekanismi',phenomenon:'Neon-ilmiö',transition:'Neon-siirtymä',hypothesis:'Hypoteesi ja vastanäyttö',evidence:'Tutkimushavainto'},names={turn:'Trendikäänne',shock:'Äkillinen muutos',shift:'Tasosiirtymä',divergence:'Eron kehitys'};
async function loadSeries(){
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
   if(!r||r.kind!=='arvot julkaistu'||by.has(id)||!Array.isArray(values)||start!==r.coverage.start||start+values.length-1!==r.coverage.end||values.some(v=>v!==null&&!valid(v))||values.filter(valid).length!==r.coverage.available)throw Error('Sarja ei täsmää: '+id);
   const item={...r,start,values,commit:file.commit};rows.push(item);by.set(id,item);
  }
 }
 if(rows.length!==manifest.stats.series)throw Error('Sarjamäärä ei täsmää');rows.sort((a,b)=>a.title.localeCompare(b.title,'fi'));

}
function seriesSource(s){const o=sourceMap.get(s.source);return [s.id,o?.label,s.commit].filter(Boolean).join(' · ')}
function seriesTitle(s){return [s.title,s.group,s.unit].filter(Boolean).join(' · ')}
function signalInfo(s){const e=s.e;
 const v=e.type==='turn'?'Kulmakerroin '+e.before+' → '+e.after:e.type==='shock'?'Edeltävä mediaani '+e.baseline+'; arvo '+e.value+'; askel '+e.step:e.type==='shift'?'Mediaanit '+e.baseline+' → '+e.after:'Eron mediaanit '+e.g0+' → '+e.g1;
 return names[s.type]+' · '+s.year+' · '+seriesTitle(s.a)+(s.b?' ↔ '+seriesTitle(s.b):'')+'\n'+v+' · '+(e.unit||s.a.unit||'yksikkö ei ilmoitettu')+'\nLaskentaikkuna '+s.from+'–'+s.to+', herkkyys '+s.factor+' ×; signaalin ikkuna '+e.start+'–'+e.end+'.';
}
function verifySignal(){
 const root=$('signal');root.replaceChildren();signal=ATLAS_EXPLAIN.reproduce(p,by,review,ATLAS_SCAN,{buildPlan},approved);
 const a=by.get(p.get('a')),b=by.get(p.get('b'));
 if(!p.has('signaali')){el('p','Oma tutkimuskysymys · ei laskennallista signaalia.',root);return}
 if(!signal){
  if(p.get('signaali')==='divergence'&&a&&b&&!approved){const assessment=reviewPairs([a,b],review)[0]?.assessment;el('p','Parivertailu vaatii uuden hyväksynnän. '+(assessment?.conditions||'Vertailuehdot puuttuvat.'),root);$('approve').hidden=false;}
  else el('p','Signaalia ei voitu toistaa lukitusta aineistosta valituilla ehdoilla. Voit jatkaa käsin rajattua hakua.',root);
  return;
 }
 $('approve').hidden=true;$('save-signal').hidden=false;
 el('h3',names[signal.type]+' · '+signal.year,root);el('p',signalInfo(signal),root);el('p','Laskennallisesti uudelleen tuotettu; ei tilastollisen merkitsevyyden tai lähdearvojen riippumaton varmennus.',root).className='muted';
 const q=new URLSearchParams({a:signal.a.id,alku:signal.from,loppu:signal.to,herkkyys:signal.factor});if(signal.b)q.set('b',signal.b.id);link(root,'Avaa skannerin lähdevertailu','muutosskanneri.html?'+q);
 $('year').value=signal.year;const suggestions=ATLAS_EXPLAIN.suggest([signal.a.title,signal.a.id,signal.a.theme,signal.b?.title,signal.b?.id].join(' '));if(suggestions.length)$('topic').value=suggestions[0];
}
function selection(){const year=Number($('year').value);if(!Number.isInteger(year)||year<1850||year>2050)return null;return {year,topic:$('topic').value,radius:Number($('radius').value)}}
function render(){
 const s=selection(),root=$('results');root.replaceChildren();$('more').hidden=true;if(!s){$('counts').textContent='Valitse vuosi 1850–2050.';return}
 const found=ATLAS_EXPLAIN.find(items,s.topic,s.year,s.radius,$('query').value,$('type').value);
 const counts=Object.entries(labels).map(([k,l])=>l+' '+found.filter(c=>c.type===k).length).join(' · ');
 $('counts').textContent=found.length+' ehdokasta · '+counts+' · näytetään '+Math.min(limit,found.length);
 if(!found.length)el('p','Ei osumia tällä haulla. Tämä ei osoita selitysten puuttumista.',root);
 for(const c of found.slice(0,limit)){
  const card=el('article',null,root);card.className='candidate';card.dataset.type=c.type;
  el('p',labels[c.type]+' · '+(c.period?c.period.join('–'):'ajoittamaton'),card).className='tag';el('h3',c.title,card);
  el('p',c.time+' · teemaosuma: '+c.matched.join(', '),card).className='muted';if(c.note)el('p',String(c.note),card);
  if(c.limits)el('p','Rajaukset: '+c.limits,card);
  el('p','Lähteen oma tila: '+c.status+' · '+c.id,card).className='muted';if(c.refs.length)el('p','Lähteen viitteet: '+c.refs.join(' · '),card).className='muted';
  const links=el('p',null,card);link(links,'Lukittu lähdeversio',c.url);if(c.originalUrl){el('span',' · ',links);link(links,'Alkuperäinen lähde',c.originalUrl);}
  const button=el('button','Kirjaa tarkistettavaksi',card);button.addEventListener('click',()=>saveCandidate(c,s,button));
 }
 $('more').hidden=found.length<=limit;
}
function context(s){return ATLAS_CONTEXT.normalize({theme:({muutto:'muuttoliike',terveys:'hyvinvointi'}[s.topic]||s.topic||''),from:Math.max(1850,s.year-s.radius),to:Math.min(2050,s.year+s.radius)})}
function readDesk(){const raw=localStorage.getItem(ATLAS_DESK.KEY);return raw?ATLAS_DESK.parse(raw):[]}
function writeDesk(records){localStorage.setItem(ATLAS_DESK.KEY,ATLAS_DESK.pack(records))}
const clip=(v,n)=>String(v||'').slice(0,n);
async function record(key,data,s){const date=new Date().toISOString(),c=context(s);return ATLAS_DESK.validate({id:'ex-'+await digest(enc(key)),status:'tarkistettava',context:c,effective:c,moduleId:'',pathId:'',stepId:'',term:'',refs:[],relations:[],created:date,updated:date,...data})}
async function signalRecord(){const s=signal;if(!s)throw Error('Signaalia ei ole toistettu.');const src=seriesSource(s.a)+(s.b?' | '+seriesSource(s.b):'');return record(JSON.stringify([s.a.id,s.a.commit,s.b?.id,s.b?.commit,s.type,s.year,s.from,s.to,s.factor]),{type:'tilasto',title:clip(names[s.type]+' '+s.year+' · '+s.a.title,200),body:signalInfo(s),source:clip(src,1500),limits:'Vaiheen 15 laskennallinen signaali; heuristinen kynnys. Ei varmistettu syy-yhteys tai tilastollinen merkitsevyys.',url:new URL('muutosskanneri.html?'+p,location.href).href},{year:s.year,radius:8})}
function append(records,r){if(records.some(x=>x.id===r.id))return records;return ATLAS_DESK.merge(records,[r]).records}
async function saveSignal(){try{const r=await signalRecord();writeDesk(append(readDesk(),r));$('desk-status').textContent='Signaali on tutkimuspöydällä tarkistettavana. ';link($('desk-status'),'Avaa hypoteesivertailu','hypoteesivertailu.html?'+new URLSearchParams({kohde:r.id}));}catch(e){$('desk-status').textContent='Tallennus epäonnistui: '+e.message}}
async function saveCandidate(c,s,button){button.disabled=true;try{
 const type={history:'historia',law:'historia',mechanism:'mekanismi',phenomenon:'hypoteesi',transition:'mekanismi',hypothesis:'hypoteesi',evidence:'naytto'}[c.type];
 const origin=['neon','research'].includes(c.source)?{provider:'Neon',kind:c.type,id:clip(c.id,400),version:c.version,locator:'julkaistu tietue'}:null;
 const r=await record(JSON.stringify([c.id,c.version,s.topic,s.year]),{type,title:clip(c.title,200),body:clip([c.id,c.period?c.period.join('–'):'Ajoittamaton',c.note,'Lähteen tila: '+c.status,'Teema: '+ATLAS_EXPLAIN.topics.find(t=>t.id===s.topic)?.label+' · '+c.matched.join(', '),'Lähteen viitteet: '+c.refs.join(' · ')].filter(Boolean).join('\n'),12000),source:clip(c.url+' · '+c.id+(c.originalUrl?' · '+c.originalUrl:''),1500),url:c.url,limits:clip(c.limits+' | Teemaosuma, ei vahvistettu selitys.',4000),origin},s);
 const sr=signal&&s.year===signal.year?await signalRecord():null;
 const relationType=c.period?'ajallinen':'liittyy',relationId=sr?'rel-'+await digest(enc(r.id+sr.id+relationType)):'';let all=append(readDesk(),r);if(sr){all=append(all,sr);if(!all.find(x=>x.id===r.id).relations.some(x=>x.target===sr.id&&x.type===relationType)){const now=new Date().toISOString();all=ATLAS_DESK.upsertRelation(all,r.id,{id:relationId,target:sr.id,type:relationType,status:'ehdotettu',reason:c.time+' · teemaosuma '+c.matched.join(', ')+'; ei väite vaikutuksesta tai tuesta.',source:c.id,url:c.url,created:now,updated:now});}}
 writeDesk(all);button.textContent='Kirjattu tarkistettavaksi';$('desk-status').textContent='Ehdokas kirjattu tutkimuspöydälle'+(sr?' ja yhdistetty signaaliin ehdotetulla suhteella. ':'. ');const q=new URLSearchParams({ehdokas:r.id});if(sr)q.set('kohde',sr.id);link($('desk-status'),'Avaa hypoteesivertailu','hypoteesivertailu.html?'+q);el('span',' · ',button.parentElement);const a=el('a','Vertaa selityksiä',button.parentElement);a.href='hypoteesivertailu.html?'+q;
 }catch(e){button.disabled=false;$('desk-status').textContent='Tallennus epäonnistui: '+e.message}}
async function loadResearch(){const b=$('research');b.disabled=true;$('research-status').textContent='Ladataan lukittua Neon-julkaisua…';try{const src=sources.research,raw=await bytes(src.url);if(raw.length!==src.bytes)throw Error('Aineiston koko ei täsmää');const head=enc('blob '+raw.length+'\0'),blob=new Uint8Array(head.length+raw.length);blob.set(head);blob.set(raw,head.length);if(await hash(blob,'SHA-1')!==src.gitBlobSha1)throw Error('Git-tiedostotarkiste ei täsmää');const list=ATLAS_EXPLAIN.research(parse(raw),src);items.push(...list);$('research-status').textContent=list.length+' tutkimushavaintoa lisätty lukitusta Neon-julkaisusta. Ei automaattista näyttösuhdetta.';render();}catch(e){b.disabled=false;$('research-status').textContent='Neon-tutkimusaineisto ei latautunut: '+e.message+'. Muut aineistot ovat käytettävissä.'}}
async function boot(){
 try{
  sources=parse(await bytes('data/selityslahteet.json'));if(sources.schema!==1)throw Error('Tuntematon selityslähdeversio');
  const expected={murros:'murrosatlas.json',selitys:'atlas/selitysatlas.json',neon:'observatorio/data/neon-ilmiot.json'},data={};
  for(const s of sources.files){if(expected[s.id]!==s.local||data[s.id])throw Error('Tuntematon selityslähde');const b=await bytes('../'+s.local);if(await digest(b)!==s.sha256)throw Error('Selityslähde muuttunut: '+s.id);data[s.id]=parse(b);for(const [k,n] of Object.entries(s.counts))if(data[s.id][k]?.length!==n)throw Error('Selityslähteen tietuemäärä muuttunut');}
  items=ATLAS_EXPLAIN.candidates(data.murros,data.selitys,data.neon,sources);
  for(const t of ATLAS_EXPLAIN.topics){const o=el('option',t.label,$('topic'));o.value=t.id;}
  for(const id of ['topic','year','radius','type','query','research'])$(id).disabled=false;
  for(const id of ['topic','year','radius','type','query'])$(id).addEventListener('input',()=>{limit=24;render()});
  $('more').addEventListener('click',()=>{limit+=24;render()});$('research').addEventListener('click',loadResearch);$('approve').addEventListener('click',()=>{approved=true;verifySignal();render()});$('save-signal').addEventListener('click',saveSignal);
  $('status').textContent=items.length+' ehdokastietuetta · lukitut atlas- ja Neon-aineistot '+sources.date+'.';
  if(p.has('signaali')){try{await loadSeries();verifySignal()}catch(e){$('signal').textContent='Signaalia ei tarkistettu: '+e.message;}}
  else verifySignal();
  render();
 }catch(e){$('error').textContent='Selityslähteiden tarkistus epäonnistui: '+e.message;$('status').textContent='Hakua ei avata virheellisellä aineistolla.';}
}
boot();
