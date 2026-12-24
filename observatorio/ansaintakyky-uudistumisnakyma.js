'use strict';
const ATLAS_EARNINGS_RENEWAL_VIEW=(()=>{
 const M=ATLAS_EARNINGS_RENEWAL,D=M.D,$=id=>document.getElementById('renew58-'+id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2,minimumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const n=v=>Number.isFinite(v)?nf.format(Math.abs(v)<1e-8?0:v):'—',signed=v=>Number.isFinite(v)?(v>1e-8?'+':'')+n(v):'—',count=v=>Number.isFinite(v)?int.format(v):'—',flags=r=>Object.entries(r.flags).map(([k,v])=>k+': '+v).join('; ')||'—';
 function el(tag,t,parent,cls){const node=document.createElement(tag);if(t!=null)node.textContent=t;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function row(id,vals){const tr=el('tr',null,$(id));vals.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function options(id,items,def){for(const [v,label] of items){const a=el('option',label,$(id));a.value=String(v)}$(id).value=String(def)}
 function card(label,value,note){const a=el('article',null,$('summary'),'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',note,a,'muted')}
 const metrics={rd:'T&K-menot / BKT, %',berd:'Yritysten T&K / BKT, %',investmentRate:'Kiinteät investoinnit / BKT, %',nonDwellingRate:'Investoinnit ilman asuntoja / BKT, %',ipRate:'Henkiset omaisuustuotteet / BKT, %',softwareRate:'Ohjelmistoinvestoinnit / BKT, %',exportRate:'Tavara- ja palveluvienti / BKT, %',servicesShare:'Palveluviennin osuus brutto­viennistä, %',digitalRate:'Tieto- ja viestintäpalveluvienti / BKT, %',digitalShare:'Tieto- ja viestintäpalveluiden osuus palveluviennistä, %'};
 options('macro-year',D.years.map(y=>[y,y]),2025);options('metric',Object.entries(metrics),'rd');
 options('business-year',Array.from({length:16},(_,i)=>2009+i).map(y=>[y,y]),2024);
 options('business-sector',D.businessSectors.map(s=>[s,M.namesSector[s]]),'B-S_X_O_S94');
 options('berd-year',Array.from({length:21},(_,i)=>2005+i).map(y=>[y,y]),2023);
 options('berd-sector',D.berdSectors.map(s=>[s,M.namesSector[s]]),'C26');
 options('peer',[['SE','Ruotsi'],['DK','Tanska'],['NO','Norja']],'SE');
 options('start',D.years.slice(0,-1).map(y=>[y,y]),2008);options('end',D.years.slice(1).map(y=>[y,y]),2024);
 options('scope',Object.entries(M.scopes),'highExL');
 for(const s of Object.values(D.sources)){const a=el('a',s.code+' · '+s.updated.slice(0,10),el('li',null,$('sources')));a.href=s.url}
 const clear=ids=>ids.forEach(id=>$(id).replaceChildren());
 const read=()=>({macroYear:Number($('macro-year').value),metric:$('metric').value,businessYear:Number($('business-year').value),businessSector:$('business-sector').value,berdYear:Number($('berd-year').value),berdSector:$('berd-sector').value,peer:$('peer').value,start:Number($('start').value),end:Number($('end').value),scope:$('scope').value});
 let state=null;
 function lineChart(p){
  const all=D.countries.map(c=>({id:c,rows:D.years.map(y=>({year:y,value:M.macro(c,y)[p.metric]}))})),vals=all.flatMap(a=>a.rows.map(r=>r.value)).filter(Number.isFinite);
  const max=Math.max(1,...vals)*1.1,min=Math.min(0,...vals),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 640 230');svg.setAttribute('role','img');svg.setAttribute('aria-label',metrics[p.metric]);svg.style.width='100%';svg.style.maxHeight='290px';$('chart').append(svg);
  function node(tag,attrs,t){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(t!=null)e.textContent=t;svg.append(e);return e}
  const dx=y=>54+(y-1995)/30*562,dy=v=>190-(v-min)/(max-min)*160;
  for(let i=0;i<5;i++){const v=min+(max-min)*i/4;node('line',{x1:54,y1:dy(v),x2:616,y2:dy(v),stroke:'#d7dcd7','stroke-width':1});node('text',{x:47,y:dy(v)+4,'text-anchor':'end',fill:'#52636b','font-size':11},n(v))}
  const colors=['#286d78','#a77c40','#566e9c','#80628c'];
  for(const [i,a] of all.entries()){let seg=[];const flush=()=>{if(seg.length>1)node('polyline',{points:seg.join(' '),fill:'none',stroke:colors[i],'stroke-width':2.8,'stroke-linejoin':'round'});else if(seg.length===1){const [x,y]=seg[0].split(',');node('circle',{cx:x,cy:y,r:3,fill:colors[i]})}seg=[]};
   for(const r of a.rows){if(Number.isFinite(r.value))seg.push(dx(r.year)+','+dy(r.value));else flush()}flush()}
  for(const y of [1995,2000,2005,2010,2015,2020,2025])node('text',{x:dx(y),y:209,'text-anchor':'middle',fill:'#52636b','font-size':11},y);
  const legend=el('div',null,$('chart'),'row');for(const [i,c] of D.countries.entries()){const l=el('span',M.names[c],legend,'muted');l.style.color=colors[i];l.style.fontWeight='700'}
 }
 function bars(a){
  const max=Math.max(1,a.fi.expansion,a.fi.contraction,a.other.expansion,a.other.contraction);
  for(const t of [a.fi,a.other])for(const [label,value,color] of [['Kasvaneet ryhmät',t.expansion,'#286d78'],['Supistuneet ryhmät',t.contraction,'#a77c40']]){
   const wrap=el('div',null,$('bars'),'row');wrap.style.display='grid';wrap.style.gridTemplateColumns='minmax(124px,1.3fr) minmax(70px,2fr) 65px';
   el('span',M.names[t.country]+' · '+label,wrap,'muted');const track=el('div',null,wrap);track.style.background='#eef1ed';track.style.height='15px';track.style.borderRadius='3px';
   const b=el('div',null,track);b.style.height='100%';b.style.width=(100*value/max)+'%';b.style.background=color;
   el('strong',n(value),wrap);
  }
 }
 function render(){
  const p=read();clear(['summary','chart','inputs','exports','business','berd','lag','replacement','bars','contribution','coverage']);
  const macros=D.countries.map(c=>M.macro(c,p.macroYear)),business=D.countries.map(c=>M.business(c,p.businessYear,p.businessSector)),berd=D.countries.map(c=>M.berd(c,p.berdYear,p.berdSector)),lag=M.lagWindows();
  state={parameters:p,macros,business,berd,lag,replacement:null};
  for(const a of macros){
   row('inputs',[M.names[a.country],n(a.rd),n(a.berd),n(a.govRd),n(a.higherRd),n(a.investmentRate),n(a.nonDwellingRate),n(a.machineryRate),n(a.ictRate),n(a.ipRate),n(a.capitalizedRdRate),n(a.softwareRate),flags(a)]);
   row('exports',[M.names[a.country],n(a.exportRate),n(a.goodsRate),n(a.servicesRate),n(a.servicesShare),n(a.digitalRate),n(a.digitalShare),n(a.computerShare),n(a.otherBusinessShare),n(a.ipReceiptShare),flags(a)]);
  }
  $('macro-status').textContent=p.macroYear+' · osuudet prosentteina. Uusin kaikkien maiden yhteinen havaintovuosi valitulle mittarille: '+(M.commonYear(p.metric)??'ei yhteistä vuotta')+'. Viivat katkeavat puuttuvien havaintojen kohdalla.';
  lineChart(p);
  for(const a of business)row('business',[M.names[a.country],count(a.enterprises),count(a.births),count(a.deaths),n(a.birthRate),n(a.deathRate),count(a.persons),count(a.birthPersons),count(a.deathPersons),n(a.birthPersonRate),n(a.deathPersonRate),count(a.netBirthDeathPersons),count(a.netBirthDeathEmployees),n(a.highGrowthRate),n(a.highGrowthEmploymentShare),flags(a)]);
  $('business-status').textContent=p.businessYear+' · '+M.namesSector[p.businessSector]+'. '+(p.businessYear<2021?'Vanhempi aineisto; vertailu 2021 jälkeiseen sarjaan ei ole yhtenäinen.':'Huomioi maiden lähdeliput ja mahdolliset aikasarjakatkokset.');
  for(const a of berd)row('berd',[M.names[a.country],n(a.rd),flags(a)]);
  $('berd-status').textContent=p.berdYear+' · '+M.namesSector[p.berdSector]+' · T&K-panostus % koko maan BKT:sta, ei toimialan omasta arvonlisästä.';
  for(const a of lag)row('lag',[a.inputStart+'–'+a.inputEnd,a.outputStart+'–'+a.outputEnd,M.names[a.country],n(a.rd),n(a.berd),n(a.nonDwellingRate),signed(a.productivity)]);
  if(p.start>=p.end){$('status').textContent='Valitse päättymisvuosi lähtövuoden jälkeen.';return}
  const a=M.replacement(p.peer,p.start,p.end,p.scope);state.replacement=a;
  $('status').textContent=p.start+'–'+p.end+' · '+M.scopes[p.scope]+' · '+a.selected.length+' valittua ryhmää / '+a.matched.length+' yhteistä A64-ryhmää; pienin yhteinen tuntikattavuus '+n(a.minHours)+' %. Suomen lähtövuoden keskituntituotos '+n(a.threshold)+' €/h.'+(a.matched.length<50||a.minHours<85?' VAROITUS: yksityiskohtaisen aineiston kattavuus on liian pieni kattavaan tulkintaan.':'')+((Math.abs(a.fi.chainDifference)>0.02||Math.abs(a.other.chainDifference)>0.02)?' PYP-ketjutus poikkeaa CLV-tarkisteesta; katso taulukko.':'');
  card('Suomi · valittujen toimialojen nettovaikutus',signed(a.fi.net)+' pp','Lähtövuoden koko arvonlisästä');
  card(M.names[p.peer]+' · valittujen toimialojen nettovaikutus',signed(a.other.net)+' pp','Oman lähtövuoden koko arvonlisästä');
  card('Suomi · kasvun ja supistumisen suhde',n(a.fi.replacementRatio),'1 = kasvaneet ryhmät kattavat supistuneet');
  card(M.names[p.peer]+' · kasvun ja supistumisen suhde',n(a.other.replacementRatio),'Kirjanpidollinen suhde, ei ennuste');
  bars(a);
  for(const t of [a.fi,a.other]){
   row('replacement',[M.names[t.country],n(t.expansion),n(t.contraction),signed(t.net),n(t.replacementRatio),signed(t.restKnown),signed(t.residual),signed(t.index-100),n(t.official==null?null:t.official-100),n(t.chainDifference),n(t.hourGainRate),n(t.hourLossRate),signed(t.hourNet/1000)]);
   for(const y of [p.start,p.end]){const r=t.coverage.find(r=>r.year===y);row('coverage',[M.names[t.country],y,n(r.hours),n(r.gva),n(r.selectedHours),n(r.selectedGva)])}
  }
  for(const r of a.fi.rows.filter(r=>r.selected).sort((a,b)=>a.contribution-b.contribution)){
   const t=a.other.rows.find(x=>x.sector===r.sector);
   row('contribution',[r.sector+' · '+M.A.D.sectors[r.sector],signed(r.contribution),signed(t.contribution),signed(t.contribution-r.contribution),signed(r.hourChange/1000),signed(t.hourChange/1000)]);
  }
 }
 for(const id of ['macro-year','metric','business-year','business-sector','berd-year','berd-sector','start','end','scope'])$(id).onchange=render;
 $('latest').onclick=()=>{const p=read(),y=M.latest(p.peer,p.start);if(y===null){$('status').textContent='Valitulle lähtövuodelle ei löytynyt riittävän kattavaa jaksoa.';return}$('end').value=String(y);render()};
 $('peer').onchange=()=>{const p=read(),y=M.latest(p.peer,p.start);if(y!==null)$('end').value=String(y);render()};
 render();
 return {exportData:()=>({dataset:D,...state})};
})();
