'use strict';
// Vuosijaksot ovat suunnitteluhorisontteja, eivät toteutuneita tapahtumia tai ennusteita.
const ATLAS_ROADMAP=(()=>{
 const L=ATLAS_LEVERAGE,B=ATLAS_BOTTLENECKS,R=ATLAS_REFORM_CHOICES;
 const periods=[
 {id:'p1',from:2027,to:2030,title:'Kokeilut ja edellytykset',goal:'Rajaa kohdejoukko, vertailu-ura, resurssit ja keskeytysrajat. Toteuta rajattu kokeilu vain, kun edellytykset on selvitetty.'},
 {id:'p2',from:2031,to:2035,title:'Ehdollinen laajentaminen',goal:'Arvioi kokeilujen todellinen nettolisäys, haitat ja paikallinen siirrettävyys. Laajentaminen on vaihtoehto, ei oletus.'},
 {id:'p3',from:2036,to:2050,title:'Pitkä rakennemuutos ja seuranta',goal:'Seuraa pysyvyyttä, neljän kyvyn tasapainoa ja työn sekä kustannusten siirtymiä. Korjaa tai keskeytä tarvittaessa.'}
 ];
 const slots=['none',...periods.map(p=>p.id)],idx=x=>periods.findIndex(p=>p.id===x),slot=(x,d)=>slots.includes(x)?x:d;
 const checks=[
 ['scope','Kohde, lähtötila ja vertailu-ura','Ongelma ja kohderyhmä rajattu; vertailu-ura ja mittarit sovittu.'],
 ['safety','Resurssit ja haittarajat','Vastuut, työpanos, kustannukset, saavutettavuus ja keskeytysraja selvitetty.'],
 ['impact','Kokeilun nettovaikutus','Kokeilun tulokset arvioitu vertailuun nähden, myös syrjäytyvä toiminta ja kustannussiirtymät.'],
 ['transfer','Laajennuksen edellytykset','Siirrettävyys, henkilöstö, rahoitus ja seuranta uudessa kohdejoukossa selvitetty.']
 ].map(([id,title,question])=>({id,title,question}));
 const statuses={open:'Selvittämättä',met:'Selvitetty – oma arvio',blocked:'Puute tai haitta tunnistettu'};
 const monitoring={
 protect:{observe:'Avuntarve ja toteutunut apu, asumisrasitus, käytettävissä oleva tulo ja saavutettavuus.',guard:'Palvelun käytön väheneminen ei osoita avuntarpeen vähenemistä. Seuraa myös täyttymätöntä tarvetta.'},
 recover:{observe:'Palkalliset nettotyötunnit, työhön ja toimintaan palaaminen, työkyvyn ja toimeentulon pysyvyys.',guard:'Lisääntynyt osallistuminen ei yksin osoita palautumista; seuraa työehtoja ja kuormitusta.'},
 renew:{observe:'Uusi nettokapasiteetti, osaamisen ja jaettujen resurssien käyttö, arvonlisä ja uudet toimintamahdollisuudet.',guard:'Erota aidosti uusi toiminta muualta siirtyvästä; samaa kapasiteettia ei lasketa kahdesti.'},
 fund:{observe:'Toteutuneet investointi- ja käyttökustannukset, veropohja, kassat ja riskit eri toimijoilla.',guard:'Erota rahallinen säästö, vapautunut työaika ja muille siirtynyt kustannus; älä laske niitä yhteen.'}
 };
 function normalize(raw={}){
  const map=L.normalize(raw.map);
  const plans=Object.fromEntries(map.selected.map(id=>[id,{pilot:slot(raw.plans?.[id]?.pilot,'p1'),scale:slot(raw.plans?.[id]?.scale,'p2')}]));
  const deps=Object.fromEntries(L.build(map).active.map(p=>[p.id,slot(raw.deps?.[p.id],'p1')]));
  return {map,plans,deps};
 }
 function read(search){const q=new URLSearchParams(search),map=L.read(search),plans={},deps={};for(const id of map.selected)plans[id]={pilot:q.get('pilotti.'+id),scale:q.get('laajennus.'+id)};for(const p of L.orderPairs)if(q.has('ehto.'+p.id))deps[p.id]=q.get('ehto.'+p.id);return normalize({map,plans,deps})}
 function write(raw){const s=normalize(raw),q=new URLSearchParams(L.write(s.map));for(const [id,p] of Object.entries(s.plans)){q.set('pilotti.'+id,p.pilot);q.set('laajennus.'+id,p.scale)}for(const [id,p] of Object.entries(s.deps))q.set('ehto.'+id,p);return '?'+q}
 const status=x=>Object.hasOwn(statuses,x)?x:'open';
 function assessments(raw={},s){return {reforms:Object.fromEntries(s.map.selected.map(id=>[id,Object.fromEntries(checks.map(g=>[g.id,status(raw.reforms?.[id]?.[g.id])]))])),deps:Object.fromEntries(Object.keys(s.deps).map(id=>[id,status(raw.deps?.[id])]))}}
 function gate(vals,conflicts=[]){return conflicts.length?'Ajoitus tai edellytys vaatii selvitystä':vals.includes('blocked')?'Tunnistettu puute – arvioi uudelleen':vals.every(v=>v==='met')?'Kohdat käyttäjän mukaan selvitetty – ei hyväksyntä':'Selvityksiä puuttuu – ei hyväksyntää'}
 function build(raw,rawChecks={}){
  const state=normalize(raw),map=L.build(state.map),a=assessments(rawChecks,state);
  const deps=map.active.map(p=>{const check=state.deps[p.id],target=state.plans[p.b],timing=target.scale==='none'?'no-scale':check==='none'?'unscheduled':idx(check)>idx(target.scale)?'late':idx(check)===idx(target.scale)?'same':'earlier';return {...p,check,timing,status:a.deps[p.id]}});
  const rows=map.selected.map(r=>{const plan=state.plans[r.id],g=a.reforms[r.id],problems=[],cautions=[];
   if(plan.pilot==='none'&&plan.scale!=='none')problems.push('Laajennus ilman suunniteltua kokeilua.');
   if(plan.pilot!=='none'&&plan.scale!=='none'&&idx(plan.scale)<=idx(plan.pilot))problems.push('Laajennus on samassa tai aikaisemmassa jaksossa kuin kokeilu. Valitse myöhempi jakso tai jätä laajennus avoimeksi.');
   const incoming=deps.filter(p=>p.b===r.id);
   for(const p of incoming){if(p.timing==='late'||p.timing==='unscheduled')problems.push(L.name(p.a)+': ehdon tarkistus puuttuu tai ajoittuu laajennuksen jälkeen.');if(p.timing==='same')cautions.push(L.name(p.a)+': tarkistus ja laajennus ovat samalla jaksolla; järjestys on tarkennettava ennen etenemistä.')}
   const unresolved=map.absent.filter(p=>p.b===r.id);if(unresolved.length)cautions.push('Valinnan ulkopuolisia mahdollisia edellytyksiä. Tarkista niiden merkitys.');
   const pilotGate=plan.pilot==='none'?'Ei aikataulutettua kokeilua':gate([g.scope,g.safety]),scaleGate=plan.scale==='none'?'Ei aikataulutettua laajennusta':gate([...Object.values(g),...incoming.map(p=>p.status)],problems.concat(cautions));
   return {id:r.id,title:r.title,plan,checks:g,problems,cautions,pilotGate,scaleGate,incoming,unresolved,targets:r.targets,test:r.test,stop:r.stop,resource:r.resource,burden:r.burden,risk:r.risk,
    evidence:r.profile?'uudistusten-todentaminen.html?'+new URLSearchParams({profile:r.profile}):null,
    comparison:'uudistusvaihtoehdot.html'+R.write({base:B.normalize({...state.map.base,id:r.targets.includes(state.map.base.id)?state.map.base.id:r.targets[0]}),a:r.id,b:'baseline'})}
  });
  const calendar=periods.map(p=>({...p,pilots:rows.filter(r=>r.plan.pilot===p.id),scales:rows.filter(r=>r.plan.scale===p.id),checks:deps.filter(d=>d.check===p.id),followup:p.id==='p3'?rows.filter(r=>r.plan.pilot!=='none'):[]}));
  return {state,rows,dependencies:deps,calendar,assessment:a,absent:map.absent,coverage:map.covered,unknownPairs:map.selectedPairs.filter(p=>!p.relation),caps:B.capabilities.map(c=>({...c,...monitoring[c.id]})),historical:[B.period(state.map.base.a),B.period(state.map.base.b)],links:{map:'vipupisteet.html'+L.write(state.map),diagnosis:map.links.diagnosis,turning:'kaannekohdat.html'+B.write(state.map.base)},limits:'Suunnittelujaksot 2027–2050 ovat käyttäjän muokattavia ehdotuksia, eivät ennusteita. Kokeilu ja laajennus erotetaan toisistaan; aikataulumerkintä ei merkitse hyväksyntää eikä toteutunutta toimintaa. Käyttäjäarviot eivät ole riippumatonta varmennusta. Ehtojen ajoitus koskee tarkistusta ennen laajennusta, ei edellytysreformin toteuttamista kokonaisuudessaan. Samassa jaksossa oleva tarkistus ei todista järjestystä. Historiallinen konteksti säilyy erillään, ei hyötyjen laskentaa, kykyindeksejä tai vaikutuskertoimia. Puuttuva pari ei merkitse neutraalia yhteisvaikutusta.'}
 }
 return {periods,slots,idx,checks,statuses,monitoring,normalize,read,write,assessments,gate,build};
})();
