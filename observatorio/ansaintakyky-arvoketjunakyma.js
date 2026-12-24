'use strict';
const ATLAS_EARNINGS_CHAINS_VIEW=(()=>{
 const M=ATLAS_EARNINGS_CHAINS,$=id=>document.getElementById('chains62-'+id),nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2,minimumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const n=v=>Number.isFinite(v)?nf.format(Math.abs(v)<1e-8?0:v):'—',b=v=>Number.isFinite(v)?n(v/1000):'—',cnt=v=>Number.isFinite(v)?int.format(v):'—';
 function el(tag,t,parent,cls){const node=document.createElement(tag);if(t!=null)node.textContent=t;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function row(id,vals){const tr=el('tr',null,$(id));vals.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function options(id,items,def){for(const [v,label] of items){const a=el('option',label,$(id));a.value=String(v)}$(id).value=String(def)}
 function card(label,value,note){const a=el('article',null,$('cards'),'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',note,a,'muted')}
 options('country',M.countries.map(c=>[c,M.names[c]]),'FI');options('year',M.years.map(y=>[y,y]),2023);
 options('mode',[['demand','Kotimaisen tuotannon loppukysyntä, mrd. €'],['gva','Kotimaisen arvonlisän tavoite, mrd. €']],'demand');
 options('sector',M.groups.map(g=>[g.id,g.name]),'machines');$('amount').value='1';$('hours').value='1600';$('tax').value='35';
 const w={};for(const g of M.groups){const tr=el('tr',null,$('weights'));el('th',g.name,tr);const ip=el('input',null,el('td',null,tr));ip.setAttribute('type','number');ip.setAttribute('min','0');ip.setAttribute('max','100');ip.setAttribute('step','any');ip.setAttribute('aria-label',g.name+' paino');ip.style.width='92px';ip.value=String(g.id==='machines'?100:0);ip.onchange=render;w[g.id]=ip}
 const set=wgt=>Object.keys(w).forEach(k=>w[k].value=String(wgt[k]??0));
 $('apply').onclick=()=>{set(M.single($('sector').value));render()};
 let bridge=null,state=null;
 $('copy').onclick=()=>{
  const s=ATLAS_EARNINGS_DRIVERS_VIEW.exportData();
  if(!s.result){$('status').textContent='Vaiheen 61 skenaario puuttuu tai syötteet ovat virheelliset.';return}
  const target=s.result.totals.extraGva;if(!(target>0)){ $('status').textContent='Vaiheen 61 arvonlisätavoitteen on oltava positiivinen.';return}
  set(Object.fromEntries(s.result.rows.map(r=>[r.id,r.extraGva/target*100])));$('country').value='FI';$('mode').value='gva';const price=M.targetAtYear(target,Number($('year').value));$('amount').value=String(price.converted);
  bridge={target,price,extraHours:s.result.totals.extraHours,weights:s.result.rows.map(r=>({id:r.id,extraGva:r.extraGva})),parameters:s.parameters};render()
 };
 function chart(rows){
  const rs=rows.slice().sort((a,b)=>b.gva-a.gva),max=Math.max(1,...rs.map(s=>Math.abs(s.gva)));
  for(const s of rs){const a=el('div',null,$('chart'));a.style.marginBottom='9px';el('p',s.name+' · '+b(s.gva)+' mrd. €',a,'muted');const track=el('div',null,a);track.style.background='#e3e7e2';track.style.height='13px';track.style.borderRadius='4px';const fill=el('div',null,track);fill.style.background=s.gva>=0?'#286d78':'#b37142';fill.style.width=(100*Math.abs(s.gva)/max)+'%';fill.style.height='13px';fill.style.borderRadius='4px'}
 }
 function read(input){return input.value.trim()===''?NaN:Number(input.value)}
 function render(){
  state=null;for(const id of ['cards','chart','results','links','unit','audit','compare'])$(id).replaceChildren();
  try{
   const country=$('country').value,year=Number($('year').value),mode=$('mode').value,amount=read($('amount')),annualHours=read($('hours')),receiptRate=read($('tax')),weights=Object.fromEntries(Object.entries(w).map(([k,v])=>[k,read(v)]));
   const r=M.calculate(country,year,weights,amount,mode,annualHours,receiptRate),t=r.totals,other=M.countries.find(c=>c!==country);
   const comparison=M.countries.map(c=>({country:c,result:M.calculate(c,year,weights,1,'demand',annualHours,receiptRate)})),unit=M.countries.map(c=>({country:c,rows:M.unitResults(c,year,annualHours)})),audits=M.countries.map(c=>M.audit(c,year));
   state={parameters:{country,year,amount,mode,annualHours,receiptRate,weights},result:r,comparison,unit,audits,bridge};
   $('status').textContent=M.names[country]+' '+year+': kotimainen loppukysyntä '+b(t.demand)+' mrd. €, arvonlisä '+b(t.gva)+' mrd. €, tuontivälituotteet '+b(t.imports)+' mrd. €. '+(bridge?'Vaiheen 61 kopioitu alkuperäinen tavoite '+n(bridge.target)+' mrd. € (2025), muunnettu '+n(bridge.price.converted)+' mrd. € vuoden '+bridge.price.year+' hinnoin. Kopioitu lisätuntibudjetti '+n(bridge.extraHours)+' milj. h; IO:n kiinteän työpanoskertoimen tulos ei ole sama työllisyysskenaario. Nykyiset kentät määräävät laskelman.':'');
   card('Kotimaisen tuotannon loppukysyntä',b(t.demand)+' mrd. €','Kotimaisille tuottajille perushinnoin');
   card('Kotimainen arvonlisä',b(t.gva)+' mrd. €','Suora '+b(t.directGva)+' · välillinen '+b(t.indirectGva));
   card('Tuotoksen kerrannaiskerroin',n(t.outputMultiplier)+' ×','Bruttotuotos '+b(t.output)+' mrd. €; ei BKT');
   card('Tuontivälituotteet',b(t.imports)+' mrd. €','Suora ja välillinen tuontipanos');
   card('Työpanoksen vastaava määrä',cnt(t.fte)+' htv','Oletus '+cnt(annualHours)+' h/v; ei uusia työpaikkoja');
   card('Palkkasumma, havaitut kertoimet',b(t.knownWage)+' mrd. €','Tuotoskattavuus '+n(t.wageCoverage)+' %');
   card('Laskennallinen julkinen tulokertymä',b(t.receiptEstimate)+' mrd. €','Oletus '+n(receiptRate)+' % arvonlisästä, ei nettovaikutus');
   card('Nettotuoteverot välituotteissa',b(t.productTaxes)+' mrd. €','Tilastotaulukon kertoimilla; ei lisätä kertymään');
   $('reconcile').textContent='Loppukysyntä = arvonlisä + tuontivälituotteet + välituotteiden nettotuoteverot + lähteen pyöristysero. Erotus '+n(t.balance)+' milj. €. Työtuntikertoimien tuotoskattavuus '+n(t.hourCoverage)+' %.';
   r.rows.forEach(s=>row('results',[s.name,n(s.weight*100),b(s.directOutput),b(s.indirectOutput),b(s.gva),b(s.directGva),b(s.indirectGva),b(s.imports),b(s.knownWage),n(s.hours),cnt(s.fte)]));chart(r.rows);
   r.links.slice(0,20).forEach(l=>row('links',[M.groups.find(g=>g.id===l.supplier).name,M.groups.find(g=>g.id===l.buyer).name,b(l.value)]));
   comparison.forEach(a=>{const x=a.result.totals;row('compare',[M.names[a.country],n(x.outputMultiplier),n(x.gva/10),n(x.directGva/10),n(x.indirectGva/10),n(x.imports/10),n(x.productTaxes/10),cnt(x.fte)])});
   for(const g of M.groups){const a=unit[0].rows.find(r=>r.id===g.id),o=unit[1].rows.find(r=>r.id===g.id);row('unit',[g.name,n(a.outputMultiplier),n(a.gvaRate),n(a.indirectRate),n(a.importRate),cnt(a.fte),n(o.outputMultiplier),n(o.gvaRate),n(o.indirectRate),n(o.importRate),cnt(o.fte)])}
   for(const a of audits)row('audit',[M.names[a.country],a.year,a.sectors,n(a.outputSum-a.reportedOutput),n(a.gvaSum-a.reportedGva),n(a.maxColumnResidual),a.missingWages.join(', ')||'—',a.negativeGva.join(', ')||'—',a.negativeFlows.map(x=>x.supplier+'→'+x.buyer+': '+x.value).join('; ')||'—']);
  }catch(e){$('status').textContent=e.message;$('reconcile').textContent=''}
 }
 for(const id of ['country','year','mode','amount','hours','tax'])$(id).onchange=render;
 render();
 return {exportData:()=>state??{error:'Virheelliset syötteet'}};
})();
