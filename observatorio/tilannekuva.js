'use strict';
(()=>{
 const C=ATLAS_CAPABILITIES,D=ATLAS_DESK,M=ATLAS_MECHANISMS,H=ATLAS_HYPOTHESES,$=id=>document.getElementById(id);
 const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
 const link=(parent,title,url)=>{try{const u=new URL(url,location.href);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return;const a=el('a',title,parent);a.href=u.href;return a}catch{}};
 const opt=(s,v,t)=>{const o=el('option',t,s);o.value=v;return o};
 const fmt=n=>new Intl.NumberFormat('fi-FI',{maximumSignificantDigits:6}).format(n);
 let records=[],atlas=new Map(),series=null,graph=null,range=[2008,2025],draft=C.blank(),view=null,validDesk=false,limit=20;
 const errors={};
 const readDesk=()=>{const r=localStorage.getItem(D.KEY);return r?D.parse(r):[]};
 const guard=fn=>{try{$('error').textContent='';fn()}catch(e){$('error').textContent=e.message}};
 const q=new URLSearchParams(location.search);
 function svg(tag,attrs,parent){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(parent)parent.append(n);return n}
 function spark(parent,w,from,to){
  if(w.points.length<2)return;const ys=w.points.map(p=>p.value),min=Math.min(...ys),max=Math.max(...ys),g=svg('svg',{viewBox:'0 0 280 60',class:'spark',role:'img','aria-label':'Mittarin numeeriset vuosipaikat; pienin '+fmt(min)+', suurin '+fmt(max)},parent);
  svg('line',{x1:0,y1:55,x2:280,y2:55},g);
  let d='',prev=null;for(const p of w.points){const x=3+(p.year-from)/(to-from)*274,y=max===min?30:5+(max-p.value)/(max-min)*50;d+=(prev===p.year-1?' L':' M')+x+' '+y;svg('circle',{cx:x,cy:y,r:1.6,fill:'currentColor'},g);prev=p.year}
  svg('path',{d},g);
 }
 function drawIndicators(){
  const root=$('indicators');root.replaceChildren();for(const c of C.capabilities){const card=el('article',null,root);card.className='ability';card.style.setProperty('--c',c.color);el('h3',c.title,card);el('p',c.question,card).className='muted';
   for(const spec of C.indicators[c.id]){const box=el('div',null,card);box.className='metric';const s=series?.by.get(spec.id);if(!s){el('p',spec.id,box);el('p','Lähde ei käytettävissä.',box).className='warning';continue}
    const w=C.seriesWindow(s,...range);el('strong',s.title,box);el('p',spec.note,box).className='muted';
    if(w.first){const line=el('div',null,box);line.className='values';const a=el('div',null,line);el('div',String(w.first.year),a).className='year';el('span',fmt(w.first.value),a).className='num';
      if(w.delta!==null){el('span','→',line);const b=el('div',null,line);el('div',String(w.last.year),b).className='year';el('span',fmt(w.last.value),b).className='num';el('span',(w.delta>0?'+':'')+fmt(w.delta)+' (yksikön muutos)',line).className='chip'}
      el('p',(s.unit||'Yksikkö ei ilmoitettu')+' · '+(s.group||'Ryhmää ei eritelty')+' · '+w.available+' numeerista vuosipaikkaa, '+w.missing+' puuttuu rajauksesta',box).className='muted';spark(box,w,...range);
    }else el('p','Ei numeerisia vuosipaikkoja valitulla jaksolla.',box).className='warning';
    el('p','Arvolaji: '+(s.dataClass||'ei eritelty')+' · Aikaperuste: '+(s.yearBasis||'ei eritelty'),box).className='muted';
    const p=el('p',null,box);link(p,'Aikasarja ja alkuperäiset arvot','aikasarjavertailu.html?'+new URLSearchParams({a:s.id,alku:range[0],loppu:range[1]}));if(s.urls?.[0]){el('span',' · ',p);link(p,'Lähde',s.urls[0])}
    const detail=el('details',null,box);el('summary','Lähdeversio ja rajaukset',detail);el('p',s.id+' · '+s.commit,detail);el('p',s.note||'Ei lisähuomautusta.',detail);el('p',s.coverage.basis,detail);
   }
  }
 }
 function updateDesk(){try{records=readDesk();graph=M.build(records,H,D);validDesk=true;delete errors.desk;}catch(e){records=[];graph=null;validDesk=false;errors.desk='Tutkimuspöytä: '+e.message;}fillTargets();drawOverview();drawNetwork();$('save').disabled=!validDesk;}
 function status(){$('status').textContent=(series?'Lukittu aikasarjaotos '+series.manifest.date+' · ':'Aikasarjoja ei ladattu · ')+atlas.size+' lähdemekanismia · '+records.length+' paikallista kirjausta.'+(Object.keys(errors).length?' '+Object.values(errors).join(' | '):'')}
 function fillTargets(){
  const s=$('target'),prior=s.value;s.replaceChildren();opt(s,'','Valitse kohde');
  for(const a of atlas.values())opt(s,'atlas:'+a.id,'Atlas · '+a.title+' ('+a.state+')');
  const relevant=records.filter(r=>['hypoteesi','mekanismi'].includes(r.type)||r.comparison!==undefined);
  for(const r of relevant)opt(s,'desk:'+r.id,'Tutkimuspöytä · '+r.title);
  if(prior&&[...s.options].some(o=>o.value===prior))s.value=prior;else if(!draft.target.id&&q.get('kohde')&&relevant.some(r=>r.id===q.get('kohde'))){s.value='desk:'+q.get('kohde');selectTarget(false)}
  else if(draft.target.id){const v=draft.target.kind+':'+draft.target.id;if([...s.options].some(o=>o.value===v))s.value=v;}
  drawTarget();drawEffects();
 }
 function drawTarget(){
  const root=$('target-detail');root.replaceChildren();const t=draft.target;if(!t.id)return;
  const r=t.kind==='atlas'?atlas.get(t.id):records.find(r=>r.id===t.id);
  if(!r){el('p','Kohde puuttuu; valitse uudelleen ennen tallennusta.',root).className='warning';return}
  el('strong',r.title,root);el('p',t.kind==='atlas'?'Lähteen oma näyttötila: '+r.state:D.label(D.STATUSES,r.status),root).className='muted';
  const d=el('details',null,root);el('summary','Kohteen sisältö ja lähde',d);el('p',r.summary||r.body,d);if(r.source)el('p',r.source,d);if(r.url)link(d,'Avaa lähde',r.url);
  if(t.kind==='desk'){const n=graph?.nodes.find(n=>n.recordId===t.id);if(n)el('p',n.cases.length+' vertailuun liitetty · sama tunniste, ei riippumaton näyttö.',root).className='muted';link(root,'Avaa mekanismiverkosto','mekanismiverkosto.html')}
  const revision=t.kind==='atlas'?r.version:r.updated;if(revision!==t.revision)el('p','Kohde muuttunut valinnan jälkeen. Valitse se uudelleen ennen tallennusta.',root).className='warning';
 }
 function selectTarget(reset=true){
  const [kind,...rest]=$('target').value.split(':'),id=rest.join(':'),r=kind==='atlas'?atlas.get(id):records.find(r=>r.id===id);
  if(reset&&draft.target.id&&draft.target.kind+':'+draft.target.id!==$('target').value&&Object.values(draft.effects).some(e=>e.direction!=='unknown'||e.reason||e.evidence.length)&&!confirm('Vaihda kohde ja tyhjennä nykyiset tallentamattomat vaikutusarviot?')){$('target').value=draft.target.kind+':'+draft.target.id;return}
  if(reset)draft=C.blank(...range);
  if(r)draft.target={kind,id,title:r.title.slice(0,200),revision:kind==='atlas'?r.version:r.updated};
  drawTarget();drawEffects();
 }
 function drawEffects(){
  const root=$('effects');root.replaceChildren();
  for(const c of C.capabilities){const box=el('article',null,root);box.className='ability';box.style.setProperty('--c',c.color);el('h3',c.title,box);const x=draft.effects[c.id];
   const l=el('label','Vaikutussuunta (oma tulkinta)',box),select=el('select',null,l);for(const [v,t] of Object.entries(C.directions))opt(select,v,t);select.value=x.direction;select.addEventListener('change',()=>x.direction=select.value);
   const rl=el('label','Perustelu, ehdot ja epävarmuus',box),reason=el('textarea',null,rl);reason.maxLength=700;reason.value=x.reason;reason.addEventListener('input',()=>x.reason=reason.value);
   const list=records.filter(r=>r.id!==draft.target.id&&['tilasto','historia','naytto','vastanaytto','paatelma'].includes(r.type));
   for(let i=0;i<3;i++){const ll=el('label','Havaintoviite '+(i+1)+' (valinnainen)',box),s=el('select',null,ll);opt(s,'','Ei viitettä');for(const r of list)opt(s,r.id,r.title);const old=x.evidence[i];if(old&&!list.some(r=>r.id===old.id))opt(s,old.id,'Puuttuva tai muuttunut · '+old.id);s.value=old?.id||'';
    s.addEventListener('change',()=>{const r=records.find(r=>r.id===s.value);const next=[...x.evidence];if(r)next[i]={id:r.id,revision:r.updated};else next.splice(i,1);x.evidence=next.filter(Boolean);drawEffects()});
   }
   for(const e of x.evidence){const r=records.find(r=>r.id===e.id);el('p',(r?.title||e.id)+' · '+(!r?'puuttuu':r.updated!==e.revision?'muuttunut':D.label(D.STATUSES,r.status)),box).className='muted'}
  }
 }
 function drawOverview(){
  view=C.overview(records,atlas,...range);const root=$('totals');root.replaceChildren();const t=el('table',null,root),head=el('thead',null,t),hr=el('tr',null,head);for(const n of ['Kyky','Vahvistaa','Heikentää','Kaksisuuntainen','Ei arvioitu'])el('th',n,hr);const body=el('tbody',null,t);
  for(const c of C.capabilities){const x=view.counts.find(x=>x.id===c.id),tr=el('tr',null,body);el('th',c.title,tr);for(const k of ['strengthen','weaken','mixed','unknown'])el('td',String(x[k]),tr)}
  const ts=$('tensions');ts.replaceChildren();el('h3','Mahdolliset kykyjen väliset jännitteet',ts);if(!view.tensions.length)el('p','Ei kirjattuja vastakkaissuuntaisia arvioita tällä rajauksella.',ts).className='muted';for(const t of view.tensions.slice(0,60))el('p',t.title+' · '+t.description,ts).className='entry';if(view.tensions.length>60)el('p','Näytetään ensimmäiset 60; JSON sisältää kaikki.',ts).className='muted';
  const a=$('assessments');a.replaceChildren();el('h3',view.assessments.length+' tallennettua arviota',a);
  if(!view.assessments.length)el('p','Tallenna ensimmäinen kykyarvio yllä. Nollat tarkoittavat kirjausten puuttumista.',a).className='muted';
  for(const v of view.assessments.slice(0,limit)){const box=el('article',null,a);box.className='entry';el('h3',v.a.target.title,box);el('p',v.a.from+'–'+v.a.to+' · '+D.label(D.STATUSES,v.record.status)+' · kohde '+v.targetState,box).className='muted';
   for(const x of v.effects){const d=el('details',null,box);el('summary',x.title+' · '+C.directions[x.direction],d);el('p',x.reason||'Ei perustelua.',d);if(!x.evidence.length)el('p','Ei havaintoviitettä.',d).className='warning';for(const e of x.evidence){el('p',(e.record?.title||e.id)+' · '+e.state,d);if(e.record?.url)link(d,'Avaa lähde',e.record.url);}}
  }
  for(const w of view.warnings)el('p','Virheellinen arvio '+w.title+' · '+w.message,a).className='warning';$('more').hidden=view.assessments.length<=limit;$('export').disabled=!validDesk;
 }
 function drawNetwork(){const root=$('network');root.replaceChildren();if(!graph){el('p','Tutkimuspöytä ei ole käytettävissä.',root);return}
  const scoped=new Set(graph.cases.filter(c=>c.structured&&c.from<=range[1]&&c.to>=range[0]).map(c=>c.id)),recurring=graph.recurring.filter(n=>n.cases.filter(id=>scoped.has(id)).length>1);
  el('p',scoped.size+' aikaväliin limittyvää vertailua · '+recurring.length+' toistuvaa mekanismitunnistetta · '+graph.gaps.filter(g=>scoped.has(g.caseId)).length+' avointa kohtaa sisältävää vaihtoehtoa.',root);
  for(const n of recurring.slice(0,12)){el('p',n.title+' · '+n.cases.filter(id=>scoped.has(id)).length+' vertailua',root)}
  const gaps=graph.gaps.filter(g=>scoped.has(g.caseId));for(const g of gaps.slice(0,12)){const d=el('details',null,root);el('summary',g.title,d);for(const item of g.items)el('p',item,d);link(d,'Tutki vertailua','mekanismiverkosto.html?vertailu='+encodeURIComponent(g.caseId))}
 }
 function apply(){const from=$('from').value,to=$('to').value;range=C.range(Number(from),Number(to));draft.from=range[0];draft.to=range[1];limit=20;drawIndicators();drawOverview();drawNetwork()}
 function save(){
  if(!validDesk)throw Error('Tutkimuspöytä ei käytettävissä.');const a=C.validate(draft),current=readDesk(),v=C.inspect(a,current,atlas);if(v.targetState!=='saatavilla')throw Error('Kohde muuttunut tai poistunut. Valitse se uudelleen.');
  const report=C.report(a,current,atlas),context=ATLAS_CONTEXT.normalize({from:a.from,to:a.to}),now=new Date().toISOString();
  const r=D.validate({id:'cap-'+crypto.randomUUID(),type:'paatelma',status:'tarkistettava',title:('Neljän kyvyn arvio · '+a.target.title).slice(0,200),body:report.text,source:'Käyttäjän kykyarvio · '+a.target.id+' · '+a.target.revision,limits:'Ei mitattu vaikutus tai kausaalinen päätelmä. Suunnat ovat käyttäjän arvioita; puuttuva tieto ei merkitse vaikutuksen puuttumista.',context,effective:context,refs:report.refs,relations:[],capabilityAssessment:JSON.stringify(a),created:now,updated:now});
  localStorage.setItem(D.KEY,D.pack(D.merge(current,[r]).records));$('save-status').textContent='Uusi tarkistettava kykyarvio tallennettu. ';link($('save-status'),'Avaa tutkimuspöytä','tutkimuspoyta.html');draft=C.blank(...range);updateDesk();$('target').value='';drawTarget();drawEffects();status()
 }
 function download(){if(!validDesk||!view)throw Error('Kooste ei käytettävissä.');const out={version:1,format:'TTT-tilannekuva',from:range[0],to:range[1],counts:view.counts,tensions:view.tensions,assessments:view.assessments.map(v=>({id:v.record.id,status:v.record.status,targetState:v.targetState,assessment:v.a})),warnings:view.warnings};const url=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'})),a=el('a',null,document.body);a.href=url;a.download='tilannekuva.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 $('apply').addEventListener('click',()=>guard(apply));for(const [k,r] of Object.entries({crisis:[2008,2025],long:[1990,2025],history:[1850,2025]}))$(k).addEventListener('click',()=>guard(()=>{$('from').value=r[0];$('to').value=r[1];apply()}));
 $('target').addEventListener('change',()=>guard(selectTarget));$('save').addEventListener('click',()=>{try{$('error').textContent='';save()}catch(e){$('save-status').textContent=e.message;}});$('more').addEventListener('click',()=>guard(()=>{limit+=20;drawOverview()}));$('export').addEventListener('click',()=>guard(download));
 window.addEventListener('storage',e=>{if(e.key===D.KEY||e.key===null)guard(()=>{updateDesk();status()})});
 async function boot(){if(q.has('alku')&&q.has('loppu')){try{range=C.range(Number(q.get('alku')),Number(q.get('loppu')));draft=C.blank(...range);$('from').value=range[0];$('to').value=range[1]}catch{}}updateDesk();drawIndicators();await Promise.all([ATLAS_SITUATION_SOURCES.series().then(s=>{series=s;drawIndicators()}).catch(e=>{errors.series='Aikasarjat: '+e.message}),ATLAS_SITUATION_SOURCES.mechanisms().then(s=>{atlas=s;fillTargets();drawOverview()}).catch(e=>{errors.atlas='Selitysatlas: '+e.message})]);status()}
 boot().catch(e=>{$('error').textContent=e.message});
})();
