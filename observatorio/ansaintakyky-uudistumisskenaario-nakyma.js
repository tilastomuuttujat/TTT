'use strict';
const ATLAS_EARNINGS_REFORM_VIEW=(()=>{
 const M=ATLAS_EARNINGS_REFORM,$=id=>document.getElementById('reform60-'+id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2,minimumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const n=v=>Number.isFinite(v)?nf.format(Math.abs(v)<1e-8?0:v):'—',signed=v=>Number.isFinite(v)?(v>1e-8?'+':'')+n(v):'—',cnt=v=>Number.isFinite(v)?int.format(v):'—';
 function el(tag,t,parent,cls){const node=document.createElement(tag);if(t!=null)node.textContent=t;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function row(id,vals){const tr=el('tr',null,$(id));vals.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function options(id,items,def){for(const [v,label] of items){const a=el('option',label,$(id));a.value=String(v)}$(id).value=String(def)}
 function card(label,value,note){const a=el('article',null,$('cards'),'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',note,a,'muted')}
 options('peer',M.peers.map(c=>[c,M.names[c]]),'SE');
 options('start',[2008,2010,2015].map(y=>[y,y]),2008);
 options('year',Array.from({length:26},(_,i)=>2025+i).map(y=>[y,y]),2050);
 options('preset',Object.entries(M.presetNames),'match');
 options('metric',[['gva','Reaalinen arvonlisä, mrd. €'],['gdp','BKT, mrd. €'],['wage','Palkkasumma, mrd. €'],['tax','Verot ja pakolliset maksut, mrd. €'],['employment','Työlliset työaikaoletuksella, hlö']], 'gva');
 const controls={};
 for(const f of M.fields){
  const label=el('label',f.label,$('fields'),'field'),input=el('input',null,label);input.setAttribute('type','number');input.setAttribute('min',f.min);input.setAttribute('max',f.max);input.setAttribute('step',f.step);input.setAttribute('aria-label',f.label);controls[f.id]=input;input.value=String(M.defaults[f.id]);input.onchange=()=>render();
 }
 $('apply').onclick=()=>{const p=M.presets[$('preset').value];for(const k of Object.keys(controls))controls[k].value=String(p[k]);render()};
 const b=M.base;
 $('base').textContent='Lähtövuosi '+b.year+': arvonlisä '+n(b.gva)+' mrd. €, BKT '+n(b.gdp)+' mrd. €, palkkasumma '+n(b.wage)+' mrd. €, työtunnit '+n(b.hours)+' milj., työlliset '+cnt(b.persons)+' ja pakollisten verojen ja maksujen osuus '+n(b.taxRate)+' %.';
 const clear=()=>['cards','historic','history','counter','chart','annual','sensitivity','preset-table'].forEach(id=>$(id).replaceChildren());
 let state=null;
 function chart(r,metric){
  const keys={gva:'baseGva',gdp:'baseGdp',wage:'baseWage',tax:'baseTax',employment:'baseEmployment'},baseKey=keys[metric];
  const vals=r.rows.flatMap(a=>[a[metric],a[baseKey]]),min=Math.min(...vals)*.94,max=Math.max(...vals)*1.045+1e-9;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 640 265');svg.setAttribute('role','img');svg.setAttribute('aria-label','Vertailupolun ja uudistumispolun ero 2025–2050; arvot taulukossa.');svg.style.width='100%';svg.style.maxHeight='330px';$('chart').append(svg);
  function node(tag,attrs,t){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(t!=null)e.textContent=t;svg.append(e)}
  const dx=y=>90+(y-2025)/25*520,dy=v=>216-(v-min)/(max-min)*175;
  for(let i=0;i<5;i++){const v=min+(max-min)*i/4;node('line',{x1:90,y1:dy(v),x2:610,y2:dy(v),stroke:'#d6dcd5'});node('text',{x:83,y:dy(v)+4,'text-anchor':'end',fill:'currentColor','font-size':11},metric==='employment'?cnt(v):n(v))}
  for(let y=2025;y<=2050;y+=5)node('text',{x:dx(y),y:235,'text-anchor':'middle',fill:'currentColor','font-size':12},y);
  const pts=key=>r.rows.map(a=>dx(a.year)+','+dy(a[key])).join(' ');
  node('polyline',{points:pts(baseKey),fill:'none',stroke:'#9d7949','stroke-width':3,'stroke-dasharray':'7 4'});
  node('polyline',{points:pts(metric),fill:'none',stroke:'#286d78','stroke-width':3});
  node('text',{x:90,y:17,fill:'#9d7949','font-size':12},'– – Vertailupolku');node('text',{x:270,y:17,fill:'#286d78','font-size':12},'—— Uudistumispolku');
  const sel=r.rows.find(a=>a.year===Number($('year').value));node('line',{x1:dx(sel.year),x2:dx(sel.year),y1:38,y2:216,stroke:'#87959c','stroke-dasharray':'3 3'});node('circle',{cx:dx(sel.year),cy:dy(sel[metric]),r:5,fill:'#286d78'});
 }
 function render(){
  clear();state=null;
  try{
   const peer=$('peer').value,start=Number($('start').value),year=Number($('year').value),metric=$('metric').value,p=Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value.trim()===''?NaN:Number(v.value)]));
   const h=M.comparison(peer,start,2025),r=M.calculate(peer,p,start),s=r.rows.find(a=>a.year===year),sens=M.sensitivity(peer,p,start);
   const eis=ATLAS_EARNINGS_CHAIN.comparison(peer,2026,'observed'),scale=eis.rows.find(a=>a.id==='scale');
   $('eis').textContent='Vaihe 59, EIS 2026: tuotantoon siirtymisen ja viennin mediaaniero ('+M.names[peer]+' − Suomi) '+signed(scale.median)+' indeksipistettä ('+scale.count+'/'+scale.total+' mittaria). Ei laskentakerroin.';
   const historical=M.countries.map(c=>M.history(c,start,2025));
   const annualHistory=Array.from({length:2025-start},(_,i)=>start+i+1).map(y=>({year:y,rows:M.countries.map(c=>M.history(c,start,y))}));
   const presetResults=Object.entries(M.presets).map(([id,q])=>({id,label:M.presetNames[id],result:M.calculate(peer,q,start)}));
   state={parameters:{peer,start,year,metric,...p},base:b,historical,annualHistory,historicalComparison:h,eisContext:eis,scenario:r,sensitivity:sens,presets:presetResults};
   historical.forEach(a=>row('historic',[M.names[a.country],n(a.output),n(a.hours),n(a.productivity),signed(a.productivityGrowth),signed(a.hoursGrowth),signed(a.outputGrowth)]));
   row('history',[start,...M.countries.flatMap(()=>['100,0','100,0'])]);
   annualHistory.forEach(a=>row('history',[a.year,...a.rows.flatMap(k=>[n(k.output),n(k.productivity)])]));
   row('counter',['Toteutunut Suomi',n(h.fiGva),'—']);row('counter',['Verrokin tuottavuuskehitys, Suomen toteutuneet tunnit',n(h.productivityOnlyGva),signed(h.productivityOnlyGap)]);row('counter',['Verrokin tuottavuus ja tuntikehitys',n(h.combinedGva),signed(h.combinedGap)]);
   $('history-status').textContent='Arvonlisäindeksin ero '+signed(h.outputGap)+' indeksipistettä = tuottavuustekijä '+signed(h.productivityEffect)+' + tuntitekijä '+signed(h.hoursEffect)+'.';
   $('status').textContent='Tuottavuuden historiallinen kasvuvauhtiero '+signed(r.historicalGap)+' prosenttiyksikköä vuodessa; valittu tavoitelisä '+signed(r.uplift)+' pp/v käyttöönoton jälkeen. Valittu vertailupolku on oma oletus.';
   card('Arvonlisä '+year,signed(s.extraGva)+' mrd. €','Tuottavuus '+signed(s.prodEffect)+' · tunnit '+signed(s.workEffect)+' mrd. €');
   card('Työpanoksen lisäys '+year,cnt(s.extraEmployment)+' hlö','Vuoden 2025 keskimääräinen vuosityöaika, ei ennuste työpaikoista');
   card('Palkkasumman muutos '+year,signed(s.extraWage)+' mrd. €','Oletettu osuus lisäarvonlisästä');
   card('Verot ja pakolliset maksut '+year,signed(s.extraTax)+' mrd. €','Bruttokertymän lisäys');
   card('Julkisen talouden vuosivaikutus '+year,signed(s.net)+' mrd. €','Lisäverot − lisäkäyttömenot − uudistuskustannus');
   card('Kumulatiivinen rahoitusero '+year,signed(s.financing)+' mrd. €','Korkoineen; positiivinen = pienempi rahoitustarve suhteessa vertailuun');
   chart(r,metric);
   for(const a of r.rows)row('annual',[a.year,n(a.baseGva),n(a.gva),signed(a.extraGva),signed(a.extraGdp),signed(a.prodEffect),signed(a.workEffect),cnt(a.extraEmployment),signed(a.extraWage),signed(a.extraTax),n(a.extraPublicCost),n(a.transitionCost),signed(a.net),signed(a.cumulative),signed(a.financing)]);
   sens.forEach(a=>row('sensitivity',[a.catchup+' %',signed(a.uplift),signed(a.extraGva),signed(a.extraGdp),cnt(a.extraEmployment),signed(a.extraWage),signed(a.extraTax),signed(a.net),signed(a.cumulative)]));
   presetResults.forEach(a=>{const x=a.result.last;row('preset-table',[a.label,signed(x.extraGva),cnt(x.extraEmployment),signed(x.extraWage),signed(x.extraTax),signed(x.net),signed(x.cumulative),signed(x.financing)])});
   $('break-even').textContent='Ensimmäinen ei-negatiivinen vuositulos: '+(r.firstPositive??'ei tarkastelujaksolla')+'. Kumulatiivinen nettovaikutus pysyy ei-negatiivisena loppujakson ajan vuodesta: '+(r.sustained??'ei tarkastelujaksolla')+'.';
  }catch(e){$('status').textContent=e.message;$('history-status').textContent='';$('eis').textContent='';$('break-even').textContent=''}
 }
 for(const id of ['peer','start','year','metric'])$(id).onchange=render;
 render();
 return {exportData:()=>state??{error:'Virheelliset syötteet'}};
})();
