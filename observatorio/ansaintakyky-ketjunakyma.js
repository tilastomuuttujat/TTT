'use strict';
const ATLAS_EARNINGS_CHAIN_VIEW=(()=>{
 const M=ATLAS_EARNINGS_CHAIN,D=M.D,$=id=>document.getElementById('chain59-'+id),names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'};
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1});
 const n=v=>Number.isFinite(v)?nf.format(Math.abs(v)<1e-8?0:v):'—',signed=v=>Number.isFinite(v)?(v>1e-8?'+':'')+n(v):'—';
 function el(tag,t,parent,cls){const node=document.createElement(tag);if(t!=null)node.textContent=t;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function row(id,vals){const tr=el('tr',null,$(id));vals.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function options(id,items,def){for(const [v,label] of items){const a=el('option',label,$(id));a.value=String(v)}$(id).value=String(def)}
 options('year',D.years.map(y=>[y,y]),2026);options('peer',D.countries.slice(1).map(c=>[c,names[c]]),'SE');
 options('mode',[['observed','Vain molempien julkaistut raakaarvot'],['official','Kaikki viralliset indeksit (myös täydennetyt)']],'observed');
 options('actual-year',Array.from({length:26},(_,i)=>2000+i).map(y=>[y,y]),2025);
 for(const [k,s] of Object.entries(D.sources)){const a=el('a',k==='eis'?'European Innovation Scoreboard 2026 – tietokanta':s.dataset+' · Eurostat',el('li',null,$('sources')));a.href=s.url;if(k==='eis'){const a=el('a','EIS 2026 – metodologia',el('li',null,$('sources')));a.href=s.method}}
 let state;
 function render(){
  const parameters={peer:$('peer').value,year:Number($('year').value),mode:$('mode').value,actualYear:Number($('actual-year').value)};
  const result=M.comparison(parameters.peer,parameters.year,parameters.mode),history=M.history(parameters.peer,parameters.mode),actual=D.countries.map(c=>M.actual(c,parameters.actualYear));
  state={parameters,result,history,actual};
  for(const id of ['cards','stages','indicators','history','actual','chart'])$(id).replaceChildren();
  const largest=result.rows.find(s=>s.id===result.largest);
  $('status').textContent=largest?'Suurin positiivinen mediaaniero ('+names[result.peer]+' − Suomi): '+largest.label+' '+signed(largest.median)+' indeksipistettä. Tämä on tutkimussignaali, ei todistettu pullonkaula.':'Yksikään riittävästi katettu vaihe ei näytä positiivista mediaanieroa.';
  result.rows.forEach((s,i)=>{
   const a=el('article',null,$('cards'),'box');el('p',(i+1)+'. '+s.label,a,'muted');el('strong',signed(s.median)+' ip',a,'big');el('p',s.count+'/'+s.total+' mittaria · keskiarvo '+signed(s.mean),a,'muted');
   row('stages',[s.label,signed(s.median),signed(s.mean),s.count+'/'+s.total]);
   for(const r of s.indicators)row('indicators',[s.label,r.code,r.label,n(r.fi),n(r.other),signed(r.gap),r.fiRawAvailable?'on':'ei',r.peerRawAvailable?'on':'ei',r.included?'mukana':'ei mukana']);
  });
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 640 220');svg.setAttribute('role','img');svg.setAttribute('aria-label','Vaiheiden mediaanierot; oikealle verrokin etu, vasemmalle Suomen etu. Tarkat arvot taulukossa.');svg.style.width='100%';svg.style.maxHeight='250px';$('chart').append(svg);
  function node(tag,attrs,t){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(t!=null)e.textContent=t;svg.append(e)}
  const max=Math.max(10,...result.rows.map(s=>Math.abs(s.median??0)))*1.12,x=v=>320+v/max*220;
  node('line',{x1:320,y1:23,x2:320,y2:196,stroke:'#77878b','stroke-width':1});
  node('text',{x:305,y:14,'text-anchor':'end',fill:'currentColor','font-size':12},'Suomen etu');
  node('text',{x:335,y:14,fill:'currentColor','font-size':12},'Verrokin etu');
  result.rows.forEach((s,i)=>{const y=33+i*33,v=s.median;node('text',{x:14,y:y+14,fill:'currentColor','font-size':13},String(i+1));if(!Number.isFinite(v))return;
   node('rect',{x:Math.min(x(v),320),y,width:Math.max(1,Math.abs(x(v)-320)),height:19,rx:3,fill:v>0?'#ab7042':'#387b83'});
   node('text',{x:v>=0?x(v)+5:x(v)-5,y:y+14,'text-anchor':v>=0?'start':'end',fill:'currentColor','font-size':12},signed(v));
  });
  for(const h of history)row('history',[h.year,...h.rows.map(r=>signed(r.median)+' ('+r.count+'/'+r.total+')')]);
  for(const a of actual)row('actual',[names[a.country],n(a.education),n(a.graduates),n(a.rd),n(a.berd),n(a.nonDwellingRate),n(a.exportRate),n(a.newCompanyJobs),n(a.highGrowth),n(a.productivity),n(a.employment),n(a.tax),Object.entries(a.flags).map(([k,v])=>k+': '+v).join('; ')||'—']);
 }
 for(const id of ['peer','year','mode','actual-year'])$(id).onchange=render;
 render();
 return {exportData:()=>({dataset:D,stages:M.stages,...state})};
})();
