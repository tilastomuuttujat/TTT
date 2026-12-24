'use strict';
const ATLAS_EARNINGS_INSTITUTIONS_VIEW=(()=>{
 const M=ATLAS_EARNINGS_INSTITUTIONS,$=id=>document.getElementById('inst71-'+id),ok=Number.isFinite,fmt=(v,n=1)=>ok(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:n}).format(v):'–',pct=v=>ok(v)?fmt(v)+' %':'–',pp=v=>ok(v)?fmt(v)+' %-yks.':'–',money=v=>ok(v)?fmt(v)+' milj. €':'–';
 const el=(tag,txt,p,cls)=>{let a=document.createElement(tag);if(txt!=null)a.textContent=txt;if(cls)a.className=cls;if(p)p.append(a);return a;},row=(id,vs)=>{let tr=el('tr',null,$(id));vs.forEach(v=>el('td',v,tr));},option=(id,v,label)=>{let a=el('option',label,$(id));a.value=String(v);},card=(title,value,note)=>{let a=el('article',null,$('cards'),'box');el('h4',title,a);el('strong',value,a);el('p',note,a,'muted');};
 const svg=(tag,attrs,p,txt)=>{let a=document.createElementNS('http://www.w3.org/2000/svg',tag);for(let [k,v] of Object.entries(attrs))a.setAttribute(k,String(v));if(txt!=null)a.textContent=txt;if(p)p.append(a);return a;};
 const colors={FI:'#286d78',SE:'#3c6998',DK:'#ad6b3b',NO:'#76608e'};
 function plot(id,series,from,to,min,max,unit){
  const p=$(id);p.replaceChildren();let g=svg('svg',{viewBox:'0 0 760 280',width:'100%',role:'img','aria-label':unit+' '+from+'–'+to},p),x=y=>55+(y-from)/(to-from)*675,y=v=>235-(v-min)/(max-min)*210;
  for(let i=0;i<=4;i++){let v=min+(max-min)*i/4;svg('line',{x1:55,x2:730,y1:y(v),y2:y(v),stroke:'#a0a9b5','stroke-opacity':0.35},g);svg('text',{x:48,y:y(v)+4,'text-anchor':'end',fill:'currentColor','font-size':11},g,fmt(v,0));}
  for(let i=0;i<=4;i++){let yr=Math.round(from+(to-from)*i/4);svg('text',{x:x(yr),y:253,'text-anchor':'middle',fill:'currentColor','font-size':11},g,String(yr));}
  series.forEach(s=>{let last=null;for(let pt of s.points){if(!ok(pt.v)){last=null;continue;}if(last&&pt.y===last.y+1)svg('line',{x1:x(last.y),y1:y(last.v),x2:x(pt.y),y2:y(pt.v),stroke:s.color,'stroke-width':2.5},g);let c=svg('circle',{cx:x(pt.y),cy:y(pt.v),r:pt.flag?4:2.5,fill:pt.flag?'none':s.color,stroke:s.color,'stroke-width':1.5},g);svg('title',{},c,s.label+' '+pt.y+': '+fmt(pt.v)+(pt.flag?' (sarjakatkos)':''));last=pt;}});
  let legend=el('div',null,p,'row');series.forEach(s=>{let a=el('span','● '+s.label,legend);a.style.color=s.color;});
 }
 function source(key,label,parent){let a=el('a',label,parent);a.href=M.D.sources[key];a.target='_blank';a.rel='noopener noreferrer';}
 function historical(){const c=$('country').value;$('events').replaceChildren();for(const e of M.events.filter(e=>c==='ALL'||e[1]===c||e[1]==='ALL')){const tr=el('tr',null,$('events'));[e[0],M.names[e[1]]||'Pohjoismaat',e[2],e[3]].forEach(v=>el('td',v,tr));source(e[4],'Lähde',el('td',null,tr));}}
 function observed(){
  try{
   const a=Number($('from').value),b=Number($('to').value),k=$('metric').value;if(a>=b||a<1960||b>2024)throw Error('Valitse vuodet 1960–2024, alku ennen loppua.');
   $('comparison').replaceChildren();$('annual').replaceChildren();$('cards').replaceChildren();const results=M.countries.map(c=>M.interval(c,a,b));
   let series=M.countries.map(c=>({label:M.names[c],color:colors[c],points:Array.from({length:b-a+1},(_,i)=>{let y=a+i,z=M.point(k,c,y);return {y,v:z.value,flag:z.flag};})}));
   plot('chart',series,a,b,0,100,'% palkansaajista (sopimuskattavuudessa neuvotteluoikeutetuista)');
   results.forEach(r=>row('comparison',[M.names[r.c],pct(r.start.density.value),pct(r.end.density.value),pp(r.changes.density),pct(r.start.coverage.value),pct(r.end.coverage.value),pp(r.changes.coverage),pct(r.changes.gdp),pct(r.changes.productivity),pp(r.changes.employment),pp(r.changes.unemployment),r.breaks.map(x=>(x.k==='density'?'Jäsenyys ':'TES ')+x.y).join(', ')||'–']));
   const country=$('detail').value;for(let y=a;y<=b;y++){let r=M.annual(country,y);row('annual',[y,pct(r.density.value)+(r.density.flag?' B':''),pct(r.coverage.value)+(r.coverage.flag?' B':''),pp(r.gap),pct(r.gdpGrowth),fmt(r.productivity),pct(r.employment),pct(r.unemployment)]);}
   const F=M.profile('FI');card('Suomi – järjestäytymisaste 2024',pct(F.density.value),'2000: '+pct(M.point('density','FI',2000).value));card('Suomi – TES-kattavuus '+F.coverage.y,pct(F.coverage.value),'Sama vuosi, jäsenyys '+pct(F.sameYearDensity.value));card('Koettu poliittinen vaikutusmahdollisuus 2023',pct(F.trust.voice),'OECD 30 %; ei mittaa työpaikan vaikutusvaltaa.');card('Luottamus hallitukseen 2023',pct(F.trust.government),'Muutos 2021: '+pp(F.trust.changeSince2021));
   $('status').textContent='Valittu '+a+'–'+b+'. Viivat vain peräkkäisten havaintojen välillä; rengas = B (sarjakatkos). Puuttuva havainto ei ole nolla.';
   return {metric:k,from:a,to:b,country,results,annual:Array.from({length:b-a+1},(_,i)=>M.annual(country,a+i))};
  }catch(e){$('status').textContent=e.message;throw e;}
 }
 function renderProfiles(){for(const c of M.countries){let p=M.profile(c);row('profiles',[M.names[c],pct(p.density.value)+' ('+p.density.y+')',pct(p.coverage.value)+' ('+p.coverage.y+')',pct(p.sameYearDensity.value),pp(p.gap),pct(p.employer.value)+' ('+p.employer.year+')',p.bargaining]);row('trust',[M.names[c],pct(p.trust.government),pp(p.trust.changeSince2021),pct(p.trust.voice),pp(p.trust.voiceTrustGap),pct(p.trust.futureGenerations),pct(p.trust.emergency)]);}
  for(const z of M.mechanisms){let a=el('article',null,$('mechanisms'),'box');el('h4',z.title,a);el('p','Hyöty: '+z.benefit,a);el('p','Hypoteesi: '+z.risk,a);el('p','Vastateesi: '+z.counter,a);el('p','Testi: '+z.test,a,'muted');}
  const keys=[['density','OECD/AIAS jäsenyys 1960–2024'],['density2000','Jäsenyys 2000–2024 (Tanska)'],['coverage','TES-kattavuus 2000–2024'],['coverageEarly','TES-kattavuus, Suomen varhaiset vuodet'],['coverageRecent','TES viimeisimmät vuodet'],['mediation','OECD 2026: neuvottelujärjestelmät'],['ictwss','ICTWSS metatiedot'],...M.countries.map(c=>[c,'OECD 2024 luottamus: '+M.names[c]]),['future','OECD: tulevien sukupolvien huomiointi']];keys.forEach(([k,label])=>source(k,label,el('li',null,$('sources'))));
 }
 function runScenario(){let p={};for(const k of Object.keys(M.defaults)){const v=$(k).value;if(v==='')throw Error('Täytä kaikki oletukset.');p[k]=Number(v);}return M.scenario(p);}
 function renderScenario(){try{const v=runScenario();$('scenario-results').replaceChildren();$('scenario-table').replaceChildren();for(const [label,path] of [['A: laajempi valmistelu',v.A],['B: nopeampi valmistelu',v.B]]){let a=el('article',null,$('scenario-results'),'box');el('h4',label,a);el('strong',money(path.final.pv),a);el('p','Odotettu käynnistymisvuosi '+fmt(path.expectedLaunch)+' · kumulatiivinen netto '+money(path.final.cumulative),a,'muted');}
  let a=el('article',null,$('scenario-results'),'box');el('h4','Nykyarvoero A − B',a);el('strong',money(v.netDifference),a);el('p',v.breakEvenFeasible?'B:n korjaustodennäköisyyden tasapiste '+pct(v.breakEvenRisk):'Tasapistettä ei valituilla oletuksilla välillä 0–100 % (tai eroa ei todeta).',a,'muted');
  const ps=[{label:'A',color:colors.FI,points:v.A.rows.map(r=>({y:r.year,v:r.pv}))},{label:'B',color:colors.DK,points:v.B.rows.map(r=>({y:r.year,v:r.pv}))}],all=ps.flatMap(s=>s.points.map(r=>r.v)),lo=Math.min(0,...all),hi=Math.max(0,...all);plot('scenario-chart',ps,2026,2050,lo===hi?lo-1:lo,lo===hi?hi+1:hi,'Kumulatiivinen nykyarvo, milj. €');
  v.A.rows.forEach((r,i)=>{const s=v.B.rows[i];row('scenario-table',[r.year,money(r.gross),money(r.cost),money(r.net),money(r.pv),money(s.gross),money(s.cost),money(s.net),money(s.pv)]);});$('scenario-status').textContent='Ehdollinen laskenta valmis. Ei maakohtainen ennuste eikä kausaalinen arvio.';return v;}catch(e){$('scenario-status').textContent=e.message;$('scenario-results').replaceChildren();$('scenario-table').replaceChildren();$('scenario-chart').replaceChildren();throw e;}}
 function safe(fn){return ()=>{try{fn()}catch{}};}
 option('country','ALL','Kaikki');M.countries.forEach(c=>{option('country',c,M.names[c]);option('detail',c,M.names[c]);});
 for(let y=1960;y<=2024;y++){option('from',y,y);option('to',y,y);}
 option('metric','density','Järjestäytymisaste');option('metric','coverage','TES-kattavuus');
 $('country').value='ALL';$('detail').value='FI';$('from').value='2000';$('to').value='2024';$('metric').value='density';
 $('country').onchange=historical;['from','to','metric','detail'].forEach(k=>$(k).onchange=safe(observed));
 for(const k of Object.keys(M.defaults)){$(k).value=String(M.defaults[k]);$(k).oninput=safe(renderScenario);}
 $('reset').onclick=()=>{for(const k of Object.keys(M.defaults))$(k).value=String(M.defaults[k]);renderScenario();};
 historical();renderProfiles();observed();renderScenario();
 return {exportData:()=>({dataset:M.D,history:M.events,mechanisms:M.mechanisms,profiles:M.countries.map(M.profile),parameters:{country:$('country').value,...observed()},scenario:runScenario()})};
})();
