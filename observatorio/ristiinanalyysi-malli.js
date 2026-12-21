'use strict';
// Kuuden kuratoidun teeman vuosiaineistot. Ei automaattista kausaalidiagnoosia.
const ATLAS_CROSS=(()=>{
 const P=ATLAS_PHENOMENON,C=ATLAS_CONTEXT;
 const themes=Object.keys(P.profiles),defaultThemes=['syntyvyys','asuminen','tyo','julkinen'],limit=8,minPairs=10,maxLag=5;
 const catalogue=themes.flatMap(theme=>P.profiles[theme].series.map(id=>({theme,id})));
 const themeName=id=>C.THEMES.find(x=>x[0]===id)?.[1]||id;
 const ordered=(items,allowed)=>[...new Set(items)].filter(id=>allowed.includes(id));
 const defaults=ts=>ts.map(t=>P.profiles[t].series[0]);
 function normalize(raw={}){
  const c=C.normalize(raw.context||{}),ts=ordered(Array.isArray(raw.themes)?raw.themes:defaultThemes,themes);
  const ts2=ts.length?ts:defaultThemes,allowed=catalogue.filter(x=>ts2.includes(x.theme)).map(x=>x.id);
  const ids=ordered(Array.isArray(raw.series)?raw.series:defaults(ts2),allowed).slice(0,limit);
  const a=ids.includes(raw.a)?raw.a:ids[0]||'',b=ids.includes(raw.b)&&raw.b!==a?raw.b:ids.find(id=>id!==a)||'';
  const lag=Number(raw.lag),l=Number.isInteger(lag)&&Math.abs(lag)<=maxLag?lag:0;
  return {context:{...c,theme:ts2.includes(c.theme)?c.theme:ts2[0]},themes:ts2,series:ids,a,b,lag:l,origin:ATLAS_DIRECTIONS.some(d=>d.id===raw.origin)?raw.origin:''};
 }
 function read(search){
  const q=new URLSearchParams(search),c=C.read(search);const ts=q.has('teemat')?q.get('teemat').split(','):themes.includes(c.theme)?[c.theme,...defaultThemes.filter(t=>t!==c.theme)].slice(0,4):defaultThemes;
  return normalize({context:c,themes:ts,series:q.has('mittarit')?q.get('mittarit').split(','):undefined,a:q.get('a'),b:q.get('b'),lag:q.get('viive'),origin:q.get('suunta')});
 }
 function write(raw){const s=normalize(raw),q=new URLSearchParams(C.write('',s.context));q.set('teemat',s.themes.join(','));q.set('mittarit',s.series.join(','));if(s.a)q.set('a',s.a);if(s.b)q.set('b',s.b);q.set('viive',s.lag);if(s.origin)q.set('suunta',s.origin);return '?'+q}
 function chooseThemes(state,ts){const newThemes=ordered(ts,themes);if(!newThemes.length)return state;const keep=state.series.filter(id=>catalogue.some(x=>x.id===id&&newThemes.includes(x.theme)));for(const t of newThemes)if(!state.themes.includes(t)&&keep.length<limit)keep.push(P.profiles[t].series[0]);return normalize({...state,themes:newThemes,series:keep})}
 function points(s,c){return P.windowFor(s,c)?.points||[]}
 function changes(s,c){
  const map=new Map(points(s,c).map(p=>[p.year,p.value])),out=new Map();
  for(const [year,v] of map){if(map.has(year-1)){const delta=v-map.get(year-1);if(Number.isFinite(delta))out.set(year,delta)}}
  return out;
 }
 function pearson(pairs){
  if(pairs.length<minPairs)return {r:null,reason:'havaintopareja alle '+minPairs};
  const n=pairs.length,mx=pairs.reduce((a,p)=>a+p.a,0)/n,my=pairs.reduce((a,p)=>a+p.b,0)/n;
  let xx=0,yy=0,xy=0;for(const p of pairs){const x=p.a-mx,y=p.b-my;xx+=x*x;yy+=y*y;xy+=x*y}
  if(!Number.isFinite(xx)||!Number.isFinite(yy)||!Number.isFinite(xy)||xx===0||yy===0)return {r:null,reason:'vakio tai laskenta ei määriteltävissä'};
  const r=xy/Math.sqrt(xx)/Math.sqrt(yy);return Number.isFinite(r)?{r:Math.max(-1,Math.min(1,r)),reason:''}:{r:null,reason:'laskenta ei määriteltävissä'};
 }
 // Positiivisella viiveellä A:n vuosimuutos ajoittuu ennen B:n vuosimuutosta.
 // Molemmat vuosimuutokset edellyttävät kahta peräkkäistä havaintovuotta samassa ikkunassa.
 function lagged(a,b,c,lag){
  if(!Number.isInteger(lag)||Math.abs(lag)>maxLag)throw Error('Virheellinen viive');
  const am=changes(a,c),bm=changes(b,c),pairs=[];
  for(const [year,v] of am)if(bm.has(year+lag))pairs.push({yearA:year,yearB:year+lag,a:v,b:bm.get(year+lag)});
  const n=pairs.length,result=pearson(pairs);return {lag,n,...result,first:pairs[0]||null,last:pairs.at(-1)||null,pairs};
 }
 const hypotheses=[
  ['asuminen','syntyvyys','Asumisen kustannukset ja perheellistymisen ajoitus','Voiko asumisen epävarmuus siirtää perheellistymistä?','Tulot, ikä, parisuhdetilanne ja alue; kustannusmittari ei mittaa asuntotarjontaa.',['asuminen-kaupunki-rahoitus','syntyvyys-perheellistymisen-ehdot-2008']],
  ['tyo','syntyvyys','Työn jatkuvuus ja perheellistymisen ehdot','Voiko työmarkkina-asema vaikuttaa perheellistymisen edellytyksiin?','Ikä- ja sukupuoliryhmät, työsuhteiden laatu, valikoituminen ja viiveet.',['tuottavuusoptimointi-tyopanos-1990','syntyvyys-perheellistymisen-ehdot-2008']],
  ['tyo','julkinen','Työpanos ja julkisen talouden rahoituspohja','Välittyykö tuotannon ja työllisyyden muutos julkisiin tuloihin?','Verosäännöt, suhdanne, menot, tuottavuus ja BKT:n nimittäjä.',['tuottavuuden-hidastuminen-2008','verotus-julkinen-rahoitus-1809']],
  ['vaesto','julkinen','Väestörakenne ja rahoitustasapaino','Miten ikärakenne ja työllisyys voivat muuttaa rahoituksen edellytyksiä?','Väkiluku ei kuvaa ikärakennetta; tarvitaan ikäryhmittäisiä sarjoja sekä palvelu- ja tulotietoja.',['ikaantyminen-hoivasuhde-2008','finanssikriisi-eurokriisi-2008']],
  ['hyvinvointi','tyo','Toimintakyky ja työpanos','Voivatko hoivan tarve ja palvelujen saavutettavuus liittyä työkyvyn tai työajan muutoksiin?','Ikä, sairaudet, työolot, läheisten hoivavastuu ja työttömyyden vaikutus hyvinvointiin.',['hoivatyo-tyovoimatarve-2010','palkaton-hoiva-asiointi-ajankaytto-2008','tyottomyys-rakennemuutosturva-1945']],
  ['asuminen','tyo','Asuminen ja työvoiman liikkuvuus','Voivatko asumisen kustannukset ja sijainti rajoittaa työn vastaanottamista?','Alueelliset työpaikat, työmatkat, tulot, muuttojen valikoituminen.',['asuminen-kaupunki-rahoitus','tyottomyys-rakennemuutosturva-1945']],
  ['julkinen','hyvinvointi','Rahoitus ja palvelujen toimintakyky','Voivatko rahoitusehdot muuttaa palvelujen saavutettavuutta ja myöhempiä kustannuksia?','Väestön tarve, palvelujen työnjako, rahoitusmallit ja käänteinen vaikutussuunta.',['kunnallinen-rahoitus-palveluvastuu','hoivatyo-tyovoimatarve-2010']],
  ['vaesto','hyvinvointi','Ikääntyminen ja hoivan työnjako','Miten väestörakenteen muutos voi näkyä palvelutarpeessa ja läheisten työssä?','Ikäkohtainen toimintakyky, asumismuoto ja palvelujen saatavuus.',['ikaantyminen-hoivasuhde-2008','palkaton-hoiva-asiointi-ajankaytto-2008']]
 ].map(([from,to,title,question,limits,anchors])=>({from,to,title,question,limits,anchors}));
 function events(state,sources){
  const s=normalize(state),c=s.context,seen=new Map(),future=new Map();
  for(const theme of s.themes){const p=P.profiles[theme];
   for(const id of [...p.history,...p.decisions]){const x=sources.history?.map.get(id);if(!x||x.type==='tulevaisuusskenaario'||!P.overlap(x.year_start,x.year_end,c,2025))continue;const row=seen.get(id)||{id,title:x.title,start:x.year_start,end:x.year_end,kind:x.type,themes:[]};if(!row.themes.includes(theme))row.themes.push(theme);seen.set(id,row)}
   for(const id of p.future.map(v=>'tulevaisuus-2026-'+v)){const x=sources.neon?.map.get(id);if(!x||!P.overlap(x.start,x.end,c,2050,2026))continue;const row=future.get(id)||{id,title:x.title,start:x.start,end:x.end,kind:'tulevaisuushypoteesi',status:x.status,themes:[]};if(!row.themes.includes(theme))row.themes.push(theme);future.set(id,row)}
  }
  return {historical:[...seen.values()].sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id)),future:[...future.values()].sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id))};
 }
 function build(raw,sources={}){
  const s=normalize(raw),c=s.context,series=s.series.map(id=>{const r=sources.series?.by.get(id),item=catalogue.find(x=>x.id===id);return {...item,record:r||null,window:r?P.windowFor(r,c):null,url:r?P.seriesRow(r,c,sources.series.sourceMap).url:''}});
  const found=id=>series.find(x=>x.id===id)?.record, a=found(s.a),b=found(s.b);
  const scan=a&&b&&s.a!==s.b?Array.from({length:11},(_,i)=>lagged(a,b,c,i-5)):[];
  const matrix=series.flatMap(x=>series.filter(y=>y.id!==x.id).map(y=>({a:x.id,b:y.id,result:x.record&&y.record?lagged(x.record,y.record,c,s.lag):null})));
  const hypothesesFor=hypotheses.filter(h=>s.themes.includes(h.from)&&s.themes.includes(h.to)).map(h=>({...h,evidence:h.anchors.map(id=>sources.neon?.map.get(id)).filter(x=>x&&P.overlap(x.start,x.end,c,2025))}));
  return {state:s,series,scan,matrix,hypotheses:hypothesesFor,events:events(s,sources)};
 }
 return {themes,defaultThemes,limit,minPairs,maxLag,catalogue,themeName,normalize,read,write,chooseThemes,points,changes,pearson,lagged,events,build,hypotheses};
})();
