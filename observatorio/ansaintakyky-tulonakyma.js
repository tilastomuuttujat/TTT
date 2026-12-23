'use strict';
(()=>{
 const M=ATLAS_EARNINGS_INCOME,D=M.D,$=id=>document.getElementById(id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const num=v=>Number.isFinite(v)?nf.format(v):'—',pct=v=>Number.isFinite(v)?num(v)+' %':'—',eur=v=>Number.isFinite(v)?int.format(v)+' €':'—',signed=v=>Number.isFinite(v)?(v>0?'+':'')+num(v):'—',mil=v=>Number.isFinite(v)?num(v/1000):'—';
 const colors={FI:'#286d78',SE:'#3c6998',DK:'#ad6b3b',NO:'#76608e'};
 function el(tag,t,p,cls){const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cls)n.className=cls;if(p)p.append(n);return n}
 function row(p,values){const tr=el('tr',null,p);values.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function card(p,label,value,caption){const a=el('article',null,p,'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function options(id,list,def){const p=$(id);for(const [v,label] of list){const o=el('option',label,p);o.value=v}p.value=def}
 function svg(tag,attrs,parent,t){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(t!=null)n.textContent=t;parent.append(n);return n}
 options('inc-year',Array.from({length:31},(_,i)=>[String(2025-i),String(2025-i)]),'2025');options('inc-metric',M.metrics,'taxSocialShare');options('inc-peer',[['SE','Ruotsi'],['DK','Tanska'],['NO','Norja']],'SE');
 for(const [k,s] of Object.entries(D.sources)){const a=el('a',s.title+' · '+k+' · '+s.updated.slice(0,10),el('li',null,$('inc-sources')));a.href=s.url}
 function chart(){
  const metric=$('inc-metric').value,root=$('inc-chart');root.replaceChildren();
  const title=M.metrics.find(m=>m[0]===metric)[1],groups=M.series(metric),values=groups.flatMap(g=>g.points.map(p=>p.value).filter(Number.isFinite));
  el('h3',title+' · 1995–2025',root);
  const lo=Math.floor(Math.min(0,...values)/5)*5,hi=Math.max(lo+5,Math.ceil(Math.max(...values)/5)*5),x=y=>60+(y-1995)/30*630,y=v=>235-(v-lo)/(hi-lo)*205;
  const view=svg('svg',{viewBox:'0 0 720 280',class:'chart',role:'img','aria-label':title+' neljän maan vuosihavainnot'},root);
  for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;svg('line',{x1:60,x2:690,y1:y(v),y2:y(v),stroke:'#d6dcd5'},view);svg('text',{x:53,y:y(v)+4,'text-anchor':'end'},view,num(v))}
  for(const yy of [1995,2000,2008,2015,2020,2025])svg('text',{x:x(yy),y:257,'text-anchor':'middle'},view,yy);
  const legend=el('div',null,root,'legend');
  for(const g of groups){let path='',last=null;for(const p of g.points){if(!Number.isFinite(p.value)){last=null;continue}path+=(last===p.y-1?' L':' M')+x(p.y)+' '+y(p.value);last=p.y}svg('path',{d:path,stroke:colors[g.c],fill:'none','stroke-width':2.5},view);
   const item=el('span',null,legend),k=el('i',null,item,'key');k.style.background=colors[g.c];el('span',M.names[g.c],item);
  }
  const details=el('details',null,root);el('summary','Näytä vuositiedot ja lähdekatkokset',details);const table=el('table',null,el('div',null,details,'scroll')),head=el('tr',null,el('thead',null,table));for(const v of ['Vuosi',...D.countries.map(c=>M.names[c])])el('th',v,head);const body=el('tbody',null,table);
  for(let year=D.from;year<=D.to;year++)row(body,[year,...groups.map(g=>{const p=g.points[year-D.from];return pct(p.value)+(p.flags.length?' *':'')})]);
 }
 function render(){
  const year=Number($('inc-year').value),peer=$('inc-peer').value;
  for(const id of ['inc-gdp','inc-tax','inc-budget','inc-decomp','inc-sector','inc-owners','inc-summary','inc-changes'])$(id).replaceChildren();
  for(const c of D.countries){const r=M.row(c,year),s=M.sector(c,year),a=M.row(c,2008);
   row($('inc-gdp'),[M.names[c],mil(r.gdp),pct(r.wageShare),pct(r.socialShare),pct(r.labourShare),pct(r.surplusShare),pct(r.netTaxShare)]);
   row($('inc-tax'),[M.names[c],pct(r.taxShare),pct(r.netSocialShare),pct(r.taxSocialShare),pct(r.payrollTaxShare),pct(r.personalTaxShare),pct(r.corporateTaxShare),pct(r.vatShare)]);
   row($('inc-budget'),[M.names[c],pct(r.revenuePct)+(r.revenueDerived?' *':''),pct(r.expenditurePct),pct(r.balancePct)+(r.balanceSource==='gov_10dd_edpt1'?' †':''),pct(r.propertyRevenuePct),eur(r.gdpPerWorkingAge),eur(r.taxSocialPerWorkingAge)]);
   row($('inc-changes'),[M.names[c],signed(r.labourShare-a.labourShare),signed(r.surplusShare-a.surplusShare),signed(r.taxSocialShare-a.taxSocialShare),Number.isFinite(r.balancePct)&&Number.isFinite(a.balancePct)?signed(r.balancePct-a.balancePct):'—']);
   for(const t of s.rows)row($('inc-sector'),[M.names[c]+' · '+t.label,mil(t.primary),pct(t.primaryShare),mil(t.disposable),pct(t.disposableShare),mil(t.transfers)]);
   row($('inc-owners'),[M.names[c],mil(s.primary),mil(s.gniGDPGap),mil(s.property),mil(s.distributed),mil(s.reinvested),mil(s.householdAdjusted)]);
  }
  const r=M.row('FI',year),d=M.decompose(peer,year);
  card($('inc-summary'),'Suomi · palkansaajakorvaukset',pct(r.labourShare),'BKT:sta, D1');
  card($('inc-summary'),'Suomi · verot ja nettososiaalimaksut',pct(r.taxSocialShare),'BKT:sta, ei nettotuotto');
  card($('inc-summary'),'Suomi · rahoitusasema',pct(r.balancePct),'virallinen prosentti BKT:sta');
  if(d){card($('inc-decomp'),M.names[peer]+' − Suomi',eur(d.gap),'verot + nettososiaalimaksut / työikäinen');card($('inc-decomp'),'BKT / työikäinen -komponentti',eur(d.production),'symmetrinen hajotelma');card($('inc-decomp'),'Tulo-osuuskomponentti',eur(d.share),'symmetrinen hajotelma')}
  const flags=D.flags.filter(f=>f.year===year&&f.flag==='b');
  $('inc-status').textContent=year+' · Käyvät hinnat. '+(flags.length?'Lähteen aikasarjakatkos: '+flags.map(f=>M.names[f.country]+' '+f.series).join(', ')+'. ':'')+'† EDP-lähteen rahoitusasema, * tulot johdettu menoista ja rahoitusasemasta. — = ei havaintoa.';
 }
 $('inc-year').onchange=render;$('inc-peer').onchange=render;$('inc-metric').onchange=chart;
 render();chart();
})();
