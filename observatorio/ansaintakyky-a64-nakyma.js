'use strict';
const ATLAS_EARNINGS_A64_VIEW=(()=>{
 const M=ATLAS_EARNINGS_A64,D=M.D,$=id=>document.getElementById('a64-'+id),nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2,minimumFractionDigits:1});
 const n=v=>Number.isFinite(v)?nf.format(Math.abs(v)<1e-8?0:v):'—',signed=v=>Number.isFinite(v)?(v>1e-8?'+':'')+n(v):'—',flags=a=>[...new Set(a)].join('; ')||'—';
 function el(tag,t,parent,cls){const node=document.createElement(tag);if(t!=null)node.textContent=t;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function row(id,vals){const tr=el('tr',null,$(id));vals.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function options(id,items,def){for(const [v,label] of items){const a=el('option',label,$(id));a.value=String(v)}$(id).value=String(def)}
 function card(label,value,note){const a=el('article',null,$('summary'),'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',note,a,'muted')}
 function label(s){return s+' · '+D.sectors[s]}
 options('peer',[['SE','Ruotsi'],['DK','Tanska'],['NO','Norja']],'SE');
 options('start',D.years.slice(0,-1).map(y=>[y,y]),2008);options('end',D.years.slice(1).map(y=>[y,y]),2024);
 options('filter',[['all','Kaikki A64-ryhmät'],['high','Suomen lähtövuoden keskiarvon ylittänyt tuntituotos'],['decline','Suomen reaalinen tuotanto pienentynyt lähtövuodesta'],['positive','Positiivinen laskennallinen tuottavuusvaje']],'all');
 options('sort',[['benchmark','Vertailuskenaarion euromäärä, suurin ensin'],['gap','Tuntituotoksen indeksiero, suurin ensin'],['peak','Suurin lasku omasta huipusta'],['sector','Toimialakoodi']],'benchmark');
 for(const s of Object.values(D.sources)){const a=el('a',s.code+' · '+s.updated.FI.slice(0,10),el('li',null,$('sources')));a.href=s.url}
 const clear=ids=>ids.forEach(id=>$(id).replaceChildren());
 const read=()=>({peer:$('peer').value,start:Number($('start').value),end:Number($('end').value),filter:$('filter').value,sort:$('sort').value});
 let state=null;
 function graph(a){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 640 230');svg.setAttribute('role','img');svg.setAttribute('aria-label','Reaalisen tuntituotoksen indeksit lähtövuosi 100: Suomi ja '+M.names[a.peer]);svg.style.width='100%';svg.style.maxHeight='290px';$('chart').append(svg);
  function node(tag,attrs,t){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(t!=null)e.textContent=t;svg.append(e);return e}
  const min=Math.min(100,...a.series.flatMap(r=>[r.fi,r.peer])),max=Math.max(100,...a.series.flatMap(r=>[r.fi,r.peer]));
  const lo=Math.floor(min/5)*5-5,hi=Math.ceil(max/5)*5+5,dx=y=>52+(y-a.start)/(a.end-a.start)*567,dy=v=>190-(v-lo)/(hi-lo)*160;
  for(let i=0;i<5;i++){const v=lo+(hi-lo)*i/4;node('line',{x1:52,y1:dy(v),x2:619,y2:dy(v),stroke:'#d7dcd7','stroke-width':1});node('text',{x:45,y:dy(v)+4,'text-anchor':'end',fill:'#52636b','font-size':11},n(v))}
  for(const [key,color] of [['fi','#286d78'],['peer','#a77c40']])node('polyline',{points:a.series.map(r=>dx(r.year)+','+dy(r[key])).join(' '),fill:'none',stroke:color,'stroke-width':3,'stroke-linejoin':'round'});
  for(const y of [...new Set([a.start,Math.round((a.start+a.end)/2),a.end])])node('text',{x:dx(y),y:209,'text-anchor':'middle',fill:'#52636b','font-size':11},y);
  const legend=el('p','Suomi (sinivihreä) · '+M.names[a.peer]+' (ruskea) · lähtövuosi = 100',$('chart'),'muted');legend.style.textAlign='center';
 }
 function bars(a){
  const rows=[...a.rows].sort((a,b)=>Math.abs(b.total)-Math.abs(a.total)).slice(0,8),max=Math.max(1,...rows.map(r=>Math.abs(r.total)));
  for(const r of rows){
   const wrap=el('div',null,$('bars'),'row');wrap.style.display='grid';wrap.style.gridTemplateColumns='minmax(116px,1.3fr) minmax(70px,2fr) 70px';
   el('span',label(r.sector),wrap,'muted');const track=el('div',null,wrap);track.style.position='relative';track.style.height='15px';track.style.background='#eef1ed';track.style.borderRadius='3px';
   const zero=el('span',null,track);zero.style.position='absolute';zero.style.left='50%';zero.style.height='100%';zero.style.width='1px';zero.style.background='#8a9894';
   const w=50*Math.abs(r.total)/max,b=el('span',null,track);b.style.position='absolute';b.style.height='100%';b.style.left=(r.total<0?50-w:50)+'%';b.style.width=w+'%';b.style.background=r.total<0?'#a77c40':'#286d78';
   el('strong',signed(r.total),wrap);
  }
 }
 function render(){
  const p=read();clear(['summary','chart','bars','contribution','coverage','periods','series','missing','research']);
  state={parameters:p,comparison:null,research:null,periods:null};
  if(p.start>=p.end){$('status').textContent='Valitse päättymisvuosi lähtövuoden jälkeen.';$('research-status').textContent='';return}
  const a=M.compare(p.peer,p.start,p.end),b=M.research(p.peer,p.start,p.end),periods=M.periods(p.peer,p.start,p.end);
  state={parameters:p,comparison:a,research:b,periods};
  $('status').textContent=p.start+'–'+p.end+' · '+M.names[p.peer]+' − Suomi. '+a.scope.length+'/64 yhteistä, koko ajanjakson kattavaa ryhmää; pienin tuntikattavuus '+n(a.minHours)+' %. '+(a.scope.length<50||a.minHours<85?'VAROITUS: yksityiskohtainen kattavuus on liian pieni kattavaan tulkintaan.':'Vertailu käyttää kiinteää toimialajoukkoa.')+((Math.abs(a.fi.chainDifference)>0.02||Math.abs(a.other.chainDifference)>0.02)?' HUOM: PYP-ketjutus poikkeaa virallisesta CLV-tarkisteesta; katso kattavuustaulukko.':'');
  card('Kokonaiskasvun ero',signed(a.gap)+' pp','A64-kokonaissarjat, verrokki − Suomi');
  card('Alatoimialojen sisäinen',signed(a.within)+' pp','Yhteinen toimialajoukko');
  card('Työpanoksen siirtymät',signed(a.shift)+' pp','Yhteinen toimialajoukko');
  card('Kohdistamaton erotus',signed(a.residual)+' pp','Puuttuvat toimialat ja tilastojäännös');
  graph(a);bars(a);
  for(const t of periods)row('periods',[t.start+'–'+t.end,signed(t.fi),signed(t.peer),signed(t.gap)]);
  $('widening').textContent='Suurin yhden vuoden eroindeksin leveneminen valitulla jaksolla: '+a.widening.year+' ('+signed(a.widening.gap)+' pp). Kuvaileva havainto, ei tilastollinen rakennemurtotesti.';
  for(const t of a.series)row('series',[t.year,n(t.fi),n(t.peer),signed(t.gap),signed(t.within),signed(t.shift),signed(t.residual)]);
  for(const r of [...a.rows].sort((a,b)=>b.total-a.total))row('contribution',[label(r.sector),signed(r.fiWithin),signed(r.peerWithin),signed(r.within),signed(r.shift),signed(r.total),flags(r.flags)]);
  for(const t of [a.fi,a.other])for(const y of [p.start,p.end]){const r=t.coverage.find(r=>r.year===y);row('coverage',[M.names[t.country],y,n(r.hours),n(r.gva),n(t.chainDifference)])}
  for(const s of a.matches.filter(s=>!s.included))row('missing',[label(s.sector),s.missing.length,s.missing.join(', ')]);
  const filtered=b.rows.filter(r=>p.filter==='all'||(p.filter==='high'&&r.high===true)||(p.filter==='decline'&&Number.isFinite(r.fiVolume)&&r.fiVolume<100)||(p.filter==='positive'&&Number.isFinite(r.benchmark)&&r.benchmark>0));
  const key={benchmark:'benchmark',gap:'productivityGap',peak:'peakDecline'}[p.sort];
  filtered.sort((a,b)=>{if(!key)return a.sector.localeCompare(b.sector);const av=a[key],bv=b[key];if(!Number.isFinite(av))return Number.isFinite(bv)?1:0;if(!Number.isFinite(bv))return -1;return p.sort==='peak'?av-bv:bv-av});
  $('research-status').textContent='Skenaarioon kelpaavat päätepisteet '+b.benchmarkCount+'/64; Suomen arvonlisäkattavuus '+n(b.fiGvaCoverage)+' %. Näytetään '+filtered.length+' ryhmää. Euroarvio ei ole havaittu menetys eikä ennuste.';
  for(const r of filtered)row('research',[label(r.sector),n(r.baseProd),r.high===null?'—':r.high?'Kyllä':'Ei',n(r.fiVolume),n(r.fiHours),r.peakYear??'—',signed(r.peakDecline),n(r.fiIndex),n(r.peerIndex),signed(r.benchmark==null?null:r.benchmark/1000),flags(r.flags)]);
 }
 for(const id of ['peer','start','end','filter','sort'])$(id).onchange=render;
 $('latest').onclick=()=>{const p=read(),y=M.latest(p.peer,p.start);if(y===null){$('status').textContent='Tälle lähtövuodelle ei löytynyt vuotta, jossa vähintään 50 ryhmää ja 85 % työtunneista on kattavia.';return}$('end').value=String(y);render()};
 $('peer').onchange=()=>{const p=read(),y=M.latest(p.peer,p.start);if(y!==null)$('end').value=String(y);render()};
 render();
 return {exportData:()=>({metadata:D,dataset:M.data,...state})};
})();
