'use strict';
(()=>{
 const M=ATLAS_MECHANISMS,D=ATLAS_DESK,H=ATLAS_HYPOTHESES,$=id=>document.getElementById(id);
 const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
 const opt=(s,v,label)=>{const o=el('option',label,s);o.value=v;return o};
 const button=(parent,label,fn)=>{const b=el('button',label,parent);b.type='button';b.addEventListener('click',()=>guard(fn));return b};
 const read=()=>{const r=localStorage.getItem(D.KEY);return r?D.parse(r):[]};
 const q=new URLSearchParams(location.search);
 let records=[],g,visible,limit=40,valid=false;
 function guard(fn){try{$('error').textContent='';fn()}catch(e){$('error').textContent=e.message}}
 const label=n=>n.title+' · '+M.roles[n.role];
 function fillSelect(s,list,placeholder,selected){s.replaceChildren();opt(s,'',placeholder);for(const [v,t] of list)opt(s,v,t);s.value=list.some(x=>x[0]===selected)?selected:''}
 const colors={support:'#397c65',tukee:'#397c65',challenge:'#a87b3b',haastaa:'#a87b3b','mahdollinen-vaikutus':'#8467a1'};
 const roleColors={case:'#dce8f1',mechanism:'#e0eee8',evidence:'#efe8d6',other:'#e9e9e4',missing:'#f6dcd8'};
 function svg(tag,attrs,parent){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(parent)parent.append(n);return n}
 function summary(){
  const root=$('metrics');root.replaceChildren();for(const [n,t] of [[g.cases.filter(c=>c.structured).length,'Rakenteiset vertailut'],[g.recurring.length,'Toistuvat mekanismit'],[g.shared.length,'Jaetut havainnot'],[g.edges.filter(e=>e.kind==='mahdollinen-vaikutus').length,'Mahdolliset vaikutussuhteet'],[g.gaps.length,'Selitykset, joissa avoimia kohtia']]){const d=el('div',null,root);el('strong',n,d);el('span',t,d)}
  const legacy=g.cases.filter(c=>!c.structured&&!c.invalid).length;$('legacy').textContent=legacy+' vanhaa tekstikoostetta (viittaukset, ei tulkittuja näyttösuhteita). '+g.warnings.length+' rakenteeltaan virheellistä otosta.';$('empty').hidden=g.cases.some(c=>c.structured);
  if(g.warnings.length)for(const w of g.warnings)el('p',w.title+' · '+w.message,$('legacy')).className='warning';
 }
 function focus(id){const allowed=M.view(g,{caseId:$('case').value});fillSelect($('focus'),allowed.nodes.map(n=>[n.id,label(n)]),'Kaikki solmut',id);limit=40;render()}
 function caseChoice(id){$('case').value=id;$('focus').value='';limit=40;render()}
 function drawGraph(){
  const root=$('graph');root.replaceChildren();
  const columns=[['Vertailut',visible.nodes.filter(n=>n.role==='case')],['Mekanismit ja selitykset',visible.nodes.filter(n=>n.role==='mechanism')],['Havainnot ja muut kirjaukset',visible.nodes.filter(n=>!['case','mechanism'].includes(n.role))]];
  const shown=columns.map(([title,ns])=>[title,[...ns].sort((a,b)=>(b.id===$('focus').value)-(a.id===$('focus').value)||b.cases.length-a.cases.length||a.title.localeCompare(b.title,'fi')).slice(0,14)]);
  const positions=new Map(),W=960,height=Math.max(150,Math.max(...shown.map(x=>x[1].length))*52+52);
  const graph=svg('svg',{viewBox:'0 0 '+W+' '+height,role:'group','aria-label':'Mekanismien ja havaintojen verkosto'},root);
  const defs=svg('defs',{},graph);for(const c of ['#397c65','#a87b3b','#8467a1','#8c9a9d']){const marker=svg('marker',{id:'arrow'+c.slice(1),viewBox:'0 0 8 8',refX:7,refY:4,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'},defs);svg('path',{d:'M0 0 L8 4 L0 8 Z',fill:c},marker)}
  for(const [i,[title,ns]] of shown.entries()){const x=20+i*320;const t=svg('text',{x:x+2,y:24,fill:'#24353d','font-size':14,'font-weight':650},graph);t.textContent=title;ns.forEach((n,j)=>positions.set(n.id,{x,y:42+j*52,n}))}
  const available=visible.edges.filter(e=>positions.has(e.from)&&positions.has(e.to)),max=160;
  for(const e of available.slice(0,max)){const a=positions.get(e.from),b=positions.get(e.to),color=colors[e.kind]||'#8c9a9d';let d;if(a.x===b.x){d='M '+(a.x+280)+' '+(a.y+19)+' C '+(a.x+309)+' '+(a.y+19)+' '+(b.x+309)+' '+(b.y+19)+' '+(b.x+280)+' '+(b.y+19)}else{let x1=a.x+(a.x<b.x?280:0),x2=b.x+(a.x<b.x?0:280),mid=(x1+x2)/2;d='M '+x1+' '+(a.y+19)+' C '+mid+' '+(a.y+19)+' '+mid+' '+(b.y+19)+' '+x2+' '+(b.y+19)}
   const p=svg('path',{d,fill:'none',stroke:color,'stroke-opacity':.6,'stroke-width':1.5,'marker-end':'url(#arrow'+color.slice(1)+')'},graph);const t=svg('title',{},p);t.textContent=M.kinds[e.kind]||e.kind;}
  for(const {x,y,n} of positions.values()){const group=svg('g',{role:'button',tabindex:0,'aria-label':label(n)},graph);svg('rect',{x,y,width:280,height:38,rx:7,fill:roleColors[n.role],stroke:n.id===$('focus').value?'#256e74':'#9daaaa','stroke-width':n.id===$('focus').value?2.5:1},group);const t=svg('text',{x:x+8,y:y+23,'font-size':12,fill:'#24353d'},group);t.textContent=n.title.length>37?n.title.slice(0,36)+'…':n.title;const title=svg('title',{},group);title.textContent=label(n);group.addEventListener('click',()=>focus(n.id));group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();focus(n.id)}})}
  $('graph-status').textContent=positions.size+' / '+visible.nodes.length+' solmua kuvassa · '+Math.min(max,available.length)+' / '+visible.edges.length+' yhteyttä. Rajaa vertailulla tai valitse solmu; taulukosta kaikki yhteydet.';
 }
 function detail(){
  const root=$('detail');root.replaceChildren();const n=g.nodes.find(n=>n.id===$('focus').value);if(!n)return;el('h3',n.title,root);el('p',n.roles.map(r=>M.roles[r]).join(' · ')+' · '+n.cases.length+' vertailuun liitetty',root).className='muted';
  if(n.missing)el('p','Kirjaus ei ole tutkimuspöydällä; tunniste säilytetty.',root).className='warning';
  if(n.record){const d=el('details',null,root);el('summary','Kirjauksen sisältö ja lähde',d);el('p',n.record.body,d);el('p','Lähde: '+(n.record.source||'Ei kirjattu'),d);if(n.record.url){const a=el('a','Avaa lähde',d);a.href=n.record.url;a.target='_blank';a.rel='noopener noreferrer'}if(n.record.limits)el('p',n.record.limits,d);}
  const c=g.cases.find(c=>M.rec(c.id)===n.id);if(c)button(root,'Rajaa tähän vertailuun',()=>caseChoice(c.id));if(n.record&&(['hypoteesi','mekanismi'].includes(n.record.type)||n.record.comparison!==undefined)){const p=el('p',null,root),a=el('a','Arvioi neljän kyvyn näkökulmasta',p);a.href='tilannekuva.html?kohde='+encodeURIComponent(n.record.id);}
 }
 function edgeTable(){
  const root=$('edges');root.replaceChildren();const table=el('table',null,root),head=el('thead',null,table),hr=el('tr',null,head);for(const t of ['Lähtö','Suhde','Kohde','Tila ja perustelu'])el('th',t,hr);const body=el('tbody',null,table),nodes=new Map(g.nodes.map(n=>[n.id,n]));
  for(const e of visible.edges.slice(0,limit)){const tr=el('tr',null,body);for(const id of [e.from]){const cell=el('td',null,tr);button(cell,nodes.get(id)?.title||id,()=>focus(id))}el('td',M.kinds[e.kind]||e.kind,tr);const cell=el('td',null,tr);button(cell,nodes.get(e.to)?.title||e.to,()=>focus(e.to));const info=el('td',null,tr);el('strong',e.status||'Kirjattu',info);el('p',e.reason,info);if(e.caseId){const c=g.cases.find(c=>c.id===e.caseId);el('p',c?.title||e.caseId,info).className='muted'}if(e.source)el('p','Lähde: '+e.source,info).className='muted';if(e.url){const a=el('a','Suhteen lähde',info);a.href=e.url;}if(e.missing)el('p','Kirjaus puuttuu',info).className='warning';if(e.stale)el('p','Kirjaus muuttunut liittämisen jälkeen',info).className='warning';}
  if(!visible.edges.length)el('p','Ei yhteyksiä tällä rajauksella.',root);$('more').hidden=visible.edges.length<=limit;
 }
 function lists(){
  for(const [id,list] of [['recurring',g.recurring],['shared',g.shared]]){const root=$(id);root.replaceChildren();if(!list.length){el('p','Ei vielä toistuvia tunnisteita.',root).className='muted';continue}for(const n of list){const d=el('div',null,root);d.className='entry';button(d,n.title,()=>{$('case').value='';focus(n.id)});el('p',n.cases.length+' vertailussa · sama kirjaus, ei riippumaton lisänäyttö',d).className='muted';for(const cid of n.cases){const c=g.cases.find(c=>c.id===cid);if(c)el('p',c.title,d)}}}
  const root=$('gaps');root.replaceChildren();if(!visible.gaps.length)el('p','Ei avoimia kohtia tällä rajauksella tai rakenteisia vertailuja ei ole.',root).className='muted';
  for(const x of visible.gaps.slice(0,60)){const d=el('div',null,root);d.className='entry';button(d,x.title,()=>focus(x.nodeId));el('p',g.cases.find(c=>c.id===x.caseId)?.title||x.caseId,d).className='muted';const ul=el('ul',null,d);for(const item of x.items)el('li',item,ul)}
  if(visible.gaps.length>60)el('p','Näytetään ensimmäiset 60. Rajaa verkostoa nähdäksesi muut.',root).className='muted';
 }
 function render(){
  const caseId=$('case').value,prior=$('focus').value,allowed=M.view(g,{caseId});fillSelect($('focus'),allowed.nodes.map(n=>[n.id,label(n)]),'Kaikki solmut',prior);
  visible=M.view(g,{caseId,nodeId:$('focus').value,kind:$('kind').value});drawGraph();detail();edgeTable();lists();
 }
 function temporal(){const a=records.find(r=>r.id===$('lag-from').value),b=records.find(r=>r.id===$('lag-to').value),t=M.temporal(a,b);$('temporal').textContent=t?'Kirjausten tutkimusrajaukset '+(t.kind==='limittäin'?'limittyvät':t.kind==='ennen'?'ovat erillään, lähtörajauksen loppu ennen kohdetta ('+t.gap+' v)':'ovat erillään, lähtörajaus kohteen jälkeen ('+t.gap+' v)')+'. Rajaukset eivät ole tapahtumien ajoituksia eivätkä vaikutusviiveitä.':'';}
 function reload(){
  valid=false;$('save-lag').disabled=true;$('export').disabled=true;records=read();g=M.build(records,H,D);valid=true;$('export').disabled=false;$('status').textContent=records.length+' tutkimuspöydän kirjausta · verkosto ei tee automaattisia tietokantahakuja.';
  fillSelect($('case'),g.cases.map(c=>[c.id,c.title+(c.structured?'':' · vanha/virheellinen kooste')]),'Kaikki vertailut',$('case').value||q.get('vertailu'));fillSelect($('kind'),Object.entries(M.kinds),'Kaikki suhteet',$('kind').value);
  const list=records.map(r=>[r.id,r.title+' · '+D.label(D.TYPES,r.type)]);fillSelect($('lag-from'),list,'Valitse lähtö',$('lag-from').value);fillSelect($('lag-to'),list,'Valitse kohde',$('lag-to').value);$('save-lag').disabled=records.length<2;summary();render();temporal();
 }
 function saveLag(){if(!valid)throw Error('Tutkimuspöytää ei voitu lukea.');const current=read(),now=new Date().toISOString();const min=$('lag-min').value,max=$('lag-max').value;if(min===''||max==='')throw Error('Anna molemmat viiverajat.');const next=M.lagDraft({from:$('lag-from').value,to:$('lag-to').value,min:Number(min),max:Number(max),reason:$('lag-reason').value,source:$('lag-source').value,url:$('lag-url').value,id:'lag-'+crypto.randomUUID(),now},current,D);localStorage.setItem(D.KEY,D.pack(next));$('lag-status').textContent='Ehdotettu vaikutussuhde ja viiveoletus kirjattu. Ei vahvistettu vaikutus.';reload()}
 function download(){if(!valid)throw Error('Verkosto ei ole käytettävissä.');const payload={version:1,format:'TTT-mekanismiverkosto',filter:{caseId:$('case').value,nodeId:$('focus').value,kind:$('kind').value},nodes:visible.nodes.map(({record,...n})=>n),edges:visible.edges,gaps:visible.gaps,cases:g.cases.filter(c=>!$('case').value||c.id===$('case').value)};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'})),a=el('a',null,document.body);a.href=url;a.download='mekanismiverkosto.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 for(const k of ['case','focus','kind'])$(k).addEventListener('change',()=>guard(()=>{if(k==='case')$('focus').value='';limit=40;render()}));
 $('reset').addEventListener('click',()=>guard(()=>{$('case').value='';$('focus').value='';$('kind').value='';limit=40;render()}));$('more').addEventListener('click',()=>guard(()=>{limit+=40;edgeTable()}));
 for(const k of ['lag-from','lag-to'])$(k).addEventListener('change',temporal);
 $('save-lag').addEventListener('click',()=>guard(saveLag));$('export').addEventListener('click',()=>guard(download));
 window.addEventListener('storage',e=>{if(e.key===D.KEY||e.key===null)guard(reload)});$('save-lag').disabled=true;guard(reload);
})();
