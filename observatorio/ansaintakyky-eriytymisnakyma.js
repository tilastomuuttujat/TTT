'use strict';
(()=>{
 const M=ATLAS_EARNINGS_DIVERGENCE,D=M.D,$=id=>document.getElementById(id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1}),num=v=>Number.isFinite(v)?nf.format(v):'—',signed=v=>Number.isFinite(v)?(v>0?'+':v<0?'−':'')+num(Math.abs(v)):'—';
 const colors={FI:'#286d78',SE:'#3c6998',DK:'#ad6b3b',NO:'#76608e'};
 function el(tag,text,parent,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function row(parent,values){const tr=el('tr',null,parent);values.forEach((v,j)=>el(j===0?'th':'td',v,tr));return tr}
 function svg(tag,attrs,parent,text){const node=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));if(text!=null)node.textContent=text;parent.append(node);return node}
 function card(parent,label,value,caption){const a=el('article',null,parent,'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function plot(metric,base,end){
  const root=$('div-chart');root.replaceChildren();const info=M.metrics.find(m=>m.id===metric);el('h3',info.title+' · '+base+' = 100',root);el('p',info.description,root,'muted');
  const series=M.series(metric,base),data=series.flatMap(s=>s.points.filter(p=>Number.isFinite(p.value))),lo=Math.floor(Math.min(100,...data.map(p=>p.value))/10)*10,hi=Math.ceil(Math.max(100,...data.map(p=>p.value))/10)*10;
  const chart=svg('svg',{viewBox:'0 0 720 280',class:'chart',role:'img','aria-label':info.title+'; vuosittaiset indeksoidut aikasarjat, neljä maata'},root);
  const x=y=>60+(y-D.from)/(D.to-D.from)*630,y=v=>235-(v-lo)/(hi-lo||10)*205;
  for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;svg('line',{x1:60,x2:690,y1:y(v),y2:y(v),stroke:'#d6dcd5'},chart);svg('text',{x:53,y:y(v)+4,'text-anchor':'end'},chart,num(v))}
  svg('rect',{x:x(base),y:30,width:x(end)-x(base),height:205,fill:'#f0ece2',opacity:.8},chart);
  svg('line',{x1:60,x2:690,y1:y(100),y2:y(100),stroke:'#a77c40','stroke-dasharray':'4 4'},chart);
  for(const yy of [1995,2000,2008,2015,2020,2025])svg('text',{x:x(yy),y:257,'text-anchor':'middle'},chart,yy);
  const legend=el('div',null,root,'legend');
  for(const s of series){let path='',last=null;
   for(const p of s.points){if(!Number.isFinite(p.value)){last=null;continue}path+=(last===p.year-1&&!p.break?' L':' M')+x(p.year)+' '+y(p.value);if(p.break)svg('circle',{cx:x(p.year),cy:y(p.value),r:4,stroke:colors[s.country],fill:'#fff','stroke-width':2},chart);last=p.year}
   svg('path',{d:path,stroke:colors[s.country],fill:'none','stroke-width':2.5},chart);
   const item=el('span',null,legend),k=el('i',null,item,'key');k.style.background=colors[s.country];el('span',M.names[s.country]+' '+num(M.index(s.country,end,base,metric)),item);
  }
  const details=el('details',null,root);el('summary','Näytä vuosi-indeksit taulukkona',details);
  const table=el('table',null,el('div',null,details,'scroll')),head=el('tr',null,el('thead',null,table));for(const v of ['Vuosi',...M.countries.map(c=>M.names[c])])el('th',v,head);const body=el('tbody',null,table);
  for(let year=D.from;year<=D.to;year++)row(body,[year,...M.countries.map(c=>num(M.index(c,year,base,metric)))]);
 }
 function render(){
  const from=Number($('div-from').value)||2008,to=Number($('div-to').value)||2025,peer=$('div-peer').value||'SE',metric=$('div-metric').value||'output';
  for(const id of ['div-chart','div-growth','div-components','div-periods'])$(id).replaceChildren();
  if(from>=to){$('div-status').textContent='Valitse loppuvuosi lähtövuoden jälkeen.';return}
  $('div-status').textContent=from+'–'+to+' · Muutosprosentit maan omasta lähtötasosta. '+(M.breakCrossed(from,to)?'Suomen palkkasarjan vuoden 2010 katkos voi vaikuttaa vertailuun. ':'')+'Kaikkien maiden vuoden 1995 reaalipalkkasumma puuttuu.';
  plot(metric,from,to);
  for(const c of M.countries)row($('div-growth'),[M.names[c],...M.metrics.map(m=>signed(M.growth(c,from,to,m.id))+' %'+(c==='FI'&&m.id==='wage'&&M.breakCrossed(from,to)?' *':''))]);
  const d=M.decomposition(peer,from,to),p=$('div-components');
  card(p,M.names[peer]+' − Suomi: arvonlisän kasvuero',signed(d.output),'log-pistettä');
  card(p,'Työtunnit / työikäinen',signed(d.work),'log-pistettä, työpanoksen osuus');
  card(p,'Arvonlisä / työtunti',signed(d.productivity),'log-pistettä, tuottavuuden osuus');
  for(const [a,b] of [[1996,2008],[2008,2015],[2015,2019],[2019,2025]])row($('div-periods'),[a+'–'+b+' · '+M.names[peer],...M.metrics.map(m=>signed(M.gap(peer,a,b,m.id))+(m.id==='wage'&&M.breakCrossed(a,b)?' *':''))]);
 }
 function sector(){
  const a=Number($('div-sector-from').value)||2008,b=Number($('div-sector-to').value)||2025;const t=$('div-sectors');t.replaceChildren();
  if(a>=b){$('div-sector-note').textContent='Valitse loppuvuosi lähtövuoden jälkeen.';return}
  const rows=M.countries.map(c=>M.sectorChange(c,a,b));
  for(let j=0;j<D.sectors.length;j++)row(t,[D.sectors[j][1],...rows.map(r=>num(r[j].share)+' → '+num(r[j].end)+' % ('+signed(r[j].change)+' %-yks.)')]);
  $('div-sector-note').textContent='Nimellisten arvonlisäosuuksien muutos '+a+'–'+b+'. Hintojen muutos voi vaikuttaa osuuksiin.';
 }
 for(const year of D.sectorYears)for(const id of ['div-sector-from','div-sector-to']){const o=el('option',year,$(id));o.value=String(year)}
 $('div-sector-from').value='2008';$('div-sector-to').value='2025';
 for(const id of ['div-from','div-to','div-metric','div-peer'])$(id).onchange=render;
 for(const id of ['div-sector-from','div-sector-to'])$(id).onchange=sector;
 for(const s of Object.values(D.sources)){const li=el('li',null,$('div-sources')),a=el('a',s.title,li);a.href=s.url;el('span',' · '+s.unit+' · '+s.updated,li)}
 render();sector();
})();
