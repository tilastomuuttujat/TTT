'use strict';
(()=>{
 const M=ATLAS_EARNINGS_COST,D=M.D,$=id=>document.getElementById(id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const num=v=>Number.isFinite(v)?nf.format(v):'—',pct=v=>Number.isFinite(v)?num(v)+' %':'—',eur=v=>Number.isFinite(v)?int.format(v)+' €':'—',signed=v=>Number.isFinite(v)?(v>0?'+':'')+num(v):'—',mil=v=>Number.isFinite(v)?num(v/1000):'—';
 const colors={FI:'#286d78',SE:'#3c6998',DK:'#ad6b3b',NO:'#76608e'};
 function el(tag,t,p,cls){const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cls)n.className=cls;if(p)p.append(n);return n}
 function row(p,values){const tr=el('tr',null,p);values.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function card(p,label,value,caption){const a=el('article',null,p,'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function options(id,list,def){const p=$(id);for(const [v,label] of list){const o=el('option',label,p);o.value=v}p.value=def}
 function svg(tag,attrs,parent,t){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(t!=null)n.textContent=t;parent.append(n);return n}

 options('cost-year',Array.from({length:31},(_,i)=>[String(2025-i),String(2025-i)]),'2024');options('cost-metric',M.metrics,'TOTAL');options('cost-peer',[['SE','Ruotsi'],['DK','Tanska'],['NO','Norja']],'SE');
 for(const [k,s] of Object.entries(D.sources)){const a=el('a',s.title+' · '+s.updated.slice(0,10),el('li',null,$('cost-sources')));a.href=s.url}
 for(const [label,url] of [['Työikäinen väestö · vaiheen 46 lähde','https://ec.europa.eu/eurostat/databrowser/view/demo_pjan/default/table'],['Rahoitusluvut · vaiheen 49 lähde','https://ec.europa.eu/eurostat/databrowser/view/gov_10a_main/default/table']]){const a=el('a',label,el('li',null,$('cost-sources')));a.href=url}
 function chart(){
  const metric=$('cost-metric').value,root=$('cost-chart');root.replaceChildren();
  const title=M.metrics.find(m=>m[0]===metric)[1],groups=M.series(metric),values=groups.flatMap(g=>g.points.map(p=>p.value).filter(Number.isFinite));
  el('h3',title+' · 1995–2025 (% BKT)',root);
  const lo=Math.floor(Math.min(0,...values)/5)*5,hi=Math.max(lo+5,Math.ceil(Math.max(...values)/5)*5),x=y=>60+(y-1995)/30*630,y=v=>235-(v-lo)/(hi-lo)*205;
  const view=svg('svg',{viewBox:'0 0 720 280',class:'chart',role:'img','aria-label':title+' neljän maan vuosihavainnot'},root);
  for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;svg('line',{x1:60,x2:690,y1:y(v),y2:y(v),stroke:'#d6dcd5'},view);svg('text',{x:53,y:y(v)+4,'text-anchor':'end'},view,num(v))}
  for(const yy of [1995,2000,2008,2015,2020,2025])svg('text',{x:x(yy),y:257,'text-anchor':'middle'},view,yy);
  const legend=el('div',null,root,'legend');
  for(const g of groups){let path='',last=null;for(const p of g.points){if(!Number.isFinite(p.value)){last=null;continue}path+=(last===p.y-1?' L':' M')+x(p.y)+' '+y(p.value);last=p.y}svg('path',{d:path,stroke:colors[g.c],fill:'none','stroke-width':2.5},view);
   const item=el('span',null,legend),k=el('i',null,item,'key');k.style.background=colors[g.c];el('span',M.names[g.c],item);
  }
  const details=el('details',null,root);el('summary','Näytä vuositiedot ja lähdekatkokset',details);const table=el('table',null,el('div',null,details,'scroll')),head=el('tr',null,el('thead',null,table));for(const v of ['Vuosi',...D.countries.map(c=>M.names[c])])el('th',v,head);const body=el('tbody',null,table);
  for(let year=D.from;year<=D.to;year++)row(body,[year,...groups.map(g=>{const p=g.points[year-D.from];return pct(p.value)+(p.flags.length?' ['+p.flags.join(', ')+']':'')})]);
 }

 function render(){
  const y=Number($('cost-year').value),peer=$('cost-peer').value,rows=D.countries.map(c=>M.row(c,y)),g=M.gap(peer,y),b=M.gap(peer,2008),a=M.ageing(peer,y);
  for(const id of ['cost-summary','cost-functions','cost-age','cost-age-gap','cost-subgroups','cost-local','cost-fiscal'])$(id).replaceChildren();
  card($('cost-summary'),'Suomi · menot',pct(rows[0].total),'COFOG / BKT');
  card($('cost-summary'),'Suomi − '+M.names[peer],signed(g.total)+' pp','COFOG-menojen ero');
  card($('cost-summary'),'Sosiaaliturvan osuus erosta',signed(g.components.find(x=>x.k==='GF10').gap)+' pp','GF10, kirjanpidollinen kontribuutio');
  row($('cost-functions'),['Yhteensä',...rows.map(r=>pct(r.total)),signed(g.total),signed(M.diff(g.total,b.total))]);
  g.components.forEach((v,i)=>row($('cost-functions'),[v.label,...rows.map(r=>pct(r.val[v.k])),signed(v.gap),signed(M.diff(v.gap,b.components[i].gap))]));
  row($('cost-functions'),['Pyöristysjäännös',...rows.map(r=>signed(r.residual)),signed(g.residual),signed(M.diff(g.residual,b.residual))]);
  for(const r of rows){
   row($('cost-age'),[M.names[r.c],pct(r.old),pct(r.old80),pct(r.oldCost),Number.isFinite(r.intensity)?r.intensity.toLocaleString('fi-FI',{maximumFractionDigits:2}):'—',pct(r.pensions),Number.isFinite(r.pensionPPS)?int.format(r.pensionPPS):'—',pct(r.allPensions)]);
   const last=M.row(r.c,2025);row($('cost-fiscal'),[M.names[r.c],eur(r.perResident),eur(r.perWorking),pct(r.fiscalTotal),pct(r.interest),pct(r.balance),pct(last.fiscalTotal),pct(last.interest)]);
  }
  if(a){card($('cost-age-gap'),'Vanhuusmenojen ero',signed(a.gap)+' pp','Suomi − '+M.names[peer]);card($('cost-age-gap'),'65+ väestöosuus',signed(a.age)+' pp','Kirjanpidollinen ikärakennekomponentti');card($('cost-age-gap'),'Menointensiteetti',signed(a.intensity)+' pp','Muun muassa järjestelmärakenne ja BKT-nimittäjä')}
  else el('p','Vanhuusmenojen hajotelmaan ei ole riittäviä havaintoja.', $('cost-age-gap'),'muted');
  for(const [k,label] of M.subgroups)row($('cost-subgroups'),[label,...D.countries.map(c=>pct(M.national(k,c,y)))]);
  for(const [k,label] of M.local)row($('cost-local'),[label,...D.countries.map(c=>pct(M.cell('local_'+k+'_PC_GDP',c,y)))]);
  const flags=D.flags.filter(f=>f.year===y);
  $('cost-status').textContent=y+' · '+(y===2025?'COFOG- ja ESSPROS-menot puuttuvat tästä otoksesta. Ikärakenne ja rahoitusluvut ovat saatavilla. ':'')+(flags.length?flags.length+' lähdelippua valitulle vuodelle (tarkat sarjat JSON-viennissä). ':'')+'— = ei havaintoa.';
 }
 $('cost-year').onchange=render;$('cost-peer').onchange=render;$('cost-metric').onchange=chart;
 render();chart();
})();
