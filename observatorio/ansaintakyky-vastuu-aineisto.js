'use strict';
const ATLAS_EARNINGS_RESPONSIBILITY_DATA={
 updated:'2026-12-24',
 sources:{
  poor:['Kansallisarkisto: vaivaishoito','https://portti.kansallisarkisto.fi/arkistojen-portti/vaivaishoito'],
  autonomy:['Kansallisarkisto: autonomian ajan viranomaiset','https://portti.kansallisarkisto.fi/arkistojen-portti/autonomian-ajan-viranomaiset'],
  poor1852:['Tampereen yliopisto: työ ja köyhyysturva 1852–2022','https://projects.tuni.fi/koyhyyskansalaisuus/news/tyonteko-ja-pohjimmainen-koyhyysturva-suomessa/'],
  tenant:['Finlex: laki vuokra-alueiden lunastamisesta 135-001/1918','https://www.finlex.fi/fi/lainsaadanto/1918/135-001'],
  land:['Kansallisarkisto: maanhankintalain toimeenpano','https://portti.kansallisarkisto.fi/arkistojen-portti/maanhankintalain-toimeenpano'],
  landLoan:['HE 148/2006: maanhankintalain menettely ja lainat','https://www.finlex.fi/fi/hallituksen-esitykset/2006/148'],
  kela:['Kelan historia','https://www.kela.fi/historia'],
  pensions:['ETK: TEL-LEL 1962','https://www.etk.fi/suomen-elakejarjestelma/elakeuudistukset/aiemmat-uudistukset/tel-lel-jarjestelma-1962/'],
  pensionFunds:['ETK: työeläkeaikasarjat 1962–2025','https://www.etk.fi/tutkimus-tilastot-ja-ennusteet/tilastot/tyoelakkeiden-rahoitus/tyoelakeaikasarjat-vuodesta-1962/'],
  health1972:['Finlex: Kansanterveyslaki 66/1972','https://www.finlex.fi/fi/lainsaadanto/saadoskokoelma/1972/66'],
  carers:['Finlex: laki omaishoidon tuesta 937/2005','https://www.finlex.fi/fi/lainsaadanto/saadoskokoelma/2005/937'],
  kela2017:['Kela 2021: toimeentulotukiuudistuksen arviointi','https://www.kela.fi/ajankohtaista/toimeentulotukiuudistus-osoitti-heikoimmassa-asemassa-olevien-palveluiden-tarkeyden'],
  kela2024:['Kela 2024: toimeentulotuen hakeminen ja kesto Helsingissä','https://www.kela.fi/ajankohtaista/tutkimus-perustoimeentulotuen-siirto-kelaan-lisasi-hakijoiden-ja-saajien-maaraa-helsingissa-mutta-tuen-kesto-lyheni'],
  soteBudget:['VM: vuoden 2023 talousarvioesitys, luku 9.1','https://budjetti.vm.fi/sisalto.jsp?lang=fi&maindoc=%2F2023%2Ftae%2FhallituksenEsitys%2FhallituksenEsitys.xml&opennode=0%3A1%3A3%3A79%3A81%3A&year=2023'],
  jobs2025:['Kela 2025: työttömyystukien rahoitusmuutos','https://www.kela.fi/ajankohtaista/kela-laskuttaa-kuntia-nykyaan-kaikista-kolmesta-tyottomyystuesta-varmista-etta-maksat-laskut-oikeille-tileille'],
  jobsCosts:['Kela 2026: vuoden 2025 työttömyysturvamenot','https://www.kela.fi/tietotarjotin/1459530-ansioturvan-menot-pienenivat-ja-tyottoman-perusturvan-menot-kasvoivat-vuonna-2025'],
  jobsBill:['Kela 2025: kuntien laskutuksen viive','https://www.kela.fi/ajankohtaista/kuntien-rahoitusvastuu-tyottomyystuissa-nakyy-loppuvuoden-laskuissa-lokakuun-ja-marraskuun-laskut-ovat-poikkeuksellisen-suuria'],
  household:['Tilastokeskus 3.12.2024: kotitaloustuotanto 2022','https://stat.fi/fi/julkaisu/cln35ifq4air10cuthq58ehjx'],
  healthFinancing:['Eurostat: SHA 2011 rahoitusjärjestelmät','https://ec.europa.eu/eurostat/databrowser/view/hlth_sha11_hf/default/table?lang=en'],
  sector:['Eurostat: sektoritilien ei-rahoitustilit','https://ec.europa.eu/eurostat/databrowser/view/nasa_10_nf_tr/default/table?lang=en'],
  nta:['National Transfer Accounts, elinkaaritilit','https://ntaccounts.org/web/nta/show/Interactive%20Data%20Explorer'],
  enta:['European National Transfer Accounts v2.0.0 (2026), rajoitettu aineisto','https://zenodo.org/records/22550976'],
  ntaFin:['NTA: Suomen ikäprofiili 2004','https://ntaccounts.org/web/nta/show/Abstract%20WP10-03']
 },
 events:[
  {year:1852,theme:'care',name:'Vaivaishoitoasetus',from:'Kotitalous ja paikallisyhteisö',to:'Seurakunta / järjestäytynyt paikallinen vaivaishoito',type:'responsibility',effect:'Paikallinen avunanto säädeltiin ja avunsaajia luokiteltiin työkyvyn mukaan.',limit:'Ei universaali sosiaaliturva; omatoimisuus, holhous ja perhevastuu säilyivät.',source:'poor1852'},
  {year:1865,theme:'care',name:'Kunnallishallinnon eriytyminen',from:'Seurakunnat',to:'Kunnat (kaupungeissa 1873)',type:'responsibility',effect:'Köyhäinhoidon järjestämisen institutionaalinen vastuu siirtyi kunnille.',limit:'Ei todennettu menojen määrän väheneminen.',source:'autonomy'},
  {year:1879,theme:'care',name:'Vaivaishoitoasetuksen muutos',from:'Paikallinen avunanto',to:'Kunnat, työkykyiset hakijat',type:'responsibility',effect:'Työkyvyttömien avustaminen velvoittavaa; työkykyisten apu harkinnanvaraista.',limit:'Tiukentunut oikeus ei osoita avuntarpeen vähenemistä.',source:'poor1852'},
  {year:1918,theme:'assets',name:'Vuokra-alueiden lunastus',from:'Maanomistaja',to:'Lunastava vuokraaja',type:'asset',effect:'Lunastus avasi väylän itsenäiseen omistukseen; aiempi vuokrasuhde muuttui.',limit:'Omaisuusjärjestely, ei euromääräinen nettosäästö tai kaikkien tilojen velkarasite.',source:'tenant'},
  {year:1923,theme:'care',name:'Köyhäinhoitolaki (1922)',from:'Paikallinen hajautunut apu',to:'Kunnat, valtion valvonta',type:'responsibility',effect:'Kunnille huoltovelvollisuus ja köyhäinhoitolautakunta.',limit:'Järjestöt täydensivät virallista toimintaa; ei kattavaa historiallista työaikatilastoa.',source:'poor'},
  {year:1937,theme:'income',name:'Kansaneläkelaki ja Kela',from:'Kotitalouksien oma turva / paikallinen köyhäinhoito',to:'Valtakunnallinen eläkevakuutus',type:'finance',effect:'Riskiä jaettiin eläkevakuutuksen kautta; Kela perustettiin vuonna 1937.',limit:'Ensimmäiset eläkkeet maksettiin myöhemmin; ei oleteta koko toimeentulon siirtyneen.',source:'kela'},
  {year:1945,theme:'assets',name:'Maanhankintalaki',from:'Valtio ja maanluovuttajat',to:'Siirtoväki ja muut oikeutetut',type:'asset',effect:'Asutustiloja, hallintasopimuksia ja mahdollisuus valtion lainaan.',limit:'Yhteiskunnallisen hyödyn (omistus ja toimeentulo) sekä verkon myöhempien kustannusten nettonykyarvo avoin.',source:'land',extra:'landLoan'},
  {year:1962,theme:'income',name:'Työeläkelait TEL ja LEL',from:'Työntekijän oma varautuminen, aikaisempi perusturva',to:'Työeläkevakuutus, työnantajat ja vakuutus',type:'finance',effect:'Ansioperusteista vanhuuden toimeentuloturvaa laajennettiin.',limit:'Eläkejärjestelmässä rahoitus jakautuu maksuihin ja rahastointiin; nykyiset sektorit eivät vastaa 1962 luokitusta.',source:'pensions'},
  {year:1972,theme:'care',name:'Kansanterveyslaki',from:'Hajautetut terveyspalvelut',to:'Kunnallinen kansanterveystyö',type:'responsibility',effect:'Yhteinen lakisääteinen perusterveydenhuollon järjestämisrakenne.',limit:'Palveluverkko ja palvelutarve muuttuvat eri tahtiin.',source:'health1972'},
  {year:2006,theme:'care',name:'Omaishoidon tukilaki (2005)',from:'Läheisten hoivatyö',to:'Julkinen tuki ja läheinen hoitajana',type:'work',effect:'Omaishoitajan palkkiosta, vapaista ja hoidon järjestämisestä säädettiin.',limit:'Palkkio ei ole kokonaisarvo kaikesta hoivatyöstä; hoivatyö ei siirtynyt kokonaan julkiseksi.',source:'carers'},
  {year:2017,theme:'income',name:'Perustoimeentulotuki Kelaan',from:'Kunnan sosiaalitoimi',to:'Kela; muut tukimuodot silloisille kunnille',type:'responsibility',effect:'Yhdenmukaisempi käsittely; tutkimuksessa Helsingissä useampi oikeutettu haki ja sai tukea, mutta kesto lyheni.',limit:'Helsingin tutkimustulos ei ole koko Suomen kustannusvaikutus. Täydentävä ja ehkäisevä tuki sittemmin hyvinvointialueille.',source:'kela2024',extra:'kela2017'},
  {year:2023,theme:'care',name:'Sote ja pelastus hyvinvointialueille',from:'Kunnat ja kuntayhtymät',to:'Hyvinvointialueet / Helsinki; pääosin valtion rahoitus',type:'responsibility',effect:'Budjettiesityksen siirtyviksi nettokustannuksiksi arvioitiin 21,2 mrd. € (2022 tasossa); verotulojen siirto 13,93 mrd. €.',limit:'Arvio rahoitus- ja tehtäväsiirrosta, ei toteutunut säästö. Helsinki ja HUS huomioitava rajauksissa.',source:'soteBudget'},
  {year:2025,theme:'income',name:'TE-uudistus ja työttömyystukien rahoitus',from:'Valtio / työttömyysturvan aiempi rahoitus',to:'Kunnat (laajentunut palvelu- ja osarahoitusvastuu)',type:'finance',effect:'Kuntien osarahoitus laajeni työmarkkinatuen ohella perus- ja ansiopäivärahaan.',limit:'Vuoden 2025 laskutuksessa viivettä; kustannussiirto ei ole sama kuin työttömyyden muuttuminen.',source:'jobs2025',extra:'jobsBill'}
 ],
 anchors:[
  {label:'Sote: siirtyvät nettokustannukset, arvio',year:2023,value:21200,unit:'milj. € vuoden 2022 tasossa',source:'soteBudget',type:'ennakkoarvio'},
  {label:'Sote: kuntien verotulojen siirto, arvio',year:2023,value:13930,unit:'milj. € vuoden 2022 tasossa',source:'soteBudget',type:'ennakkoarvio'},
  {label:'Työttömyysturvaa maksettu yhteensä',year:2025,value:3919,unit:'milj. €',source:'jobsCosts',type:'havainto'},
  {label:'Työeläkemaksutulo',year:2025,value:33571,unit:'milj. €',source:'pensionFunds',type:'havainto'},
  {label:'Maksetut työeläkkeet',year:2025,value:37326.8,unit:'milj. €',source:'pensionFunds',type:'havainto'},
  {label:'Työeläkevarat vuoden lopussa',year:2025,value:290108.2,unit:'milj. € (varanto)',source:'pensionFunds',type:'havainto'}
 ]
};
