'use strict';
(()=>{
 const T=ATLAS_TIMELINE,C=ATLAS_CAPABILITIES,D=ATLAS_DESK,$=id=>document.getElementById(id);
 const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
 const opt=(s,v,t)=>{const n=el('option',t,s);n.value=v;return n};
 const link=(p,t,url)=>{const a=el('a',t,p);a.href=url;return a};
 const fmt=n=>new Intl.NumberFormat('fi-FI',{maximumSignificantDigits:6}).format(n);
 const query=new URLSearchParams(location.search);
 let selected=T.selected(query.get('jakso')).id,comparison=T.periods.some(p=>p.id===query.get('vertailu')&&p.id!==selected)?query.get('vertailu'):'';
 let series=null,history=null,records=null,atlas=new Map(),mechanismsReady=false,rows=[],errors={};
 const label=p=>p.from+'–'+p.to+' · '+p.title;
 function readDesk(){try{const raw=localStorage.getItem(D.KEY);records=raw?D.parse(raw):[];delete errors.desk}catch(e){records=null;errors.desk='Tutkimuspöytä: '+e.message}}
 function status(){$('status').textContent=[series?'Lukittu aikasarjaotos '+series.manifest.date:'Aikasarjaotos ei käytettävissä',history?'Murrosatlas tarkistettu · '+history.commit.slice(0,7):'Murrosatlas ei käytettävissä',mechanismsReady?'Selitysatlas tarkistettu':'Selitysatlas ei käytettävissä',records===null?'Tutkimuspöytä ei käytettävissä':records.length+' paikallista kirjausta',...Object.values(errors)].join(' · ')}
 function updateURL(){const q=new URLSearchParams({jakso:selected});if(comparison)q.set('vertailu',comparison);window.history.replaceState(null,'','?'+q)}
 function choose(id){selected=id;if(comparison===id)comparison='';$('period').value=selected;$('comparison').value=comparison;updateURL();render()}
 function matrix(){
  const root=$('matrix');root.replaceChildren();const table=el('table',null,root),head=el('thead',null,table),hr=el('tr',null,head);el('th','Kyky / jakso',hr);
  for(const p of rows){const th=el('th',null,hr);th.scope='col';if(p.scenario)th.className='future';const b=el('button',p.from+'–'+p.to,th);b.setAttribute('aria-pressed',String(p.id===selected));el('span',p.title,b);b.onclick=()=>choose(p.id)}
  const body=el('tbody',null,table);
  for(const c of C.capabilities){const tr=el('tr',null,body),th=el('th',c.title,tr);th.scope='row';th.style.borderLeft='5px solid '+c.color;
   for(const p of rows){const cell=p.cells.find(x=>x.id===c.id),td=el('td',null,tr);if(p.scenario)td.className='future';const b=el('button',cell.theme,td);b.style.setProperty('--c',c.color);b.setAttribute('aria-pressed',String(p.id===selected));b.setAttribute('aria-label',p.from+'–'+p.to+' '+c.title+': '+cell.theme);b.onclick=()=>choose(p.id);
    el('span',p.scenario?'Skenaario':!series?'Mittarit eivät käytössä':cell.metrics.filter(m=>m.window?.available>0).length+'/'+cell.metrics.length+' sarjaa',b);
    const n=cell.counts;el('span',!n?'Arviot eivät käytössä':n.strengthen+n.weaken+n.mixed===0?'Ei suunta-arvioita':'+'+n.strengthen+'  −'+n.weaken+'  ±'+n.mixed,b);
   }
  }
 }
 function svg(tag,attrs,p){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));p.append(n);return n}
 function spark(box,w,p){if(w.available<2)return;const vs=w.points.map(x=>x.value),lo=Math.min(...vs),hi=Math.max(...vs),g=svg('svg',{viewBox:'0 0 280 50',class:'spark',role:'img','aria-label':'Mittarin vuosipaikat, asteikko '+fmt(lo)+' – '+fmt(hi)},box);
  svg('line',{x1:0,y1:46,x2:280,y2:46},g);let d='',prev=null;
  for(const x of w.points){const a=3+(x.year-p.from)/(p.to-p.from)*274,b=hi===lo?25:4+(hi-x.value)/(hi-lo)*40;d+=(prev===x.year-1?' L':' M')+a+' '+b;svg('circle',{cx:a,cy:b,r:1.5,fill:'currentColor'},g);prev=x.year}svg('path',{d},g)
 }
 function metric(box,m,p){const e=el('div',null,box);e.className='entry';el('strong',m.series?.title||m.id,e);el('p',m.note,e).className='muted';const w=m.window,s=m.series;
  if(!w){el('p','Sarja ei käytettävissä.',e).className='warning';return}
  if(!w.first){el('p','Ei numeerisia vuosipaikkoja jaksolla.',e).className='muted';return}
  const pair=el('div',null,e);pair.className='pair';for(const v of w.delta===null?[w.first]:[w.first,w.last]){const n=el('div',null,pair);el('small',String(v.year),n);el('span',fmt(v.value),n).className='num';if(v===w.first&&w.delta!==null)el('span','→',pair)}
  if(w.delta!==null)el('span',(w.delta>0?'+':'')+fmt(w.delta)+' yksikön muutos',pair).className='chip';
  el('p',(s.unit||'Yksikkö ei ilmoitettu')+' · '+w.available+'/'+(p.to-p.from+1)+' numeerista vuosipaikkaa · '+w.missing+' puuttuu',e).className='muted';spark(e,w,p);
  el('p','Arvolaji: '+(s.dataClass||'ei eritelty')+' · '+s.coverage.basis,e).className='muted';link(e,'Aikasarja ja alkuperäiset arvot','aikasarjavertailu.html?'+new URLSearchParams({a:s.id,alku:p.from,loppu:p.to}));const d=el('details',null,e);el('summary','Lähdeversio',d);el('p',s.id+' · '+s.commit,d);if(s.note)el('p',s.note,d)
 }
 function detail(parent,p){const box=el('article',null,parent);box.className='panel'+(p.scenario?' scenario':'');el('h2',label(p),box);el('p',p.scenario?'Tulevaisuusskenaario – ei toteutunut kehitys eikä ennuste':'Historiallinen tutkimusjakso',box).className='muted';el('h3','Tutkittava yhteys',box);el('p',p.question,box);
  const a=el('p',null,box);link(a,'Arvioi mekanismeja valitulla jaksolla',T.link(p));el('span',' · ',a);link(a,'Tutki jännitteitä tällä jaksolla','jannitekartta.html?'+new URLSearchParams({alku:p.from,loppu:p.to}));
  const grid=el('div',null,box);grid.className='grid';for(const c of p.cells){const card=el('section',null,grid);card.className='ability';card.style.setProperty('--c',c.color);el('h3',c.title,card);el('strong',c.theme,card);
   el('p',C.capabilities.find(x=>x.id===c.id).question,card).className='muted';
   const anchor=el('details',null,card);anchor.open=true;el('summary',p.scenario?'Skenaarioankkurit':'Murrosatlaksen historialliset ankkurit',anchor);
   for(const x of c.anchors){const e=el('div',null,anchor);e.className='entry';if(!x.item){el('p',x.id+' · lähde ei käytettävissä',e);continue}
    const i=x.item;el('strong',i.title,e);el('p',i.year_start+'–'+i.year_end+' · '+i.type+' · lähteen oma luottamusarvio: '+(i.confidence||'ei eritelty'),e).className='muted';if(i.year_end>2025&&!p.scenario)el('p','Lähteen laaja aikaväli ulottuu tulevaan; tässä vain historiallinen konteksti.',e).className='muted';el('p',(i.sources||[]).join(' · ')||'Lähdeviite puuttuu',e).className='muted';link(e,'Lukittu lähdeotos · '+i.id,history.url)
   }
   if(!p.scenario){const d=el('details',null,card);d.open=true;el('summary','Mittarit · '+c.metrics.filter(m=>m.window?.available).length+'/'+c.metrics.length+' sarjaa',d);for(const m of c.metrics)metric(d,m,p)}
   else el('p','Tulevaisuusjaksolle ei esitetä historiallisten mittareiden arvoja.',card).className='notice';
   const n=c.counts;el('p',n?'Käyttäjän arviot: +'+n.strengthen+' · −'+n.weaken+' · ±'+n.mixed+' · ei arvioitu '+n.unknown:'Tutkimuspöytä ei käytettävissä.',card).className='muted'
  }
  el('h3',p.scenario?'Käyttäjän tulevaisuuteen limittyvät tulkinnat':'Kykyjen mahdollinen yhteisvahvistuminen ja jännitteet',box);
  if(!p.overview){el('p','Tutkimuspöytä ei käytettävissä.',box);return}
  el('p',p.overview.assessments.length+' jaksoon limittyvää arviokirjausta. Sama arvio voi näkyä usealla jaksolla; lukumäärät eivät ole riippumatonta näyttöä. Historiallisen ja tulevaisuusjakson ylittävät arviot eivät ole toteutuneita vaikutuksia.',box).className='muted';
  for(const [title,entries] of [['Mahdollinen yhteisvahvistuminen',p.joint.map(x=>x.title+' · '+x.capabilities.join(' + '))],['Mahdollinen jännite',p.overview.tensions.map(x=>x.title+' · '+x.description)]]){
   const d=el('details',null,box);d.open=true;el('summary',title+' ('+entries.length+')',d);for(const t of entries)el('p',t,d);if(!entries.length)el('p','Ei kirjattuja arvioita tästä yhdistelmästä.',d).className='muted';
  }
  for(const v of p.overview.assessments){const d=el('details',null,box);el('summary',v.a.target.title+' · '+v.a.from+'–'+v.a.to,d);el('p','Kohde: '+v.targetState+' · '+v.record.status+(v.a.from<=2025&&v.a.to>2025?' · ylittää historiallisen rajan':''),d).className='muted';for(const x of v.effects)if(x.direction!=='unknown'){el('p',x.title+' · '+C.directions[x.direction]+': '+x.reason,d);for(const e of x.evidence)el('p',(e.record?.title||e.id)+' · '+e.state,d).className='muted';if(!x.evidence.length)el('p','Ei havaintoviitteitä.',d).className='muted'}}
  for(const w of p.overview.warnings)el('p','Virheellinen arvio: '+w.title+' · '+w.message,box).className='warning'
 }
 function render(){rows=T.build(series?.by,history?.map,records,atlas);matrix();const root=$('detail');root.replaceChildren();root.className=comparison?'compare':'';detail(root,rows.find(p=>p.id===selected));if(comparison)detail(root,rows.find(p=>p.id===comparison));$('swap').disabled=!comparison;status()}
 for(const p of T.periods)opt($('period'),p.id,label(p));opt($('comparison'),'','Ei vertailujaksoa');for(const p of T.periods)opt($('comparison'),p.id,label(p));
 $('period').value=selected;$('comparison').value=comparison;
 $('period').onchange=()=>choose($('period').value);$('comparison').onchange=()=>{comparison=$('comparison').value===selected?'':$('comparison').value;$('comparison').value=comparison;updateURL();render()};$('swap').onclick=()=>{if(comparison){[selected,comparison]=[comparison,selected];$('period').value=selected;$('comparison').value=comparison;updateURL();render()}};
 $('share').onclick=async()=>{try{updateURL();await navigator.clipboard.writeText(location.href);$('share-status').textContent='Linkki kopioitu.'}catch{$('share-status').textContent='Kopioi osoiterivin linkki.'}};
 window.addEventListener('storage',e=>{if(e.key===D.KEY||e.key===null){readDesk();render()}});
 readDesk();render();
 Promise.all([ATLAS_SITUATION_SOURCES.series().then(s=>series=s).catch(e=>errors.series='Aikasarjat: '+e.message),ATLAS_TIMELINE_SOURCES.history().then(s=>history=s).catch(e=>errors.history='Murrosatlas: '+e.message),ATLAS_SITUATION_SOURCES.mechanisms().then(s=>{atlas=s;mechanismsReady=true}).catch(e=>errors.atlas='Selitysatlas: '+e.message)]).then(render).catch(e=>{$('status').textContent=e.message});
})();
