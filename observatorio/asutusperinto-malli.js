'use strict';
// Historialliset tosiasiat, kuvaileva vertailu ja laskuesimerkki pidetään erillään.
const ATLAS_SETTLEMENT=(()=>{
 const sources={
  archive:{title:'Kansallisarkisto – Asutustoiminta itsenäisyyden ajalla',url:'https://portti.kansallisarkisto.fi/arkistojen-portti/asutustoiminta-itsenaisyyden-ajalla'},
  sweden:{title:'Ruotsin maatalouspoliittinen esitys 1947:75',url:'https://lagen.nu/prop/1947%3A75'},
  sweden2:{title:'Ruotsin selvitys historiallisista vuokratiloista (Ds 2003:11)',url:'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/departementsserien/historiska-arrenden-en-kartlaggning_grb411/html/'},
  denmark:{title:'Lex – Jordlove ja pientilapolitiikka',url:'https://lex.dk/jordlove'},
  norway:{title:'Nasjonalt senter for Husmannsvesenet – Historia',url:'https://husmannsplass.no/en/history/the-history/?hpl_lang=nb-NO'},
  rebuilding:{title:'Norsk Folkemuseum – Finnmarkin jälleenrakentaminen',url:'https://norskfolkemuseum.no/en/reconstruction-houses-from-finnmark'},
  refugees:{title:'Aarhusin yliopisto – Tanska vuoden 1945 jälkeen',url:'https://cas.au.dk/en/danish-history/modules/module-8-the-post-war-era-1945-1973/1-the-danish-realm-and-its-population-after-1945'},
  research:{title:'Sarvimäki, Uusitalo & Jäntti (2022), JEEA – forced migrations',url:'https://doi.org/10.1093/jeea/jvac037'},
  density:{title:'Nordicom 2025, taulukot 3.1–3.2 (Nordic Statistics 2024)',url:'https://www.nordicom.gu.se/digi-pub/nordic-news-media-landscapes-2025/3-the-nordic-populations.html'},
  grid:{title:'Nordregio 2024 – 1 km² ruutuluokitus, kuviot 15–20',url:'https://pub.nordregio.org/r-2024-9-towards-a-grid-based-nordic-territorial-typology/examining-territorial-and-settlement-patterns-and-population-change-dynamics-across-the-urban-rural-continuum.html'},
  map:{title:'Nordregio – interaktiivinen 1 km² väestökartta (2022, Islanti 2017)',url:'https://nordregio.org/maps/a-3d-population-map-for-the-holiday-season/'},
  urban:{title:'Tønnessen (2025), kuvio 1: YK:n WUP 2018 -vertailu',url:'https://doi.org/10.1177/0282423X251374214'},
  oecd:{title:'OECD (2025) – Shrinking smartly and sustainably in Finland',url:'https://www.oecd.org/content/dam/oecd/en/publications/reports/2025/10/shrinking-smartly-and-sustainably-in-finland_1daadabd/4fb53cc8-en.pdf'},
  statfin:{title:'Tilastokeskus – väestörakenne ja muuttoliike',url:'https://stat.fi/tilasto/vaerak'},
 };
 const periods=[
 {id:'p0',from:1850,to:1917,title:'Maanomistus ja toimeentulo',fact:'Tilattoman väestön ja vuokraviljelijöiden asema nousi asutuspolitiikan kohteeksi.',benefit:'Mahdollisuus omaan toimeentuloon ja asuntoon.',legacy:'Maan, työn ja asuinpaikan sidokset.',question:'Miten omistus, elinkeinot ja asutuksen sijainti olivat yhteydessä ennen uudistuksia?',refs:['archive']},
 {id:'p1',from:1918,to:1939,title:'Torpparivapautus ja Lex Kallio',fact:'1918 lunastusoikeus vuokraviljelijöille; 1922 maanhankinnan tuki tilattomille.',benefit:'Omistusoikeus, kotitalouksien päätösvalta ja yhteiskunnan eheys.',legacy:'Pientilojen rakenne ja asutuksen pysyvyys.',question:'Mikä osa myöhemmästä asutuksesta oli olemassa jo ennen uudistuksia?',refs:['archive','sweden2','denmark','norway']},
 {id:'p2',from:1940,to:1955,title:'Siirtoväki ja jälleenrakennus',fact:'1945 maanhankintalaki; noin 11 % väestöstä uudelleenasutettiin luovutetuilta alueilta. Ruotsissa 1947 painotettiin tilarakenteen rationalisointia.',benefit:'Asunnot, toimeentulon jatkuvuus ja yhteisöjen säilyminen.',legacy:'Asunnot, maatilat ja uudet paikalliset yhteydet. Ruotsin ja Suomen tavoitteet eivät olleet identtiset.',question:'Vertaa sijoitusalueita aiempaan asutukseen, maaperään ja elinkeinorakenteeseen.',refs:['archive','research','sweden','rebuilding','refugees']},
 {id:'p3',from:1956,to:1989,title:'Kaupungistuminen ja palveluverkko',fact:'Kaupungistuminen eteni; alueiden työ- ja palvelurakenne muuttui.',benefit:'Palvelujen saavutettavuus, koulutus ja teollisen työn mahdollisuudet.',legacy:'Rakennettu infrastruktuuri ja palveluverkko jäävät osin paikoilleen muuttoliikkeestä huolimatta.',question:'Milloin väestö, työpaikat, palvelupisteet ja verkostojen pituus erkaantuivat?',refs:['urban','archive']},
 {id:'p4',from:1990,to:2007,title:'Tuotannon ja asutuksen eriytyminen',fact:'Kaupungistuminen jatkui. Paikallinen työpaikka- ja väestökehitys eivät välttämättä kulje käsi kädessä.',benefit:'Tuotannon ja työmarkkinoiden uudistumisen mahdollisuudet.',legacy:'Mahdollinen vajaakäyttö ja muuttotappio; mekanismia ei ole eristetty.',question:'Vertaa saman lähtötiheyden ja toimialarakenteen alueita.',refs:['urban']},
 {id:'p5',from:2008,to:2025,title:'Supistuva väestöpohja ja ylläpito',fact:'Nordregion 2008–2022 ruutuvertailu näyttää väestökatoa laajoilla suomalaisilla alueilla. OECD kuvaa supistumisen palvelu- ja veropohjapaineita.',benefit:'Olemassa olevat asunnot, yhteisöt, huoltovarmuus ja tuotannolliset voimavarat.',legacy:'Mahdollinen kasvava asukaskohtainen kustannus, henkilöstön ja palvelujen saavutettavuus.',question:'Mitkä kustannukset johtuvat tiheydestä, ikärakenteesta, maastosta tai verkoston vajaakäytöstä?',refs:['grid','density','oecd']},
 {id:'p6',from:2026,to:2050,title:'Sopeutuminen ja uudistuminen',fact:'Skenaario – ei toteutuneita havaintoja.',benefit:'Palvelujen, liikenteen ja olemassa olevan kapasiteetin yhteiskäyttö.',legacy:'Valinnat voivat vahvistaa tai heikentää paikallista toimintavaraa.',question:'Saadaanko sama apu järjestettyä vähemmällä työllä vai siirtyykö kustannus asukkaille?',refs:['oecd'],future:true}
 ];
 // Luvut ovat julkaistuja pyöristettyjä poikkileikkauksia, eivät sama aikasarja.
 const nordic=[
 {id:'fi',name:'Suomi',density:18,rural:26,older:23,sparse:37,urban:[43,63,79,85],policy:'1918 torpparivapautus, 1922 Lex Kallio, 1945 pysyvä uudelleenasutus.',refs:['archive','research']},
 {id:'se',name:'Ruotsi',density:25,rural:27,older:21,sparse:null,urban:[66,80,83,88],policy:'1918 ehdollinen lunastus; 1947 tilojen rationalisointi ja toimeentulon vahvistaminen.',refs:['sweden2','sweden']},
 {id:'dk',name:'Tanska',density:139,rural:33,older:21,sparse:1,urban:[68,79,85,88],policy:'1899 ja 1919 pientilalait; 1945–1949 saksalaisten pakolaisten tilapäinen vastaanotto.',refs:['denmark','refugees']},
 {id:'no',name:'Norja',density:15,rural:27,older:19,sparse:39,urban:[50,66,72,83],policy:'1915 pientilalainat, 1928 ehdollisia lunastuksia; Finnmarkin jälleenrakentaminen ja paluu.',refs:['norway','rebuilding']},
 {id:'is',name:'Islanti',density:4,rural:19,older:16,sparse:79,urban:[73,85,91,94],policy:'Mukana kuvailevassa maantieteellisessä vertailussa; vastaavaa maareformia ei tässä otoksessa arvioitu.',refs:[]}
 ];
 const years=[1950,1970,1990,2020],metricInfo={
  density:{title:'Väestötiheys',unit:'asukasta/km²',year:'2024',ref:'density',note:'Maan keskiarvo; ei kuvaa asuttujen ruutujen osuutta.'},
  rural:{title:'Maaseudulla asuvien osuus',unit:'%',year:'2024',ref:'density',note:'Nordicom/Nordic Statistics -luokitus. Ei sama käsite kuin YK:n kaupungistumisaste.'},
  older:{title:'65 vuotta täyttäneiden osuus',unit:'%',year:'2024',ref:'density',note:'Ikärakenne on tärkeä vaihtoehtoinen selittäjä.'},
  sparse:{title:'Harvaan asutuiksi luokiteltujen ruutujen osuus',unit:'%',year:'2022 (Islanti 2017)',ref:'grid',note:'Nordregion ruutuluokitus, ei asukkaiden osuus. Suomen luku sisältää Ahvenanmaan. Ruotsin tarkkaa arvoa ei ole poimittu.'}
 };
 const seriesDefs=[
 {id:'muutos-skanneri:owid.finland.population-density.v20261026',label:'Väestötiheys',unit:'asukasta/km²'},
 {id:'muutos-skanneri:owid.finland.population.v20261026',label:'Väkiluku',unit:'henkilöä'},
 {id:'muutos-skanneri:owid.finland.urbanization-last-500-years.v20261026',label:'Kaupunkiväestön osuus (HYDE)',unit:'%'},
 {id:'muutos-skanneri:owid.finland.land-use-over-the-long-term.cropland.v20261026',label:'Viljelysmaan pinta-ala (HYDE)',unit:'ha'},
 {id:'muutos-skanneri:fi.statfin15ai.a.e1.e7490562ef',label:'Maa-, metsä- ja kalatalouden työlliset',unit:'1000 henkilöä'},
 {id:'ttt-turso:statfin.muutl11a4.age25_29',label:'Maakuntien välinen muutto 25–29-vuotiaat',unit:'muuttoa'}
 ];
 const hypotheses=[
 {title:'Asutus → palveluverkosto → ylläpito',gain:'Saavutettavuus, alueellinen toimintakyky.',risk:'Kiinteä ylläpito jakautuu pienemmälle väestölle.',test:'Vertaile palvelupisteitä, verkostokilometrejä, käyttäjiä ja kustannuksia saman ikärakenteen alueilla.',missing:'Historialliset ruudut, verkostojen sijainti ja ylläpitomenot.'},
 {title:'Pitkät etäisyydet → työaika → kustannus',gain:'Mahdollisuus asua tutussa ympäristössä.',risk:'Matka-aika ja siirtymät; kustannuksia voi siirtyä läheisille.',test:'Vertaa toteutuneita reittejä, käyntejä, hoivan tarvetta ja työnjakoa; vakioi palvelun laatu.',missing:'Todelliset reittikilometrit, käyntiajat, henkilöstökulut ja epävirallinen apu.'},
 {title:'Työpaikkojen muutos → muuttoliike → veropohja',gain:'Työn ja osaamisen parempi kohtaanto.',risk:'Vajaakäyttö ja veropohjan heikkeneminen lähdealueilla.',test:'Saman lähtörakenteen alueiden pitkittäisvertailu, ennen/jälkeen ja kohortit; erota maantieteen ja toimialojen vaikutus.',missing:'Alueelliset työpaikat, ikäryhmät, verotulot, kiinteistöt ja siirtojen saanti.'},
 {title:'Omistus ja asuttaminen → toimintavara',gain:'Asunto, toimeentulo ja oma päätösvalta.',risk:'Maa tai asunto ei välttämättä ole likvidi työpaikkojen siirtyessä.',test:'Vertaile sijoitettuja, muita kotitalouksia ja alueita; kotitalouskohtaiset tulokset eivät yksin kuvaa julkisia kustannuksia.',missing:'Tilakohtaiset lunastukset, kotitalouksien omaisuus ja pitkät aluesarjat.'}
 ];
 const gaps=[
 ['Asutut 1 km² ruudut ja väestön 90 % peittoala','Yhteinen tasavälinen ruutuaineisto, sama maan rajaus ja vuosi','Nordregio / kansalliset tilastovirastot'],
 ['Tie- ja vesiverkon pituus asukasta kohden','Verkon omistaja, pituus, palvelualue ja kunnossapito','Väylävirasto / verrokkien virastot'],
 ['Palvelupisteet, matka-aika, käyttöaste','Sama palveluluokka, tarve ja saavutettavuus','THL / Nordregio / verrokkien rekisterit'],
 ['Vajaakäyttöinen asunto- ja palvelukanta','Asuttu vs tyhjä, käyttökelpoisuus, rakennusikä','Tilastokeskus / verrokkien rekisterit'],
 ['Menot, veropohja ja väestö ikäryhmittäin','Kiinteä/ muuttuva meno, rahoitussiirrot, ostovoima ja kustannusvastuu','Eurostat / kansalliset tilastovirastot'],
 ['Asutustoiminnan intensiteetti alueittain','Lunastukset, uudet tilat, siirtoväen sijoitus ja tapahtumavuosi','Kansallisarkisto / verrokkien arkistot']
 ];
 const limits='Tämä on tutkimuskehys, ei arvio asutushistorian aiheuttamasta euromääräisestä kustannuksesta Suomessa. Maa- ja ruututilastot ovat eri määritelmiä. Historialliset valtakunnalliset sarjat ovat taustaa, eivät paikallinen kausaalinen vertailu. Laskuesimerkin lähtöarvot ovat muokattavia oletuksia; palvelun tarve, laatu, kotitalouksien työ, huoltovarmuus ja muut hyödyt on arvioitava erikseen.';
 const defaults={visits:100000,kmA:12,kmB:5,speed:45,hour:35,vehicle:0.45,users:10000,fixed:1000000,decline:20};
 const fields={visits:[0,1e8],kmA:[0,1000],kmB:[0,1000],speed:[1,150],hour:[0,500],vehicle:[0,10],users:[1,1e8],fixed:[0,1e10],decline:[-100,99]};
 function normalize(raw={}){const context=ATLAS_CONTEXT.normalize(raw.context||{from:1850,to:2050,theme:'asuminen'});const period=periods.some(p=>p.id===raw.period)?raw.period:'p2';const metric=Object.hasOwn(metricInfo,raw.metric)?raw.metric:'density';const selected=Array.isArray(raw.selected)?nordic.filter(c=>raw.selected.includes(c.id)).map(c=>c.id):nordic.map(c=>c.id);const params={};for(const [k,[lo,hi]] of Object.entries(fields)){const v=raw.params?.[k];const n=typeof v==='number'||typeof v==='string'&&v.trim()!==''?Number(v):NaN;params[k]=Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):defaults[k]}return {context:{...context,theme:'asuminen',region:'',peers:''},period,metric,selected,params,origin:ATLAS_DIRECTIONS.some(d=>d.id===raw.origin)?raw.origin:''}}
 function read(search){const q=new URLSearchParams(search);return normalize({context:q.has('alku')||q.has('loppu')?ATLAS_CONTEXT.read(search):{from:1850,to:2050},period:q.get('jakso'),metric:q.get('mittari'),selected:q.has('maat')?q.get('maat').split(','):undefined,params:Object.fromEntries(Object.keys(fields).filter(k=>q.has(k)).map(k=>[k,q.get(k)])),origin:q.get('suunta')})}
 function write(raw){const s=normalize(raw),q=new URLSearchParams(ATLAS_CONTEXT.write('',s.context));q.set('jakso',s.period);q.set('mittari',s.metric);q.set('maat',s.selected.join(','));if(s.origin)q.set('suunta',s.origin);for(const [k,v] of Object.entries(s.params))q.set(k,String(v));return '?'+q}
 function calculate(raw){const p=normalize({params:raw}).params;const travel=km=>({km:km*p.visits,hours:km*p.visits/p.speed,vehicle:km*p.visits*p.vehicle,time:km*p.visits/p.speed*p.hour,total:km*p.visits*(p.vehicle+p.hour/p.speed)});const a=travel(p.kmA),b=travel(p.kmB);const nextUsers=p.users*(1-p.decline/100);return {a,b,delta:Object.fromEntries(Object.keys(a).map(k=>[k,a[k]-b[k]])),fixed:{users:p.users,nextUsers,perBefore:p.fixed/p.users,perAfter:p.fixed/nextUsers,total:p.fixed,delta:p.fixed/nextUsers-p.fixed/p.users}}}
 function series(raw,source){const s=normalize(raw),from=s.context.from,to=Math.min(2025,s.context.to);return seriesDefs.map(d=>{const r=source?.by.get(d.id),points=[];if(r)for(let y=Math.max(from,r.start);y<=Math.min(to,r.start+r.values.length-1);y++){const v=r.values[y-r.start];if(Number.isFinite(v))points.push({year:y,value:v})}const provenance=r&&source.sourceMap.get(r.source);return {...d,points,slots:Math.max(0,to-from+1),dataClass:r?.dataClass||'',basis:r?.yearBasis||'',coverage:r?.coverage||null,commit:r?.commit||'',sourceUrl:provenance?'https://github.com/tilastomuuttujat/'+provenance.repo+'/blob/'+provenance.commit+'/'+provenance.path:''}})}
 function build(raw,source){const s=normalize(raw);return {state:s,period:periods.find(p=>p.id===s.period),countries:nordic.filter(c=>s.selected.includes(c.id)),comparison:metricInfo[s.metric],series:series(s,source),scenario:calculate(s.params),hypotheses,gaps,limits}}
 return {sources,periods,nordic,years,metricInfo,seriesDefs,hypotheses,gaps,defaults,fields,limits,normalize,read,write,calculate,series,build};
})();
