'use strict';
(()=>{
 const F=ATLAS_FEEDBACK,C=ATLAS_CAPABILITIES,T=ATLAS_TIMELINE,D=ATLAS_DESK,$=id=>document.getElementById(id);
 const el=(tag,text,p)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(p)p.append(n);return n};
 const opt=(s,v,t)=>{const n=el('option',t,s);n.value=v;return n};
 const link=(p,t,url)=>{const a=el('a',t,p);a.href=url;return a};
 const fmt=n=>new Intl.NumberFormat('fi-FI',{maximumSignificantDigits:6}).format(n);
 const q=new URLSearchParams(location.search);let range=[2008,2025];try{if(q.has('alku')&&q.has('loppu'))range=C.range(Number(q.get('alku')),Number(q.get('loppu')))}catch{}
 let loop=F.select(q.get('keha')||F.loops.find(l=>l.pair===q.get('pari'))?.id),edge=0,broken=null,series=null,neon=null,atlas=null,records=null,loaded=false,errors={};
 if(q.has('linkki')&&loop.edges.some(e=>e.id===Number(q.get('linkki'))))edge=Number(q.get('linkki'));
 function readDesk(){try{const raw=localStorage.getItem(D.KEY);records=raw?D.parse(raw):[];delete errors.desk}catch(e){records=null;errors.desk='Tutkimuspöytä: '+e.message}}
 function status(){$('status').textContent=(!loaded?'Ladataan… · ':'')+[series?'Aikasarjaotos '+series.manifest.date+' tarkistettu':'Aikasarjaotos ei käytettävissä',neon?'Neon-otos tarkistettu · '+neon.commit.slice(0,7):'Neon-otos ei käytettävissä',atlas?'Selitysatlas tarkistettu':'Selitysatlas ei käytettävissä',records===null?'Tutkimuspöytä ei käytettävissä':records.length+' paikallista kirjausta',...Object.values(errors)].join(' · ')}
 const kind=l=>F.polarity(l.edges)==='reinforcing'?'Vahvistava kehä':'Tasapainottava kehä';
 function updateURL(){window.history.replaceState(null,'','?'+new URLSearchParams({keha:loop.id,linkki:edge,alku:range[0],loppu:range[1]}))}
 function updateInputs(){const p=T.periods.find(p=>p.from===range[0]&&p.to===range[1]);$('period').value=p?.id||'';$('from').value=range[0];$('to').value=range[1]}
 function apply(from,to){try{range=C.range(from,to);$('error').textContent='';broken=null;updateInputs();updateURL();render()}catch(e){$('error').textContent=e.message}}
 function choose(l){loop=l;edge=0;broken=null;updateURL();render()}
 function svg(tag,attrs,p){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));p.append(n);return n}
 function diagram(){
  const root=$('diagram');root.replaceChildren();const g=svg('svg',{viewBox:'0 0 460 400',class:'diagram',role:'img','aria-label':loop.title+'. '+kind(loop)+'. '+(broken===null?'Kaikki oletetut yhteydet näkyvissä.':'Yksi yhteys oletettu katkaistuksi.')},root),defs=svg('defs',{},g);
  for(const [id,color] of [['arrow','#8c9a9d'],['marked','#256e74']]){const marker=svg('marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'},defs);svg('path',{d:'M0 0 L10 5 L0 10 Z',fill:color},marker)}
  const pts=loop.nodes.map((n,i)=>{const angle=-Math.PI/2+i*2*Math.PI/loop.nodes.length;return {x:230+154*Math.cos(angle),y:200+146*Math.sin(angle)}});
  for(const e of loop.edges){const a=pts[e.from],b=pts[e.to],dx=b.x-a.x,dy=b.y-a.y,clip=Math.min(67/Math.max(1,Math.abs(dx)),30/Math.max(1,Math.abs(dy))),x=a.x+dx*clip,y=a.y+dy*clip,x2=b.x-dx*clip,y2=b.y-dy*clip,cut=broken===e.id,active=edge===e.id;
   const attrs={x1:x,y1:y,x2,y2,class:'edge'+(active?' marked':'')+(cut?' broken':'')};if(!cut)attrs['marker-end']='url(#'+(active?'marked':'arrow')+')';svg('line',attrs,g);
   const cx=(x+x2)/2,cy=(y+y2)/2;svg('circle',{cx,cy,r:14,fill:'#fffefa',stroke:active?'#256e74':'#d6dcd7'},g);svg('text',{x:cx,y:cy+5,'text-anchor':'middle'},g).textContent=cut?'×':e.sign===1?'+':'−';
  }
  for(const n of loop.nodes){const {x,y}=pts[n.id];svg('rect',{x:x-63,y:y-26,width:126,height:52,rx:9,fill:'#e7f0ed',stroke:'#507d82'},g);for(const [i,t] of n.lines.entries())svg('text',{x,y:y+(i-(n.lines.length-1)/2)*17+5,'text-anchor':'middle'},g).textContent=t}
  svg('text',{x:230,y:196,'text-anchor':'middle',style:'font-size:28px;fill:#256e74'},g).textContent=broken===null?(F.polarity(loop.edges)==='reinforcing'?'R':'B'):'×';
  svg('text',{x:230,y:218,'text-anchor':'middle',style:'font-size:12px'},g).textContent=broken===null?kind(loop):'Kehä avoin';
 }
 function loopChoice(){const root=$('loops');root.replaceChildren();for(const l of F.loops){const b=el('button',l.title,root);b.className=F.polarity(l.edges);b.setAttribute('aria-pressed',String(l.id===loop.id));el('span',kind(l),b);b.onclick=()=>choose(l)}}
 function drawEdge(){diagram();const root=$('edges');root.replaceChildren();for(const e of loop.edges){const b=el('button',loop.nodes[e.from].label+' → '+loop.nodes[e.to].label+' ('+(e.sign===1?'+':'−')+')'+(broken===e.id?' · oletettu katkos':''),root);b.setAttribute('aria-pressed',String(e.id===edge));b.onclick=()=>{edge=e.id;updateURL();drawEdge()}}
  const spot=$('intervention'),e=loop.edges[edge];spot.replaceChildren();el('h3','Valittu vaikutushypoteesi',spot);el('p',e.reason,spot);el('strong',F.polarity(loop.edges)==='balancing'||loop.id==='osaaminen'?'Mahdollinen yhteyden vahvistaminen / turvaaminen':'Mahdollinen katkaisukohta',spot);el('p',e.action,spot);el('strong','Mitä tulisi todentaa?',spot);el('p',e.check,spot);
  $('break').disabled=broken!==null;$('restore').disabled=broken===null;$('simulation').textContent=broken===null?'Kokeile yhden linkin poistamista: kuva havainnollistaa vain kehän rakennetta. Ei lasketa vaikutusta, viivettä, kustannusta tai ennustetta.':'Yksi oletettu yhteys poistettu. Tämän mallikehän sulkeutuva reitti on avoin; muut todelliset kehät ja vaikutukset voivat jatkua. Tasapainottavan tai myönteisen kehän katkaisu voi olla haitallista.';
 }
 function sources(){const root=$('sources');root.replaceChildren();const d=el('details',null,root);d.open=true;el('summary','Neon-ilmiöt · historialliset ja skenaariot',d);
  if(!neon)el('p','Neon-otos ei käytettävissä.',d);else{const list=loop.neon.map(id=>neon.map.get(id)).filter(Boolean);for(const x of list){const b=el('div',null,d);b.className='entry';el('strong',x.title,b);el('p',x.start+'–'+(x.end??'avoin')+' · '+(x.kind==='hypothetical'?'Skenaario / hypoteesi':'Lähteen laji '+x.kind)+' · '+x.status+' · '+(F.scoped([x],...range).length?'Limittyy rajaukseen':'Rajauksen ulkopuolinen lähdekonteksti'),b).className='muted';if(x.question)el('p',x.question,b);link(b,'Lukittu Neon-otos · '+x.id,neon.url)}}
  const a=el('details',null,root);el('summary','Selitysatlaksen lähdemekanismit',a);if(!loop.mechanisms.length)el('p','Ei suoraa selitysatlaksen mekanismiviitettä tälle mallikehälle.',a);for(const id of loop.mechanisms){const m=atlas?.get(id);if(!m){el('p',id+' · ei käytettävissä',a);continue}el('p',m.title+' · '+m.state,a);el('p',m.summary,a);link(a,'Lukittu mekanismi · '+id,m.url)}
  const overview=records===null||!atlas?null:C.overview(records,atlas,...range),matched=overview?.assessments.filter(v=>v.a.target.kind==='atlas'&&loop.mechanisms.includes(v.a.target.id))||[];el('p',overview?matched.length+' nimenomaisella atlasmekanismitunnisteella linkittyvää käyttäjän kykyarviota.':'Kykyarvioiden lähdekohdistus ei käytettävissä.',root).className='muted';
  for(const v of matched){const d=el('details',null,root);el('summary',v.a.target.title+' · '+v.targetState,d);for(const e of v.effects)if(e.direction!=='unknown')el('p',e.title+': '+C.directions[e.direction]+' · '+e.reason,d)}
 }
 function metrics(){const root=$('metrics');root.replaceChildren();if(range[0]>2025){el('p','Skenaariojaksolle ei esitetä historiallisia mittariarvoja.',root).className='notice';return}if(!loop.metrics.length){el('p','Tähän kehään ei ole valittu alueellisesti vertailukelpoista mittaria. Maantieteellinen analyysi vaatii erillistä alueaineistoa.',root).className='warning';return}
  if(range[1]>2025)el('p','Mittarit rajataan vuoteen 2025.',root).className='muted';
  for(const {id,s,w} of F.windows(loop,series?.by,...range)){const b=el('article',null,root);b.className='entry';el('strong',s?.title||id,b);if(!s||!w){el('p','Sarja tai vähintään kahden vuoden historiallinen rajaus ei käytettävissä.',b).className='muted';continue}
   if(w.first){const line=el('div',null,b);line.className='measure';for(const p of w.available>1?[w.first,w.last]:[w.first]){const n=el('div',null,line);el('small',String(p.year),n);el('strong',fmt(p.value),n);if(p===w.first&&w.available>1)el('span','→',line)}el('p',s.unit+' · '+w.available+' vuosipaikkaa, '+w.missing+' puuttuu · '+(s.dataClass||'arvolaji ei eritelty'),b).className='muted'}else el('p','Ei numeerisia vuosipaikkoja jaksolla.',b);
   link(b,'Aikasarja ja alkuperäiset arvot','aikasarjavertailu.html?'+new URLSearchParams({a:id,alku:range[0],loppu:Math.min(2025,range[1])}));const d=el('details',null,b);el('summary','Lähdeversio',d);el('p',id+' · '+s.commit,d)
  }
 }
 function cycles(){const root=$('cycles');root.replaceChildren();if(records===null){el('p','Tutkimuspöytä ei käytettävissä.',root);return}const result=F.cycles(records,...range);el('p',result.found.length+' löydettyä sulkeutuvaa ketjua. Napaisuus tuntematon.',root);if(result.truncated)el('p','Haku saavutti näyttö- tai työmäärärajan; tulos ei ole kattava.',root).className='warning';
  if(!result.found.length)el('p','Ei löydettyjä kehiä tällä rajauksella. Lisää suunnattuja suhteita tutkimuspöydällä; viittauksista ei päätellä vaikutuksia.',root);
  for(const c of result.found){const d=el('details',null,root);el('summary',c.nodes.map(n=>n.title).join(' → ')+' → '+c.nodes[0].title,d);el('p','Yhteinen kirjausrajaus '+c.from+'–'+c.to+' · napaisuus tuntematon',d).className='muted';for(const e of c.edges){el('p',c.nodes.find(n=>n.id===e.from).title+' → '+c.nodes.find(n=>n.id===e.target).title+' · '+e.status+': '+e.reason,d);if(e.source)el('p',e.source,d).className='muted';if(e.url)link(d,'Kirjattu lähde',e.url)}}
  link(root,'Avaa tutkimuspöytä','tutkimuspoyta.html')
 }
 function render(){status();loopChoice();$('title').textContent=loop.title+' · '+range.join('–');$('polarity').textContent=kind(loop)+' · '+loop.caps.map(id=>C.capabilities.find(c=>c.id===id).title).join(' · ');const links=$('links');links.replaceChildren();link(links,'Avaa yhteys jännitekartassa','jannitekartta.html?'+new URLSearchParams({pari:loop.pair,alku:range[0],loppu:range[1]}));link(links,'Arvioi mekanismeja tilannekuvassa','tilannekuva.html?'+new URLSearchParams({alku:range[0],loppu:range[1]}));link(links,'Kokeile uudistusta','uudistussimulaattori.html?'+new URLSearchParams({keha:loop.id}));drawEdge();sources();metrics();cycles();$('save').disabled=records===null||!neon||!atlas}
 function save(){try{if(!neon||!atlas)throw Error('Lähdeotoksia ei ole tarkistettu.');const note=$('note').value;const body=F.report(loop,loop.edges[edge],...range,note,[...loop.neon.map(id=>'Neon '+id+' @ '+neon.commit),...loop.mechanisms.map(id=>'Atlas '+id+' @ '+atlas.get(id).version)]),raw=localStorage.getItem(D.KEY),current=raw?D.parse(raw):[],context=ATLAS_CONTEXT.normalize({from:range[0],to:range[1]}),now=new Date().toISOString();
  const r=D.validate({id:'feedback-'+crypto.randomUUID(),title:'Palautekytkentä: '+loop.title,type:range[0]>2025?'skenaario':'hypoteesi',status:'tarkistettava',body,source:'TTT vaihe 22 · '+loop.id+' · Neon '+neon.commit,url:neon.url,limits:'Toimitettu vaikutushypoteesi; ei kausaalitodiste, vaikutusarvio tai ennuste. Lähteet ovat kontekstina. Tarkista jokainen nuoli erikseen.',context,effective:context,created:now,updated:now,refs:[],relations:[]});
  localStorage.setItem(D.KEY,D.pack(D.merge(current,[r]).records));$('note').value='';$('save-status').textContent='Uusi tarkistettava kirjaus tallennettu. ';link($('save-status'),'Avaa tutkimuspöytä','tutkimuspoyta.html');readDesk();render()
 }catch(e){$('save-status').textContent=e.message}}
 opt($('period'),'','Oma aikarajaus');for(const p of T.periods)opt($('period'),p.id,p.from+'–'+p.to+' · '+p.title);updateInputs();
 $('period').onchange=()=>{const p=T.periods.find(p=>p.id===$('period').value);if(p)apply(p.from,p.to)};$('apply').onclick=()=>apply(Number($('from').value),Number($('to').value));
 $('share').onclick=async()=>{try{updateURL();await navigator.clipboard.writeText(location.href);$('share-status').textContent='Linkki kopioitu (ei muistiinpanoja).'}catch{$('share-status').textContent='Kopioi osoiterivin linkki.'}};
 $('break').onclick=()=>{broken=edge;drawEdge()};$('restore').onclick=()=>{broken=null;drawEdge()};$('save').onclick=save;
 window.addEventListener('storage',e=>{if(e.key===D.KEY||e.key===null){readDesk();render()}});
 readDesk();render();
 Promise.all([ATLAS_SITUATION_SOURCES.series().then(s=>{F.validateSources(null,null,s.by);series=s}).catch(e=>errors.series='Aikasarjat: '+e.message),ATLAS_FEEDBACK_SOURCES.neon().then(s=>neon=s).catch(e=>errors.neon='Neon: '+e.message),ATLAS_SITUATION_SOURCES.mechanisms().then(s=>{F.validateSources(null,s,null);atlas=s}).catch(e=>errors.atlas='Selitysatlas: '+e.message)]).then(()=>{loaded=true;render()}).catch(e=>{$('error').textContent=e.message});
})();
