'use strict';
(()=>{
 const M=ATLAS_EARNINGS_INDUSTRY,D=M.D,$=id=>document.getElementById(id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1}),num=v=>Number.isFinite(v)?nf.format(v):'—',signed=v=>Number.isFinite(v)?(v>0?'+':v<0?'−':'')+num(Math.abs(v)):'—',pct=v=>Number.isFinite(v)?signed(v)+' %':'—';
 const colors={FIN:'#286d78',SWE:'#3c6998',DNK:'#ad6b3b',NOR:'#76608e'},ids={FIN:'FI',SWE:'SE',DNK:'DK',NOR:'NO'};
 function el(tag,text,parent,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function row(parent,values){const tr=el('tr',null,parent);values.forEach((v,j)=>el(j===0?'th':'td',v,tr));return tr}
 function svg(tag,attrs,parent,text){const node=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));if(text!=null)node.textContent=text;parent.append(node);return node}
 function card(parent,label,value,caption){const a=el('article',null,parent,'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function link(parent,title,url){const a=el('a',title,parent);a.href=url;return a}
 const pair=(arr,change)=>num(arr[0])+' → '+num(arr[1])+(Number.isFinite(change)?' ('+signed(change)+' %-yks.)':'');
 for(const [id,items] of [['ind-sector',M.sectors],['ind-metric',M.metrics],['ind-country',M.countries.map(c=>[c,M.names[c]])]])for(const [v,label] of items){const o=el('option',label,$(id));o.value=v}
 $('ind-sector').value='C';$('ind-metric').value='output';$('ind-country').value='FIN';
 for(const c of M.countries)card($('ind-rd'),M.names[c]+' · T&K 2024',D.rd2024.values[c]===null?'—':num(D.rd2024.values[c])+' % BKT:sta',D.rd2024.values[c]===null?'Ei vahvistettua arvoa':'Eurostat · erillinen poikkileikkaus');
 link(el('li',null,$('ind-sources')),'Eurostat · T&K 2024',D.sourceLinks.rd2024);
 for(const c of D.cases){const a=el('article',null,$('ind-cases'),'box');el('h3',c.title,a);const l=el('dl',null,a);for(const o of c.observations){el('dt',o.label,l,'muted');el('dd',o.value,l)}el('p',c.caveat,a,'muted');link(el('p',null,a),c.source,c.url)}
 link(el('li',null,$('ind-sources')),'Pohjoismainen peili 6 · lukittu lähdeotos',D.snapshot.url);
 const labels={manufacturing:'Eurostat: arvonlisä toimialoittain',hours:'Eurostat: työtunnit ja työllisyys toimialoittain',exports:'WDI: viennin volyymi',rd:'WDI: tutkimus- ja kehittämismenot',detailed:'Eurostat A64: tarkemmat toimialat (jatkopoiminta)'};
 for(const [k,label] of Object.entries(labels))link(el('li',null,$('ind-sources')),label,D.sourceLinks[k]);
 function chart(sector,metric,base,end){
  const root=$('ind-chart');const title=M.sectors.find(s=>s[0]===sector)[1]+' · '+M.metrics.find(m=>m[0]===metric)[1];el('h3',title+' · '+base+' = 100',root);
  const years=Array.from({length:30},(_,j)=>1995+j),groups=M.countries.map(c=>({country:c,points:years.map(year=>({year,value:M.sectorIndex(c,sector,year,base,metric)}))}));
  const values=groups.flatMap(g=>g.points.map(p=>p.value).filter(Number.isFinite)),lo=Math.floor(Math.min(100,...values)/10)*10,hi=Math.ceil(Math.max(100,...values)/10)*10;
  const x=y=>60+(y-1995)/29*630,y=v=>235-(v-lo)/(hi-lo||10)*205,view=svg('svg',{viewBox:'0 0 720 280',class:'chart',role:'img','aria-label':title+' neljän maan indeksi'},root);
  for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;svg('line',{x1:60,x2:690,y1:y(v),y2:y(v),stroke:'#d6dcd5'},view);svg('text',{x:53,y:y(v)+4,'text-anchor':'end'},view,num(v))}
  svg('rect',{x:x(base),y:30,width:x(end)-x(base),height:205,fill:'#f0ece2',opacity:.8},view);
  for(const yy of [1995,2000,2008,2015,2020,2024])svg('text',{x:x(yy),y:257,'text-anchor':'middle'},view,yy);
  const lg=el('div',null,root,'legend');
  for(const g of groups){let path='',last=null;for(const p of g.points){if(!Number.isFinite(p.value)){last=null;continue}path+=(last===p.year-1?' L':' M')+x(p.year)+' '+y(p.value);last=p.year}svg('path',{d:path,stroke:colors[g.country],fill:'none','stroke-width':2.5},view);
   const item=el('span',null,lg),k=el('i',null,item,'key');k.style.background=colors[g.country];el('span',M.names[g.country]+' '+num(M.sectorIndex(g.country,sector,end,base,metric)),item)}
  const details=el('details',null,root);el('summary','Näytä vuosi-indeksit',details);const table=el('table',null,el('div',null,details,'scroll')),head=el('tr',null,el('thead',null,table));for(const v of ['Vuosi',...M.countries.map(c=>M.names[c])])el('th',v,head);const body=el('tbody',null,table);for(const year of years)row(body,[year,...M.countries.map(c=>num(M.sectorIndex(c,sector,year,base,metric)))]);
 }
 function render(){
  const from=Number($('ind-from').value)||2008,to=Number($('ind-to').value)||2024,sector=$('ind-sector').value||'C',metric=$('ind-metric').value||'output',country=$('ind-country').value||'FIN';
  for(const id of ['ind-chart','ind-man','ind-services','ind-trade','ind-decomp'])$(id).replaceChildren();
  if(from>=to){$('ind-status').textContent='Valitse loppuvuosi lähtövuoden jälkeen.';return}
  $('ind-status').textContent=from+'–'+to+' · Lukittu lähdeotos. T&K WDI päättyy 2023; puuttuva tieto merkitään viivalla. '+(from<2010&&to>=2010?'Suomen reaalipalkkasumman vuoden 2010 aikasarjakatkos voi vaikuttaa vertailuun.':'');
  chart(sector,metric,from,to);
  for(const c of M.countries){const o=M.overview(c,from,to),m=o.sectors[0];row($('ind-man'),[M.names[c],pair(o.man,o.manChange),pair(o.emp,o.empChange),pct(m.output),pct(m.hours),pct(m.productivity)]);
   for(const s of o.sectors.slice(1))row($('ind-services'),[s.label+' · '+M.names[c],pct(s.output),pct(s.hours),pct(s.productivity)]);
   const wg=ATLAS_EARNINGS_DIVERGENCE.growth(ids[c],from,to,'wage');row($('ind-trade'),[M.names[c],pct(o.exportsGrowth),pair(o.service,o.serviceChange),pct(wg)+(c==='FIN'&&from<2010&&to>=2010?' *':''),pair(o.rd,o.rdChange)]);
  }
  const d=M.decomposition(country,sector,from,to),p=$('ind-decomp');
  card(p,M.names[country]+' · arvonlisän log-muutos',signed(d.output),'log-pistettä');card(p,'Työtunnit',signed(d.hours),'log-pistettä');card(p,'Tuottavuus',signed(d.productivity),'log-pistettä');
 }
 for(const id of ['ind-from','ind-to','ind-sector','ind-metric','ind-country'])$(id).onchange=render;
 render();
})();
