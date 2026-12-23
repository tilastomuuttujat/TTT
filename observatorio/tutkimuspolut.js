'use strict';
// Tutkimuspolut viittaavat sanaston ja moduulirekisterin pysyviin tunnisteisiin.
const ATLAS_PATHS = [
  {
    "id": "syntyvyys",
    "title": "Syntyvyys ja perheellistyminen",
    "theme": "theme:syntyvyys",
    "question": "Miksi Suomen perheellistyminen on muuttunut, ja missä määrin muutos poikkeaa verrokkimaista?",
    "related": [
      "concept:toimintavara",
      "metric:fertility.tfr",
      "theme:asuminen",
      "theme:tyo"
    ],
    "steps": [
      {
        "id": "vertailu",
        "module": "ttt:pohjoismainen-peili-6-visuaalinen.html",
        "question": "Miten kokonaishedelmällisyys on kehittynyt Suomessa ja verrokkimaissa?",
        "task": "Merkitse vertailujakso, poikkeaman suunta ja mittari. Erota TFR syntyneiden määrästä."
      },
      {
        "id": "murros",
        "module": "muutoksen-kartta:src/routes/skanneri.tsx",
        "question": "Milloin poikkeama voimistui?",
        "task": "Kirjaa mahdolliset murrosvuodet ja puuttuvat havaintojaksot; tarkista näkyykö sama muissa sarjoissa."
      },
      {
        "id": "selitys",
        "module": "muutoksen-kartta:src/routes/selitykset.tsx",
        "question": "Mille vaihtoehtoisille selityksille on näyttöä?",
        "task": "Punnitse toimeentulon, työn, asumisen ja perheellistymisen yhteyttä. Erota korrelaatio syyvaikutuksesta."
      },
      {
        "id": "alue",
        "module": "ttt:alueellinen-eriytyminen.html",
        "question": "Miten väestön ja ikärakenteen muutos jakautuu alueittain?",
        "task": "Tämä on alueellisen väestökehityksen taustatarkastelu, ei suora TFR-vertailu.",
        "theme": "theme:vaesto"
      },
      {
        "id": "naytto",
        "module": "muutoksen-kartta:src/routes/naytto.tsx",
        "question": "Mikä havainto tukee tai haastaa selitystä?",
        "task": "Kirjaa lähde, vaihtoehtoinen selitys ja jäljelle jäävä epävarmuus."
      },
      {
        "id": "tuleva",
        "module": "nordic-data-benchmark:public/plugins/moduli012.js",
        "question": "Miten erilaiset TFR-oletukset vaikuttaisivat ikärakenteeseen?",
        "task": "Kokeile vaihtoehtoisia oletuksia; tulokset ovat skenaarioita, eivät ennustevarmuutta. Valitse kohteen oma laskentajakso."
      }
    ]
  },
  {
    "id": "tyo",
    "title": "Työ, tuottavuus ja toimeentulo",
    "theme": "theme:tyo",
    "question": "Milloin tuotannon, työllisyyden ja toimeentulon kehitys eriytyvät?",
    "related": [
      "concept:tuottavuusoptimointi",
      "concept:uudistava-kyky",
      "metric:employment.rate-20-64",
      "theme:tuotanto"
    ],
    "steps": [
      {
        "id": "vertailu",
        "module": "ttt:pohjoismainen-peili-6-visuaalinen.html",
        "question": "Miten työllisyyden kehitys eroaa Pohjoismaista?",
        "task": "Vertaa samoja ikäryhmiä sekä tarkista sarjojen määritelmät."
      },
      {
        "id": "ansaintakyky",
        "module": "ttt:observatorio/ansaintakyky.html",
        "question": "Kuinka työllisyys muuttuu, kun tarkastellaan työpanosta ja ansaintakykyä?",
        "task": "Vertaa kokoaikatyötä, palkkatasoa ja historiallisia aikasarjoja; erottele mediaanikynnyksen puuttuva aineisto ja ehdollinen laskelma."
      },
      {
        "id": "tuotanto",
        "module": "vivid-data-visions:src/routes/erotus-tuotanto.tsx",
        "question": "Eriytyvätkö tuotannon ja työpanoksen kehityskulut?",
        "task": "Tarkista tuotannon ja tuottavuuden mittarit sekä työn ja tuotannon eri rajaukset."
      },
      {
        "id": "historia",
        "module": "ttt:suomen_rakennemuutosten_atlas.html",
        "question": "Missä vaiheissa työn organisointi muuttui?",
        "task": "Etsi työn, tuotannon ja työnjaon historiallisia ankkureita."
      },
      {
        "id": "alue",
        "module": "ttt:alueellinen-eriytyminen.html",
        "question": "Missä työmarkkinoiden muutos näkyy?",
        "task": "Tarkista aluejaon ja väestörakenteen erot."
      },
      {
        "id": "mekanismi",
        "module": "ttt:murrosverkosto.html",
        "question": "Miten työ, tuotanto ja toimeentulo liittyvät toisiinsa?",
        "task": "Punnitse vaihtoehtoisia mekanismeja; linssi valitaan tarvittaessa kohteessa."
      },
      {
        "id": "tuleva",
        "module": "muutoksen-kartta:src/routes/voimavarat.tsx",
        "question": "Voisiko käyttämätön työpanos muuttua voimavaraksi?",
        "task": "Tarkastele uudistumisen edellytyksiä; erottele ehdotus havaitusta vaikutuksesta."
      }
    ]
  },
  {
    "id": "julkinen",
    "title": "Julkinen talous ja velkaantuminen",
    "theme": "theme:julkinen",
    "question": "Miksi Suomen julkisen talouden kehitys on eriytynyt?",
    "related": [
      "metric:public.debt-gdp",
      "metric:public.central-debt-gdp",
      "concept:rahoittava-kyky"
    ],
    "steps": [
      {
        "id": "vertailu",
        "module": "ttt:pohjoismainen-peili-6-visuaalinen.html",
        "question": "Miten velka ja julkinen talous eroavat verrokkimaista?",
        "task": "Erota valtionvelka koko julkisesta velasta ja tarkista BKT-suhteen määritelmä."
      },
      {
        "id": "diagnostiikka",
        "module": "muutoksen-kartta:src/routes/velan-kuntotesti.tsx",
        "question": "Mikä velan kehityksessä on olennaista?",
        "task": "Erota velan määrä, korkomenot ja talouden koko silloin kun aineisto mahdollistaa sen."
      },
      {
        "id": "historia",
        "module": "muutoksen-kartta:src/routes/polku-lama.tsx",
        "question": "Mitä 1990-luvun lama muutti?",
        "task": "Kirjaa päätösten ja julkisen rahankäytön muutosten ajoitus; älä oleta yhtä syytä."
      },
      {
        "id": "mekanismi",
        "module": "ttt:murrosverkosto.html",
        "question": "Mitkä rakenteet liittyvät rahoituspohjan muutoksiin?",
        "task": "Tarkastele julkisen talouden linssiä. Erota tulkinta dokumentoidusta yhteydestä."
      },
      {
        "id": "naytto",
        "module": "muutoksen-kartta:src/routes/naytto.tsx",
        "question": "Mitä lähteet osoittavat ja mitä eivät?",
        "task": "Etsi vastanäyttöä ja kirjaa määritelmä- sekä ajanjaksorajoitukset."
      },
      {
        "id": "tuleva",
        "module": "nordic-data-benchmark:public/plugins/moduli009.js",
        "question": "Kuinka vaihtoehtoiset rahoitusoletukset näkyvät laskelmassa?",
        "task": "Tulkitse elastisuudet ja viiveet oletuksina; työkalusta ei seuraa velkaennustetta."
      }
    ]
  },
  {
    "id": "asuminen",
    "title": "Asuminen ja elämänmahdollisuudet",
    "theme": "theme:asuminen",
    "question": "Miten asumisen ehdot vaikuttavat kotitalouksien toimintavaraan?",
    "related": [
      "concept:toimintavara",
      "theme:omistus",
      "theme:syntyvyys"
    ],
    "steps": [
      {
        "id": "vertailu",
        "module": "ttt:pohjoismainen-peili-6-visuaalinen.html",
        "question": "Kuinka asumiskustannusrasite eroaa verrokkimaista?",
        "task": "Tarkista mittarin kotitalous- ja tulorajaus. Asumiskustannusrasite ei ole koko asumisen teema."
      },
      {
        "id": "historia",
        "module": "ttt:suomen_rakennemuutosten_atlas.html",
        "question": "Miten maanomistus, asuntorakentaminen ja asutus ovat muuttuneet?",
        "task": "Etsi asumisen ja omistuksen historiallisia ankkureita."
      },
      {
        "id": "kotitalous",
        "module": "muutoksen-kartta:src/routes/kotitalouksien-kuntotesti.tsx",
        "question": "Mikä rajoittaa kotitalouksien liikkumavaraa?",
        "task": "Erota käytettävissä olevat tulot, menot ja varallisuus silloin kun aineisto mahdollistaa sen."
      },
      {
        "id": "mekanismi",
        "module": "nordic-data-benchmark:public/plugins/moduli005.js",
        "question": "Mitä asumisen ja syntyvyyden välisestä yhteydestä voidaan päätellä?",
        "task": "Tarkastele esitettyä ketjua hypoteesina. Etsi vaihtoehtoinen selitys ja tarkista mittarien rajaukset."
      },
      {
        "id": "naytto",
        "module": "hyvinvointivaltion-atlas:src/routes/index.tsx",
        "question": "Mitä havaintoja toimintavaraan liittyy?",
        "task": "Etsi asiaankuuluva käsite ja siihen liittyvät havainnot; yhteinen teema ei siirry automaattisesti."
      }
    ]
  },
  {
    "id": "vaesto",
    "title": "Väestö ja alueellinen eriytyminen",
    "theme": "theme:vaesto",
    "question": "Miten väestön, työpaikkojen ja aluerakenteen muutokset kytkeytyvät?",
    "related": [
      "theme:muuttoliike",
      "theme:kaupungistuminen",
      "metric:population.dependency"
    ],
    "steps": [
      {
        "id": "historia",
        "module": "muutoksen-kartta:src/routes/polku-kaupungistuminen.tsx",
        "question": "Miten kaupungistumisen pitkä kehitys alkoi?",
        "task": "Etsi muuttopaineet ja alueiden elinkeinorakenteen muutokset."
      },
      {
        "id": "alue",
        "module": "ttt:alueellinen-eriytyminen.html",
        "question": "Missä väestön ja ikärakenteen erot kasvavat?",
        "task": "Vertaile maakuntia samalla aluejaolla ja havaintojaksolla."
      },
      {
        "id": "vertailu",
        "module": "ttt:pohjoismainen-peili-6-visuaalinen.html",
        "question": "Onko väestökehitys poikkeuksellista Pohjoismaissa?",
        "task": "Erota väestön määrä, ikärakenne, muuttoliike ja syntyvyys."
      },
      {
        "id": "mekanismi",
        "module": "muutoksen-kartta:src/routes/varaa-lahtea.tsx",
        "question": "Kenellä on mahdollisuus muuttaa työn perässä?",
        "task": "Etsi liikkuvuuden edellytyksiä, ei vain toteutuneita muuttoja."
      },
      {
        "id": "tuleva",
        "module": "nordic-data-benchmark:public/plugins/moduli012.js",
        "question": "Miten vaihtoehtoiset demografiset oletukset muuttaisivat huoltosuhdetta?",
        "task": "Tarkastele skenaarioita; ne eivät sellaisenaan osoita maakuntien tulevaa kehitystä."
      }
    ]
  },
  {
    "id": "hyvinvointi",
    "title": "Hyvinvointi, hoiva ja toimintavara",
    "theme": "theme:hyvinvointi",
    "question": "Vahvistavatko yhteiskunnan ratkaisut ihmisten todellisia toimintamahdollisuuksia?",
    "related": [
      "concept:toimintavara",
      "concept:suojaava-kyky",
      "concept:palauttava-kyky",
      "concept:vastavuoroisuus"
    ],
    "steps": [
      {
        "id": "vertailu",
        "module": "nordic-data-benchmark:public/plugins/moduli018.js",
        "question": "Miten hyvinvointijärjestelmien panokset ja tulokset eroavat?",
        "task": "Erota resurssit, käyttö, saavutettavuus ja tulokset toisistaan."
      },
      {
        "id": "alue",
        "module": "nordic-data-benchmark:public/plugins/moduli011.js",
        "question": "Missä hyvinvoinnin erot näkyvät?",
        "task": "Varmista valitun maakuntamittarin määritelmä ja ajanjakso."
      },
      {
        "id": "mekanismi",
        "module": "ttt:murrosverkosto.html",
        "question": "Miten toimintakyky, palvelut ja muut rakenteet kytkeytyvät?",
        "task": "Tarkastele palvelulinssiä, etsi vaihtoehtoisia mekanismeja ja viiveitä."
      },
      {
        "id": "naytto",
        "module": "hyvinvointivaltion-atlas:src/routes/index.tsx",
        "question": "Mihin käsitteisiin ja havaintoihin tulkinta perustuu?",
        "task": "Erota havainto, työmääritys ja yhteiskunnallinen päätelmä."
      },
      {
        "id": "tuleva",
        "module": "ttt:hyvinvointisimulaattori.html",
        "question": "Millaisia vaihtoehtoisia vaikutuksia voidaan tutkia?",
        "task": "Kokeile oletuksia ja kirjaa, mikä mallissa ei vastaa todellista palvelujärjestelmää."
      }
    ]
  }
];
const ATLAS_PATH_STATE = (() => {
 const byId=id=>ATLAS_PATHS.find(p=>p.id===id);
 const theme=p=>p.theme.slice(6);
 const recommend=t=>ATLAS_PATHS.find(p=>theme(p)===t)||ATLAS_PATHS.find(p=>p.related.includes('theme:'+t));
 const signature=c=>{const n=ATLAS_CONTEXT.normalize(c);return [n.theme,n.from,n.to,n.region,n.peers].join('|')};
 function read(search){
  const q=new URLSearchParams(search);const incoming=ATLAS_CONTEXT.read(search);
  const path=byId(q.get('polku'))||recommend(incoming.theme)||ATLAS_PATHS[0];
  const context=ATLAS_CONTEXT.normalize({...incoming,theme:theme(path)});
  const same=q.get('polkukonteksti')===signature(context)&&q.get('polku')===path.id;
  const step=same&&path.steps.some(s=>s.id===q.get('askel'))?q.get('askel'):path.steps[0].id;
  const done=same?[...new Set((q.get('valmis')||'').split(',').filter(id=>path.steps.some(s=>s.id===id)))]:[];
  return {path,context,step,done};
 }
 function write(search,state){
  const q=new URLSearchParams(ATLAS_CONTEXT.write(search,state.context));
  q.set('polku',state.path.id);q.set('askel',state.step);
  q.set('polkukonteksti',signature(state.context));
  const done=state.path.steps.filter(s=>state.done.includes(s.id)).map(s=>s.id);
  if(done.length)q.set('valmis',done.join(','));else q.delete('valmis');
  return '?'+q.toString();
 }
 function choose(state,id){
  const path=byId(id);if(!path||state.path.id===id)return state;
  return {path,context:ATLAS_CONTEXT.normalize({...state.context,theme:theme(path)}),step:path.steps[0].id,done:[]};
 }
 function stepContext(state,step){return ATLAS_CONTEXT.normalize({...state.context,theme:step.theme?step.theme.slice(6):state.context.theme})}
 function startLink(search,c){
  const q=new URLSearchParams(ATLAS_CONTEXT.write(search,c));
  const previous=byId(q.get('polku'));const path=(previous&&theme(previous)===c.theme)?previous:recommend(c.theme);
  if(!path){for(const k of ['polku','askel','valmis','polkukonteksti'])q.delete(k);return {href:'polut.html?'+q,title:'Selaa temaattisia tutkimuspolkuja'}}
  if(path!==previous){for(const k of ['askel','valmis','polkukonteksti'])q.delete(k);}
  q.set('polku',path.id);return {href:'polut.html?'+q,title:(path===previous?'Jatka: ':'Tutkimuspolku: ')+path.title};
 }
 return {byId,recommend,theme,signature,read,write,choose,stepContext,startLink};
})();
