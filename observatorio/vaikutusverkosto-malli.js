'use strict';
// Verkko on hypoteesikartta, ei estimoitu vaikutusmalli.
const ATLAS_IMPACT=(()=>{
 const X=ATLAS_CROSS,V=ATLAS_VERIFICATION,C=ATLAS_CONTEXT;
 const nodes=[
  ['asuminen','Asuminen','Asumisen saavutettavuus, kustannukset ja sijainti'],
  ['syntyvyys','Syntyvyys','Perheellistymisen edellytykset ja ajoitus'],
  ['vaesto','Väestö','Ikärakenne ja muuttoliike'],
  ['hyvinvointi','Hyvinvointi ja hoiva','Toimintakyky, palvelut ja läheisten työ'],
  ['julkinen','Julkinen talous','Rahoituspohja ja palvelujen rahoitus'],
  ['tyo','Työ ja työllisyys','Työpanos, työsuhteet ja tuottavuus']
 ].map(([id,title,detail])=>({id,title,detail}));
 const extensions=[
  {id:'syntyvyys-vaesto',from:'syntyvyys',to:'vaesto',title:'Syntyvyys ja myöhempi ikärakenne',question:'Miten syntymäkohortit vaikuttavat pitkällä aikavälillä väestörakenteeseen?',limits:'Muuttoliike, kuolleisuus ja ikäryhmien suhteet; työikäiseksi kasvaminen kestää vuosikymmeniä.'},
  {id:'julkinen-asuminen',from:'julkinen',to:'asuminen',title:'Rahoitus ja asumisen edellytykset',question:'Voivatko asumispolitiikka ja infrastruktuurin rahoitus muuttaa asumisen saavutettavuutta?',limits:'Valitut politiikkatoimet, kaavoitus, korkotaso ja alueiden kysyntä.'}
 ];
 const edges=[...V.hypotheses.map(h=>({...h,kind:'matriisi'})),...extensions.map(h=>({...h,kind:'jatkohypoteesi'}))];
 // Oletetun etumerkin tulee koskea täsmällistä muuttujaa, ei laajaa teemaa.
 const patterns=[
  {id:'rahoitus',title:'Työpanoksen ja toimintakyvyn kierre',kind:'vahvistava',nodes:['tyo','julkinen','hyvinvointi'],links:['tyo-julkinen','julkinen-hyvinvointi','hyvinvointi-tyo'],variables:['Työpanos','Rahoitusvara','Palvelujen toimivuus','Työpanos'],signs:[1,1,1],condition:'Jos lisätyö kasvattaa nettotuloja, rahoitus kohdentuu toimiviin palveluihin ja palvelut parantavat työkykyä.',gap:'Veropohja, kohdennettu rahoitus, asiakastulokset ja työpanos.'},
  {id:'hoiva',title:'Hoivapaine ja palveluvastaus',kind:'tasapainottava',nodes:['vaesto','hyvinvointi','julkinen'],links:['vaesto-hyvinvointi','julkinen-hyvinvointi'],variables:['Tyydyttämätön hoivatarve','Reagoiva palvelupanostus','Saatu apu','Tyydyttämätön hoivatarve'],signs:[1,1,-1],condition:'Jos lisääntyvä tarve johtaa lisäresursseihin ja apu aidosti vähentää täyttymätöntä tarvetta. Palveluvastaus on uusi oletus, ei todettu linkki.',gap:'Tarve, päätösviive, avun toteutuminen ja täyttymätön tarve.'},
  {id:'siirtyma',title:'Hoivavastuun ja rahoitusvajeen kierre',kind:'vahvistava',nodes:['hyvinvointi','tyo','julkinen'],links:['hyvinvointi-tyo','tyo-julkinen','julkinen-hyvinvointi'],variables:['Läheisten hoivakuorma','Käytettävissä oleva työaika','Rahoitusvara','Läheisten hoivakuorma'],signs:[-1,1,-1],condition:'Jos palveluvaje lisää läheisten työtä, se vähentää ansiotyötä ja tulopohjan heikentyminen lisää edelleen palveluvajetta. Kustannus ei välttämättä katoa, vaan siirtyy.',gap:'Palkattoman hoivan tunnit, menetetyt ansiot, palvelujen saatavuus ja kokonaiskustannukset.'}
 ];
 const interventions=[
  {id:'asuminen',title:'Asumisen saavutettavuuden parantaminen',node:'asuminen',shift:'Investointien ja asumistuen rahoitus; kotitalouksien menot ja työmatka-aika.',measure:'Asumisrasitus, työpaikan vastaanottaminen ja esikoisten syntymä ikäryhmittäin.'},
  {id:'tyo',title:'Sopivan työn ja työpanoksen edellytykset',node:'tyo',shift:'Työn järjestämisen kustannukset, työn laatu, kotitalouksien toimeentulo ja verotulot.',measure:'Työtunnit, työsuhteen jatkuvuus, palkkasumma, verotulot.'},
  {id:'hoiva',title:'Hoivan työnjaon uudistaminen',node:'hyvinvointi',shift:'Palvelutyö, läheisten palkaton työ, asuminen ja asiakkaan toimintakyky.',measure:'Saadun avun määrä, palkattomat tunnit, työkyky ja kokonaiskustannukset.'},
  {id:'rahoitus',title:'Rahoituksen kohdentaminen uudistumiseen',node:'julkinen',shift:'Julkiset menot, kotitalouksien menot, korvaavat palvelut ja tulevat kustannukset.',measure:'Palvelun saatavuus, toteutunut tarve, veropohja ja pitkän ajan kokonaiskustannukset.'}
 ];
 function read(search){const cross=X.read(search),q=new URLSearchParams(search),focus=nodes.some(n=>n.id===q.get('solmu'))?q.get('solmu'):nodes.some(n=>n.id===cross.context.theme)?cross.context.theme:'tyo',edge=edges.some(e=>e.id===q.get('yhteys'))?q.get('yhteys'):edges.find(e=>e.from===focus)?.id||edges[0].id;return {cross,focus,edge,extensions:q.get('jatko')!=='0',filter:q.get('naytto')==='arvioitu'?'arvioitu':'kaikki'}}
 function write(s){const q=new URLSearchParams(X.write(s.cross));q.set('solmu',s.focus);q.set('yhteys',s.edge);q.set('jatko',s.extensions?'1':'0');q.set('naytto',s.filter);return '?'+q}
 // Vaiheen 34 paikallinen kirjaus on käyttäjän arvio, eikä todennettu tulos.
 // Tarkka aikaväli; tunniste luetaan eksplisiittisestä URL-parametrista ja määrämuotoisesta arviointirivistä.
 function reviews(records,c){
  const out=new Map();for(const r of records||[]){
   if(r.moduleId!=='ttt:observatorio/todentamismatriisi.html'||r.type!=='hypoteesi'||r.context.from!==c.from||r.context.to!==c.to||r.context.region||r.context.peers)continue;
   let id;try{id=new URL(r.url).searchParams.get('hypoteesi')}catch{continue}
   const h=V.hypotheses.find(h=>h.id===id);if(!h||r.context.theme!==h.from)continue;
   const line=r.body.split('\n')[1],verdict=Object.keys(V.verdicts).find(k=>line==='Oma arvio: '+V.verdicts[k]);if(!verdict)continue;
   const a=out.get(id)||[];a.push({id:r.id,title:r.title,verdict,updated:r.updated,excerpt:r.body.split('\n').slice(2,3).join(' ').slice(0,400)});out.set(id,a)
  }
  for(const a of out.values())a.sort((a,b)=>b.updated.localeCompare(a.updated)||a.id.localeCompare(b.id));return out;
 }
 function reviewState(rows){if(!rows?.length)return 'none';const verdicts=new Set(rows.map(r=>r.verdict));return verdicts.size>1?'conflict':rows[0].verdict}
 function paths(from,es,maxDepth=3){const out=[];function walk(n,seen,steps){if(steps.length>=maxDepth)return;for(const e of es.filter(e=>e.from===n)){if(seen.has(e.to))continue;const next=[...steps,e];out.push({nodes:[from,...next.map(e=>e.to)],edges:next.map(e=>e.id)});walk(e.to,new Set([...seen,e.to]),next)}}walk(from,new Set([from]),[]);return out}
 function cycles(es){const found=new Map();for(const n of nodes){function walk(at,seen,steps){for(const e of es.filter(e=>e.from===at)){if(e.to===n.id&&steps.length>=1){const seq=[...steps,e.id],rot=seq.map((_,i)=>[...seq.slice(i),...seq.slice(0,i)].join('|')).sort()[0];if(!found.has(rot))found.set(rot,{nodes:[n.id,...steps.map(id=>es.find(e=>e.id===id).to),n.id],edges:seq});continue}if(!seen.has(e.to))walk(e.to,new Set([...seen,e.to]),[...steps,e.id])}}walk(n.id,new Set([n.id]),[])}return [...found.values()]}
 function build(s,sources={},records=[]){
  const c=s.cross.context,rs=reviews(records,c),all=edges.map(e=>{
   const assessment=rs.get(e.id)||[],status=reviewState(assessment);
   const v=e.kind==='matriisi'?V.build({cross:s.cross,hypothesis:e.id},sources):null;
   return {...e,status,assessment,anchors:v?v.rows.filter(r=>r.available).map(r=>({key:r.key,title:r.title,kind:r.kind,url:r.url,version:r.version})):[],future:v?v.future:[]};
  }),visible=all.filter(e=>(s.extensions||e.kind==='matriisi')&&(s.filter!=='arvioitu'||e.assessment.length));
  const stats=nodes.map(n=>{const p=paths(n.id,visible);return {...n,incoming:visible.filter(e=>e.to===n.id).length,outgoing:visible.filter(e=>e.from===n.id).length,reachable:new Set(p.map(x=>x.nodes.at(-1))).size}});
  return {state:s,all,visible,stats,paths:paths(s.focus,visible),cycles:cycles(visible),patterns:patterns.map(p=>({...p,visible:p.links.every(id=>visible.some(e=>e.id===id)),sign:p.signs.reduce((x,y)=>x*y,1)})),interventions:interventions.map(p=>({...p,paths:paths(p.node,visible),reachable:stats.find(n=>n.id===p.node).reachable}))};
 }
 const statuses={none:'Ei paikallista arviota',open:'Avoin',support:'Alustavasti tuettu',challenge:'Haastettu',mixed:'Ristiriitainen',conflict:'Kirjaukset eroavat'};
 return {nodes,edges,patterns,interventions,statuses,read,write,reviews,reviewState,paths,cycles,build};
})();
