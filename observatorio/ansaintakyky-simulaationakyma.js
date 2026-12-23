'use strict';
const ATLAS_EARNINGS_SIMULATION_VIEW=(()=>{
 const M=ATLAS_EARNINGS_SIMULATION,$=id=>document.getElementById('sim52-'+id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1}),dec=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2,minimumFractionDigits:2});
 const pct=x=>nf.format(x)+' %',bn=x=>nf.format(x/1000),signed=x=>(x>0?'+':'')+bn(x),growth=x=>dec.format(x)+' %';
 function el(tag,t,parent,cls){const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cls)n.className=cls;if(parent)parent.append(n);return n}
 function row(parent,values){const tr=el('tr',null,parent);values.forEach((v,i)=>el(i?'td':'th',v,tr))}
 function card(label,value,caption){const a=el('article',null,$('summary'),'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function options(id,list,def){const p=$(id);for(const [v,label] of list){const o=el('option',label,p);o.value=v}p.value=def}
 function svg(tag,a,p,t){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,String(v)));if(t!=null)n.textContent=t;p.append(n);return n}
 const metrics=[['balancePct','Rahoitusasema / BKT (%)'],['balance','Rahoitusasema (mrd. €)'],['gdp','BKT (mrd. €)'],['expense','Julkiset menot (mrd. €)'],['revenue','Julkiset tulot (mrd. €)'],['oldShare','65+ osuus väestöstä (%)']];
 const presets=Object.entries(M.presets).map(([k,p])=>({k,p,result:M.simulate(p)})),ref=presets[0].result;
 options('preset',[...Object.entries(M.labels),['custom','Muokatut oletukset']],'reform');
 options('year',Array.from({length:25},(_,i)=>[String(2026+i),String(2026+i)]),'2050');
 options('metric',metrics,'balancePct');
 $('historical').textContent='Havaittu tuottavuuden keskimääräinen vuosikasvu 2008–2025: Suomi '+growth(M.historicProductivity.FI)+', Ruotsi '+growth(M.historicProductivity.SE)+', Tanska '+growth(M.historicProductivity.DK)+', Norja '+growth(M.historicProductivity.NO)+'. Muut oletukset eivät ole havaintoja.';
 for(const f of M.fields){const n=$(f.id);n.min=f.min;n.max=f.max;n.step=f.step;n.required=true;n.onchange=()=>{$('preset').value='custom';render()}}
 function fill(p){for(const f of M.fields)$(f.id).value=String(p[f.id])}
 function inputs(){return Object.fromEntries(M.fields.map(f=>[f.id,$(f.id).value.trim()===''?NaN:Number($(f.id).value)]))}
 function chart(result,year){
  const root=$('chart'),metric=$('metric').value,label=metrics.find(m=>m[0]===metric)[1],scale=['balancePct','oldShare'].includes(metric)?1:1000;
  const lines=[{label:'Hitaan kasvun vertailupolku',color:'#9b7a4e',rows:ref.rows},{label:'Valittu skenaario',color:'#286d78',rows:result.rows}];
  const values=lines.flatMap(l=>l.rows.map(r=>r[metric]/scale)),lo=Math.floor(Math.min(0,...values)/5)*5,hi=Math.max(lo+5,Math.ceil(Math.max(0,...values)/5)*5),x=y=>68+(y-2025)*24.6,y=v=>235-(v-lo)*205/(hi-lo);
  el('h3',label+' · 2025–2050',root);
  const view=svg('svg',{viewBox:'0 0 720 280',class:'chart',role:'img','aria-label':label+' valittu ja vertailuskenaario'},root);
  for(let i=0;i<5;i++){const a=lo+(hi-lo)*i/4;svg('line',{x1:68,x2:683,y1:y(a),y2:y(a),stroke:'#d6dcd5'},view);svg('text',{x:61,y:y(a)+4,'text-anchor':'end'},view,nf.format(a))}
  for(const yy of [2025,2030,2035,2040,2045,2050])svg('text',{x:x(yy),y:257,'text-anchor':'middle'},view,yy);
  svg('line',{x1:x(year),x2:x(year),y1:30,y2:235,stroke:'#919e9c','stroke-dasharray':'4 4'},view);
  for(const l of lines){const path=l.rows.map((r,i)=>(i?'L':'M')+x(r.year)+' '+y(r[metric]/scale)).join(' ');svg('path',{d:path,stroke:l.color,fill:'none','stroke-width':3,'stroke-dasharray':l===lines[0]?'6 4':'none'},view);svg('circle',{cx:x(year),cy:y(l.rows[year-2025][metric]/scale),r:4.5,fill:l.color},view)}
  svg('circle',{cx:x(2025),cy:y(result.rows[0][metric]/scale),r:4.5,fill:'#24353d'},view);
  const legend=el('div',null,root,'legend');for(const l of lines){const item=el('span',null,legend),k=el('i',null,item,'key');k.style.background=l.color;el('span',l.label,item)}
  el('p','Musta piste: vuoden 2025 lähtöhavainto. Viivat 2026–2050: ehdolliset oletuspolut.',root,'muted');
 }
 function contribution(a){
  const root=$('attribution-chart'),view=svg('svg',{viewBox:'0 0 700 266',class:'chart',role:'img','aria-label':'Skenaarioeron osatekijät, miljardia euroa'},root),max=Math.max(1000,...a.parts.map(p=>Math.abs(p.value))),scale=158/max;
  svg('line',{x1:445,x2:445,y1:8,y2:249,stroke:'#8c999b'},view);
  a.parts.forEach((p,i)=>{const y=24+i*40;svg('text',{x:10,y:y+4},view,p.label);svg('rect',{x:445+Math.min(0,p.value*scale),y:y-10,width:Math.abs(p.value*scale),height:20,fill:p.value>=0?'#286d78':'#ad6b3b'},view);svg('text',{x:687,y:y+4,'text-anchor':'end'},view,signed(p.value))});
 }
 function render(){
  for(const id of ['summary','chart','presets','attribution-chart','attribution','annual'])$(id).replaceChildren();
  try{
   const p=M.validate(inputs()),year=Number($('year').value);if(!Number.isInteger(year)||year<=2025||year>2050)throw Error('Valitse vuosi 2026–2050.');
   const result=M.simulate(p),r=result.rows[year-2025],a=M.attribution(p,year),b=M.breakEven(p,year);
   $('status').textContent=year+' · Ehdollinen vuosilaskelma. Kaikki euromäärät vuoden 2025 hintatasossa.';
   card('Rahoitusasema '+year,signed(r.balance)+' mrd. €',pct(r.balancePct)+' BKT:sta');
   card('Muutos vertailupolusta',signed(a.gap)+' mrd. €','Vuotuinen rahoitusasema, ei kertymä');
   card('Reaalinen BKT',bn(r.gdp)+' mrd. €','Lähtövuosi '+bn(M.base.gdp)+' mrd. €');
   card('Tasapainoon vaadittu tuottavuuskasvu',b?growth(b.requiredProductivity)+'/v':'—','Muut oletukset ennallaan; ei velkakestävyyden tae'+(b&& (b.requiredProductivity< -1||b.requiredProductivity>4)?' · syöttöalueen ulkopuolella':''));
   chart(result,year);contribution(a);
   for(const z of [...presets,{k:'custom',p,result}]){const v=z.result.rows[year-2025];row($('presets'),[M.labels[z.k]||'Valittu skenaario',growth(z.p.productivity),(z.p.workVolume>0?'+':'')+pct(z.p.workVolume),bn(v.gdp),bn(v.revenue),bn(v.expense),signed(v.balance),pct(v.balancePct)])}
   for(const v of a.parts)row($('attribution'),[v.label,signed(v.value)]);row($('attribution'),['Yhteensä',signed(a.gap)]);
   for(const v of result.rows)row($('annual'),[String(v.year)+(v.year===2025?' · lähtö':'') ,bn(v.gdp),bn(v.tax),bn(v.otherRevenue),bn(v.oldExpense),bn(v.healthExpense),bn(v.otherExpense),bn(v.transition),bn(v.interest),signed(v.balance),pct(v.oldShare)]);
  }catch(err){$('status').textContent=err.message}
 }
 $('preset').onchange=()=>{const p=M.presets[$('preset').value];if(p)fill(p);render()};
 $('year').onchange=render;$('metric').onchange=render;
 fill(M.presets.reform);render();
 // Virheellinen käyttäjäsyöte ei estä muiden tutkimusosien JSON-vientiä.
 function exportData(){try{return M.exportData(inputs(),Number($('year').value))}catch(err){return {error:err.message,selected:null,base:M.base,presets:M.presets}}}
 return {exportData};
})();
