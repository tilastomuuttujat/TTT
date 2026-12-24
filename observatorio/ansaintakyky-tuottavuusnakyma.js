'use strict';
const ATLAS_EARNINGS_PRODUCTIVITY_VIEW=(()=>{
 const M=ATLAS_EARNINGS_PRODUCTIVITY,D=M.D,$=id=>document.getElementById('prod56-'+id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2,minimumFractionDigits:1}),n=v=>Number.isFinite(v)?nf.format(Math.abs(v)<1e-8?0:v):'—',signed=v=>Number.isFinite(v)?(v>1e-8?'+':'')+n(v):'—';
 const unitLabel=u=>u==='pps'?'PPS/h (BKT:n hintatasokorjaus)':'€/h (nimellinen)';
 function el(tag,t,parent,cls){const node=document.createElement(tag);if(t!=null)node.textContent=t;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function row(id,vals){const tr=el('tr',null,$(id));vals.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function options(id,items,def){for(const [v,label] of items){const a=el('option',label,$(id));a.value=String(v)}$(id).value=String(def)}
 function card(label,value,note){const a=el('article',null,$('summary'),'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',note,a,'muted')}
 function flagList(a){return [...new Set(a)].join('; ')||'—'}
 options('peer',[['SE','Ruotsi'],['DK','Tanska'],['NO','Norja']],'SE');
 options('group',Object.entries(M.groups).map(([k,v])=>[k,v.label]),'all');
 options('unit',[['pps','BKT:n hintatasokorjaus (PPS)'],['eur','Nimelliset eurot']],'pps');
 options('year',D.years.map(y=>[y,y]),2025);
 options('start',D.years.slice(0,-1).map(y=>[y,y]),2008);
 options('end',D.years.slice(1).map(y=>[y,y]),2025);
 options('cap-year',D.years.map(y=>[y,y]),2022);
 options('cap-sector',D.sectors.map(s=>[s,M.labels[s]]),'TOTAL');
 for(const s of Object.values(D.sources)){const a=el('a',s.code+' · '+(s.updated||'').slice(0,10),el('li',null,$('sources')));a.href=s.url}
 const clear=ids=>ids.forEach(id=>$(id).replaceChildren());
 function read(){return {peer:$('peer').value,group:$('group').value,unit:$('unit').value,year:Number($('year').value),start:Number($('start').value),end:Number($('end').value),capitalYear:Number($('cap-year').value),capitalSector:$('cap-sector').value}}
 function bars(target,items){
  const max=Math.max(1,...items.map(x=>Math.abs(x.value??0)));
  for(const a of items){
   const wrap=el('div',null,$(target),'row');wrap.style.display='grid';wrap.style.gridTemplateColumns='minmax(105px,1fr) minmax(100px,2fr) 78px';wrap.style.gap='8px';
   el('span',a.label,wrap,'muted');
   const track=el('div',null,wrap);track.style.position='relative';track.style.height='15px';track.style.background='#eef1ed';track.style.borderRadius='3px';
   const zero=el('span',null,track);zero.style.position='absolute';zero.style.left='50%';zero.style.height='100%';zero.style.width='1px';zero.style.background='#8a9894';
   if(Number.isFinite(a.value)){const w=50*Math.abs(a.value)/max,b=el('span',null,track);b.style.position='absolute';b.style.height='100%';b.style.left=(a.value<0?50-w:50)+'%';b.style.width=w+'%';b.style.background=a.value<0?'#a77c40':'#286d78'}
   el('strong',signed(a.value),wrap);
  }
 }
 let state=null;
 function render(){
  const p=read();
  clear(['summary','levels','level-bars','level-sectors','growth','growth-bars','growth-sectors','series','annual','capital']);
  state={parameters:p,levels:[],growth:null,capital:[]};
  const peers=['SE','DK','NO'],u=unitLabel(p.unit);
  state.levels=peers.map(c=>M.compare(c,p.year,p.group,p.unit));
  for(let i=0;i<peers.length;i++){const a=state.levels[i];row('levels',[M.names[peers[i]],n(a?.from),n(a?.to),signed(a?.gap),signed(a?.within),signed(a?.structure),signed(a?.residual),flagList(a?.flags??[])])}
  const level=state.levels[peers.indexOf(p.peer)];
  $('level-status').textContent=p.year+' · '+u+' · '+M.groups[p.group].label+'. Ero = '+M.names[p.peer]+' − Suomi.';
  if(level){
   card('Tasoero '+M.names[p.peer],signed(level.gap),'Arvonlisä / tunti · '+u);
   card('Toimialojen sisäinen tasoero',signed(level.within),u+' · painojen keskiarvo');
   card('Toimialarakenteen vaikutus',signed(level.structure),u+' · tuntiosuuksien ero');
   bars('level-bars',[{label:'Toimialojen sisäinen',value:level.within},{label:'Toimialarakenne',value:level.structure},{label:'Tilastojäännös',value:level.residual},{label:'Yhteensä',value:level.gap}]);
   $('counterfactual').textContent='Suomen toimialojen tuotostasot vertailumaan tuntiosuuksilla: '+n(level.counterfactualFiPeerShares)+' '+u+'. Vertailumaan tuotostasot Suomen tuntiosuuksilla: '+n(level.counterfactualPeerFiShares)+' '+u+'. Kirjanpidollinen painotus, ei ennuste.';
   for(const a of [...level.rows].sort((a,b)=>Math.abs(b.within+b.structure)-Math.abs(a.within+a.structure)))row('level-sectors',[M.labels[a.sector],n(a.share0*100),n(a.share1*100),n(a.prod0),n(a.prod1),signed(a.within),signed(a.structure),signed(a.within+a.structure),flagList(a.flags)]);
  }else $('counterfactual').textContent='Valitulle vertailulle ei ole kattavia havaintoja.';
  if(p.end>p.start){
   const trends=D.countries.map(c=>M.trend(c,p.start,p.end,p.group)),gap=M.trendGap(p.peer,p.start,p.end,p.group);
   state.growth={trends,gap};
   for(const a of trends)row('growth',[M.names[a.country],signed(a.growth),signed(a.within),signed(a.reallocation),signed(a.residual),n(a.official==null?null:a.official-100),n(a.chainDifference),a.complete?'Kattava':'Puuttuu '+a.missingYear]);
   $('growth-status').textContent=p.start+'–'+p.end+' · prosenttiyksikköä lähtövuoden indeksistä. Positiivinen ero tarkoittaa verrokin nopeampaa kasvua.';
   if(gap.complete){
    card('Reaalisen kasvun ero',signed(gap.growth)+' pp',M.names[p.peer]+' − Suomi · '+p.start+'–'+p.end);
    bars('growth-bars',[{label:'Toimialojen sisäinen',value:gap.within},{label:'Työpanoksen siirtymät',value:gap.reallocation},{label:'Tilastojäännös',value:gap.residual},{label:'Yhteensä',value:gap.growth}]);
    for(const a of [...gap.rows].sort((a,b)=>Math.abs(b.within+b.reallocation)-Math.abs(a.within+a.reallocation)))row('growth-sectors',[M.labels[a.sector],signed(a.within),signed(a.reallocation),signed(a.within+a.reallocation)]);
   }
   for(let y=p.start;y<=p.end;y++)row('series',[y,...trends.map(a=>n(a.series.find(r=>r.year===y)?.index))]);
   for(const a of gap.fi.details){const b=gap.peer.details.find(r=>r.year===a.year);if(b)row('annual',[a.year,signed(a.growth),signed(b.growth),signed(b.within-a.within),signed(b.reallocation-a.reallocation),signed(b.residual-a.residual),flagList([...a.flags,...b.flags,...a.rows.flatMap(r=>r.flags),...b.rows.flatMap(r=>r.flags)])])}
  }else {$('growth-status').textContent='Valitse päättymisvuosi lähtövuoden jälkeen.'}
  state.capital=D.countries.map(c=>M.capital(c,p.capitalYear,p.capitalSector,2008));
  for(const a of state.capital)row('capital',[M.names[a.country],n(a.investment==null?null:a.investment/1000),n(a.investmentShare),n(a.capitalIndex),n(a.productivityIndex),flagList(a.flags)]);
  $('capital-status').textContent=p.capitalYear+' · '+M.labels[p.capitalSector]+' · pääomakanta ja reaalinen tuntituotos 2008=100; puuttuva havainto —.';
 }
 for(const id of ['peer','group','unit','year','start','end','cap-year','cap-sector'])$(id).onchange=render;
 render();
 return {exportData:()=>({dataset:D,...state})};
})();
