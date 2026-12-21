'use strict';
(()=>{
 const P=ATLAS_PHENOMENON,C=ATLAS_CONTEXT,D=ATLAS_DESK,$=id=>document.getElementById(id);
 const el=(tag,txt,parent,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;if(parent)parent.append(n);return n};
 const link=(text,url,parent,external=false)=>{const a=el('a',text,parent);a.href=url;if(external){a.target='_blank';a.rel='noopener'}return a};
 const fmt=v=>new Intl.NumberFormat('fi-FI',{maximumFractionDigits:4}).format(v);
 let state=P.read(location.search),sources={},states={series:'loading',history:'loading',neon:'loading'},errors={},view=null,records=[],deskError='',drafts=new Map();
 const labels={series:'Turso- ja skannerisarjat',history:'Murrosatlas',neon:'Neon-ilmiöt'};
 const empty=(parent,message)=>el('p',message,parent,'empty');
 const stateKey=()=>JSON.stringify(state.context);
 const option=(parent,id,label)=>{const n=el('option',label,parent);n.value=id};
 for(const [id,title] of P.options())option($('theme'),id,title);
 for(const [id,title] of C.REGIONS)option($('region'),id,title);
 for(const [id,title] of C.PEERS)option($('peers'),id,title);
 function loadRecords(){try{const raw=localStorage.getItem(D.KEY);records=raw?D.parse(raw):[];deskError=''}catch(e){records=[];deskError=e.message}}
 const toggles=new Map();
 for(const d of ATLAS_DIRECTIONS){const label=el('label',null,$('directions'),'direction-toggle');label.style.setProperty('--direction',d.color);const c=el('input',null,label);c.type='checkbox';c.checked=state.directions.includes(d.id);el('span',d.name,label);toggles.set(d.id,c);c.onchange=()=>{state.directions=ATLAS_DIRECTIONS.filter(x=>toggles.get(x.id).checked).map(x=>x.id);persist();render()}}
 function controls(){for(const k of ['theme','from','to','region','peers'])$(k).value=String(state.context[k]);for(const [id,c] of toggles)c.checked=state.directions.includes(id)}
 function persist(){try{history.replaceState(null,'',location.pathname+P.write(state))}catch(_){}}
 function change(){
  const from=Number($('from').value),to=Number($('to').value);
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<1850||to>2050||from>=to){$('error').textContent='Valitse nouseva vuosiväli 1850–2050. Aiempi rajaus pysyy käytössä.';return false}
  drafts.set(stateKey(),$('note').value);state.context=C.normalize({theme:$('theme').value,from,to,region:$('region').value,peers:$('peers').value});$('note').value=drafts.get(stateKey())||'';$('error').textContent='';persist();render();return true
 }
 for(const k of ['theme','from','to','region','peers'])$(k).onchange=change;
 $('all').onclick=()=>{state.directions=ATLAS_DIRECTIONS.map(d=>d.id);controls();persist();render()};
 function status(){
  $('source-status').replaceChildren();for(const id of Object.keys(labels)){const s=sources[id];let text=labels[id]+': '+(states[id]==='loading'?'ladataan':states[id]==='error'?'ei käytettävissä':id==='series'?s.manifest.date+' · '+s.by.size+' sarjaa · tarkisteet täsmäävät':s.commit.slice(0,7)+' · '+s.map.size+' tietuetta · tarkiste täsmää');const n=el('span',text,$('source-status'));if(errors[id])n.title=errors[id]}
 }
 function series(parent,row,comparison=false){
  const r=row.series,w=row.window,a=el('article',null,parent);el('h3',r.title,a);el('p',[r.unit||'yksikköä ei ilmoitettu',r.group||'ryhmä ei eritelty',r.yearBasis||'vuosiperustaa ei ilmoitettu',r.dataClass].filter(Boolean).join(' · '),a,'muted');
  if(w.first){const v=el('div',null,a,'values');el('span',w.first.year+': '+fmt(w.first.value),v);if(w.last.year!==w.first.year)el('span',w.last.year+': '+fmt(w.last.value),v);el('p',w.available+' / '+w.slots+' '+(comparison?'yhteistä':'saatavilla olevaa')+' vuosipaikkaa valitussa historiallisessa jaksossa',a,'muted')}else el('p','Ei arvoja valitulla historiallisella aikavälillä.',a,'muted');
  const end=Math.min(state.context.to,2025);if(state.context.from<end)link('Avaa aikasarja','aikasarjavertailu.html?'+new URLSearchParams({a:r.id,alku:state.context.from,loppu:end}),a);
  if(row.url){el('span',' · ',a);link('Lukittu lähdeotos',row.url,a,true)}if(r.note)el('p',r.note,a,'muted');
 }
 function historical(parent,x){const a=el('article',null,parent);el('h3',x.title,a);el('p',x.year_start+'–'+x.year_end+' · '+x.type+' · lähteen ajoitus'+(x.year_end>2025?' (sisältää myös tulevaisuutta)':''),a,'muted');link('Murrosatlas · lukittu lähde',sources.history.url,a,true);el('p','Tapahtuma on tutkimusankkuri; sen ajallinen osuminen ei osoita vaikutusta valittuun ilmiöön.',a,'muted')}
 function concept(parent,x,future){const a=el('article',null,parent);el('h3',x.title,a);el('p',x.start+'–'+x.end+' · lähteen tarkistustila: '+(x.status||'ei ilmoitettu')+(future?' · tulevaisuushypoteesi':' · tutkimusilmiö'),a,'muted');if(x.question)el('p',x.question,a);if(x.learning)el('p',x.learning,a,'muted');link('Neon-otos · lukittu lähde',sources.neon.url,a,true)}
 function tools(parent,d){const box=el('div',null,parent,'links');el('h3','Jatka tarkastelua',box);for(const l of d.links){const a=el('div',null,box,'tool');link(l.module.title,l.transfer.url,a,true);if(l.question)el('p',l.question,a);if(l.task)el('p',l.task,a);if(l.context.theme!==state.context.theme)el('p','Taustatarkastelun teema: '+(C.THEMES.find(x=>x[0]===l.context.theme)?.[1]||l.context.theme),a,'scope-note');if(l.transfer.applied.length)el('p','Välitetään: '+l.transfer.applied.join(' · '),a,'scope');if(l.transfer.pending.length)el('p','Valitse kohteessa tarvittaessa: '+l.transfer.pending.join(', '),a,'scope-note');for(const note of l.transfer.notes)el('p',note,a,'scope-note')}}
 function render(){
  view=P.build(state,sources);const c=state.context,q=C.write('',c);$('question').textContent=view.question;$('context').textContent=C.summary(c);status();
  $('coverage').textContent=view.profile?'Kuuden kuratoidun teeman aineisto- ja ilmiöankkureita. Kattavuus vaihtelee suunnittain; valitse työkalu jatkotarkasteluun.':'Tälle teemalle ei ole vielä kuratoituja ankkureita. Näytetään kompassin tutkimusvälineet, ei tekaistuja havaintoja.';
  $('back').href='index.html'+q+(state.origin?'#'+state.origin:'');$('path').href=ATLAS_PATH_STATE.startLink('',c).href;$('path').textContent=view.path?'Teeman tutkimuspolku':'Tutkimuspolut (valitse teema)';$('desk').href=$('desk-open').href=D.link('',c);$('data').href='aineistot.html'+q;$('cross').href='ristiinanalyysi.html'+q+(state.origin?'&suunta='+encodeURIComponent(state.origin):'');
  const root=$('cards');root.replaceChildren();if(!view.cards.length)empty(root,'Valitse vähintään yksi tarkastelusuunta.');
  for(const d of view.cards){const a=el('section',null,root,'card');a.style.setProperty('--direction',d.color);el('p',d.dir,a,'direction-name');el('h2',d.name,a);el('p',d.links[0]?.question||d.question,a,'question');const e=el('div',null,a,'evidence');
   if(d.id==='tilastot'||d.id==='alueet'||d.id==='peili'){
    if(d.id==='peili')el('p','Lukitussa aikasarjaotoksessa maittaiset sarjat eivät kata kaikkia ilmiöitä. Varsinainen Suomen ja verrokkien vertailu tehdään Pohjoismaisessa peilissä.',e,'muted');
    if(d.id==='peili'&&d.evidence.length)el('p','Ruotsi ja Tanska, työllisyysaste 25–29-vuotiailla: vain yhteiset vuodet. Suomen tai Norjan vastaavaa sarjaa ei ole tähän rinnastukseen lukitussa otoksessa. Ei erkaantumislaskentaa.',e,'notice');
    if(d.id==='alueet')el('p','Alueelliset esimerkkisarjat ovat saatavilla vain osasta teemoja ja maakuntia; kansallisia arvoja ei siirretä maakunnille.',e,'muted');
    d.evidence.forEach(r=>series(e,r,d.id==='peili'));if(!d.evidence.length)empty(e,states.series==='loading'?'Aikasarjoja ladataan…':states.series==='error'?'Aikasarjaotos ei käytettävissä.':'Rajaukseen ei ole valittua vastaavaa sarjaa tässä otoksessa.');
   }else if(d.id==='historia'||d.id==='paatokset'){d.evidence.forEach(x=>historical(e,x));if(!d.evidence.length)empty(e,states.history==='loading'?'Murrosatlas latautuu…':states.history==='error'?'Murrosatlas ei käytettävissä.':'Ei kuratoitua historiallista ankkuria valitulla jaksolla.')}
   else if(d.id==='mekanismit'||d.id==='tulevaisuus'){d.evidence.forEach(x=>concept(e,x,d.id==='tulevaisuus'));if(!d.evidence.length)empty(e,d.id==='tulevaisuus'&&c.to<=2025?'Tulevaisuushypoteeseja varten ulota aikaväli vuoteen 2026 tai myöhemmäksi.':states.neon==='loading'?'Neon-otos latautuu…':states.neon==='error'?'Neon-otos ei käytettävissä.':'Ei kuratoitua ilmiöankkuria tällä jaksolla.')}
   else if(d.id==='havainto'){const matched=P.ownRecords(records,c);el('p','Paikalliset kirjaukset: '+matched.length+' (sama teema, leikkaava aikaväli ja valitut rajaukset). Tarkistustila on käyttäjän arvio.',e,'muted');if(deskError)empty(e,'Tutkimuspöytä ei käytettävissä: '+deskError);for(const r of matched.slice(0,8)){const x=el('article',null,e);el('h3',r.title,x);el('p',r.type+' · '+r.status,x,'muted');link('Avaa kirjaus','paattelyverkosto.html?'+new URLSearchParams({kirjaus:r.id}),x)}if(matched.length>8)link('Avaa kaikki tutkimuspöydältä',D.link('',c),e)}
   tools(a,d);
  }
  $('save').disabled=!view.cards.length;$('save-status').textContent='';
 }
 function snapshot(){return {format:'TTT-ilmioanalyysi',version:1,context:state.context,directions:state.directions,question:view.question,sourceStates:{...states},sources:{series:sources.series?.manifest.files.map(x=>({source:x.source,commit:x.commit,sha256:x.sha256}))||[],history:sources.history?.commit||null,neon:sources.neon?.commit||null},cards:view.cards.map(d=>({direction:d.id,anchors:d.evidence.map(x=>x.series?{id:x.series.id,unit:x.series.unit,group:x.series.group,dataClass:x.series.dataClass,yearBasis:x.series.yearBasis,first:x.window.first,last:x.window.last,available:x.window.available,slots:x.window.slots}: {id:x.id,title:x.title,status:x.status||x.type}),tools:d.links.map(l=>({id:l.id,context:l.context,url:l.transfer.url,applied:l.transfer.applied,pending:l.transfer.pending}))})),note:$('note').value.trim(),limits:'Kooste ja tutkimushypoteesit, ei todistettua syy-yhteyttä. Puuttuva aineisto ei ole nolla. Paikallinen kirjaus ilman tietokantakirjoituksia.'}}
 $('share').onclick=async()=>{if(!change())return;try{await navigator.clipboard.writeText(location.href);$('share-status').textContent='Linkki kopioitu';$('share-fallback').hidden=true}catch(_){$('share-fallback').value=location.href;$('share-fallback').hidden=false;$('share-fallback').focus();$('share-fallback').select()}};
 $('save').onclick=()=>{if(!change())return;try{const v=snapshot();if(!v.note)throw Error('Kirjaa ensin oma tulkinta tai kysymys.');if(!v.cards.length)throw Error('Valitse vähintään yksi suunta.');const old=localStorage.getItem(D.KEY),existing=old?D.parse(old):[],now=new Date().toISOString();
  const body=v.note+'\n\nTarkastelusuunnat ja lähdeankkurit:\n'+v.cards.map(c=>c.direction+': '+(c.anchors.map(a=>a.id).join(', ')||'ei lähdeankkureita')).join('\n')+'\nOtosversiot: '+JSON.stringify(v.sources)+'\nLähteiden tila: '+JSON.stringify(v.sourceStates);
  const rec=D.validate({id:'phenomenon-'+crypto.randomUUID(),title:'Ilmiöanalyysi: '+(C.THEMES.find(x=>x[0]===v.context.theme)?.[1]||v.context.theme),body,type:'hypoteesi',status:'tarkistettava',source:'TTT · Ilmiöanalyysi, vaihe 32',url:location.href,limits:v.limits,context:v.context,effective:v.context,moduleId:'ttt:observatorio/ilmioanalyysi.html',created:now,updated:now,refs:[],relations:[]});
  localStorage.setItem(D.KEY,D.pack(D.merge(existing,[rec]).records));loadRecords();render();$('save-status').textContent='Tallennettu paikallisesti tarkistettavaksi.';
 }catch(e){$('save-status').textContent=e.message}};
 $('export').onclick=()=>{if(!change())return;const u=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'})),a=el('a',null,document.body);a.href=u;a.download='ilmioanalyysi.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)};
 loadRecords();controls();persist();render();
 for(const [k,load] of [['series',()=>ATLAS_SITUATION_SOURCES.series()],['history',()=>ATLAS_TIMELINE_SOURCES.history()],['neon',()=>ATLAS_FEEDBACK_SOURCES.neon()]])Promise.resolve().then(load).then(s=>{sources[k]=s;states[k]='ready';render()}).catch(e=>{states[k]='error';errors[k]=e.message;render()});
})();
