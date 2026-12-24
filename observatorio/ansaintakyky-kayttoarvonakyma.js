'use strict';
const ATLAS_EARNINGS_USE_VIEW=(()=>{
 const M=ATLAS_EARNINGS_USE,$=id=>document.getElementById('use65-'+id),names=M.labels,valid=Number.isFinite;
 const fmt=(v,n=1)=>valid(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:n}).format(v):'–',b=v=>fmt(valid(v)?v/1000:null,2),euro=v=>fmt(v,3);
 const el=(tag,txt,parent,cls)=>{const a=document.createElement(tag);if(txt!==null)a.textContent=txt;if(cls)a.className=cls;if(parent)parent.append(a);return a},row=(t,vals)=>{const tr=el('tr',null,t);vals.forEach(v=>el('td',v,tr));};
 let state=null,capital=null;
 function render(){
  try{
   const year=Number($('year').value),base=Number($('base').value),country=$('country').value,peer=$('peer').value,area=$('area').value,type=area==='SSS'?$('type').value:'SSS',p=Object.fromEntries(Object.keys(M.defaults).map(k=>[k,$(k).value===''?NaN:Number($(k).value)]));
   if(!M.D.years.includes(year)||!M.D.years.includes(base)||!M.D.countries.includes(country)||!M.D.countries.includes(peer)||!Object.hasOwn(M.areas,area))throw Error('Virheellinen valinta.');
   $('type').disabled=area!=='SSS';if(area!=='SSS')$('type').value='SSS';
   const countries=M.D.countries.map(c=>M.observed(c,year)),trends=M.D.countries.map(c=>M.trend(c,year,base)),ind=M.industry(country,year),decomp=M.decomposition(peer,year),r=M.scenario(p,capital,area);
   for(const id of ['compare','trend','history','sectors','decomposition','census','regions','ages','municipalities','cards','chart'])$(id).replaceChildren();
   for(const q of countries){row($('compare'),[names[q.c],b(q.stock),b(q.gva),b(q.dep),b(q.net),euro(q.productivity),euro(q.netProductivity),fmt(q.depGva),fmt(q.depStock)]);
    const tr=el('div',null,$('chart'),'bar-row');el('span',names[q.c],tr);const track=el('div',null,tr,'stack');const bar=el('div',null,track);bar.style.width=valid(q.productivity)?Math.min(100,Math.max(0,q.productivity*200))+'%':'0%';bar.style.background='#327e89';el('span',euro(q.productivity),tr);}
   for(const q of trends)row($('trend'),[names[q.c],fmt(q.gvaIndex),fmt(q.stockIndex),fmt(q.ratioIndex),fmt(q.logs?.gva),fmt(q.logs?.stock),fmt(q.logs?.productivity)]);
   for(const y of M.D.years)row($('history'),[y,...M.D.countries.map(c=>fmt(M.trend(c,y,base).ratioIndex,2))]);
   for(const q of ind.rows)row($('sectors'),[names[q.n],b(q.stock),b(q.gva),b(q.dep),fmt(valid(q.stockShare)?q.stockShare*100:null),euro(q.productivity),euro(q.netProductivity),fmt(q.depGva)]);
   $('industry-audit').textContent='Toimialasummien ja julkaistun kokonaisrivin erot: pääomakanta '+b(ind.stockResidual)+' mrd. €, arvonlisä '+b(ind.gvaResidual)+' mrd. €. Puuttuvat arvot eivät ole nollia.';
   if(decomp.available){for(const q of decomp.rows)row($('decomposition'),[names[q.n],fmt(q.finland.stockShare*100),fmt(q.comparison.stockShare*100),euro(q.finland.productivity),euro(q.comparison.productivity),euro(q.mix),euro(q.within),euro(q.total)]);$('decomp-note').textContent=names[peer]+' − Suomi: kokonaisero '+euro(decomp.gap)+' €/€, toimialarakennetekijä '+euro(decomp.mix)+' ja toimialojen sisäinen tekijä '+euro(decomp.within)+'; täsmäytysero '+fmt(decomp.residual,8)+'. Erot eivät ole syy-seurausvaikutuksia.';}
   else $('decomp-note').textContent='Yhteisen vuoden kaikkien 10 toimialan pääoma- ja arvonlisätiedot puuttuvat. Rakennetekijää ei muodosteta.';
   const census=[2011,2021].flatMap(y=>M.D.countries.map(c=>M.dwelling(c,y)));
   for(const q of census)row($('census'),[names[q.c],q.y,fmt(q.total,0),fmt(q.occupied,0),fmt(q.non,0),fmt(q.nonShare,2),fmt(q.residual,0),q.flags.DW_NOC?.[1]??'–']);
   const regions=M.D.regions.map(c=>M.dwelling(c,2021)).sort((a,b)=>(b.nonShare??-1)-(a.nonShare??-1));
   for(const q of regions)row($('regions'),[q.label,fmt(q.total,0),fmt(q.occupied,0),fmt(q.non,0),fmt(q.nonShare,2),fmt(q.residual,0)]);
   const ages=M.ageOrder.map(a=>M.px(area,type,a));for(const q of ages)row($('ages'),[q.ageLabel,fmt(q.total,0),fmt(q.occupied,0),fmt(q.non,0),fmt(q.nonShare,2),fmt(q.residual,0)]);
   const municipalities=Object.keys(M.areas).filter(c=>c!=='SSS').map(c=>M.px(c)).sort((a,b)=>(b.nonShare??-1)-(a.nonShare??-1));
   for(const q of municipalities)row($('municipalities'),[q.label,fmt(q.total,0),fmt(q.occupied,0),fmt(q.non,0),fmt(q.nonShare,2)]);
   $('area-note').textContent=M.areas[area]+' · '+M.types[type]+' · 2025. Kuntaluokitus 2026. Kansalliset luvut eivät ole suoraan sama sarja kuin Eurostatin väestölaskenta.';
   for(const [label,value,unit] of [['Valittu pääomakanta ('+r.stockYear+')',r.stock,'mrd. €'],['Oletettu lisäarvonlisä samalla pääomalla',r.extraGva,'mrd. €'],['Arvonlisä / pääoma skenaariossa',r.ratio,'€/€'],['Mahdollinen vakinaiseen käyttöön siirtyvä määrä',r.potential,'asuntoa']]){const c=el('div',null,$('cards'),'box');el('span',label,c);el('strong',fmt(value,unit==='asuntoa'?0:2)+' '+unit,c,'big');}
   $('scenario-note').textContent='Pääomasta kohdistettu osuus '+fmt(p.eligible)+' %, sen tuotos/pääoma-suhteen oletettu lisäys '+fmt(p.lift)+' %. Oletettu lähtösuhde '+euro(r.baseRatio)+' €/€. Asuntolaskuri käyttää '+M.areas[area]+' -alueen kaikkia asuntotyyppejä; ei-vakinaisesti asutuista '+fmt(p.activation)+' % on laskennallinen määrä, ei tarjonta- tai käyttökelpoisuusarvio.';
   $('status').textContent='Laskelma valmis.';
   state={parameters:{year,base,country,peer,area,type,scenario:p},countries,trends,history:M.D.countries.map(c=>({country:c,rows:M.D.years.map(y=>M.trend(c,y,base))})),industry:ind,decomposition:decomp,census,regions,ages,municipalities,scenario:r,sources:M.D.sources};
  }catch(e){state=null;$('status').textContent=e.message;for(const id of ['compare','trend','history','sectors','decomposition','census','regions','ages','municipalities','cards','chart'])$(id).replaceChildren();}
 }
 for(const [code,label] of Object.entries(M.areas)){const x=el('option',label,$('area'));x.value=code;}
 for(const code of M.typeOrder){const x=el('option',M.types[code],$('type'));x.value=code;}
 for(const [k,v] of Object.entries(M.defaults)){$(k).value=String(v);$(k).oninput=render;}
 for(const [k,v] of Object.entries({year:'2022',base:'2008',country:'FI',peer:'SE',area:'SSS',type:'SSS'})){$(k).value=v;$(k).onchange=render;}
 $('copy').onclick=()=>{const p=ATLAS_EARNINGS_CAPITAL_VIEW.exportData().scenario;if(p?.final){capital=p;render();}};
 $('reset').onclick=()=>{capital=null;for(const [k,v] of Object.entries(M.defaults))$(k).value=String(v);render();};
 render();
 return {exportData:()=>state??{error:'Virheelliset syötteet'}};
})();
