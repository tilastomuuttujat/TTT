'use strict';
const ATLAS_EARNINGS_JOB_VIEW=(()=>{
 const M=ATLAS_EARNINGS_JOB,D=M.D,$=id=>document.getElementById('job55-'+id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const n=x=>Number.isFinite(x)?nf.format(x):'—',i=x=>Number.isFinite(x)?int.format(x):'—',eu=x=>Number.isFinite(x)?i(x)+' €':'—',pct=x=>Number.isFinite(x)?n(x)+' %':'—',mill=x=>Number.isFinite(x)?n(x/1e6)+' milj. €':'—';
 function el(tag,t,p,cls){const a=document.createElement(tag);if(t!=null)a.textContent=t;if(cls)a.className=cls;if(p)p.append(a);return a}
 function row(id,vals){const tr=el('tr',null,$(id));vals.forEach((v,j)=>el(j?'td':'th',v,tr));return tr}
 function options(id,items,def){for(const [v,label] of items){const a=el('option',label,$(id));a.value=v}$(id).value=def}
 function card(id,label,value,note){const a=el('article',null,$(id),'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',note,a,'muted')}
 function flags(r){return Object.entries(r.flags).map(([k,v])=>k+': '+v).join(', ')||'—'}
 options('sector',Object.entries(D.sectors),'TOTAL');options('year',D.years.map(y=>[String(y),String(y)]),'2025');
 options('metric',[['gvaHour','Arvonlisä / tehty tunti (€)'],['annualWage','Palkkasumma / palkansaaja (€)'],['partShare','Osa-aikatyön osuus (%)'],['realProductivityIndex','Reaalinen arvonlisä / tunti (2008=100)']],'gvaHour');
 for(const [k,v] of Object.entries(M.defaults))$(k).value=String(v);
 function selected(){return M.observation('FI',$('sector').value,Number($('year').value))}
 function graph(rows,key){const max=Math.max(1,...rows.map(r=>r[key]??0));for(const r of rows){const a=el('div',null,$('bars'),'bar-row');el('strong',M.names[r.country],a);const b=el('div',null,a);el('div',n(r[key]),b,'muted');const track=el('div',null,b,'stack');track.style.height='12px';if(Number.isFinite(r[key])){const bar=el('span',null,track,'full');bar.style.width=(100*r[key]/max)+'%';bar.style.background=r.country==='FI'?'#286d78':'#a3c6d6'}}}
 function render(){
  for(const id of ['summary','compare','industries','history','bars'])$(id).replaceChildren();
  const r=selected(),all=M.compare(r.sector,r.year);$('status').textContent=r.year+' · '+D.sectors[r.sector]+' · eurot nimellisiä; — = puuttuva havainto.';
  card('summary','Palkkasumma / palkansaaja',eu(r.annualWage),'Suomi · keskiarvo, ei mediaani');
  card('summary','Arvonlisä / työtunti',Number.isFinite(r.gvaHour)?n(r.gvaHour)+' €':'—','Kaikki työlliset, Suomi');
  card('summary','Työtunnit / palkansaaja',i(r.annualEmployeeHours),'Toteutuneet tunnit vuodessa');
  card('summary','Osa-aikaisten osuus',pct(r.partShare),'LFS, 15–64-vuotiaat');
  for(const a of all)row('compare',[M.names[a.country],eu(a.annualWage),n(a.hourlyWage),i(a.annualEmployeeHours),n(a.gvaHour),pct(a.fullShare),pct(a.partShare),n(a.realProductivityIndex),flags(a)]);
  graph(all,$('metric').value);
  for(const a of M.industry('FI',r.year))row('industries',[D.sectors[a.sector],i(a.persons==null?null:a.persons*1000),n(a.gva==null?null:a.gva/1000),eu(a.annualWage),n(a.gvaHour),pct(a.hourShare),pct(a.gvaShare),n(a.shareGap),pct(a.compShare),pct(a.partShare),flags(a)]);
  for(const y of D.years){const rr=M.compare(r.sector,y);row('history',[y,...rr.map(a=>n(a.realProductivityIndex)),rr.map(a=>flags(a)==='—'?'':M.names[a.country]+': '+flags(a)).filter(Boolean).join('; ')||'—'])}
  $('anchor').textContent='Suomen valittu toimiala: '+(Number.isFinite(r.hourlyWage)?n(r.hourlyWage)+' €/tehty palkansaajatunti':'palkkatuntihavainto puuttuu')+'; arvonlisä '+(Number.isFinite(r.gvaHour)?n(r.gvaHour)+' €/kaikkien työllisten tehty tunti':'puuttuu')+'. Oletuspalkka ei muutu automaattisesti.';
  $('use-anchor').disabled=!Number.isFinite(r.hourlyWage);
  renderScenario();
 }
 let result=null;
 function renderScenario(){for(const id of ['scenario-summary','flows'])$(id).replaceChildren();result=null;
  try{
   const p={};for(const k of Object.keys(M.defaults)){const v=$(k).value;if(v.trim()==='')throw Error('anna luku kaikkiin kenttiin');p[k]=Number(v)}
   result=M.scenario(p,selected().gvaHour);const a=result;
   card('scenario-summary','Julkistalouden nettokassavaikutus',mill(a.net),'Vuotuinen, ehdollinen');
   card('scenario-summary','Bruttopalkkasumma',mill(a.gross),'Ei sama kuin arvonlisä');
   card('scenario-summary','Arvonlisän laskennallinen lisäys',mill(a.output),'Toimialan keskituntituotos × oletus');
   card('scenario-summary','Nettovaikutus / henkilö',eu(a.netPerPerson),'Julkinen talous, ei henkilökohtainen nettotulo');
   for(const [label,v] of [['Työntekijäverot ja maksut',a.employeeReceipts],['Työnantajamaksut',a.employerReceipts],['Nettotulonsiirtojen vähennys',a.transfers],['Julkisesti rahoitettu palkka ja työnantajamaksut',-a.publicPayroll],['Muu julkinen lisäkustannus',-a.other],['Nettokassavaikutus',a.net]])row('flows',[label,mill(v)]);
   const b=a.breakEven;
   $('scenario-status').textContent='Oletuksiin perustuva laskelma, ei ennuste. '+(b.direction==='minimum'?'Tasapaino saavutetaan vähintään '+n(b.hourlyWage)+' €/h palkalla.':b.direction==='maximum'?'Näillä oletuksilla kassatasapainon yläraja on '+n(b.hourlyWage)+' €/h.':b.direction==='all'?'Kaikki ei-negatiiviset tuntipalkat täyttävät kassatasapainoehdon.':'Annetuilla oletuksilla ei ole ei-negatiivista palkkaa, joka täyttäisi kassatasapainoehdon.')+' Tämä ei mittaa työn yhteiskunnallista arvoa.';
  }catch(e){$('scenario-status').textContent='Virhe: '+e.message}
 }
 for(const s of D.ses2022.filter(x=>x.worktime==='FT'))row('ses',[M.names[s.country],eu(s.p10),eu(s.median),eu(s.p90)]);
 for(const s of Object.values(D.sources)){const a=el('a',s.code+' · '+(s.updated||'').slice(0,10),el('li',null,$('sources')));a.href=s.url}
 for(const k of ['sector','year','metric'])$(k).onchange=render;
 for(const k of Object.keys(M.defaults))$(k).onchange=renderScenario;
 $('use-anchor').onclick=()=>{const r=selected();if(Number.isFinite(r.hourlyWage)){$('wage').value=String(Math.round(r.hourlyWage*100)/100);renderScenario()}};
 $('reset').onclick=()=>{for(const [k,v] of Object.entries(M.defaults))$(k).value=String(v);renderScenario()};
 render();
 return {exportData:()=>({dataset:D,selected:selected(),comparison:M.compare($('sector').value,Number($('year').value)),industry:M.industry('FI',Number($('year').value)),scenario:result})};
})();
