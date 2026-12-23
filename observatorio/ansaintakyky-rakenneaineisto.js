'use strict';
// Eurostat JSON-stat API, poimittu 23.12.2026; järjestys tarkistettu dimension.category.index:stä.
const ATLAS_EARNINGS_STRUCTURE_DATA=(()=>{
 const api='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/';
 const geo='&geo=FI&geo=SE&geo=DK&geo=NO',time='&time=2024&time=2025';
 const nations=[{id:'FI',name:'Suomi'},{id:'SE',name:'Ruotsi'},{id:'DK',name:'Tanska'},{id:'NO',name:'Norja'}];
 const sources={
  population:{title:'Eurostat · demo_pjan',url:api+'demo_pjan?lang=en&freq=A&unit=NR&sex=T'+geo+time+Array.from({length:45},(_,i)=>'&age=Y'+(i+20)).join(''),updated:'2026-12-10',definition:'20–64-vuotiaat 1.1., 45 yksivuotisikäluokkaa, molemmat sukupuolet. Kaikki 45 solua havaittu jokaisessa 8 maa–vuosi-parissa.'},
  employment:{title:'Eurostat · lfsa_ergan',url:api+'lfsa_ergan?lang=en&freq=A&unit=PC&sex=T&age=Y20-64&citizen=TOTAL'+geo+time,updated:'2026-12-10',definition:'Vuosittainen työvoimatutkimuksen työllisyysaste (%), 20–64-vuotiaat, kaikki kansalaisuudet.'},
  accounts:{title:'Eurostat · nama_10_gdp',url:api+'nama_10_gdp?lang=en&freq=A&unit=CP_MEUR&na_item=D11&na_item=B1G'+geo+time,updated:'2026-12-23',definition:'Kansantalouden tilinpito ESA 2010. D11 palkat ja palkkiot, B1G bruttoarvonlisä, käyvin hinnoin miljoonaa euroa. Sama kotimaisen tuotannon rajaus; D11 ei sisällä työnantajan sosiaalivakuutusmaksuja.'}
 };
 // [maa, vuosi, 20–64 v väestö 1.1., työllisyysaste, D11 milj. EUR, B1G milj. EUR]
 const rows=[
 ['FI',2024,3147438,77.0,112225.0,241932.0],
 ['SE',2024,5960696,81.9,219661.2,505227.6],
 ['DK',2024,3440614,80.2,187343.7,355620.6],
 ['NO',2024,3269753,80.0,151979.4,426917.2],
 ['FI',2025,3166179,76.3,114619.0,246255.0],
 ['SE',2025,5979723,81.8,234308.3,539167.4],
 ['DK',2025,3459219,79.8,195167.6,371233.4],
 ['NO',2025,3291177,79.5,159274.8,434615.4]
 ].map(([country,year,population,employment,wagesMillions,gvaMillions])=>({country,year,population,employment,wagesMillions,gvaMillions,medianThresholdShare:null,medianThresholdStatus:'Yhtenäinen toteutuneiden vuosipalkkatulojen henkilöjakauma puuttuu.'}));
 return {schema:1,extracted:'2026-12-23',nations,sources,rows,limitations:['Väestö 1.1., työllisyysaste vuosikeskiarvo; kansantalouden summat koko kalenterivuodelta.','Kotimaisen tuotannon palkat ja arvonlisä kattavat kaikenikäisen työn; myös rajat ylittävä työ voi vaikuttaa. Jakaminen 20–64-vuotiaiden määrällä on makrotason mittari, ei ikäryhmän henkilökohtainen ansio tai työn tuottavuus.','Käypähintainen euro; valuuttakurssit, hintataso ja inflaatio vaikuttavat. Ei ostovoimakorjattu tai reaalinen vertailu.','Norjan öljy- ja kaasutuotanto sekä toimialarakenteet vaikuttavat arvonlisään.','Mediaanikynnys puuttuu kaikilta; kokoaikatyön osuus ei korvaa sitä.']};
})();
