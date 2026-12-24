'use strict';
const ATLAS_EARNINGS_PROGRAM=(()=>{
 const abilities={protect:'Suojaava',restore:'Palauttava',renew:'Uudistava',finance:'Rahoittava'};
 // Evidence anchors inform design, not predicted treatment effects.
 const sources={
 thl:{name:'THL: valtakunnallinen sote-asiantuntija-arvio 2025',url:'https://urn.fi/URN:ISBN:978-952-408-600-4',kind:'Viranomaisen asiantuntija-arvio',finding:'Palvelutarpeita, saatavuutta, toimintaa ja taloutta seurataan samassa arvioinnissa; lasten ja perheiden palvelut erityisteemana.',limit:'Ei näyttöä ehdotettujen pilottien vaikutuksesta.'},
 labour:{name:'Tilastokeskus: työvoimatutkimus 2025',url:'https://stat.fi/fi/julkaisu/cmfpdadi40gsg07un1urfrm3q',kind:'Tilastohavainto 2025',finding:'15–74-vuotiaiden työttömyysaste 9,7 %; 132 000 osa-aikaista työskenteli osa-aikaisesti kokoaikatyön puutteen vuoksi.',limit:'Ei suora arvio aktivoitavasta työpanoksesta; eri perusjoukot.'},
 oecd:{name:'OECD: Economic Surveys Finland 2025',url:'https://www.oecd.org/en/publications/oecd-economic-surveys-finland-2025_985d0555-en/full-report/executive-summary_077e1b4e.html',kind:'Maakatsaus ja politiikkasuositukset',finding:'Raportti korostaa tuottavuutta, työmarkkinoiden kohtaantoa, osaamista ja investointeja.',limit:'Suositukset eivät osoita ehdotetun toimenpiteen vaikutusta.'},
 koto:{name:'TEM: Koto-SIB-kokeilun vaikutukset 2024',url:'https://urn.fi/URN:ISBN:978-952-327-604-8',kind:'Satunnaistettu koe 2016–2019',finding:'Koeryhmään arvottujen työtulot kasvoivat verrokkeihin nähden keskimäärin 4 500 € kolmessa vuodessa; veroja +1 330 € ja tulonsiirtoja −1 340 €.',limit:'Rajattu kohderyhmä ja aika; julkinen bruttovaikutus ei ole koko ohjelman nettotuotto.'},
 energy:{name:'Motiva: energiatehokkuussopimukset 2017–2025',url:'https://www.motiva.fi/ajankohtaista/tiedote/energiatehokkuussopimuksilla-ollut-miljardiluokan-saastovaikutukset/',kind:'Raportoitu toimenpideseuranta',finding:'Vuotuinen raportoitu energiansäästö 18,6 TWh, investointeja yli 2 mrd €.',limit:'Ei satunnaistettu kausaaliarvio, eikä paikallisen pilotin ennuste.'},
 rdi:{name:'Valtioneuvosto: monivuotinen T&K-rahoituksen suunnitelma 2024',url:'https://urn.fi/URN:ISBN:978-952-383-858-1',kind:'Ohjelma-asiakirja',finding:'Yhteistyö, osaaminen, tutkimus- ja teknologiainfrastruktuurit sekä yritysten T&K keskeisiä linjauksia.',limit:'Varsinaiset määrärahat päätetään talousarviossa; ei lupaus tälle ohjelmalle.'},
 law:{name:'Finlex: laki työvoimapalveluiden järjestämisestä 380/2023',url:'https://www.finlex.fi/fi/lainsaadanto/2023/380',kind:'Säädöslähde',finding:'Kunnilla on julkisten työvoimapalvelujen järjestämisvastuu lain mukaisesti.',limit:'Pilottien sopimukset, hankinnat ja tehtävien jako arvioitava erikseen.'},
 fiscal:{name:'VM: vuoden 2027 talousarvioesitys, julkinen talous',url:'https://budjetti.vm.fi/sisalto.jsp?lang=fi&maindoc=%2F2027%2Ftae%2FhallituksenEsitys%2FhallituksenEsitys.xml&opennode=0%3A1%3A3%3A7%3A11%3A&year=2027',kind:'Talousarvioesityksen ennuste',finding:'Vuodelle 2027 ennustetaan julkisyhteisöjen alijäämää 4,5 % ja velkasuhdetta 91,2 % BKT:sta.',limit:'Ennuste, ei toteuma tai rahoitusvaltuus.'},
 library:{name:'Helsinki: kirjastojen yhteiskäyttöpalvelut',url:'https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/kirjastot-helsingissa',kind:'Palvelukuvaus',finding:'Kirjastot tarjoavat tilojen ja välineiden yhteiskäyttöä.',limit:'Ei mitattua vältettyjen hankintojen nettovaikutusta.'},
 clearing:{name:'Sardex: obligation-clearing and mutual credit, 2020',url:'https://www.mdpi.com/1911-8074/13/12/295',kind:'Verkostoaineiston mallinnus',finding:'Sisäisten velvoitteiden kuittaus ja vastavuoroinen luotto vähensivät mallissa selvitystarvetta.',limit:'Ei yleinen säästökerroin; verotus, luottoriski ja ulkoinen maksuvelvollisuus säilyvät.'}
 };
 const raw=[
 // id, ability, name, pilot, actors, funding, primary metric, guardrail, evaluation, sources, dependencies, start, end, sites, setup/site, run/site/year (million euros)
 ['F1','finance','Yhteinen vaikutus- ja resurssitili','Sovitaan yhteismitalliset lähtötasot, kustannusrajat ja tietojen omistajat.','VM, kunta, hyvinvointialue, riippumaton arvioija','Yhteinen käynnistysmääräraha','Täsmäytettyjen toimijakohtaisten kustannusten osuus; puuttuva tieto näkyviin','Ei henkilötietoja julkiseen aineistoon; ei laskennallisia hyötyjä rahaksi ilman näyttöä','Menetelmäauditointi ja koetäsmäytys',['fiscal','thl'],[],2027,2028,2,.15,.10],
 ['S1','protect','Palvelujen saavutettavuuden turva','Kaksi erilaista palvelualuetta: avuntarpeen, jonojen ja saavutettavuuden yhteinen seuranta.','Hyvinvointialue, kunta, asukasraadit','Palvelujen kehittämismääräraha','Tarpeeseen nähden toteutunut palvelu; odotusaika ja tavoittamattomat asiakkaat','Yhdenvertaisuus, oikeudet ja palvelutarve; ei pelkkää käyntimäärän vähennystä','Ennakolta valitut verrokkialueet ja tarvevakiointi',['thl'],[],2027,2029,2,.20,.25],
 ['R1','restore','Työkyvyn ja työn yhteinen palvelupolku','Yhteinen työkykykartoitus ja yksilöllinen paluu sopivaan työhön.','Työllisyysalue, hyvinvointialue, työnantajat, Kela','Sopimus kustannusten ja tehtävien jaosta','Palkalliset työpäivät 12 ja 24 kk; työssä pysyminen','Työkyky, vapaaehtoisuus, etuusturva ja hoidon jatkuvuus','Vertailukelpoinen palveluryhmä; satunnaistaminen jos eettisesti ja käytännössä mahdollinen',['law','labour','oecd'],[],2027,2029,2,.20,.40],
 ['U1','renew','Tila- ja välinepooli','Käyttöastemittaus, varaus, huolto ja vastuullinen yhteiskäyttö.','Kunta, kirjastot, yritykset, järjestöt','Yhteishankinta, käyttökorvaus, käynnistystuki','Lisäiset tilatunnit ja käyttökerrat; vältetty todennettu elinkaarikulu','Esteettömyys, vakuutukset, huolto ja syrjäytysvaikutukset','Ennen–jälkeen ja soveltuvat vertailutilat; ostojen todentaminen',['library','oecd'],[],2027,2029,3,.18,.12],
 ['U2','renew','Paikallinen energiapooli','Kulutuksen ja tuotannon tuntikohtainen kohtaanto kiinteistöryhmässä.','Kiinteistöjen omistajat, energiayhteisö, verkkoyhtiö','Omistajien investointi, käyttökorvaus, mahdollinen tuki','Lisäisesti hyödynnetyt kWh; elinkaarikulu ja päästöt erikseen','Verkkoehdot, turvallisuus ja jakautuva hyöty','Mittaridata, sääkorjaus ja vertailukehitys',['energy'],[],2027,2029,2,.30,.10],
 ['S2','protect','Yhteisökortteli ja turvallinen arkiapu','Vuokra-asumiseen kytketty vapaaehtoisen arkiavun ja kohtaamisen pilotti olemassa olevissa tiloissa.','Kunta, hyvinvointialue, vuokratalotoimija, järjestöt','Yhteistoimintasopimus; ei korvaavaa lakisääteistä hoivaa','Toimintakyky, yksinäisyys, avuntarve sekä läheisten aika','Suostumus, turvallisuus, palvelujen laatu ja kuormitus; ei uusrakentamisen budjettia','Vastaavat asuinalueet; palvelutarpeen ja osallistujavalikoitumisen seuranta',['thl','library'],['S1','U1'],2030,2032,2,.35,.30],
 ['S3','protect','Perheiden varhainen tuki','Monialainen palveluohjaus ja matalan kynnyksen tuki perheille.','Hyvinvointialue, kunta, koulu, perheet','Yhteinen palvelusopimus','Tarpeeseen vastattu ajoissa; osallistujien toimintakyky','Lapsen etu, palveluoikeus, saavutettavuus; ilmoitusten väheneminen ei yksin ole hyöty','Vaiheistettu käyttöönotto, tarvevakioitu verrokki',['thl'],['S1'],2030,2032,2,.15,.30],
 ['R2','restore','Palkallisen työn tehtäväpooli','Työnantajien ja järjestöjen todelliset tehtävät kootaan palkallisiksi työkokonaisuuksiksi.','Työllisyysalue, työnantajat, järjestöt, työntekijät','Työnantajakorvaus ja rajattu käynnistystuki','Lisäiset palkalliset tunnit, ansiot ja 12 kk työsuhteet','Työehdot, toimeentulo, ei olemassa olevan palkkatyön korvaamista','Työnantaja- ja osallistujaverrokit; syrjäytysvaikutuksen arviointi',['law','labour','koto'],['R1'],2030,2032,2,.20,.45],
 ['R3','restore','Osaamisen ja kielen silta','Työhön yhdistyvä täsmäkoulutus, kielituki ja osaamisen tunnistaminen.','Oppilaitokset, työllisyysalue, työnantajat','Koulutussopimukset, määräaikainen ohjelmarahoitus','Koulutuksen jälkeinen työllistyminen, ansiot, pysyvyys','Ei pelkkää suoritemäärää; yhdenvertaisuus ja työn laatu','Ennalta määrätyt verrokit; eri ryhmien tulokset erikseen',['oecd','koto','law'],['R1'],2030,2032,2,.15,.35],
 ['U3','renew','Uuden tuotannon kokeiluverkko','Yritysten ja oppilaitosten yhteiset T&K-pilotit, testitilat ja markkinakokeet.','Yritykset, korkeakoulut, kunta, rahoittajat','Yritysrahoitus, kilpailtu T&K-rahoitus jos ehdot täyttyvät','Lisäinen arvonlisä, pysyvät työpaikat ja yksityinen jatkorahoitus','Ei panosten tai myynnin laskemista nettotuotokseksi; ympäristövaikutukset','Vertailu hakukelpoisiin hankkeisiin; tuotannon ja työpanoksen erittely',['rdi','oecd'],['U1','R3'],2033,2035,2,.60,.40],
 ['F2','finance','Ehdollinen tulosrahoitus','Testataan yhteinen sopimus, jossa maksu perustuu riippumattomasti varmennettuun lisähyötyyn.','VM, kunta, hyvinvointialue, rahoittaja, arvioija','Sovittu tulosmaksun enimmäismäärä ja välirahoitus','Toteutunut julkinen netto, reaalinen netto ja operaattorin kassavaje','Ei etuuksien tai palveluoikeuden rajoittamista; kannustin- ja valikointiriski','Ennalta määritelty vastemuuttuja, verrokki, kustannusauditointi',['koto','fiscal'],['F1','R1'],2030,2032,2,.15,.15],
 ['F3','finance','Keskinäisen kuittauksen kokeilu','Rajattu yritysverkosto selvittää sisäisiä saatavia sopimusperusteisesti; ei luotonantoa pilotissa.','Yritykset, kirjanpitäjät, oikeudelliset asiantuntijat','Osallistujamaksu ja rajattu kehittämistuki','Bruttovelvoitteet, nettoselvitys ja maksuhäiriöt','Vero- ja kirjanpitokäsittely, ulkoisen rahan tarve, luottoriski','Kirjanpidollinen täsmäytys ennen–jälkeen; ei väitettä uudesta arvonlisästä',['clearing'],['F1'],2030,2032,1,.12,.08]
 ];
 const actions=raw.map(([id,ability,title,pilot,actors,funding,metric,guard,evaluation,sourceIds,depends,start,end,sites,setup,annual])=>({id,ability,title,pilot,actors,funding,metric,guard,evaluation,sourceIds,depends,start,end,sites,setup,annual}));
 const byId=Object.fromEntries(actions.map(a=>[a.id,a]));
 const periods=[
 {from:2027,to:2029,title:'Lähtötasot ja ensimmäiset kokeilut',task:'Sovitaan resurssitili, palvelujen suojarajat, työkykypolku sekä paikalliset tila- ja energiapilotit.',gate:'Lähtötiedot, vastuut ja rahoitus sitovasti sovittu; pilotin arviointisuunnitelma ennen aloitusta.'},
 {from:2030,to:2035,title:'Kokeilut ja ehdollinen laajentaminen',task:'Yhteisökortteli, perheiden tuki, palkallinen tehtäväpooli, kieli- ja osaamissilta sekä rahoitus- ja T&K-mallit.',gate:'Riippumaton lisävaikutus ja kustannustodennus; palvelut eivät heikkene; riippuvuudet täyttyneet.'},
 {from:2036,to:2042,title:'Vakiinnuttaminen ja alueellinen sovittaminen',task:'Vain toimiviksi osoittautuneiden mallien sovitus erilaisille alueille; tarvittaessa uusi vertailukoe.',gate:'Pysyvä rahoitus ja osaaminen, paikallinen vaikutusarvio ja toiminnan lopettamissuunnitelma.'},
 {from:2043,to:2050,title:'Uudelleenarviointi ja uudistuminen',task:'Seurataan vaikutusten pysyvyyttä, sukupolvien vastuita ja uudistetaan vanhentuvat mallit.',gate:'Hyödyt säilyvät; kustannuksia ei piiloteta toisille toimijoille tai tulevaisuuteen.'}
 ];
 const gates={baseline:'Lähtötaso, vertailuasetelma ja vastuut sovittu',rights:'Oikeudet, laatu, turvallisuus ja kuormitus varmistettu',evidence:'Riippumaton arvio osoittaa lisäisen hyödyn',resources:'Kokonaisresurssit ja kustannussiirrot arvioitu hyväksyttäviksi',funding:'Pysyvä rahoitus ja toteuttaja vahvistettu'};
 const defaultGate=()=>Object.fromEntries(Object.keys(gates).map(k=>[k,false]));
 const defaults=()=>({sites:Object.fromEntries(actions.map(a=>[a.id,a.sites])),checks:Object.fromEntries(actions.map(a=>[a.id,defaultGate()])),asOf:2026,scaleSites:2,costFactor:100,publicShare:70,reallocated:20,annualLimit:5,discount:3});
 function normalize(overrides={}){
  const d=defaults(),p={...d,...overrides,sites:{...d.sites,...overrides.sites},checks:{...d.checks,...overrides.checks}};
  const valid=(v,min,max,int=false)=>Number.isFinite(v)&&v>=min&&v<=max&&(!int||Number.isInteger(v));
  for(const [k,min,max,int] of [['asOf',2026,2050,true],['scaleSites',0,100,true],['costFactor',10,300],['publicShare',0,100],['reallocated',0,100],['annualLimit',0,10000],['discount',0,20]])if(!valid(p[k],min,max,int))throw Error('Tarkista luku: '+k);
  for(const id of Object.keys(p.sites))if(!byId[id]||!valid(p.sites[id],0,100,true))throw Error('Tarkista pilottimäärä: '+id);
  for(const id of Object.keys(p.checks)){if(!byId[id])throw Error('Tuntematon toimenpide');p.checks[id]={...defaultGate(),...p.checks[id]};if(Object.keys(p.checks[id]).some(k=>!(k in gates)||typeof p.checks[id][k]!=='boolean'))throw Error('Tarkista arviointiehdot: '+id);}
  return p;
 }
 function calculate(overrides={}){
  const p=normalize(overrides),state={};
  // Ordered DAG. A prerequisite must be selected and hypothetically evaluated before later implementation.
  for(const a of actions){
   const selected=p.sites[a.id]>0,c=p.checks[a.id],missing=a.depends.filter(id=>!p.sites[id]),blocked=a.depends.filter(id=>!state[id].canScale);
   const pilotReady=selected&&!blocked.length&&c.baseline&&c.rights;
   const pilotEnded=p.asOf>=a.end;
   const canScale=pilotReady&&pilotEnded&&c.evidence&&c.resources&&c.funding;
   state[a.id]={id:a.id,selected,sites:p.sites[a.id],missing,blocked,pilotReady,pilotEnded,canScale,status:!selected?'Ei valittu':missing.length?'Riippuvuus puuttuu':blocked.length?'Odota edeltävän pilotin hyväksyttävää näyttöä':!c.baseline||!c.rights?'Valmistelu / suojarajat avoinna':!pilotEnded?'Pilotti / arvio vielä kesken':!canScale?'Ei laajennusvalmiutta':'Ehdot täyttyvät laskurin oletuksissa',scaleStart:canScale&&Math.max(2030,a.end+1,p.asOf+1)<=2050?Math.max(2030,a.end+1,p.asOf+1):null};
  }
  const rows=[];const sums={pilot:0,scale:0,total:0,public:0,existing:0,additional:0,other:0,pvAdditional:0};let peak=0,gap=0;const abilityCosts=Object.fromEntries(Object.keys(abilities).map(k=>[k,{pilot:0,scale:0}]));
  for(let y=2027;y<=2050;y++){
   let pilot=0,scale=0;const detail=[];
   for(const a of actions){const s=state[a.id],n=s.sites;
    // Planning budget includes all selected pilots, even those not ready; no spending authorisation.
    const pc=n*((y===a.start?a.setup:0)+(y>=a.start&&y<=a.end?a.annual:0))*p.costFactor/100;
    const sc=s.scaleStart===null?0:p.scaleSites*((y===s.scaleStart?a.setup:0)+(y>=s.scaleStart?a.annual:0))*p.costFactor/100;
    pilot+=pc;scale+=sc;abilityCosts[a.ability].pilot+=pc;abilityCosts[a.ability].scale+=sc;
    if(pc||sc)detail.push({id:a.id,pilot:pc,scale:sc});
   }
   const total=pilot+scale,pub=total*p.publicShare/100,existing=pub*p.reallocated/100,additional=pub-existing,other=total-pub,over=Math.max(0,additional-p.annualLimit),df=(1+p.discount/100)**(-(y-2027));
   const r={y,pilot,scale,total,public:pub,existing,additional,other,over,detail};rows.push(r);
   for(const k of Object.keys(sums))sums[k]+=k==='pvAdditional'?additional*df:r[k];
   peak=Math.max(peak,additional);gap+=over;
  }
  return {assumptions:p,states:Object.values(state),rows,sums,peak,gap,abilityCosts,overYears:rows.filter(r=>r.over>1e-9).map(r=>r.y),count:Object.values(state).filter(s=>s.selected).length,ready:Object.values(state).filter(s=>s.pilotReady).length,scaleReady:Object.values(state).filter(s=>s.canScale).length};
 }
 const limitations=[
 'Ohjelma on tutkimukseen perustuva ehdotus, ei hyväksytty hallitusohjelma, rahoituspäätös tai todellinen pilottikanta. Aikataulut ovat ehdotuksia; pilottimäärät ja yhteinen kustannuskerroin ovat muokattavia.',
 'Oletusarviointivuosi 2026 ja kaikki ehdot avoinna. Arviointivuoden tarkistus on poikkileikkaus, ei todistus edeltäjien hyväksyntäpäivästä: toteutuneita pilotteja tai vaikutuksia ei keksitä. Tarkistusruutu tarkoittaa vain käyttäjän asettamaa skenaario-oletusta.',
 'Budjetti sisältää kaikki valitut pilotit suunnitelman mukaisina, myös ne, joiden riippuvuudet ovat avoinna. Tämä on varautumislaskelma, ei lupa aloittaa. Ehdollinen lisälaajennus vasta arviointivuoden jälkeen ja aikaisintaan 2030.',
 'Pilottivuosilla on kertaluonteinen käynnistyskulu aloitusvuonna sekä vuosikulu viimeiseen pilottivuoteen. Pilottien jatkoa ei oleteta automaattisesti. Ehdollinen laajennus kattaa lisäkohteiden käynnistämisen ja jatkuvan vuosikulun vuoteen 2050; ei skaalaetuja tai päällekkäisyyksiä koskevia estimaatteja.',
 'Miljoonaa vakiohintaista euroa; diskonttauksen perusvuosi 2027. Julkinen osuus ja uudelleenkohdennus ovat oletuksia. Muu rahoitus ja olemassa oleva määräraha eivät ole varmistettuja; julkinen lisärahoitus ei ole kokonaistaloudellinen nettokustannus.',
 'Ei lasketa automaattisesti julkisia säästöjä, kokonaishyötyä, velkaa, terveysvaikutusten rahallistamista tai valtakunnallista vaikutusta. Vaiheen 76 laskuria käytetään yksittäisten hankkeiden resurssi- ja rahavirtatarkasteluun, ei kertomalla sen oletustuloksia pilottilukumäärällä.',
 'Laajentaminen edellyttää riippumatonta vaikutusarviota, soveltuvuutta uuteen alueeseen, oikeudellista arviota, arviointisuunnitelmaa ja todellista toimivaltaista päätöstä. Jos suojaraja rikkoutuu, keskeytä tai suunnittele uudelleen.'
 ];
 return {abilities,sources,actions,byId,periods,gates,defaults,calculate,limitations};
})();
