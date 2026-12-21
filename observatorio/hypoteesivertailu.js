'use strict';
(()=>{
 const H=ATLAS_HYPOTHESES,D=ATLAS_DESK,$=id=>document.getElementById(id);
 const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
 const btn=(text,parent,fn)=>{const b=el('button',text,parent);b.type='button';b.addEventListener('click',()=>guard(fn));return b};
 const opt=(s,v,label)=>{const o=el('option',label,s);o.value=v;return o};
 const uuid=()=>crypto.randomUUID();
 let draft=H.blank(),records=[],baseline=null,deskValid=false,dirty=false,sourceError='';
 const readDesk=()=>{const r=localStorage.getItem(D.KEY);return r?D.parse(r):[]};
 const guard=fn=>{try{$('error').textContent='';fn()}catch(e){$('error').textContent=e.message;}};
 const changes=()=>{dirty=true;$('save-status').textContent='Luonnoksessa tallentamattomia muutoksia.'};
 function refreshDesk(){try{records=readDesk();deskValid=true;sourceError='';}catch(e){deskValid=false;sourceError='Tutkimuspöytää ei voitu lukea: '+e.message;records=[];}}
 function selectRecords(s,list,current='',placeholder='Valitse kirjaus'){
  s.replaceChildren();opt(s,'',placeholder);
  for(const r of [...list].sort((a,b)=>a.title.localeCompare(b.title,'fi')))opt(s,r.id,r.title+' · '+D.label(D.TYPES,r.type));
  if(current&&!list.some(r=>r.id===current))opt(s,current,'Puuttuva tai muuttunut kirjaus · '+current);
  s.value=current;
 }
 function fill(){
  $('question').value=draft.question;$('from').value=draft.from;$('to').value=draft.to;$('conclusion').value=draft.conclusion;
  $('theme').replaceChildren();for(const t of ATLAS_CONTEXT.THEMES||[])opt($('theme'),t[0],t[1]);
  if(!$('theme').options.length){opt($('theme'),'','Kaikki teemat');for(const t of ATLAS_VOCABULARY.themes)opt($('theme'),t.slug,t.label)}
  if(draft.theme&&![...$('theme').options].some(o=>o.value===draft.theme))opt($('theme'),draft.theme,draft.theme);
  $('theme').value=draft.theme;render();
 }
 function recordDetail(parent,r){
  if(!r)return;
  el('p',D.label(D.TYPES,r.type)+' · '+D.label(D.STATUSES,r.status)+' · '+ATLAS_CONTEXT.summary(r.context),parent).className='muted';
  const d=el('details',null,parent);el('summary','Kirjauksen sisältö ja lähde',d);el('p',r.body,d);el('p','Lähde: '+(r.source||'Ei kirjattu'),d);if(r.url){const a=el('a','Avaa lähde',d);a.href=r.url;a.rel='noopener noreferrer';a.target='_blank'}if(r.limits)el('p','Rajaukset: '+r.limits,d);if(r.origin)el('p',r.origin.provider+' · '+r.origin.id+' · '+r.origin.version,d).className='muted';el('p','Tunniste: '+r.id,d).className='muted';
 }
 function field(parent,h,key,label,max,area=true){const l=el('label',label,parent),i=el(area?'textarea':'input',null,l);i.maxLength=max;i.value=h[key];i.addEventListener('input',()=>{h[key]=i.value;changes();if(key==='title'||key==='missing')drawMatrix()});return i}
 function choose(parent,h){const l=el('label','Arviointitila (oma arvio)',parent),s=el('select',null,l);for(const [v,t] of Object.entries(H.states))opt(s,v,t);s.value=h.state;s.addEventListener('change',()=>{h.state=s.value;changes();drawMatrix()})}
 function setDraft(d){draft=H.validate(d);changes();fill()}
 function candidateAdd(id){const r=records.find(r=>r.id===id);setDraft(H.add(draft,r,uuid()))}
 function incoming(){
  const q=new URLSearchParams(location.search),candidate=records.find(r=>r.id===q.get('ehdokas')),anchor=records.find(r=>r.id===q.get('kohde')),box=$('incoming');box.replaceChildren();box.hidden=!candidate&&!anchor;if(box.hidden)return;
  if(anchor){el('p','Selityskerroksen kohde: '+anchor.title,box);btn('Valitse kohteeksi',box,()=>{draft.anchor=anchor.id;draft.theme=anchor.context.theme;draft.from=anchor.context.from;draft.to=anchor.context.to;if(!draft.question)draft.question='Mikä selittää muutosta: '+anchor.title.slice(0,450)+'?';changes();fill()});}
  if(candidate&&H.eligible(candidate)){el('p','Selityskerroksen ehdokas: '+candidate.title,box);const b=btn('Lisää vertailuun',box,()=>candidateAdd(candidate.id));b.disabled=draft.hypotheses.length>=H.MAX_H||draft.hypotheses.some(h=>h.record===candidate.id)}
  else if(candidate){el('p','Saapunut aineisto: '+candidate.title+'. Valitse se näyttökirjaukseksi halutun vaihtoehdon kohdalla.',box)}
 }
 function evidenceEditor(parent,h){
  const area=el('div',null,parent);area.className='entry';el('h3','Liitä tutkimuspöydän kirjaus',area);
  const label=el('label','Kirjaus',area),select=el('select',null,label);selectRecords(select,records.filter(r=>r.id!==h.record),'');
  const role=el('label','Suhde tähän selitykseen',area),rs=el('select',null,role);opt(rs,'','Valitse suhde');for(const [v,t] of Object.entries(H.directions))opt(rs,v,t);
  const rl=el('label','Perustelu',area),reason=el('textarea',null,rl);reason.maxLength=600;reason.placeholder='Miksi havainto tukisi, haastaisi tai taustoittaisi juuri tätä väitettä?';
  select.addEventListener('change',()=>{const old=h.evidence.find(e=>e.record===select.value);rs.value=old?.direction||'';reason.value=old?.reason||''});
  const save=btn('Liitä / päivitä arvio',area,()=>{if(!select.value||!rs.value||!reason.value.trim())throw Error('Valitse kirjaus, suhde ja perustelu.');const list=h.evidence.filter(e=>e.record!==select.value);const next={...h,evidence:[...list,{record:select.value,direction:rs.value,reason:reason.value,revision:records.find(r=>r.id===select.value)?.updated||''}]};setDraft({...draft,hypotheses:draft.hypotheses.map(x=>x.id===h.id?next:x)})});save.disabled=!deskValid||!records.length;
 }
 function drawMatrix(){
  const v=H.inspect(draft,records),root=$('matrix');root.replaceChildren();if(!v.rows.length){el('p','Lisää selitysvaihtoehtoja vertailuun.',root);return}
  const table=el('table',null,root),head=el('thead',null,table),hr=el('tr',null,head);for(const t of ['Selitys','Mahd. tuki','Mahd. haaste','Tausta','Tarkistamatta / puuttuu','Avoin tieto / tila'])el('th',t,hr).scope='col';
  const body=el('tbody',null,table);
  for(const row of v.rows){const h=row.h,c=row.counts,tr=el('tr',null,body);el('th',h.title||'Nimetön',tr).scope='row';for(const n of [c.support,c.challenge,c.context])el('td',String(n),tr);el('td',c.unchecked+' / '+c.missing+(c.shared?' · '+c.shared+' yhteistä kirjausta':''),tr);el('td',(h.missing||'Ei kirjattu')+' · '+H.states[h.state],tr)}
 }
 function render(){
  $('status').textContent=sourceError||records.length+' tutkimuspöydän kirjausta käytettävissä.';$('save-desk').disabled=!deskValid;
  selectRecords($('anchor'),records,draft.anchor,'Ei kohdekirjausta');const a=$('anchor-info');a.replaceChildren();const anchor=records.find(r=>r.id===draft.anchor);if(anchor)recordDetail(a,anchor);else if(draft.anchor)el('p','Kohdekirjaus puuttuu. Palauta tutkimuspöydän aineisto tai valitse uusi kohde.',a).className='warning';
  const choices=records.filter(r=>H.eligible(r)&&!draft.hypotheses.some(h=>h.record===r.id));selectRecords($('candidate'),choices,'','Valitse selitysehdokas');$('add-record').disabled=!choices.length||draft.hypotheses.length>=H.MAX_H;$('add-manual').disabled=draft.hypotheses.length>=H.MAX_H;
  $('count').textContent=draft.hypotheses.length+' / '+H.MAX_H+' vaihtoehtoa';incoming();
  const root=$('hypotheses');root.replaceChildren();const view=H.inspect(draft,records);
  for(const [i,row] of view.rows.entries()){
   const h=row.h,card=el('article',null,root);card.className='hypothesis';el('h3','Vaihtoehto '+(i+1),card);
   field(card,h,'title','Selityksen nimi',160,false);
   if(row.linked)recordDetail(card,row.linked);else if(row.unresolved)el('p','Lähtökirjaus puuttuu · '+h.record,card).className='warning';
   field(card,h,'claim','Täsmennetty selitysväite',700);field(card,h,'expected','Mitä pitäisi havaita, jos selitys pitää?',500);field(card,h,'falsifier','Mikä havainto haastaisi selityksen?',500);field(card,h,'missing','Mitä tietoa vielä puuttuu?',500);choose(card,h);
   el('h3','Havainnot ja tulkinnat',card);
   for(const e of row.evidence){const box=el('div',null,card);box.className='entry';box.dataset.direction=e.direction;el('strong',H.directions[e.direction]+' · '+(e.entry?.title||'Puuttuva kirjaus'),box);el('p',e.reason,box);if(e.entry)recordDetail(box,e.entry);else el('p','Tunniste '+e.record+' ei ole tutkimuspöydällä.',box).className='warning';
    el('p',e.checked?'Lähde merkitty itse tarkistetuksi (ei riippumaton varmennus).':e.present?'Lähde vielä tarkistettava tai puuttuu.':'Ei käytettävissä.',box).className='muted';if(e.stale)el('p','Kirjaus on muuttunut liittämisen jälkeen. Tarkista tulkinta ja päivitä arvio.',box).className='warning';if(e.shared)el('p','Sama kirjaus myös toisessa vaihtoehdossa.',box).className='warning';
    btn('Poista liitos',box,()=>setDraft({...draft,hypotheses:draft.hypotheses.map(x=>x.id===h.id?{...x,evidence:x.evidence.filter(y=>y.record!==e.record)}:x)}))}
   if(!row.evidence.length)el('p','Ei liitettyjä havaintoja. Tämä ei ole näyttö selitystä vastaan.',card).className='muted';
   evidenceEditor(card,h);
   if(h.record){const edges=D.edges(records).filter(e=>e.target===h.record&&(e.type==='tukee'||e.type==='haastaa'));if(edges.length){const d=el('details',null,card);el('summary','Tutkimuspöydän aiemmat näyttösuhteet (ei tuotu automaattisesti)',d);for(const e of edges)el('p',(records.find(r=>r.id===e.from)?.title||e.from)+' · '+D.label(D.REL_TYPES,e.type)+' · '+D.label(D.REL_STATUS,e.status)+' · '+e.reason,d)}}
   btn('Poista vaihtoehto',card,()=>{if(confirm('Poistetaanko tämä vaihtoehto ja sen vertailuliitokset luonnoksesta? Tutkimuspöydän kirjauksia ei poisteta.'))setDraft({...draft,hypotheses:draft.hypotheses.filter(x=>x.id!==h.id)})});
  }
  drawMatrix();
 }
 function saveDraft(){const payload=H.pack(draft);if(localStorage.getItem(H.KEY)!==baseline)throw Error('Luonnos muuttui toisessa välilehdessä. Vie nykyinen luonnos JSON-tiedostona ennen sivun päivittämistä.');localStorage.setItem(H.KEY,payload);baseline=payload;dirty=false;$('save-status').textContent='Luonnos tallennettu tähän selaimeen.'}
 function saveDesk(){
  const current=readDesk(),report=H.report(draft,current);const context=ATLAS_CONTEXT.normalize(draft);if(report.text.length>12000)throw Error('Kooste ylittää tutkimuspöydän 12 000 merkin rajan. Tiivistä arvioita tai vie luonnos JSON-tiedostona.');const now=new Date().toISOString();
  const r=D.validate({id:'hvp-'+uuid(),type:'paatelma',status:'tarkistettava',title:('Hypoteesivertailu · '+draft.question).slice(0,200),body:report.text,source:'Käyttäjän hypoteesivertailu · lähteet yksilöity koosteessa ja viittauksissa',limits:'Käyttäjän vertailu, ei riippumaton varmennus. Ei automaattista pisteytystä eikä syy-yhteyden tai vastanäytön luokittelua.',context,effective:context,moduleId:'',pathId:'',stepId:'',term:'',refs:report.refs,relations:[],comparison:H.pack(draft),created:now,updated:now});
  localStorage.setItem(D.KEY,D.pack(D.merge(current,[r]).records));refreshDesk();render();$('save-status').textContent='Uusi tarkistettava kooste ja rakenteinen vertailuotos kirjattu tutkimuspöydälle. Luonnos tallennetaan erikseen. ';const a=el('a','Avaa mekanismiverkosto',$('save-status'));a.href='mekanismiverkosto.html?vertailu='+encodeURIComponent(r.id);
 }
 function exportDraft(){const url=URL.createObjectURL(new Blob([H.pack(draft)],{type:'application/json'})),a=el('a',null,document.body);a.href=url;a.download='hypoteesivertailu.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 for(const k of ['question','conclusion','theme','from','to'])$(k).addEventListener('input',()=>{draft[k]=['from','to'].includes(k)?Number($(k).value):$(k).value;changes()});
 $('anchor').addEventListener('change',()=>{draft.anchor=$('anchor').value;changes();render()});
 $('add-record').addEventListener('click',()=>guard(()=>candidateAdd($('candidate').value)));
 $('add-manual').addEventListener('click',()=>guard(()=>setDraft({...draft,hypotheses:[...draft.hypotheses,H.alternative(uuid())]})));
 $('save-draft').addEventListener('click',()=>guard(saveDraft));$('save-desk').addEventListener('click',()=>guard(saveDesk));$('export').addEventListener('click',()=>guard(exportDraft));
 $('new').addEventListener('click',()=>guard(()=>{if(confirm('Aloitetaanko uusi vertailu? Nykyinen luonnos kannattaa ensin viedä JSON-tiedostona. Tallennetut tutkimuspöydän kirjaukset säilyvät.'))setDraft(H.blank())}));
 $('import').addEventListener('change',async()=>{const f=$('import').files[0];if(!f)return;try{if(f.size>1000000)throw Error('Vertailutiedosto liian suuri.');const d=H.parse(await f.text());if(confirm('Korvataanko näkyvä luonnos tuodulla vertailulla?'))setDraft(d)}catch(e){$('error').textContent=e.message}finally{$('import').value=''}});
 window.addEventListener('storage',e=>{if(e.key===D.KEY||e.key===null){refreshDesk();render()}else if(e.key===H.KEY)$('save-status').textContent='Luonnos muuttui toisessa välilehdessä; tallenna oma työ JSON-tiedostona ennen päivitystä.'});
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
 guard(()=>{refreshDesk();baseline=localStorage.getItem(H.KEY);if(baseline)draft=H.parse(baseline);fill()});
})();
