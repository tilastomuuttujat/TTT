'use strict';
// Lukittu viranomaisotos, poimittu 23.12.2026. Ei henkilöaineistoa.
const ATLAS_EARNINGS_TAX_DATA=(()=>{
 const vero=y=>'https://www.vero.fi/tietoa-verohallinnosta/tilastot/henkiloasiakkaiden_tuloverotilastoj/verovuosi-'+y+'/henkiloasiakkaiden-tulot-vahennykset-ja-verot-verovuonna-'+y+'/';
 const wages=[
  {year:2023,persons:3005232,sum:108116943639,mean:35976,median:33737,source:vero(2023),table:'3'},
  {year:2024,persons:2987641,sum:110736394899,mean:37065,median:34693,source:vero(2024),table:'3'},
  {year:2025,persons:2978621,sum:113141050460,mean:37984,median:35767,source:vero(2025),table:'3'}
 ];
 const limits=[null,20000,40000,60000,80000,100000,200000,null];
 const make=(year,total,counts,income,tax)=>({year,total,definition:'taxable-earned-income',currency:'EUR',population:'Kaikki veronalaista ansiotuloa saaneet henkilöasiakkaat, ei ikärajausta',source:vero(year),table:'4',bins:counts.map((count,i)=>({lo:limits[i],hi:limits[i+1],count,incomeBillion:income[i],taxBillion:tax[i]}))});
 const distributions=[
  make(2024,4804751,[1584716,1686771,959016,335711,122437,102740,13360],[17.1,50.2,46.4,22.9,10.8,13.1,4.4],[1,7.7,9.9,6.1,3.3,4.6,1.9]),
  make(2025,4823359,[1592218,1633258,988140,355094,130927,109481,14241],[16.8,48.6,47.9,24.2,11.6,14,4.7],[1,7.5,10.3,6.5,3.5,5,2.1])
 ];
 // Vuoden 2024 taulukossa otsikon vuosiluku on ristiriidassa leipätekstin kanssa;
 // viimeisen luokan etiketti "Yli 200 000" tulkitaan viereisen luokan perusteella ≥200 000.
 distributions[0].note='Lähteen taulukko-otsikossa lukee 2023, mutta taulukon kuvaus ja julkaisu koskevat 2024. Viimeinen luokka on lähteessä ”Yli 200 000”; luettelo tulkitaan jatkuvana luokituksena. Vuoden 2024 kokonaismäärä on suoraan taulukosta 4.';
 const registry=[
  {country:'Suomi',name:'Verohallinto · taulukot 3–4',url:vero(2025),coverage:'Vuosipalkkatulot: saajamäärä, summa, mediaani. Ansiotuloluokat: palkat, eläkkeet ja veronalaiset etuudet.',status:'Poimittu 2023–2025 / 2024–2025',gap:'Palkkatulojen luokittelu ja 20–64-vuotiaiden rajaus puuttuvat.'},
  {country:'Suomi',name:'Tilastokeskus · kokeellinen 131w',url:'https://pxdata.stat.fi/PXWeb/pxweb/fi/Kokeelliset_tilastot/Kokeelliset_tilastot__trek/?tablelist=true',coverage:'Kuukausittaiset palkat ja palkkiot tuloluokittain, ikäryhmittäin.',status:'Lähde tunnistettu',gap:'Kuukausien henkilömääristä ei voi laskea yksilön vuosituloja.'},
  {country:'Ruotsi',name:'SCB · SamForvInk1',url:'https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START_HE_HE0110_HE0110A/SamForvInk1/',coverage:'Kokonaisansiotulo ikä- ja tuloluokittain, mukana myös eläkkeitä ja etuuksia.',status:'Lähde tunnistettu',gap:'Ei puhdas vuosipalkkatulojakauma.'},
  {country:'Tanska',name:'Statistics Denmark · INDKP221',url:'https://www.statbank.dk/INDKP221',coverage:'Henkilökohtaiset tulot ennen veroja ikä- ja tuloluokittain.',status:'Lähde tunnistettu',gap:'Tulokäsite ei vastaa suoraan palkkatuloa.'},
  {country:'Norja',name:'SSB · 06792 / 06248',url:'https://www.ssb.no/en/statbank/table/06792/',coverage:'06792: henkilökohtaiset palkkatulot tuloluokittain, historiallinen taulukko vuoteen 2013; 06248 laajempi henkilökohtainen tulo.',status:'Lähteet tunnistettu',gap:'Ajantasainen yhtenäinen palkkatuloluokitus ja väestörajaus poimittava.'},
  {country:'Kaikki neljä',name:'Eurostat · SES, earn_ses22_adeci',url:'https://ec.europa.eu/eurostat/databrowser/view/earn_ses22_adeci/default/table',coverage:'Vuosiansioiden kvantiilit ja työaikaluokka, 2022. Alle 30 viikkoa työskennelleet eivät kuulu vuosiansioon; vajaavuosi vuositetaan.',status:'Lähde tunnistettu',gap:'Soveltuu palkkavertailuun, ei koko väestön toteutuneiden ansioiden jakaumaksi.'}
 ];
 return {schema:1,updated:'2026-12-23',wagePopulation:'Kaikki verovuonna palkkatuloa saaneet henkilöasiakkaat; ei ikä- tai kokoaikaisuusrajausta',wages,distributions,registry,historyNote:'Verohallinnon mukaan palkkatulojen mediaani 2014 oli 27 700 € ja palkansaajia noin 2,78 milj.; 2025 vastaava mediaani 35 767 €, reaalikasvu noin 5,4 %. Lähde: vuoden 2025 julkaisu; vuoden 2014 määrä pyöristetty.'};
})();
