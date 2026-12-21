'use strict';
const ATLAS_TIMELINE=(()=>{
 const C=typeof ATLAS_CAPABILITIES==='undefined'?require('./tilannekuva-malli.js'):ATLAS_CAPABILITIES;
 const periods=[
 [1850,1899,'Paikallisesta teolliseen yhteiskuntaan','Rakensivatko uudet elinkeinot ja kansalaisinstituutiot samanaikaisesti toimeentuloa ja uudistumiskykyä?',[
 ['Paikallinen turva','vaivaishoitoasetus-1879','tyotapaturmavakuutus-1895'],['Työn ja liikkumisen mahdollisuudet','tyovoiman-liikkumisvapaus-1879','rautatieverkko-1862'],['Koulutus ja teollisuus','kansakouluasetus-1866','puunjalostus-1870'],['Uudet markkinat ja rahoitus','osakeyhtiot-1864','markka-1860']]],
 [1900,1917,'Osallistuminen ja itsenäistyminen','Miten yhteiskunnallisten oikeuksien laajeneminen liittyi työn ehtoihin ja taloudellisen toimintavaran muutokseen?',[
 ['Työajan rajat','kahdeksan-tunnin-tyoaika-1917'],['Työmarkkinoiden järjestäytyminen','tyomarkkinoiden-sopimusyhteiskunta-1907'],['Osallistumisen mahdollisuudet','aanioikeus-1906','rautatieverkko-1862'],['Yhteinen taloudellinen toiminta','osuustoimintaliike-1899','itsenaisyys-1917']]],
 [1918,1944,'Riskien jakaminen ja instituutiot','Vahvistivatko omistukseen ja koulutukseen pääsy sekä sosiaalinen turva toisiaan, ja miten laajeneva vastuu rahoitettiin?',[
 ['Toimeentulon turva','koyhainhoitolaki-1922','kansanelakelaki-1937'],['Oma toimeentulopohja','torpparivapautus-1918'],['Osaamisen perusta','oppivelvollisuus-1921','yleisradio-1926'],['Veropohjan rakentaminen','progressiivinen-verotus-1920']]],
 [1945,1969,'Jälleenrakennus ja tuotantokyky','Miten asumisen, turvan ja teollisuuden rakentaminen vahvistivat toisiaan? Mitä voimavaroja siihen tarvittiin?',[
 ['Perheiden turva','lapsilisa-1948','sairausvakuutus-1963'],['Asuminen ja jälleenrakennus','maanhankintalaki-1945','jalleenrakennus'],['Teollisuus ja ammattitaito','sotakorvaukset_teollistuminen','ammattioppilaitoslaki-1958'],['Investointien järjestäminen','aravalaki-1949','valtion-teollisuusyhtiot-ja-aluepolitiikka-1945']]],
 [1970,1989,'Hyvinvointivaltio ja avautuva talous','Miten palvelujen ja osaamisen laajeneminen kytkeytyi työhön ja rahoitukseen, ja mitä uusia riskejä avautuminen toi?',[
 ['Palvelut ja arki','kansanterveyslaki-1972','paivahoitolaki-1973'],['Rakennemuutokseen sopeutuminen','oljy-kriisi-1973','paluumuutto-ruotsista-1970'],['Koulutus ja tuotantorakenne','peruskoulu-1968','keskiasteen-koulutusjarjestelma-1971'],['Rahoituksen uusi toimintatapa','rahoitusmarkkinoiden_vapauttaminen']]],
 [1990,2007,'Lama, palautuminen ja kansainvälistyminen','Palautuivatko tuotanto ja työ yhtä aikaa? Miten oikeudet, omistuksen muutos ja talouden ohjaus vaikuttivat toimintavaraan?',[
 ['Oikeudet ja palvelurakenne','perusoikeusuudistus-1995','elakeuudistukset-2005'],['Lama ja toipuminen','1990-luvun-lama','pankkikriisi'],['Uudet teknologiat ja markkinat','internet-murros','eu-jasenyys-1995'],['Omistus ja finanssipolitiikka','valtionyhtioiden_yhtioittaminen','kehysmenettely']]],
 [2008,2025,'Kasvun ja toimintavaran eriytyminen','Palautuuko tuotanto ilman vastaavaa työllisyyden tai toimeentulon vahvistumista? Kuinka uusi työ ja rahoitus syntyvät?',[
 ['Palvelujen saavutettavuus','hyvinvointialueet-2023','toimeentulotuki-kelaan-2017'],['Kriiseistä palautuminen','finanssikriisi-2008','covid-19'],['Uuden tuotannon rakentaminen','nokia-rakennemuutos','tekoaly-murros'],['Julkinen ja kotitalouksien rahoitus','hyvinvointialueiden-talouskriisi-2023','kotitalouksien-velka-korkoshokki-2022']]],
 [2026,2050,'Mahdolliset tulevaisuudet','Voisivatko ennaltaehkäisy, työn uudelleen organisointi, energia ja osaaminen vahvistaa kaikkia neljää kykyä? Mitkä ehdot voivat estää sen?',[
 ['Ennakoiva terveys ja hoiva','skenaario-t07-terveyden-ennakointi','skenaario-t01-vaeston-ikaantymisen-tasapaino'],['Työ ja toimintakyky','tulevaisuus-2045-tyo-verkostot','skenaario-2050-1-luottamus'],['Osaaminen ja uusi tuotanto','skenaario-t04-elinikainen-oppiminen-jatkuvaksi','skenaario-t03-puurakentamisesta-vientituote'],['Rahoituksen vaihtoehdot','skenaario-2050-2-velkaantunut','skenaario-2050-5-vihrea-vienti']]]
 ].map(([from,to,title,question,cells])=>({id:String(from),from,to,title,question,scenario:from>2025,cells:Object.fromEntries(cells.map(([title,...anchors],i)=>[C.capabilities[i].id,{title,anchors}]))}));
 const extra={
 protect:[{id:'muutos-skanneri:owid.finland.life-expectancy.v20261026',note:'Elinajanodote; ei yksin osoita suojajärjestelmän vaikutusta.'}],
 recover:[{id:'muutos-skanneri:fi.historical20261026.jst.rconsbarro',note:'Reaalikulutus asukasta kohti; ei mittaa palautumisnopeutta tai jakaumaa.'}],
 renew:[{id:'muutos-skanneri:fi.historical20261026.jst.iy',note:'Investointien osuus; ei kerro niiden laadusta.'}],
 fund:[{id:'muutos-skanneri:fi.historical20261026.jst.revenue_gdp',note:'Historialliset julkiset tulot, laskettu JST:stä. Ei saumaton jatko Eurostat-sarjaan.'}]
 };
 const indicators=Object.fromEntries(C.capabilities.map(c=>[c.id,[...extra[c.id],...C.indicators[c.id]]]));
 function validateHistory(history){for(const p of periods)for(const c of C.capabilities)for(const id of p.cells[c.id].anchors){const x=history.get(id);if(!x||!Number.isInteger(x.year_start)||!Number.isInteger(x.year_end)||x.year_start>p.to||x.year_end<p.from||(x.type==='tulevaisuusskenaario')!==p.scenario)throw Error('Ankkuri ei täsmää: '+id)}}
 function build(series,history,records,atlas){
  if(history)validateHistory(history);
  return periods.map(p=>{
   const overview=records===null?null:C.overview(records,atlas,p.from,p.to);
   const cells=C.capabilities.map(c=>{
    const spec=p.cells[c.id],metrics=p.scenario?[]:indicators[c.id].map(i=>{const s=series?.get(i.id);return {...i,series:s||null,window:s?C.seriesWindow(s,p.from,p.to):null}});
    return {...c,theme:spec.title,anchors:spec.anchors.map(id=>({id,item:history?.get(id)||null})),metrics,counts:overview?.counts.find(x=>x.id===c.id)||null};
   });
   const joint=overview?.assessments.flatMap(v=>{const plus=v.effects.filter(x=>x.direction==='strengthen');return plus.length>1?[{assessment:v.record.id,title:v.a.target.title,capabilities:plus.map(x=>x.title),targetState:v.targetState}]:[]})||[];
   return {...p,cells,overview,joint};
  });
 }
 function selected(id){return periods.find(p=>p.id===id)||periods[6]}
 function link(p){return 'tilannekuva.html?alku='+p.from+'&loppu='+p.to}
 return {periods,indicators,validateHistory,build,selected,link};
})();
if(typeof module!=='undefined')module.exports=ATLAS_TIMELINE;
