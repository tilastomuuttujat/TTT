'use strict';
// OECD country-note text, November 2023, pp. 1 and 5, and separate TiVA 2025 edition snapshot via GINC Factbase.
const ATLAS_EARNINGS_EXPORT_DATA={
 schema:1,extracted:'2026-12-23',
 countries:[
  {id:'FIN',name:'Suomi',history:{2008:[30.3,30.3,26.4],2020:[29.7,24.7,23.2]},employment2020:610000,snapshot:{TOTAL:35.1,C21:16.0,C26:33.5}},
  {id:'SWE',name:'Ruotsi',history:{2008:[27.2,32.4,28.5],2020:[23.3,29.4,25.3]},employment2020:1300000,snapshot:{TOTAL:28.2,C21:28.0,C26:31.2}},
  {id:'DNK',name:'Tanska',history:{2008:[37.2,30.7,27.4],2020:[33.8,31.7,27.5]},employment2020:818000,snapshot:{TOTAL:34.0,C21:16.4,C26:30.2}},
  {id:'NOR',name:'Norja',history:{2008:[14.2,39.3,20.5],2020:[16.6,27.0,15.7]},employment2020:439000,snapshot:{TOTAL:10.4,C21:21.2,C26:32.9}}
 ],
 history:{edition:'OECD TiVA / TiM 2023',years:[2008,2020],columns:['foreignGrossExportShare','foreignFinalDemandValueAddedShare','foreignFinalDemandEmploymentShare'],note:'Maamuistioiden tekstissä raportoidut osuudet (s. 1, 5); henkilömäärä 2020 on lähteessä likimääräinen.'},
 snapshot:{year:2022,edition:'OECD TiVA 2025 · GINC Factbase, CC BY 4.0',note:'Sekundäärilähteen ilmoittama vuoden 2025 aineistoversio, pyöristetty 0,1 prosenttiyksikköön. Ei verrata ajallisena muutoksena vuoden 2023 edition lukuihin. Ei suora OECD API -poiminta.',sectors:[['TOTAL','Kaikki toimialat'],['C21','Lääketeollisuus (ISIC 21)'],['C26','Tietokoneet, elektroniikka ja optiset tuotteet (ISIC 26)']]},
 sectorLevels:{edition:'OECD TiVA 2025, maamuistioiden liitetaulukko 2 (helmikuu 2026)',years:[2000,2010,2022],unit:'milj. USD, käyvin hinnoin',metric:'Kotimainen arvonlisä ulkomaisessa loppukysynnässä, arvonlisän tuottanut toimiala',rows:[
  {country:'FIN',sector:'C21',values:[140.0,902.4,954.8]},
  {country:'FIN',sector:'C26',values:[6182.5,5130.0,3602.2]},
  {country:'FIN',sector:'C16T18',values:[5487.7,4913.6,5249.7]},
  {country:'FIN',sector:'C28',values:[1654.9,4120.4,4628.3]},
  {country:'SWE',sector:'C21',values:[2945.7,5604.0,6716.0]},
  {country:'SWE',sector:'C26',values:[4822.7,2095.3,2217.6]},
  {country:'SWE',sector:'C16T18',values:[6047.6,6352.2,8118.4]},
  {country:'SWE',sector:'C28',values:[4218.5,7642.8,8553.7]}
 ],labels:{C21:'Lääketeollisuus',C26:'ICT ja elektroniikka',C16T18:'Puu- ja paperituotteet (ryhmä)',C28:'Koneet ja laitteet'},note:'Poimittu Suomen ja Ruotsin julkaistuista 2022-taulukoista. Tanskan ja Norjan yhtenäistä 2022-tasotaulukkoa ei saatu; arvoja ei arvata. Arvot ovat nimellisiä dollareita, eivät reaalista tuotannon kasvua tai bruttoviennin kotimaista osuutta.'},
 sources:[
  ...['FIN','SWE','DNK','NOR'].map(c=>({id:'2023-'+c,label:'OECD TiVA/TiM 2023 · '+c+', s. 1 ja 5',url:'https://www.oecd.org/content/dam/oecd/en/topics/policy-sub-issues/trade-in-value-added/tiva-2023-'+c+'.pdf'})),
  {id:'fact-total',label:'GINC Factbase · OECD TiVA 2025, kaikki toimialat',url:'https://www.factbase.org/charts/oecd_tiva_fva_share_total/'},
  {id:'fact-c21',label:'GINC Factbase · OECD TiVA 2025, lääketeollisuus',url:'https://www.factbase.org/charts/oecd_tiva_fva_share_c21/'},
  {id:'fact-c26',label:'GINC Factbase · OECD TiVA 2025, elektroniikka',url:'https://www.factbase.org/charts/oecd_tiva_fva_share_d26/'},
  {id:'level-fin',label:'OECD Suomi · liitetaulukko 2, 2022-otos',url:'https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/06/trade-in-value-added-country-notes_b71e7fb9/finland_e0279065/51dfbb21-en.pdf#page=5'},
  {id:'level-swe',label:'OECD Ruotsi · liitetaulukko 2, 2022-otos',url:'https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/06/trade-in-value-added-country-notes_b71e7fb9/sweden_98085c7e/133e0a64-en.pdf#page=5'},
  {id:'tim',label:'OECD Trade in Employment (TiM) · palkansaajakorvaukset ja työpaikat',url:'https://www.oecd.org/en/data/datasets/trade-in-employment.html'},
  {id:'tiva',label:'OECD TiVA · tietokanta ja käsitteet',url:'https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html'}
 ],
 gaps:[
  {metric:'Viennin kotimaiset palkansaajakorvaukset',source:'OECD TiM 2025 (sama vientikäsite ja vuosi kuin TiVA)',value:null,note:'D1 sisältää palkat ja työnantajan sosiaalivakuutusmaksut; ei sama kuin D11-palkkasumma.'},
  {metric:'Viennin synnyttämä toimintaylijäämä ja sekatulo',source:'ICIO-arvonlisäkomponentit / kansallinen panos-tuotos',value:null,note:'Bruttoerät sisältävät pääoman kulumista; eivät vastaa nettovoittoa tai kotimaahan jäävää tuloa.'},
  {metric:'Viennin julkistaloudellinen nettotuotto',source:'Panos-tuotos + verorekisteri + omistus- ja tulonsiirtoaineisto',value:null,note:'Ei päätellä suoraan BKT:sta, veroprosentista tai arvonlisäosuudesta. Tarvitaan myös vähennykset, tuet, verovuosi ja veronsaaja.'}
 ]
};
