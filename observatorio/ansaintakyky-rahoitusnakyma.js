'use strict';
(()=>{
 const M=ATLAS_EARNINGS_FISCAL,D=M,$=id=>document.getElementById(id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const num=v=>Number.isFinite(v)?nf.format(v):'—',pct=v=>Number.isFinite(v)?num(v)+' %':'—',eur=v=>Number.isFinite(v)?int.format(v)+' €':'—',signed=v=>Number.isFinite(v)?(v>0?'+':'')+num(v):'—',mil=v=>Number.isFinite(v)?num(v/1000):'—';
 const colors={FI:'#286d78',SE:'#3c6998',DK:'#ad6b3b',NO:'#76608e'};
 function el(tag,t,p,cls){const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cls)n.className=cls;if(p)p.append(n);return n}
 function row(p,values){const tr=el('tr',null,p);values.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function card(p,label,value,caption){const a=el('article',null,p,'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function options(id,list,def){const p=$(id);for(const [v,label] of list){const o=el('option',label,p);o.value=v}p.value=def}
 function svg(tag,attrs,parent,t){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(t!=null)n.textContent=t;parent.append(n);return n}


 const years=Array.from({length:31},(_,i)=>[String(1995+i),String(1995+i)]);
 options('fisc-from',years,'2008');options('fisc-to',years,'2025');options('fisc-peer',[['SE','Ruotsi'],['DK','Tanska'],['NO','Norja']],'SE');options('fisc-metric',M.metrics,'balance');
 for(const [label,url] of [['Työn määrä ja tuottavuus · vaihe 46','#eriytyminen'],['Vientitulojen välittyminen · vaihe 48','#vientitulot'],['ESA-tulot ja verorahoitus · vaihe 49','#tulonmuodostus'],['COFOG ja ikärakenne · vaihe 50','#kustannusrakenne']]){const a=el('a',label,el('li',null,$('fisc-sources')));a.href=url}
 const pp=v=>Number.isFinite(v)?signed(v)+' pp':'—',billion=v=>Number.isFinite(v)?num(v/1000):'—';
 const components=[['tax','Verot ja maksut'],['other','Tulojen jäännös'],['expense','Menot ilman korkoja'],['interest','Korkomenot'],['residual','Tilastojäännös']];
 function chart(from){
  const root=$('fisc-chart');root.replaceChildren();const metric=$('fisc-metric').value,title=M.metrics.find(m=>m[0]===metric)[1],groups=M.series(metric,from),values=groups.flatMap(g=>g.points.map(p=>p.value).filter(Number.isFinite));
  el('h3',title+' · 1995–2025',root);
  if(!values.length){el('p','Ei havaintoja tällä indeksin lähtövuodella.',root,'muted');return}
  const index=['realWage','realOutput','hours','productivity'].includes(metric),lo=Math.floor(Math.min(index?100:0,...values)/5)*5,hi=Math.max(lo+5,Math.ceil(Math.max(index?100:0,...values)/5)*5),x=y=>65+(y-1995)/30*625,y=v=>235-(v-lo)/(hi-lo)*205;
  const view=svg('svg',{viewBox:'0 0 720 280',class:'chart',role:'img','aria-label':title+' neljän maan vuosihavainnot'},root);
  svg('rect',{x:x(from),y:30,width:x(Number($('fisc-to').value))-x(from),height:205,fill:'#e5ece8'},view);
  for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;svg('line',{x1:65,x2:690,y1:y(v),y2:y(v),stroke:'#d6dcd5'},view);svg('text',{x:58,y:y(v)+4,'text-anchor':'end'},view,num(v))}
  for(const yy of [1995,2000,2008,2015,2020,2025])svg('text',{x:x(yy),y:257,'text-anchor':'middle'},view,yy);
  const legend=el('div',null,root,'legend');
  for(const g of groups){let path='',last=null;for(const p of g.points){if(!Number.isFinite(p.value)){last=null;continue}path+=(last===p.y-1&&!p.flags.length?' L':' M')+x(p.y)+' '+y(p.value);last=p.y}svg('path',{d:path,stroke:colors[g.c],fill:'none','stroke-width':2.5},view);
   const item=el('span',null,legend),k=el('i',null,item,'key');k.style.background=colors[g.c];el('span',M.names[g.c],item);
  }
  const details=el('details',null,root);el('summary','Näytä vuositiedot',details);const table=el('table',null,el('div',null,details,'scroll')),head=el('tr',null,el('thead',null,table));for(const v of ['Vuosi',...M.countries.map(c=>M.names[c])])el('th',v,head);const body=el('tbody',null,table);
  for(let yy=M.from;yy<=M.to;yy++)row(body,[yy,...groups.map(g=>{const p=g.points[yy-M.from];return num(p.value)+(p.flags.length?' *':'')})]);
 }
 function bridgeVisual(b){
  const root=$('fisc-bridge-chart');root.replaceChildren();const max=Math.max(1,...components.map(([k])=>Math.abs(b[k]??0))),scale=158/max;
  const v=svg('svg',{viewBox:'0 0 640 224',class:'chart',role:'img','aria-label':'Suomen rahoitusaseman muutos: vahvistavat ja heikentävät osatekijät'},root);
  svg('line',{x1:402,x2:402,y1:10,y2:210,stroke:'#8c999b'},v);
  components.forEach(([k,label],j)=>{const a=b[k],y=24+j*40;svg('text',{x:12,y:y+4},v,label);if(Number.isFinite(a)){svg('rect',{x:402+Math.min(0,a*scale),y:y-11,width:Math.abs(a*scale),height:22,fill:a>=0?'#286d78':'#ad6b3b'},v);svg('text',{x:625,y:y+4,'text-anchor':'end'},v,pp(a))}else svg('text',{x:625,y:y+4,'text-anchor':'end'},v,'—')});
 }
 function render(){
  const from=Number($('fisc-from').value),to=Number($('fisc-to').value),p=$('fisc-peer').value;
  for(const id of ['fisc-summary','fisc-chart','fisc-bridge-chart','fisc-overview','fisc-revision','fisc-bridge','fisc-capacity','fisc-decomp','fisc-cost','fisc-benchmark'])$(id).replaceChildren();
  if(from>=to){$('fisc-status').textContent='Valitse loppuvuosi lähtövuoden jälkeen.';return}
  const fi=M.row('FI',to,from),a=M.row('FI',from,from),b=M.change('FI',from,to),gap=M.peerGap(p,to),d=M.divergence(p,from,to),cap=M.capacity(p,to);
  $('fisc-status').textContent=from+'–'+to+' · '+(from===1995?'Palkkasummaindeksin lähtövuoden HICP puuttuu. ':'')+(from<2010&&to>=2010?'Suomen D11-aikasarjakatkos 2010. ':'')+(to===2025?'COFOG-menoluokat puuttuvat 2025. ':'')+'* Julkiset tulot johdettu TE+B9:stä. — = puuttuva havainto.';
  card($('fisc-summary'),'Suomi · rahoitusasema',pct(fi.balance),pct(a.balance)+' vuonna '+from);
  card($('fisc-summary'),'Tulo-osuuden muutos',pp(b.revenueChange),'Julkiset tulot / BKT');
  card($('fisc-summary'),'Meno-osuuden muutos',pp(b.expenseChange),'Julkiset menot / BKT');
  card($('fisc-summary'),'Suomen rahoitusaseman eron muutos',pp(d.gap),'Suhteessa '+M.names[p]+', Suomi − verrokki');
  chart(from);bridgeVisual(b);
  for(const c of M.countries){const r=M.row(c,to,from),start=M.row(c,from,from);
   row($('fisc-overview'),[M.names[c],num(r.realWage),num(r.realOutput),num(r.hours),num(r.productivity),pct(r.tax),pct(r.revenue)+(r.revenueDerived?' *':''),pct(r.expense),pct(r.balance),pct(r.ageing)]);
   for(const t of [start,r])row($('fisc-revision'),[M.names[c]+' '+t.y,pct(t.revenue)+' / '+pct(t.officialRevenue)+(t.revenueDerived?' *':''),pct(t.expense)+' / '+pct(t.officialExpense),pct(t.balance)+' / '+pct(t.officialBalance),pct(t.interest)+' / '+pct(t.officialInterest)]);
   row($('fisc-capacity'),[M.names[c],eur(r.gdpPerWorking),eur(r.taxPerWorking),eur(r.otherPerWorking),eur(r.expensePerWorking),eur(r.balancePerWorking)]);
   row($('fisc-cost'),[M.names[c],Number.isFinite(r.ageing)&&Number.isFinite(start.ageing)?pp(r.ageing-start.ageing):'—',pct(r.oldCost),pct(r.health),pct(r.education),pct(r.social)]);
  }
  for(const [label,x] of [...M.countries.map(c=>[M.names[c]+' · muutos',M.change(c,from,to)]),['Suomi − '+M.names[p]+' · ero',gap],['Suomi − '+M.names[p]+' · eron muutos',d]])row($('fisc-bridge'),[label,...components.map(([k])=>pp(x[k])),pp(x.gap)]);
  for(const part of cap.parts)row($('fisc-decomp'),[{tax:'Verot ja nettososiaalimaksut',other:'Tulojen jäännös',expense:'Menot (vastamerkki)'}[part.id],eur(part.base),eur(part.ratio),eur(part.gap)]);
  row($('fisc-decomp'),['Tilastojäännös','—','—',eur(cap.residual)]);row($('fisc-decomp'),['Rahoitusaseman ero','—','—',eur(cap.gap)]);
  for(const r of M.benchmark(p,to))row($('fisc-benchmark'),[{actual:'Suomen toteutuneet suhteet',revenue:'Verrokin tulo-osuus',expense:'Verrokin meno-osuus',both:'Verrokin tulo- ja meno-osuus'}[r.id],pct(r.revenue),pct(r.expense),pct(r.balance),billion(r.eurMillions),billion(r.change)]);
 }
 for(const id of ['fisc-from','fisc-to','fisc-peer','fisc-metric'])$(id).onchange=render;
 render();
})();
