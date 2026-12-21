'use strict';
// Toimitetut suunnatut hypoteesit. Napaisuus: kohdemuuttujan oletettu muutos lähtömuuttujan kasvaessa.
const ATLAS_FEEDBACK=(()=>{
 const C=typeof ATLAS_CAPABILITIES==='undefined'?require('./tilannekuva-malli.js'):ATLAS_CAPABILITIES;
 const T=typeof ATLAS_TIMELINE==='undefined'?require('./tasapainoaikajana-malli.js'):ATLAS_TIMELINE;
 const m=(cap,i)=>T.indicators[cap][i].id;
 const loops=[
 ['tyottomyys','Työttömyyden ja toimintakyvyn kierre','recover-fund',['protect','recover','fund'],
 ['Pitkäaikais-|työttömyys','Toimintakyvyn|kuormitus','Palvelujen|tarve','Rahoitus-|paine','Työhön paluun|esteet'],
 [[1,'Pitkittyvä työttömyys voi kuormittaa taloutta, arkea ja toimintakykyä.','Yksilöllinen, varhainen tuki ja sopiva työ; vaikutus riippuu työn saatavuudesta.','Seuraa työkykyä ja työllistymistä; erottele lähtöterveys.'],
 [1,'Kuormitus voi lisätä avun ja hoidon tarvetta.','Matalan kynnyksen tuki; ei pelkkä palveluihin pääsyn rajoittaminen.','Erota tarve, käyttö ja palveluun pääsy.'],
 [1,'Toteutunut palvelutarve voi lisätä resurssien tarvetta.','Koordinoi palvelut; selvitä kokonaiskustannukset ja siirtymät.','Mittaa kustannukset yli hallintorajojen.'],
 [1,'Rahoituspaine voi supistaa työllisyyttä tukevia mahdollisuuksia.','Suojaa vaikuttavat palvelut; arvioi vaihtoehtoiskustannukset.','Tarkista, kohdistuuko sopeutus todella työllisyyspalveluihin.'],
 [1,'Työhön paluun esteiden kasvu voi pitkittää työttömyyttä.','Joustava työ, kohdennettu osaaminen ja työpaikkojen synty.','Seuraa pysyvää työhön paluuta, ei pelkkää poistumaa tilastosta.']],
 ['pitkaaikaistyottomyys-sukupolvijalki-1990','tyovoiman-ulkopuolisuus-toimeentulo-2008','tulevaisuus-2026-03'],[],[m('recover',2),m('recover',1),m('fund',1)]],
 ['hoiva','Hoivan kuormitus ja henkilöstön riittävyys','protect-fund',['protect','recover','fund'],
 ['Hoitotarpeen|kasaantuminen','Henkilöstön|kuormitus','Poissaolot ja|vaihtuvuus','Hoitokapasiteetin|vajaus'],
 [[1,'Kasautuva tarve voi kuormittaa työntekijöitä.','Ennaltaehkäisy ja työnjako; turvaa tarpeenmukainen hoito.','Mittaa tarve ja kuormitus erikseen.'],
 [1,'Pitkittyvä kuormitus voi lisätä poissaoloja ja vaihtuvuutta.','Työolojen ja työvuorojen uudistaminen.','Erottele henkilöstörakenne, lähtötilanne ja muut työolot.'],
 [1,'Poissaolot ja vaihtuvuus voivat heikentää kapasiteettia.','Pysyvät tiimit, osaamisen jakaminen ja riittävä resursointi.','Tarkista, korvataanko menetetty työpanos.'],
 [1,'Kapasiteettivaje voi viivästyttää hoitoa, jolloin tarve kasaantuu.','Oikea-aikainen hoito ja yhteisöllinen tuki.','Seuraa hoitamattoman tarpeen kehitystä, ei vain käyntimääriä.']],
 ['hoivatyo-tyovoimatarve-2010','palkaton-hoiva-asiointi-ajankaytto-2008','tulevaisuus-2026-05'],['mech-hoivan-arvon-reitti'],[m('protect',3),'muutos-skanneri:indicator_import.ttt_huoltosuhde']],
 ['alue','Alueellinen eriytymiskierre','recover-renew',['recover','renew','fund'],
 ['Poismuutto','Paikallisen|kysynnän vajaus','Työ- ja palvelu-|tarjonnan vajaus','Alueelta lähdön|paine'],
 [[1,'Poismuutto voi vähentää paikallista kysyntää.','Yhteiskäyttö ja alueiden välinen kysyntä; huomioi väestörakenne.','Mittaa paikallinen kysyntä ja ostovoima.'],
 [1,'Kysyntävaje voi vähentää työpaikkoja ja palvelujen kannattavuutta.','Paikallinen tuotanto ja saavutettavuus, myös etäpalvelut.','Erottele alueen sisäinen ja ulkopuolinen kysyntä.'],
 [1,'Työ- ja palvelumahdollisuuksien supistuminen voi lisätä muuttopainetta.','Asumisen, työn ja palvelujen yhteensovitus.','Selvitä muuton todelliset syyt.'],
 [1,'Muuttopaine voi toteutua poismuuttona.','Houkuttelevat toimeentulon ja asumisen vaihtoehdot.','Tarkastele toteutunutta nettomuuttoa erikseen.']],
 ['kaupungistuminen-alueellinen-eriytyminen','maaltamuutto-kaupungistuminen-1950','tulevaisuus-2026-13'],['mech-regional-divergence'],[]],
 ['velka','Velan ja investointivajeen kierre','renew-fund',['recover','renew','fund'],
 ['Velanhoidon|paine','Investointien|vajaus','Tuotantokyvyn|vajaus','Rahoituspohjan|heikkous'],
 [[1,'Velanhoitopaine voi rajoittaa uudistavia investointeja.','Suojaa vaikuttavat investoinnit, arvioi niiden kustannus ja rahoitus.','Erota korkomenot, investoinnit ja muut menot.'],
 [1,'Pitkittyvä investointivaje voi heikentää tuotantokyvyn uusiutumista.','Kohdenna investoinnit pullonkauloihin.','Erota investointien määrä, laatu ja käyttöönotto.'],
 [1,'Tuotantokyvyn heikkous voi supistaa tulo- ja veropohjaa.','Uuden työn ja arvonlisän rakentaminen.','Tutki tuotannon ja tulojen välittymistä.'],
 [1,'Heikko rahoituspohja voi lisätä velanhoidon suhteellista painetta.','Kasvata tulopohjaa ja hallitse rahoitusriskejä.','Erottele korkotaso, velan rakenne ja tulot.']],
 ['lama-velka-tyottomyys-1929','finanssikriisi-eurokriisi-2008'],['mech-debt-spiral'],[m('fund',3),m('renew',0),m('fund',1)]],
 ['asuminen','Asuminen, perheellistyminen ja huoltosuhde','protect-fund',['protect','fund','renew'],
 ['Asumisen|aloituskynnys','Perheellistymisen|esteet','Syntyvyyden|mataluus','Huoltosuhteen|paine','Alkuvaiheen|toimeentulopaine'],
 [[1,'Korkea aloituskynnys voi vaikeuttaa perheen perustamista.','Kohtuuhintaiset, joustavat asumisratkaisut.','Erota asuminen, parisuhteet ja muut perheellistymisen tekijät.'],
 [1,'Perheellistymisen esteet voivat pienentää syntyvyyttä.','Poista tunnistetut esteet ihmisten omia valintoja kunnioittaen.','Tarkastele syntymien ajoittumista ja lopullista lapsilukua.'],
 [1,'Matala syntyvyys voi pitkällä aikavälillä kasvattaa väestöllistä huoltosuhdepainetta.','Sukupolvien toimintavaran ja työkyvyn vahvistaminen.','Huomioi vuosikymmenten viive, maahanmuutto ja ikärakenne.'],
 [1,'Huoltosuhdepaine voi välittyä veroihin ja palveluihin.','Tasapainoinen palvelujen ja rahoituksen uudistaminen.','Tutki toteutuneet muutokset; huoltosuhde ei yksin määrää menoja.'],
 [1,'Toimeentulopaine voi nostaa asumisen aloituskynnystä.','Pienennä asumisen ja työn yhteensovittamisen esteitä.','Mittaa alkuvaiheen tuloja ja asumiskustannuksia.']],
 ['syntyvyys-perheellistymisen-ehdot-2008','tulevaisuus-2026-14'],['mech-housing-delay','mech-aging-pressure'],[m('protect',2),'ttt-turso:eurostat.erkaantuminen.demo_find.e7','muutos-skanneri:indicator_import.ttt_huoltosuhde']],
 ['osaaminen','Osaamisen käytön myönteinen kehä','recover-renew',['recover','renew','fund'],
 ['Osaamisen|käyttö','Työssä|oppiminen','Uuden tuotannon|mahdollisuudet','Sopivan työn|tarjonta'],
 [[1,'Osaamisen käyttö voi tuottaa oppimismahdollisuuksia.','Turvaa oppiminen myös muuttuvissa tehtävissä.','Mittaa osaamisen todellinen käyttö.'],
 [1,'Työssä oppiminen voi tukea uuden tuotannon kehittämistä.','Yhdistä oppiminen konkreettiseen työhön ja kokeiluihin.','Tarkista osaamisen soveltuminen uusiin tarpeisiin.'],
 [1,'Uusi tuotanto voi synnyttää sopivaa työtä.','Kehitä työn organisointia ja kysyntää.','Erottele tuotannon kasvu ja työpaikkojen synty.'],
 [1,'Sopivan työn tarjonta voi lisätä osaamisen käyttöä.','Saavuta myös työmarkkinoiden ulkopuolella olevat.','Mittaa työhön pääsyä ja osaamisen käyttöä.']],
 ['koulutus-paasy-oppiminen-osaamisen-kaytto','osaamisvaatimukset-kasautuminen-2008','tulevaisuus-2026-09'],['mech-koulutuksen-arvon-reitti'],[m('renew',1),m('recover',1),m('renew',2)]],
 ['tuloturva','Toimeentuloturvan tasapainottava kehä','protect-recover',['protect','recover','fund'],
 ['Toimeentulon|vajaus','Tulonsiirtojen|tarve','Toteutunut|tuloturva','Käytettävissä|oleva toimeentulo'],
 [[1,'Toimeentulon vajaus voi lisätä tulonsiirtojen tarvetta.','Tunnista todellinen tarve ja palveluihin pääsy.','Erota tarve ja hakeminen.'],
 [1,'Tarpeen kasvu voi lisätä toteutunutta tuloturvaa, jos ehdot sallivat.','Selkeytä hakemista ja turvan saavutettavuutta.','Mittaa etuuksien alikäyttöä.'],
 [1,'Tuloturva voi vahvistaa käytettävissä olevaa toimeentuloa.','Yhteensovita tuki työn ja välttämättömien menojen kanssa.','Tarkastele nettotuloa, ei vain etuuden määrää.'],
 [-1,'Käytettävissä olevan toimeentulon kasvu voi vähentää alkuperäistä vajetta.','Seuraa todellista toimintavaraa.','Erota tuen tarpeen väheneminen tuen saamisen vähenemisestä.']],
 ['sosiaaliturva-kansanterveys-1922','sosiaaliturvan-laajeneminen-1948','tyovoiman-ulkopuolisuus-toimeentulo-2008'],['mech-welfare-cascade'],[m('protect',1),m('recover',0)]],
 ['ennaltaehkaisy','Ennaltaehkäisyn tasapainottava kehä','protect-fund',['protect','recover','fund'],
 ['Korjaavan avun|tarve','Ennaltaehkäisyn|priorisointi','Oikea-aikainen|tuki','Ratkaisemattoman|tarpeen väheneminen'],
 [[1,'Korjaavan avun tarve voi ohjata huomiota ennaltaehkäisyyn, jos voimavarat riittävät.','Suojaa ennaltaehkäisyn toimintavara.','Tarkista, syrjäyttääkö kiireellinen tarve ennaltaehkäisyn.'],
 [1,'Priorisointi voi synnyttää oikea-aikaista tukea, jos toimeenpano onnistuu.','Koordinoi tuki ja saavutettavuus.','Mittaa toteutunutta tukea, ei vain suunnitelmia.'],
 [1,'Oikea-aikainen tuki voi vähentää ratkaisemattomia tarpeita.','Kohdista tuki todellisiin tarpeisiin.','Tutki vertailuryhmää ja vaikutusviiveitä.'],
 [-1,'Ratkaisemattoman tarpeen väheneminen voi vähentää korjaavan avun tarvetta.','Seuraa kokonaisvaikutuksia ja siirtymiä läheisille.','Erota todellinen tarpeen väheneminen palvelun käytön vähenemisestä.']],
 ['palkaton-hoiva-asiointi-ajankaytto-2008','tulevaisuus-2026-24','tulevaisuus-2026-27'],['mech-hoivan-arvon-reitti'],[m('protect',3),m('protect',0),m('fund',1)]]
 ].map(([id,title,pair,caps,nodes,raw,neon,mechanisms,metrics])=>({id,title,pair,caps,nodes:nodes.map((label,i)=>({id:i,label:label.replace('|',' '),lines:label.split('|')})),edges:raw.map(([sign,reason,action,check],i)=>({id:i,from:i,to:(i+1)%nodes.length,sign,reason,action,check})),neon,mechanisms,metrics}));
 function polarity(edges){if(!edges.length||edges.some(e=>![1,-1].includes(e.sign)))return 'unknown';return edges.reduce((a,e)=>a*e.sign,1)===1?'reinforcing':'balancing'}
 function validateSources(neon,atlas,series){
  for(const l of loops){if(l.nodes.length!==l.edges.length||l.edges.some((e,i)=>e.from!==i||e.to!==(i+1)%l.nodes.length||!e.reason||!e.action||!e.check)||polarity(l.edges)==='unknown')throw Error('Virheellinen kehä: '+l.id);for(const id of l.neon)if(neon&&!neon.has(id))throw Error('Neon-ankkuri puuttuu: '+id);for(const id of l.mechanisms)if(atlas&&!atlas.has(id))throw Error('Mekanismi puuttuu: '+id);for(const id of l.metrics)if(series&&!series.has(id))throw Error('Mittari puuttuu: '+id)}
 }
 const select=id=>loops.find(l=>l.id===id)||loops[0];
 function scoped(neon,from,to){return neon.filter(x=>x.start<=to&&(x.end??Infinity)>=from)}
 function windows(l,series,from,to){C.range(from,to);return from>2025?[]:l.metrics.map(id=>{const s=series?.get(id),end=Math.min(to,2025);return {id,s:s||null,w:s&&from<end?C.seriesWindow(s,from,end):null}})}
 // Etsi vain käyttäjän nimenomaisia mahdollinen-vaikutus -suhteita. Ei napaisuuden tulkintaa tekstistä.
 function cycles(records,from,to,{maxLength=6,maxCycles=60,maxSteps=50000}={}){
  C.range(from,to);const by=new Map(records.filter(r=>r.context&&r.context.from<=to&&r.context.to>=from).map(r=>[r.id,r])),adj=new Map([...by.keys()].map(id=>[id,[]]));
  for(const r of by.values())for(const e of r.relations||[])if(e.type==='mahdollinen-vaikutus'&&by.has(e.target))adj.get(r.id).push(e);
  let steps=0,truncated=false;const found=[];
  function walk(start,current,path,edges,lo,hi){
   for(const e of adj.get(current)||[]){if(++steps>maxSteps||found.length>=maxCycles){truncated=true;return}
    const n=e.target;if(n===start&&path.length>=2){found.push({nodes:path.map(id=>by.get(id)),edges:[...edges,{...e,from:current}],from:lo,to:hi,polarity:'unknown'});continue}
    if(n<start||path.includes(n)||path.length>=maxLength)continue;
    const r=by.get(n),a=Math.max(lo,r.context.from),b=Math.min(hi,r.context.to);if(a>b)continue;
    walk(start,n,[...path,n],[...edges,{...e,from:current}],a,b);if(truncated)return
   }
  }
  for(const id of [...by.keys()].sort()){const r=by.get(id);walk(id,id,[id],[],Math.max(from,r.context.from),Math.min(to,r.context.to));if(truncated)break}
  return {found,truncated,steps,maxLength,maxCycles,maxSteps}
 }
 function report(l,edge,from,to,note,sourceRefs){
  C.range(from,to);if(!l.edges.includes(edge)||typeof note!=='string'||!note.trim()||note.length>2000)throw Error('Kirjaa oma perustelu (1–2000 merkkiä).');
  return ['Palautekytkennän tutkimushypoteesi: '+l.title,'Rajaus: '+from+'–'+to,'Napaisuus: '+(polarity(l.edges)==='reinforcing'?'itseään vahvistava':'tasapainottava')+' (oletettu, ei mitattu vaikutus).',...l.edges.map(e=>l.nodes[e.from].label+' → '+l.nodes[e.to].label+' ('+(e.sign===1?'+':'−')+'): '+e.reason),'Tutkittava vaikutuskohta: '+l.nodes[edge.from].label+' → '+l.nodes[edge.to].label,edge.action,'Todentaminen: '+edge.check,'Oma perustelu: '+note.trim(),'Lähdekonteksti (ei syytodiste): '+sourceRefs.join(' · ')].join('\n')
 }
 return {loops,polarity,select,validateSources,scoped,windows,cycles,report}
})();
if(typeof module!=='undefined')module.exports=ATLAS_FEEDBACK;
