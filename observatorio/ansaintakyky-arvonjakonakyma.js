'use strict';
const ATLAS_EARNINGS_DISTRIBUTION_VIEW=(()=>{
 const M=ATLAS_EARNINGS_DISTRIBUTION,C=ATLAS_EARNINGS_CHAINS,$=id=>document.getElementById('distribution63-'+id);
 const fmt=(v,n=1)=>Number.isFinite(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:n}).format(v):'–';
 const n=v=>fmt(v,2),b=v=>fmt(Number.isFinite(v)?v/1000:null,2),names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'};
 const el=(tag,txt,parent)=>{const a=document.createElement(tag);if(txt!==null)a.textContent=txt;if(parent)parent.append(a);return a};
 const row=(target,vals)=>{const tr=el('tr',null,target);vals.forEach(v=>el('td',v,tr));};
 let state=null,chainParams=null;
 function render(){
  try{
   const a=Object.fromEntries(Object.keys(M.defaults).map(k=>[k,$(k).value===''?NaN:Number($(k).value)])),year=Number($('year').value);
   const p=chainParams??{country:'FI',year:2023,weights:C.single('machines'),amount:1,mode:'demand',annualHours:1600,receiptRate:35};
   const chain=C.calculate(p.country,p.year,p.weights,p.amount,p.mode,p.annualHours,p.receiptRate),r=M.scenario(chain,a);
   const obs=C.countries.map(c=>M.observed(c,p.year)),cmp=M.countries.map(c=>M.national(c,year)),flows=M.countries.map(c=>M.crossBorder(c,year)),owner=M.countries.map(c=>M.ownership(c,Number($('owner-year').value)));
   for(const id of ['parts','groups','observed','macro','flows','ownership','history','cards'])$(id).replaceChildren();
   const t=r.totals,v=t.values,f=r.fiscal,o=r.owner;
   for(const [label,value] of [['Syntyvä arvonlisä',t.gva],['Palkat',v.wage],['Nettotoimintaylijäämä ja sekatulo',v.netSurplus],['Julkiset tulot, oletus',f.total],['Jaettu ulkomaille, oletus',o.external],['Jakamatta jäävä omistajapooli, oletus',o.retained]]){
    const c=el('div',null,$('cards'));c.className='box';el('span',label,c);el('strong',n(value)+' milj. €',c).className='big';
   }
   M.keys.forEach((k,i)=>row($('parts'),[M.labels[i],n(v[k]),n(t.shares[k])]));
   for(const g of r.groups)row($('groups'),[g.name,n(g.gva),...M.keys.map(k=>n(g.values[k]))]);
   for(const x of obs)row($('observed'),[names[x.country],b(x.totals.gva),...M.keys.map(k=>n(x.totals.shares[k]))]);
   for(const x of cmp)row($('macro'),[names[x.c],b(x.gva),n(x.wageShare),n(x.employerShare),n(x.grossShare),n(x.otherShare),n(x.gniGapPct),n(x.taxShare),n(x.corporateTaxShare)]);
   for(const x of flows){for(const z of x.flows)row($('flows'),[names[x.c],({D4:'Omaisuustulot yhteensä',D42:'Jaetut yritystulot',D43:'Suorien sijoitusten uudelleensijoitetut voitot',D1:'Palkansaajakorvaukset'})[z.key],b(z.incoming),b(z.outgoing),b(z.net),n(z.netPct)]);}
   for(const x of owner)row($('ownership'),[names[x.c],...x.metrics.map(z=>n(z.foreignShare)),b(x.metrics[0].foreign),b(x.metrics[0].total)]);
   for(const y of M.nationalYears){const x=M.national('FI',y),z=M.crossBorder('FI',y).flows[0];row($('history'),[y,n(x.wageShare),n(x.employerShare),n(x.grossShare),n(x.gniGapPct),n(z.netPct)]);}
   $('status').textContent=names[p.country]+' '+p.year+': '+n(p.amount)+' mrd. € '+(p.mode==='gva'?'arvonlisätavoite':'kotimainen loppukysyntä')+'. Vaiheen 62 valinta kopioitu vain painikkeella.';
   $('audit').textContent='Täsmäytysero '+fmt(t.balance,8)+' milj. €. Nettotulo johdettu bruttoylijäämästä ja kulumisesta: '+(t.derivedNet.join(', ')||'ei rivejä')+'. Puuttuvat havaintorivit: '+(t.missing.map(x=>x.code+' '+x.fields.join('/')).join('; ')||'ei')+'. Kohdentamaton sisältää puuttuvien komponenttien erot ja pyöristyksen.';
   $('fiscal').textContent='Palkansaajien tulovero- ja maksuolettama '+n(f.wageReceipts)+'; työnantajakorvauksista julkiseksi oletettu '+n(f.employerReceipts)+'; yritysveron skenaario '+n(f.corporateTax)+'; muut nettotuotantoverot '+n(f.otherTax)+'; yhteensä '+n(f.total)+' milj. €. Vaiheen 62 nettotuoteverot erikseen '+n(f.productTaxesSeparate)+' milj. €.';
   $('owner').textContent='Omistajapoolin veropohja '+n(o.eligible)+'; veron jälkeinen pooli '+n(o.afterTax)+'; kotimaahan jaettu '+n(o.domestic)+'; ulkomaille jaettu '+n(o.external)+'; jakamaton '+n(o.retained)+' milj. €. Jakamaton ei tarkoita kotimaista investointia.';
   state={parameters:{chain:p,year,ownershipYear:Number($('owner-year').value),assumptions:a},result:r,observed:obs,national:cmp,crossBorder:flows,ownership:owner,history:M.countries.map(c=>({country:c,rows:M.nationalYears.map(y=>({national:M.national(c,y),crossBorder:M.crossBorder(c,y)}))})),sources:M.D.sources};
  }catch(e){state=null;$('status').textContent=e.message;for(const id of ['parts','groups','observed','macro','flows','ownership','history','cards'])$(id).replaceChildren();for(const id of ['audit','fiscal','owner'])$(id).textContent='';}
 }
 $('copy').onclick=()=>{const p=ATLAS_EARNINGS_CHAINS_VIEW.exportData().parameters;if(p){chainParams=JSON.parse(JSON.stringify(p));render();}};
 $('reset').onclick=()=>{chainParams=null;for(const [k,v] of Object.entries(M.defaults))$(k).value=v;render();};
 for(const [k,v] of Object.entries(M.defaults)){$(k).value=v;$(k).oninput=render;}
 $('year').value='2023';$('owner-year').value='2023';$('year').onchange=render;$('owner-year').onchange=render;render();
 return {exportData:()=>state??{error:'Virheelliset syötteet'}};
})();
