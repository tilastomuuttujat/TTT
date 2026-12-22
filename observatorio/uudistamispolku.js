'use strict';
(()=>{
 const P=ATLAS_ROADMAP,L=ATLAS_LEVERAGE,B=ATLAS_BOTTLENECKS,C=ATLAS_CONTEXT,D=ATLAS_DESK,$=id=>document.getElementById(id);
 const el=(t,v,p)=>{const n=document.createElement(t);if(v!=null)n.textContent=v;if(p)p.append(n);return n},link=(p,t,u)=>{const a=el('a',t,p);a.href=u;return a},opt=(p,id,t)=>{const o=el('option',t,p);o.value=id;return o};
 let state=P.read(location.search),focus=state.map.selected[0]||'',view;const drafts=new Map(),key=()=>P.write(state);
 const draft=()=>{if(!drafts.has(key()))drafts.set(key(),{...P.assessments({},state),note:''});return drafts.get(key())};
 const slotName=id=>id==='none'?'Ei aikataulutettu':P.periods.find(p=>p.id===id).from+'–'+P.periods.find(p=>p.id===id).to;
 function slots(sel){for(const id of P.slots)opt(sel,id,slotName(id))}
 function statusOptions(sel){for(const [id,title] of Object.entries(P.statuses))opt(sel,id,title)}
 function refresh(){state=P.normalize(state);view=P.build(state,draft());try{history.replaceState(null,'',location.pathname+P.write(state))}catch(_){}render()}
 function render(){
  const cur=draft();if(!state.map.selected.includes(focus))focus=state.map.selected[0]||'';
  for(const [id,input] of inputs)input.checked=state.map.selected.includes(id);
  $('back').href='index.html'+C.write('',state.map.base.context)+(state.map.base.origin?'#'+state.map.base.origin:'');$('map').href=$('map-edit').href=view.links.map;$('diagnosis').href=$('history-link').href=view.links.diagnosis;$('turning-link').href=view.links.turning;
  $('history-context').textContent=view.historical.map(p=>p.start+'–'+p.end+(p.future?' (skenaario, ei havaintoja)':'')).join(' / ');$('history-question').textContent=B.get(state.map.base.id).question;
  $('coverage').textContent=view.rows.length+' valittua uudistusta · '+view.coverage.length+' / 6 kuratoitua pullonkaulakohdistusta · '+view.dependencies.length+' aktiivista järjestysehtoa. Kattavuus ei mittaa hyötyä.';
  $('epochs').replaceChildren();for(const p of view.calendar){const e=el('article',null,$('epochs'));e.className='box epoch';el('strong',p.from+'–'+p.to,e);el('h3',p.title,e);el('p',p.goal,e);el('p',p.pilots.length+' kokeiluehdotusta · '+p.scales.length+' laajennusehdotusta · '+p.checks.length+' ehdon tarkistusta',e).className='muted';if(p.followup.length)el('p',p.followup.length+' uudistusta pitkässä seurannassa (ehdollisesti)',e).className='muted'}
  const head=$('timeline-head');head.replaceChildren();const hr=el('tr',null,head);for(const t of ['Uudistus',...P.periods.map(p=>p.from+'–'+p.to)])el('th',t,hr).scope='col';
  $('timeline').replaceChildren();for(const r of view.rows){const tr=el('tr',null,$('timeline'));if(r.id===focus)tr.className='selected';const th=el('th',null,tr);th.scope='row';const b=el('button',L.name(r.id),th);b.setAttribute('aria-pressed',String(r.id===focus));b.onclick=()=>{focus=r.id;render();$('focus').focus()};
   for(const p of P.periods){const td=el('td',null,tr);if(r.plan.pilot===p.id){const x=el('span','Kokeilu / selvitys',td);x.className='tag';el('small',r.pilotGate,x)}
    if(r.plan.scale===p.id){const x=el('span','Mahdollinen laajennus',td);x.className='tag scale'+(r.problems.length||r.cautions.length?' warn':'');el('small',r.scaleGate,x)}
    if(p.id==='p3'&&r.plan.pilot!=='none'){const x=el('span','Pysyvyys ja haitat – seuranta',td);x.className='tag follow'}
    if(!td.children.length)el('span','—',td).className='muted';
   }}
  const conflicts=view.rows.filter(r=>r.problems.length).length,attention=view.rows.filter(r=>r.cautions.length).length;$('timeline-status').textContent=view.rows.length?conflicts+' uudistuksella ajoitusongelma · '+attention+' uudistuksella tarkennettava riippuvuus. Tarkastelu ei ole toteutuspäätös.':'Ei valittuja uudistuksia.';
  const fs=$('focus');fs.replaceChildren();for(const r of view.rows)opt(fs,r.id,r.title);fs.value=focus;fs.disabled=!focus;$('editor').hidden=!focus;$('empty-editor').hidden=!!focus;
  if(focus){const r=view.rows.find(r=>r.id===focus);$('reform-title').textContent=r.title;$('pilot').value=r.plan.pilot;$('scale').value=r.plan.scale;
   $('warnings').replaceChildren();for(const x of [...r.problems,...r.cautions])el('p',x,$('warnings')).className='warning-text';
   $('gates').replaceChildren();for(const g of P.checks){const l=el('label',g.title,$('gates'));l.className='field';el('small',g.question,l).className='muted';const sel=el('select',null,l);sel.setAttribute('aria-label',g.title);statusOptions(sel);sel.value=r.checks[g.id];sel.onchange=()=>{cur.reforms[r.id][g.id]=sel.value;view=P.build(state,cur);render();$('gates').children[P.checks.findIndex(x=>x.id===g.id)]?.querySelector?.('select')?.focus()}}
   $('pilot-status').textContent='Kokeilu: '+r.pilotGate;$('pilot-status').className='gate-result'+(r.checks.scope==='blocked'||r.checks.safety==='blocked'?' warning':'');
   $('scale-status').textContent='Laajennus: '+r.scaleGate;$('scale-status').className='gate-result'+(r.problems.length||r.cautions.length||Object.values(r.checks).includes('blocked')||r.incoming.some(p=>p.status==='blocked')?' warning':'');
   $('details').replaceChildren();for(const [title,txt] of [['Todentaminen',r.test],['Keskeytys / uudelleenarviointi',r.stop],['Käytettävä voimavara',r.resource],['Vastuut ja riskit',r.burden+' '+r.risk]]){const e=el('article',null,$('details'));e.className='box';el('h3',title,e);el('p',txt,e)}
   $('reform-links').replaceChildren();link($('reform-links'),'Vaiheen 39 vertailu',r.comparison);if(r.evidence)link($('reform-links'),'Todentamissuunnitelma',r.evidence);else el('span','Ei omaa numeerista laskentaprofiilia.', $('reform-links')).className='muted';
  }
  $('dependencies').replaceChildren();if(!view.dependencies.length)el('p','Ei aktiivisia järjestysehtoja. Tämä ei todista riippumattomuutta.', $('dependencies'));
  const timing={'no-scale':'Kohdeuudistukselle ei ole asetettu laajennusjaksoa.',unscheduled:'Tarkistus ei ole aikataulutettu.',late:'Tarkistus laajennuksen jälkeen.',same:'Samassa jaksossa – tarkenna järjestys.',earlier:'Tarkistus on aiemmassa jaksossa; ei osoita toteutumista.'};
  for(const d of view.dependencies){const e=el('article',null,$('dependencies'));e.className='dependency';el('h3',L.name(d.a)+' → '+L.name(d.b),e);el('p',d.before,e);const controls=el('div',null,e);controls.className='two';
   const lab=el('label','Ehdon tarkistusjakso',controls);lab.className='field';const s=el('select',null,lab);slots(s);s.value=d.check;s.setAttribute('aria-label',L.name(d.a)+' → '+L.name(d.b)+' tarkistusjakso');s.onchange=()=>{state={...state,deps:{...state.deps,[d.id]:s.value}};refresh();$('dependencies').children[view.dependencies.findIndex(x=>x.id===d.id)]?.querySelector?.('select')?.focus()};
   const lab2=el('label','Selvityksen tila',controls);lab2.className='field';const g=el('select',null,lab2);statusOptions(g);g.value=d.status;g.setAttribute('aria-label',L.name(d.a)+' → '+L.name(d.b)+' selvityksen tila');g.onchange=()=>{cur.deps[d.id]=g.value;view=P.build(state,cur);render();$('dependencies').children[view.dependencies.findIndex(x=>x.id===d.id)]?.querySelectorAll?.('select')[1]?.focus()};
   el('p',timing[d.timing]+' '+P.statuses[d.status],e).className=['late','unscheduled','same'].includes(d.timing)||d.status==='blocked'?'warning-text':'muted';
  }
  $('external').replaceChildren();if(view.absent.length){el('h3','Valinnan ulkopuoliset mahdolliset edellytykset', $('external'));const ul=el('ul',null,$('external'));for(const d of view.absent)el('li',L.name(d.a)+' → '+L.name(d.b)+': '+d.before,ul)}
  $('unknown').replaceChildren();if(view.unknownPairs.length){el('h3','Yhteisvaikutusten tietopuutteet', $('unknown'));el('p',view.unknownPairs.map(p=>L.name(p.a)+' + '+L.name(p.b)).join('; ')+'. Ei kuratoitua yhteisvaikutushypoteesia, ei oletusta neutraaliudesta.', $('unknown'))}
  $('caps').replaceChildren();for(const c of view.caps){const e=el('article',null,$('caps'));e.className='cap';e.style.setProperty('--cap',c.color);el('h3',c.title,e);el('p',c.question,e);el('p','Seuraa: '+c.observe,e);el('p',c.guard,e).className='muted'}
  $('note').value=cur.note;$('save-status').textContent='';
 }
 const inputs=new Map();for(const r of L.reforms){const l=el('label',null,$('pick')),i=el('input',null,l);i.type='checkbox';el('span',r.title,l);inputs.set(r.id,i);i.onchange=()=>{state={...state,map:{...state.map,selected:i.checked?[...state.map.selected,r.id]:state.map.selected.filter(id=>id!==r.id)}};refresh()}}
 slots($('pilot'));slots($('scale'));$('focus').onchange=()=>{focus=$('focus').value;render()};
 for(const id of ['pilot','scale'])$(id).onchange=()=>{state={...state,plans:{...state.plans,[focus]:{...state.plans[focus],[id]:$(id).value}}};refresh()};
 $('all').onclick=()=>{state={...state,map:{...state.map,selected:L.reforms.map(r=>r.id)}};refresh()};$('none').onclick=()=>{state={...state,map:{...state.map,selected:[]}};refresh()};
 $('note').oninput=()=>{draft().note=$('note').value;$('save-status').textContent=''};
 function snapshot(){return {format:'TTT-uudistamispolku',version:1,view:P.build(state,draft()),note:$('note').value.trim(),created:new Date().toISOString(),method:'Ehdollinen suunnitelma. Vaiheiden 38–40 hypoteesit; ei ennusteita eikä vaikutuslaskentaa.'}}
 $('export').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'})),a=el('a',null,document.body);a.href=u;a.download='uudistamispolku-2027-2050.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)};
 $('save').onclick=()=>{try{const s=snapshot();if(!s.note||s.note.length>4000)throw Error('Kirjaa perustelut (1–4000 merkkiä).');if(!s.view.rows.length)throw Error('Valitse ainakin yksi uudistus.');const body=[s.note,'Ehdollinen aikataulu 2027–2050:',...s.view.rows.map(r=>[r.title,'Kokeilu: '+slotName(r.plan.pilot),'Laajennus: '+slotName(r.plan.scale),'Arviot: '+P.checks.map(g=>g.title+' = '+P.statuses[r.checks[g.id]]).join('; '),r.pilotGate,r.scaleGate,...r.problems,...r.cautions].join(' · ')),'Järjestysehdot: '+s.view.dependencies.map(d=>L.name(d.a)+' → '+L.name(d.b)+': '+slotName(d.check)+' / '+P.statuses[d.status]+' / '+d.timing).join('; '),'Historiallinen tutkimuspolku: '+s.view.links.diagnosis].join('\n');const context=state.map.base.context;const r=D.validate({id:'roadmap-'+crypto.randomUUID(),title:'Yhteiskunnan uudistamispolku 2027–2050',type:'skenaario',status:'tarkistettava',body,source:'TTT vaihe 41 · ehdollinen suunnitelma',url:location.href,limits:s.view.limits,context,effective:C.normalize({...context,from:2027,to:2050}),moduleId:'ttt:observatorio/uudistamispolku.html',created:s.created,updated:s.created,refs:[],relations:[]});const old=localStorage.getItem(D.KEY),records=old?D.parse(old):[];localStorage.setItem(D.KEY,D.pack(D.merge(records,[r]).records));$('save-status').textContent='Tallennettu paikallisesti tarkistettavaksi.'}catch(e){$('save-status').textContent=e.message}};
 refresh();
})();
