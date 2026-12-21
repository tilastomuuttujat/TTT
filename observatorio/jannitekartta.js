'use strict';
(()=>{
 const J=ATLAS_TENSIONS,C=ATLAS_CAPABILITIES,T=ATLAS_TIMELINE,D=ATLAS_DESK,$=id=>document.getElementById(id);
 const el=(tag,text,p)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(p)p.append(n);return n};
 const opt=(s,v,t)=>{const n=el('option',t,s);n.value=v;return n};
 const link=(p,t,url)=>{const a=el('a',t,p);a.href=url;return a};
 const fmt=n=>new Intl.NumberFormat('fi-FI',{maximumSignificantDigits:6}).format(n);
 const caps=Object.fromEntries(C.capabilities.map(c=>[c.id,c]));
 const q=new URLSearchParams(location.search);
 let range=[2008,2025];try{if(q.has('alku')&&q.has('loppu'))range=C.range(Number(q.get('alku')),Number(q.get('loppu')))}catch{}
 let selected=J.select(q.get('pari')),series=null,history=null,records=null,atlas=new Map(),mechanismsReady=false,loaded=false,errors={};
 function readDesk(){try{const raw=localStorage.getItem(D.KEY);records=raw?D.parse(raw):[];delete errors.desk}catch(e){records=null;errors.desk='Tutkimuspöytä: '+e.message}}
 function status(){$('status').textContent=(!loaded?'Ladataan lähteitä… · ':'')+[series?'Aikasarjaotos '+series.manifest.date+' tarkistettu':'Aikasarjaotos ei käytettävissä',history?'Murrosatlas tarkistettu':'Murrosatlas ei käytettävissä',mechanismsReady?'Selitysatlas tarkistettu':'Selitysatlas ei käytettävissä',records===null?'Tutkimuspöytä ei käytettävissä':records.length+' paikallista kirjausta',...Object.values(errors)].join(' · ')}
 function updateURL(){window.history.replaceState(null,'','?'+new URLSearchParams({pari:selected.id,alku:range[0],loppu:range[1]}))}
 function updateInputs(){const p=T.periods.find(p=>p.from===range[0]&&p.to===range[1]);$('period').value=p?.id||'';$('from').value=range[0];$('to').value=range[1]}
 function applyRange(from,to){try{range=C.range(from,to);$('error').textContent='';updateInputs();updateURL();render()}catch(e){$('error').textContent=e.message}}
 function choose(p){selected=p;updateURL();render()}
 function svg(tag,attrs,p){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));p.append(n);return n}
 const coords={protect:[88,65],recover:[330,65],renew:[88,245],fund:[330,245]};
 const mids={'protect-recover':[209,52],'protect-renew':[68,155],'protect-fund':[144,120],'recover-renew':[274,120],'recover-fund':[348,155],'renew-fund':[209,258]};
 function map(rows){
  const root=$('map');root.replaceChildren();const g=svg('svg',{viewBox:'0 0 418 310',class:'map-svg',role:'img','aria-label':'Neljä kykyä, kuusi yhteyttä. Valittuna '+selected.title+'. Yhteysviivat eivät kuvaa vaikutuksen suuruutta.'},root);
  for(const p of J.pairs){const [x1,y1]=coords[p.a],[x2,y2]=coords[p.b];svg('line',{x1,y1,x2,y2,class:p.id===selected.id?'edge selected':'edge'},g)}
  for(const [i,p] of J.pairs.entries()){const [x,y]=mids[p.id];svg('text',{x,y,class:'edge-label','text-anchor':'middle'},g).textContent=String(i+1)}
  for(const [id,[x,y]] of Object.entries(coords)){svg('rect',{x:x-66,y:y-21,width:132,height:42,rx:9,fill:caps[id].color},g);svg('text',{x,y:y+4,'text-anchor':'middle',style:'fill:#fff'},g).textContent=caps[id].title}
  const buttons=$('pairs');buttons.replaceChildren();for(const [i,r] of rows.entries()){const p=r.pair,b=el('button',null,buttons);b.className='edge-button';b.style.setProperty('--c',caps[p.a].color);b.setAttribute('aria-pressed',String(p.id===selected.id));b.onclick=()=>choose(p);el('strong',(i+1)+'. '+p.title,b);el('span',caps[p.a].title+' ↔ '+caps[p.b].title,b);
   for(const t of r.tests){const text=t.state==='unavailable'&&!loaded?'Ladataan…':J.labels[t.state];el('span',t.spec.title+': '+text,b)}
   el('span',r.counts?r.counts.tension+' vastakkaista käyttäjäarviota':'Käyttäjäarviot eivät käytössä',b);
  }
 }
 function chart(parent,points,key){const g=svg('svg',{viewBox:'0 0 320 100',class:'chart',role:'img','aria-label':'Yhteiset numeeriset vuosipaikat, asteikko mittarikohtainen'},parent);if(!points.length)return;
  const from=range[0],to=Math.min(2025,range[1]),values=points.map(p=>p[key]),lo=Math.min(...values),hi=Math.max(...values);
  svg('line',{x1:42,y1:79,x2:317,y2:79},g);
  svg('text',{x:0,y:13},g).textContent=fmt(hi);svg('text',{x:0,y:78},g).textContent=fmt(lo);svg('text',{x:42,y:94},g).textContent=String(from);svg('text',{x:317,y:94,'text-anchor':'end'},g).textContent=String(to);
  let d='',prev=null;for(const p of points){const x=42+(p.year-from)/Math.max(1,to-from)*275,y=hi===lo?44:12+(hi-p[key])/(hi-lo)*63;d+=(prev===p.year-1?' L':' M')+x+' '+y;svg('circle',{cx:x,cy:y,r:1.8,fill:'currentColor'},g);prev=p.year}svg('path',{d},g)
 }
 function metric(p,t,key){const s=t[key],box=el('div',null,p);box.className='metric';el('strong',s?.title||t.spec[key],box);if(!s){el('p','Sarja ei käytettävissä.',box).className='muted';return}
  if(t.first){const line=el('div',null,box);line.className='measure';for(const val of t.available>1?[t.first,t.last]:[t.first]){const n=el('div',null,line);el('small',String(val.year),n);el('strong',fmt(val[key]),n);if(val===t.first&&t.available>1)el('span','→',line)}if(t['d'+key]!==null)el('span',(t['d'+key]>0?'+':'')+fmt(t['d'+key])+' yksikön muutos',line);chart(box,t.points,key)}
  else el('p','Ei yhteisiä vuosipaikkoja.',box).className='muted';
  el('p',(s.unit||'Yksikkö ei ilmoitettu')+' · '+(s.dataClass||'Arvolaji ei eritelty'),box).className='muted';link(box,'Aikasarja ja alkuperäiset arvot','aikasarjavertailu.html?'+new URLSearchParams({a:s.id,alku:range[0],loppu:Math.min(2025,range[1])}));const d=el('details',null,box);el('summary','Lähdeversio ja rajaus',d);el('p',s.id+' · '+s.commit,d);el('p',s.coverage.basis,d);if(s.note)el('p',s.note,d)
 }
 function tests(row){const root=$('tests');root.replaceChildren();
  if(range[1]>2025)el('p',range[0]>2025?'Skenaariojaksolle ei lasketa mittariehtoja.':'Mittariehdot rajataan vuoteen 2025; tulevaisuuden käyttäjäarviot käsitellään erikseen.',root).className='notice';
  for(const t of row.tests){const box=el('article',null,root);box.className='signal';el('h3',t.spec.title,box);const tag=el('span',J.labels[t.state],box);tag.className='state '+t.state;el('p','Tutkimusehto: '+t.spec.condition,box);el('p',t.spec.limits,box).className='muted';
   if(t.state==='scenario'||t.state==='unavailable')continue;
   el('p',t.available+'/'+t.expected+' yhteistä numeerista vuosipaikkaa · '+t.missing+' puuttuu. '+(t.available>=3?'Ehto perustuu samoihin ensimmäiseen ja viimeiseen yhteiseen vuoteen.':'Ehtoa ei luokitella alle kolmella yhteisellä vuodella.'),box).className='muted';
   const g=el('div',null,box);g.className='grid';metric(g,t,'x');metric(g,t,'y');el('p','Kuvaajien aika-akselit ovat samat, pystyakselit mittarikohtaiset. Suuntia ei verrata muutosten suuruuksina.',box).className='muted'
  }
 }
 function assessments(row){const root=$('assessments');root.replaceChildren();if(!row.counts){el('p','Tutkimuspöytä ei käytettävissä.',root);return}
  el('p','Vain omat, valittuun aikaväliin limittyvät kykyarviot. Sama kirjaus voi näkyä usealla jaksolla. Kirjaukset eivät ole riippumatonta tutkimusnäyttöä.',root).className='muted';
  const c=el('div',null,root);c.className='counts';for(const [k,n] of Object.entries(row.counts))el('span',J.assessmentLabels[k]+': '+n,c);
  if(!row.assessments.length)el('p','Ei tallennettuja kykyarvioita valitulle jaksolle.',root);
  for(const v of row.assessments){const d=el('details',null,root);el('summary',J.assessmentLabels[v.kind]+' · '+v.a.target.title,d);el('p',v.a.from+'–'+v.a.to+' · kohde '+v.targetState+' · '+v.record.status+(v.a.to>2025?' · Ulottaa arvion tulevaisuuteen; ei toteutunut vaikutus.':''),d).className='muted';for(const x of v.effects.filter(x=>[row.pair.a,row.pair.b].includes(x.id))){el('p',x.title+' · '+C.directions[x.direction]+(x.reason?': '+x.reason:''),d);for(const e of x.evidence)el('p',(e.record?.title||e.id)+' · '+e.state,d).className='muted';if(!x.evidence.length)el('p','Ei havaintoviitteitä.',d).className='muted'}}
  for(const w of row.warnings)el('p','Virheellinen arvio '+w.title+' · '+w.message,root).className='warning'
 }
 function anchors(pair){const root=$('anchors');root.replaceChildren();el('p','Vaiheen 20 tutkimusjaksoihin valitut ankkurit tarjoavat kontekstia, eivät näyttöä mittariehdon syystä. Ankkurin vuosiväli voi ylittää rajauksen.',root).className='muted';if(!history){el('p','Murrosatlaksen lukittu lähde ei käytettävissä.',root);return}
  for(const p of T.periods.filter(p=>p.from<=range[1]&&p.to>=range[0])){const d=el('details',null,root);d.open=T.periods.some(p=>p.from===range[0]&&p.to===range[1]);el('summary',p.from+'–'+p.to+' · '+(p.scenario?'Skenaariot':'Historiallinen konteksti')+' · '+p.title,d);for(const k of [pair.a,pair.b]){el('strong',caps[k].title+' · '+p.cells[k].title,d);for(const id of p.cells[k].anchors){const i=history.map.get(id);const e=el('div',null,d);e.className='entry';el('p',i.title+' · '+i.year_start+'–'+i.year_end+' · lähteen luottamusarvio: '+(i.confidence||'ei eritelty'),e);if(!p.scenario&&i.year_end>2025)el('p','Laaja lähde ulottuu tulevaan; vain historiallinen konteksti.',e).className='muted';link(e,'Lukittu lähde · '+i.id,history.url)}}}
 }
 function historical(){const root=$('history');root.replaceChildren();const table=el('table',null,root),head=el('thead',null,table),hr=el('tr',null,head);el('th','Tutkimusehto',hr);for(const p of T.periods){const th=el('th',p.from+'–'+p.to,hr);th.scope='col'}
  const body=el('tbody',null,table);for(const spec of selected.tests){const tr=el('tr',null,body);el('th',spec.title,tr).scope='row';for(const p of T.periods){const v=J.test(spec,series?.by,p.from,p.to),td=el('td',null,tr),b=el('button',null,td);if(range[0]===p.from&&range[1]===p.to)b.className='current';const tag=el('span',J.labels[v.state],b);tag.className='state '+v.state;if(v.expected&&v.state!=='unavailable')el('span',v.available+'/'+v.expected+' vuotta',b);b.setAttribute('aria-label',spec.title+', '+p.from+'–'+p.to+': '+J.labels[v.state]);b.onclick=()=>applyRange(p.from,p.to)}}}
 function render(){status();const rows=J.pairs.map(p=>J.evaluate(p,series?.by,records,atlas,...range));map(rows);const row=rows.find(r=>r.pair.id===selected.id);$('detail-title').textContent=selected.title+' · '+range.join('–');$('question').textContent=selected.question;const links=$('links');links.replaceChildren();link(links,'Arvioi mekanismeja valitulla jaksolla','tilannekuva.html?'+new URLSearchParams({alku:range[0],loppu:range[1]}));link(links,'Avaa aikajana','tasapainoaikajana.html?jakso='+T.periods.find(p=>p.from<=range[0]&&p.to>=range[0])?.id);link(links,'Tutki palautekytkentöjä','palautekytkennat.html?'+new URLSearchParams({pari:selected.id,alku:range[0],loppu:range[1]}));tests(row);assessments(row);anchors(selected);historical()}
 opt($('period'),'','Oma aikarajaus');for(const p of T.periods)opt($('period'),p.id,p.from+'–'+p.to+' · '+p.title);updateInputs();
 $('period').onchange=()=>{const p=T.periods.find(p=>p.id===$('period').value);if(p)applyRange(p.from,p.to)};$('apply').onclick=()=>applyRange(Number($('from').value),Number($('to').value));
 $('share').onclick=async()=>{try{updateURL();await navigator.clipboard.writeText(location.href);$('share-status').textContent='Linkki kopioitu.'}catch{$('share-status').textContent='Kopioi osoiterivin linkki.'}};
 window.addEventListener('storage',e=>{if(e.key===D.KEY||e.key===null){readDesk();render()}});
 readDesk();render();
 Promise.all([ATLAS_SITUATION_SOURCES.series().then(s=>series=s).catch(e=>errors.series='Aikasarjat: '+e.message),ATLAS_TIMELINE_SOURCES.history().then(s=>history=s).catch(e=>errors.history='Murrosatlas: '+e.message),ATLAS_SITUATION_SOURCES.mechanisms().then(s=>{atlas=s;mechanismsReady=true}).catch(e=>errors.atlas='Selitysatlas: '+e.message)]).then(()=>{loaded=true;render()}).catch(e=>{$('error').textContent=e.message});
})();
