'use strict';
const ATLAS_EARNINGS_DRIVERS_VIEW=(()=>{
 const M=ATLAS_EARNINGS_DRIVERS,$=id=>document.getElementById('drivers61-'+id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2,minimumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const n=v=>Number.isFinite(v)?nf.format(Math.abs(v)<1e-8?0:v):'—',signed=v=>Number.isFinite(v)?(v>1e-8?'+':'')+n(v):'—',cnt=v=>Number.isFinite(v)?int.format(v):'—';
 function el(tag,t,parent,cls){const node=document.createElement(tag);if(t!=null)node.textContent=t;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function row(id,vals){const tr=el('tr',null,$(id));vals.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function options(id,items,def){for(const [v,label] of items){const a=el('option',label,$(id));a.value=String(v)}$(id).value=String(def)}
 function card(label,value,note){const a=el('article',null,$('cards'),'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',note,a,'muted')}
 const field=(parent,v,aria,max=100,step='any')=>{const a=el('input',null,parent);a.setAttribute('type','number');a.setAttribute('min','0');a.setAttribute('max',max);a.setAttribute('step',step);a.setAttribute('aria-label',aria);a.style.width='92px';a.value=String(v);return a};
 options('peer',M.peers.map(c=>[c,M.names[c]]),'SE');options('start',[2008,2010,2015].map(y=>[y,y]),2008);
 options('scenario',[...Object.entries(M.presetNames),['custom','Vaiheen 60 nykyiset oletukset (kopio)']],'match');
 options('portfolio',Object.entries(M.portfolioNames),'export');options('method',[['size','Vuoden 2025 arvonlisäosuudet'],['gap','Positiivinen historiallinen vertailuvaje'],['equal','Tasapaino – sama paino jokaiselle']],'size');
 $('capital').value='100';
 const weights={},foreign={},defaults=M.weights('SE',2008,'export','size');
 for(const g of M.groups){const tr=el('tr',null,$('inputs'));el('th',g.name,tr);weights[g.id]=field(el('td',null,tr),String(defaults[g.id]),g.name+' paino');foreign[g.id]=field(el('td',null,tr),M.defaultForeign[g.id],g.name+' ulkomaisen loppukysynnän osuus');weights[g.id].onchange=render;foreign[g.id].onchange=render}
 let state=null,custom=null;
 function applyWeights(){
  try{const w=M.weights($('peer').value,Number($('start').value),$('portfolio').value,$('method').value);Object.keys(w).forEach(k=>weights[k].value=String(w[k]));render()}catch(e){$('status').textContent=e.message}
 }
 $('apply').onclick=applyWeights;
 $('reset-foreign').onclick=()=>{Object.keys(foreign).forEach(k=>foreign[k].value=String(M.defaultForeign[k]));render()};
 $('copy').onclick=()=>{const s=ATLAS_EARNINGS_REFORM_VIEW.exportData();if(!s.scenario){$('status').textContent='Vaiheen 60 oletukset ovat virheelliset.';return}custom={...s.scenario.parameters};$('peer').value=s.parameters.peer;$('start').value=String(s.parameters.start);$('scenario').value='custom';applyWeights()};
 function chart(rows){
  const rs=rows.filter(s=>s.extraGva>1e-9).sort((a,b)=>b.extraGva-a.extraGva);
  const max=Math.max(1,...rs.map(s=>s.extraGva));
  for(const s of rs){const a=el('div',null,$('chart'));a.style.marginBottom='10px';el('p',s.name+' · '+n(s.extraGva)+' mrd. €',a,'muted');const track=el('div',null,a);track.style.background='#e3e7e2';track.style.height='13px';track.style.borderRadius='4px';const fill=el('div',null,track);fill.style.background='#286d78';fill.style.width=(100*s.extraGva/max)+'%';fill.style.height='13px';fill.style.borderRadius='4px'}
 }
 function render(){
  state=null;for(const id of ['cards','evidence','results','chart','annual','trade'])$(id).replaceChildren();
  try{
   const peer=$('peer').value,start=Number($('start').value),scenario=$('scenario').value,capitalScale=$('capital').value.trim()===''?NaN:Number($('capital').value);
   if(scenario==='custom'&&!custom){const old=ATLAS_EARNINGS_REFORM_VIEW.exportData();if(!old.scenario)throw Error('Kopioi ensin kelvollinen vaiheen 60 skenaario');custom={...old.scenario.parameters}}
   const read=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.value.trim()===''?NaN:Number(v.value)]));
   const w=read(weights),f=read(foreign),r=M.calculate(peer,start,scenario,w,f,capitalScale,custom),t=r.totals,e=r.evidence;
   state={parameters:{peer,start,scenario,capitalScale,weights:w,foreign:f,custom:scenario==='custom'?custom:null,portfolio:$('portfolio').value,method:$('method').value},source:M.D,result:r,tradeEvidence:M.exportEvidence};
   $('status').textContent='Vaiheen 60 tavoite '+n(r.macroTarget.extraGva)+' mrd. € lisäarvonlisää vuonna 2050; kohdennettu '+n(t.extraGva)+' mrd. €. Vertailujakso '+start+'–'+e.end+'; vertailukelpoinen ryhmäkohtainen kasvutieto '+e.comparable+'/'+e.rows.length+' ryhmää ('+n(e.coverage)+' % vuoden 2025 arvonlisästä).';
   card('Arvonlisätavoite 2050',n(t.extraGva)+' mrd. €','Vuotuinen lisäys vertailupolusta');
   card('Lisätyöpanos',cnt(t.extraEmployment)+' hlö','Vaiheen 60 tuntibudjetin käyttö; vakio vuosityöaika');
   card('Tuottavuudella katettava lisäys',n(t.productivityGva)+' mrd. €','Lisätunnit arvotettu vertailupolun tuntituotoksella');
   card('Investointien vuotuinen vertailumäärä',n(t.extraInvestment)+' mrd. €','Vuoden 2024 investointisuhteella; ei rahoitustarve');
   card('Ulkomainen loppukysyntä',n(t.foreignGva)+' mrd. €','Lisäarvonlisästä, oletetut osuudet');
   card('Jos kaikki lisäys tuotettaisiin lisätyöllä',cnt(t.fullEmployment)+' hlö','Vertailupolun tuottavuudella, ei ennuste työpaikoista');
   $('reconcile').textContent='Vuoden 2025 ryhmäsummat: '+n(t.rawGva)+' mrd. € ja '+n(t.rawHours)+' milj. tuntia. Skenaarion normalisointikertoimet: arvonlisä '+t.gvaScale.toFixed(5)+', tunnit '+t.hourScale.toFixed(5)+'. Käyttämättä jäävä lisätuntibudjetti '+n(t.unusedHours)+' milj. tuntia.';
   e.rows.forEach(s=>row('evidence',[s.name,s.codes.join(', '),n(s.gva),n(s.hours),n(s.productivity),n(s.investment.amount),n(s.investment.rate),signed(s.fiGrowth),signed(s.peerGrowth),signed(s.gap),signed(s.benchmark),[...s.flags,...s.investment.flags,...s.historicalFlags,...s.fiMissing.map(x=>'FI puuttuu '+x),...s.peerMissing.map(x=>peer+' puuttuu '+x)].join('; ')||'—']));
   r.rows.forEach(s=>row('results',[s.name,n(s.share*100),n(s.baseGva),n(s.extraGva),signed(s.outputLift),cnt(s.extraEmployment),signed(s.productivityLift),n(s.labourGva),n(s.productivityGva),n(s.extraInvestment),n(s.foreignGva),n(s.domesticGva),s.skills]));
   chart(r.rows);
   r.path.forEach(s=>row('annual',[s.year,n(s.extraGva),cnt(s.extraEmployment),n(s.extraHours),n(s.extraInvestment),n(s.foreignGva),...M.groups.map(g=>n(s.rows.find(x=>x.id===g.id).extraGva))]));
   for(const [code,label] of Object.entries(M.exportEvidence.labels)){const v=M.exportEvidence.rows.filter(x=>x.sector===code);row('trade',[label,...['FIN','SWE'].map(c=>{const a=v.find(x=>x.country===c);return a?n(a.values.at(-1)):'—'})])}
  }catch(e){$('status').textContent=e.message;$('reconcile').textContent=''}
 }
 for(const id of ['peer','start'])$(id).onchange=applyWeights;
 for(const id of ['scenario','capital'])$(id).onchange=render;
 render();
 return {exportData:()=>state??{error:'Virheelliset syötteet'}};
})();
