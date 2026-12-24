'use strict';
const ATLAS_EARNINGS_SERVICE_VIEW=(()=>{
 const M=ATLAS_EARNINGS_SERVICE,$=id=>document.getElementById('service70-'+id),ok=Number.isFinite,fmt=(v,n=1)=>ok(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:n}).format(v):'–',el=(tag,txt,parent,cls)=>{const a=document.createElement(tag);if(txt!==null)a.textContent=txt;if(cls)a.className=cls;if(parent)parent.append(a);return a},row=(id,vals)=>{const tr=el('tr',null,$(id));vals.forEach(v=>el('td',v,tr));},option=(id,v,label)=>{const a=el('option',label,$(id));a.value=String(v);},card=(title,value,note)=>{const a=el('article',null,$('cards'),'box');el('h4',title,a);el('strong',value,a);el('p',note,a,'muted');};
 let state=null,cacheKey='',cacheRows=[];
 for(let y=1990;y<=2025;y++)option('year',y,y);
 for(const y of M.obsYears){option('from',y,y);option('to',y,y);}
 for(const a of ['SSS',...M.R.municipalities])option('area',a,M.R.areas[a]);
 $('year').value='2024';$('from').value='2005';$('to').value='2025';$('area').value='SSS';$('function').value='GF07';$('sort').value='schoolChange';
 for(const f of M.fiscalFunctions)option('function',f,M.functionNames[f]);$('function').value='GF07';
 function defaults(){for(const [k,v] of Object.entries(M.defaults))$(k).value=String(v);}
 defaults();
 const source=(label,url,note)=>{const li=el('li',null,$('sources'));const a=el('a',label,li);a.href=url;if(note)el('span',' · '+note,li);};
 for(const [k,d] of Object.entries(M.D)){if(d.sources){for(const [i,t] of d.sources.entries())source((k==='observedAge'?'11re · väestö iän mukaan':'14wx · väestöennuste 2024')+' · poiminta '+(i+1),t.url,t.updated);}else source(({schools:'125j · oppilaitokset',schoolChanges:'13wq · oppilaitosten muutokset',finFiscal:'12a6 · julkisyhteisöjen menot tehtävittäin',providers:'14nx · palvelujen järjestäjien tulot ja menot',debt:'14ny · järjestäjien velka',fiscal:'Eurostat gov_10a_exp',population:'Eurostat demo_pjan'})[k]||k,d.url,d.updated);}
 for(const [k,u] of Object.entries(M.source))source(({fi1865:'Kuntaliitto: kuntien ja seurakuntien historia',fi1950:'KAKS: kuntarakenteen historia',fi2025:'Kuntaliitto: kuntajako 2025',fi2026:'Kuntaliitto: kuntajako 2026',tasks:'Kuntaliitto / VM: kuntien tehtäväkartoitus',paras:'Valtioneuvosto: Paras-hanke 2007',sote:'STM: vastuun siirto 2023',sote2021:'Valtioneuvosto: hyvinvointialueiden perustaminen',paijat:'Tilastokeskus: kokeellisen palvelujärjestäjätilaston määritelmä',school:'Tilastokeskus: peruskoulut 2025',seHistory:'OECD: Ruotsin kuntauudistukset',se:'SKR: Ruotsin kunnat ja alueet',seDuties:'SKR: tehtävät',dkHistory:'OECD: Tanskan 2007 uudistus',dkHealth:'Tanskan ministeriö: terveydenhuollon rakenne',noHistory:'Norjan hallitus: kuntamäärän kehitys',noDuties:'Norjan hallitus: kuntien tehtävät',oecd:'OECD: Pohjoismaiden kuntarakenteiden muutos'})[k]||k,u);
 function linkRow(id,values,url){const tr=el('tr',null,$(id));for(const v of values)el('td',v,tr);const td=el('td',null,tr),a=el('a','Lähde',td);a.href=url;}
 for(const x of M.events)linkRow('events',[x.y,M.names[x.c],x.event],x.url);
 for(const x of [...M.counts].sort((a,b)=>a.c.localeCompare(b.c)||a.y-b.y))linkRow('counts',[M.names[x.c],x.y,fmt(x.count,0)],x.url);
 for(const x of M.tasks)linkRow('tasks',[x.y,x.count],x.url);
 const years=Array.from({length:21},(_,i)=>2005+i);
 for(const y of years){const x=M.school('SSS',y),q=M.schoolChange(y),special=M.school('SSS',y,'12'),combined=M.school('SSS',y,'19');row('schoolhistory',[y,fmt(x.n,0),fmt(x.pupils,0),fmt(x.size),fmt(special.n,0),fmt(combined.n,0),fmt(q.closed,0),fmt(q.merged,0),fmt(q.opened,0),fmt(q.residual,0)]);}
 for(const y of [2023,2024,2025])for(const s of ['sotepeja','mupaja']){const q=M.providers(y,s);row('providers',[y+(y===2025?'*':''),s==='sotepeja'?'Sote ja pelastustoimi':'Muut paikallishallinnon palvelut',...['revenue','expenditure','balance','stateTransfers','localTransfers','directTaxes','compensation','inputs','investment','debt'].map(k=>fmt(q[k],0)),q.flags.join(', ')||'–']);}
 function render(){
  try{
   const a=$('area').value,from=Number($('from').value),to=Number($('to').value),y=Number($('year').value),f=$('function').value,sort=$('sort').value,p=Object.fromEntries(Object.keys(M.defaults).map(k=>[k,$(k).value===''?NaN:Number($(k).value)]));
   if(!['SSS',...M.R.municipalities].includes(a)||!M.obsYears.includes(from)||!M.obsYears.includes(to)||from>=to||y<1990||y>2025||!Number.isInteger(y)||!M.fiscalFunctions.includes(f)||!['schoolChange','childChange','olderChange','sizeChange'].includes(sort))throw Error('Tarkista valinnat ja ajanjakso.');
   const key=from+':'+to;if(cacheKey!==key){cacheRows=M.R.municipalities.map(a=>M.paired(a,from,to));cacheKey=key;}
   const q=M.paired(a,from,to),national=M.paired('SSS',from,to),sc=M.scenario(a,p),nordic=M.countries.map(c=>M.nordic(c,y)),assoc=M.association(cacheRows,'childChange','schoolChange'),fiscal=Array.from({length:36},(_,i)=>1990+i).map(y=>({y,rows:M.sectors.map(s=>M.finFiscal(y,f,s))}));
   for(const id of ['cards','selected','municipalities','nordic','fiscalcompare','fiscaltrend','path','projection','scenario','scenarioBars'])$(id).replaceChildren();
   card('Peruskoulut · '+q.end.label,fmt(q.end.n,0),fmt(q.schoolChange)+' % · '+from+'–'+to);
   card('Oppilaita per peruskoulu',fmt(q.end.size,0),fmt(q.start.size,0)+' vuonna '+from);
   card('65 vuotta täyttäneitä / 100 työikäistä',fmt(q.end.age.oldPer100Working),fmt(q.start.age.oldPer100Working)+' vuonna '+from+' (20–64-vuotiaat)');
   card('Vähintään 85-vuotiaat',fmt(q.end.age.old3,0),fmt(q.olderChange)+' % · '+from+'–'+to);
   const fields=x=>[x.label,fmt(x.start.n,0),fmt(x.end.n,0),fmt(x.schoolChange),fmt(x.start.pupils,0),fmt(x.end.pupils,0),fmt(x.pupilChange),fmt(x.childChange),fmt(x.start.size),fmt(x.end.size),fmt(x.olderChange),fmt(x.end.age.oldPer100Working),fmt(x.end.areaPerSchool),x.end.flags.filter(Boolean).join(', ')||'–'];
   row('selected',fields(q));if(a!=='SSS')row('selected',fields(national));
   for(const x of [...cacheRows].sort((x,z)=>(ok(z[sort])?z[sort]:-Infinity)-(ok(x[sort])?x[sort]:-Infinity)||x.label.localeCompare(z.label,'fi')))row('municipalities',fields(x));
   $('association').textContent='Kuntien peruskoulujen määrän ja 7–15-vuotiaiden määrän prosenttimuutosten Pearson-korrelaatio '+fmt(assoc.r,3)+' (n = '+assoc.n+'). Jokainen kunta painaa yhtä paljon; puuttuvat ja nollalähtötasot pois. Ei syy-seuraustulos.';
   for(const c of nordic)row('nordic',[M.names[c.c],fmt(c.count2025,0),fmt(c.popJan2025,0),fmt(c.meanMunicipality2025,0),c.institutions]);
   for(const fn of M.fiscalFunctions)row('fiscalcompare',[M.functionNames[fn],...nordic.flatMap(c=>{const x=c.fiscal.find(r=>r.f===fn);return [fmt(x.local.gdp),fmt(x.all.gdp)];})]);
   $('fiscalTitle').textContent=M.functionNames[f]+' · Suomi, menot sulautettuina (milj. €)';
   for(const t of fiscal)row('fiscaltrend',[t.y+(t.y===2025?'*':''),...t.rows.map(r=>fmt(r.million,0)),t.rows.flatMap(r=>r.flags).filter(Boolean).join(', ')||'–']);
   for(const x of sc.rows)if([2025,2030,2035,2040,2045,2050].includes(x.y)){const d=x.forecast;row('projection',[x.y,d.kind,fmt(d.total,0),fmt(d.school,0),fmt(d.working,0),fmt(d.old1,0),fmt(d.old2,0),fmt(d.old3,0),fmt(x.oldPer100Working),fmt(x.need)]);}
   for(const x of sc.rows){const w=x.school;if(w)row('path',[x.y,fmt(w.pupil,0),fmt(w.sites,0),fmt(w.unchanged/1e6,2),fmt(w.shared/1e6,2),fmt(w.adaptive/1e6,2),fmt(w.travel/1e6,2),fmt(w.transition/1e6,2),fmt(w.adaptiveDifference/1e6,2)]);}
   if(sc.final.school){const w=sc.final.school,bs=[['Muuttumaton',w.unchanged],['Yhteinen hallinto',w.shared],['Mukautuva',w.adaptive]],max=Math.max(1,...bs.map(x=>x[1]));for(const [label,value] of bs){const tr=el('div',null,$('scenarioBars'),'bar-row');el('span',label,tr);const track=el('div',null,tr,'stack'),bar=el('div',null,track);bar.style.width=100*value/max+'%';bar.style.background='#286d78';el('span',fmt(value/1e6,2)+' M€',tr);}for(const [k,v] of [['Oppilaita (malli)',w.pupil],['Oppilaitoksia (malli)',w.sites],['Muuttumaton verkko, milj. €/v',w.unchanged/1e6],['Yhteinen hallinto, milj. €/v',w.shared/1e6],['Mukautuva verkko + yhteinen hallinto, milj. €/v',w.adaptive/1e6],['Lisäliikkumisen oletuskustannus, milj. €/v',w.travel/1e6],['Yhteisen hallinnon laskennallinen nettoero 2026–2050, milj. €',w.cumulativeShared/1e6],['Mukautuvan verkon laskennallinen nettoero 2026–2050, milj. €',w.cumulativeAdaptive/1e6]])row('scenario',[k,fmt(v,2)]);}
   $('scenarioNote').textContent=sc.schoolAvailable?'Laskelma käyttää lähtötason peruskoulujen määrää ja oppilaita vuodelta 2025; ei leikkaus- tai sulkemisehdotus.':'Valitulla alueella ei ole laskentaan soveltuvaa peruskoulun lähtötasoa. Ikäryhmäskenaario näytetään silti.';
   state={parameters:{area:a,from,to,year:y,function:f,sort,...p},selected:q,national,municipalities:cacheRows,association:assoc,nordic,fiscal,schoolHistory:years.map(y=>({school:M.school('SSS',y),changes:M.schoolChange(y)})),providers:[2023,2024,2025].flatMap(y=>['sotepeja','mupaja'].map(s=>M.providers(y,s))),historical:{events:M.events,counts:M.counts,tasks:M.tasks},scenario:sc,sources:Object.fromEntries(Object.entries(M.D).map(([k,t])=>[k,t.sources??{url:t.url,query:t.query,updated:t.updated}]))};
   $('status').textContent='Valmis · 308 kuntaa, neljä Pohjoismaata. Havaintojen ja skenaarioiden rajat erikseen.';
  }catch(e){state=null;for(const id of ['cards','selected','municipalities','nordic','fiscalcompare','fiscaltrend','path','projection','scenario','scenarioBars'])$(id).replaceChildren();$('status').textContent=e.message;$('scenarioNote').textContent='';$('association').textContent='';}
 }
 for(const k of ['area','from','to','year','function','sort'])$(k).onchange=render;
 for(const k of Object.keys(M.defaults))$(k).oninput=render;
 $('reset').onclick=()=>{defaults();render();};render();
 return {exportData:()=>{if(!state)throw Error('Korjaa vaiheen 70 valinnat.');return state;}};
})();
