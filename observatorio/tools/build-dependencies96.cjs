'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),root=path.resolve(__dirname,'..');
const files=['data/vauraudenuusiutuminen95.json','vauraudenuusiutuminen95-malli.js'],read=f=>fs.readFileSync(path.join(root,f)),prior=JSON.parse(read(files[0]));
const sources={
 cwon:{title:'World Bank, The Changing Wealth of Nations 2024: limited substitutability',url:'https://www.worldbank.org/en/publication/the-changing-wealth-of-nations'},
 ai:{title:'Brynjolfsson, Li & Raymond (2025), Generative AI at Work, QJE 140(2)',url:'https://doi.org/10.1093/qje/qjae044'},
 skill:{title:'OECD Employment Outlook 2023: Skill needs and policies in the age of AI',url:'https://www.oecd.org/en/publications/2023/07/oecd-employment-outlook-2023_904bcef3/full-report/skill-needs-and-policies-in-the-age-of-artificial-intelligence_fe530fbf.html'},
 digital:{title:'OECD Health at a Glance 2023: Digital health at a glance',url:'https://www.oecd.org/en/publications/health-at-a-glance-2023_7a7afb35-en/full-report/digital-health-at-a-glance_86518984.html'},
 care:{title:'OECD Health at a Glance 2023: Informal carers',url:'https://www.oecd.org/en/publications/health-at-a-glance-2023_7a7afb35-en/full-report/informal-carers_d9627891.html'},
 paidcare:{title:'OECD Health at a Glance 2023: Long-term care workers',url:'https://www.oecd.org/en/publications/health-at-a-glance-2023_7a7afb35-en/full-report/long-term-care-workers_7a171b49.html'},
 volunteer:{title:'OECD (2024), Unleashing the Potential of Volunteering for Local Development',url:'https://doi.org/10.1787/deab71bd-en'},
 trust:prior.sources.FI,
 pollination:{title:'IPBES (2016), Pollinators Vital to Our Food Supply Under Threat',url:'https://www.ipbes.net/article/press-release-pollinators-vital-our-food-supply-under-threat'},
 flood:{title:'World Bank (2017), Implementing nature-based flood protection',url:'https://documents1.worldbank.org/curated/en/099625205272225327/pdf/P166074035c3610460b5450723707f2d04a.pdf'},
 social:{title:'OECD (2025), Social Connections and Loneliness in OECD Countries',url:'https://doi.org/10.1787/6df2d6a0-en'},
 household:prior.sources.volunteer
};
const types={complement:{title:'Täydentää',description:'Voimavara helpottaa toisen käyttöä; ei välttämättä korvaa sitä.'},partial:{title:'Osittainen korvaaminen',description:'Tehtävän rajattu osa voi korvautua; tulos, laatu ja kustannus on testattava.'},burden:{title:'Kuormituksen siirtymä',description:'Tehtävä tai riski siirtyy toiselle voimavaralle; nettovaikutus avoin.'},limit:{title:'Korvattavuuden raja',description:'Kriittinen toiminto voi edellyttää tiettyä voimavaraa; korvaavuus ei ole rajaton.'}};
// Direction means source of influence -> affected capacity; not causality coefficients.
const raw=[
 ['produced','human','partial','Tekoäly avustaa asiakaspalvelua, mutta työntekijä vastaa tuloksesta.','Ratkaistut asiat/tunti, laatu, itsenäinen osaaminen ilman työkalua.','ai','yksittäisen yrityksen vaikutustutkimus'],
 ['human','produced','complement','Osaaminen, koulutus ja organisaation kyky omaksua teknologia mahdollistavat sen käytön.','Käyttöönotto, osaaminen ja todennettu tuottavuus.','skill','OECD:n tutkimussynteesi'],
 ['natural','produced','complement','Pölytys tukee maataloustuotantoa; tulvasuoja voi hyödyntää ekosysteemien toimintaa.','Tuotoksen laatu ja määrä sekä ekosysteemien tila.','pollination','kansainvälinen arviointi'],
 ['produced','natural','limit','Tekniikka voi vähentää kuormitusta tai korvata rajattua ekosysteemipalvelua, muttei automaattisesti ekosysteemiä.','Fyysiset varannot, lajisto, kuormitus, korvaavan toiminnon laatu.','cwon','menetelmällinen arvio'],
 ['social','human','complement','Sosiaalinen tuki ja osallistuminen voivat vahvistaa hyvinvointia ja toimintakykyä.','Avun saanti, koettu yksinäisyys ja terveys erikseen.','social','OECD:n tutkimussynteesi'],
 ['human','social','burden','Runsas epävirallinen hoiva voi rajoittaa auttajan työssäkäyntiä ja jaksamista.','Hoivatunnit, auttajan työaika, terveys ja palveluvaje.','care','OECD:n tutkimussynteesi'],
 ['institutional','social','burden','Palvelun tehtäviä voidaan siirtää yhteisöille; vapaaehtoisuus ei takaa jatkuvaa hoivakapasiteettia.','Tehtävien siirto, vapaaehtoisten määrä ja kuormitus, palvelun laatu.','volunteer','OECD:n tutkimussynteesi'],
 ['social','institutional','complement','Osallistuminen ja koettu vaikutusmahdollisuus liittyvät luottamukseen; suunta ei yksin selviä kyselystä.','Osallisuus, luottamus ja toteutuneet palautekanavat.','trust','kysely-yhteys'],
 ['institutional','human','complement','Koulutuksen ja jatkuvan oppimisen järjestelyt tukevat teknologian edellyttämää osaamista.','Koulutukseen pääsy ja osaaminen, ei vain osallistujamäärä.','skill','OECD:n tutkimussynteesi'],
 ['human','institutional','limit','Digitaalinen asiointi edellyttää käyttöosaamista tai saavutettavaa vaihtoehtoa.','Asioinnin onnistuminen eri väestöryhmissä ja vaihtoehtoinen kanava.','digital','OECD:n kuvaileva vertailu'],
 ['produced','institutional','partial','Digitaaliset työvälineet voivat tehostaa hallinnon tehtäviä, mutta eivät itsessään luo legitimiteettiä.','Palvelun laatu, koettu vaikutusmahdollisuus, asioinnin saavutettavuus.','digital','mekanismihypoteesi lähteen pohjalta'],
 ['institutional','produced','complement','Koulutus- ja käyttöönottopolitiikka voi tukea teknologian omaksumista.','Yritysten käyttöönotto, todellinen tuottavuus ja oppiminen.','skill','OECD:n tutkimussynteesi'],
 ['natural','human','limit','Luonnon ruokaturvaa ja muita elinehtoja tukevia toimintoja ei voida olettaa täysin korvattaviksi.','Ravinnon saatavuus, ekosysteemipalvelut ja terveys.','pollination','kansainvälinen arviointi'],
 ['human','natural','complement','Asiantuntemus auttaa toteuttamaan ja arvioimaan luonnonpohjaisia ratkaisuja.','Ennallistamisen tulokset ja toimivuus eri olosuhteissa.','flood','toteutusohjeen pohjalta tehty hypoteesi'],
 ['natural','institutional','complement','Ekosysteemien tulvasuoja voi tukea julkista varautumista osana riskienhallintaa.','Suojaustaso, ylläpito ja epävarmuus.','flood','toteutusohje'],
 ['institutional','natural','complement','Riskienhallinnan, seurannan ja suunnittelun järjestelmät voivat tukea luonnonpohjaisten toimenpiteiden onnistumista.','Seuratut fyysiset vaikutukset ja ylläpidon jatkuvuus.','flood','toteutusohje'],
 ['produced','social','partial','Yhteydenpitoväline voi mahdollistaa vuorovaikutusta, mutta ei takaa läheistä suhdetta.','Kohtaamiset, koettu tuki ja yksinäisyys, ei pelkkä käyttöaika.','social','mekanismihypoteesi lähteen pohjalta'],
 ['social','produced','complement','Vapaaehtoinen paikallinen toiminta voi tukea aluekehitystä ja palvelujen käyttöä.','Käyttöaste, toiminnan jatkuvuus, palkattoman työn kuormitus.','volunteer','OECD:n tutkimussynteesi'],
 ['natural','social','complement','Paikalliset luonnonpohjaiset ratkaisut voivat tuoda ympäristö- ja yhteisöhyötyjä.','Saavutettavuus, osallistuminen ja paikallisesti mitattu hyöty.','flood','toteutusohjeen pohjalta tehty hypoteesi'],
 ['social','natural','complement','Paikallinen yhteistoiminta voi tukea luonnonhoitoa ja ympäristötoimia.','Osallistuminen, hoidon jatkuvuus ja ekologiset tulokset.','volunteer','mekanismihypoteesi lähteen pohjalta']
];
const relations=raw.map(([from,to,type,mechanism,test,source,evidence])=>({id:from+'-'+to,from,to,type,mechanism,test,source,evidence,limit:'Suunta on tarkasteltava mekanismi, ei todistettu yleinen syyvaikutus. Ei korvaussuhteen estimaattia.'}));
const facts=[
 {id:'ai-n',title:'Tutkitut asiakaspalvelutyöntekijät',value:5172,unit:'henkilöä',source:'ai',scope:'Yhden yrityksen vaiheistettu käyttöönotto, QJE:n vuoden 2025 julkaistu versio.'},
 {id:'ai-productivity',title:'Tekoälyavun tuottavuusvaikutus',value:15,unit:'%',source:'ai',scope:'Ratkaistut asiat tunnissa keskimäärin; vaikutukset vaihtelivat kokemuksen mukaan. Ei osoita koko työpanoksen korvaamista.'},
 {id:'informal',title:'Vain epävirallista hoivaa saaneiden osuus',value:60,unit:'%',source:'care',scope:'Noin 60 % tarkasteltujen 19 OECD-maan vanhemmista ihmisistä tutkimuksessa. Ei Suomen tai kaikkien ikääntyneiden estimaatti.'},
 {id:'formal',title:'Pitkäaikaishoidon palkatut työntekijät 2021',value:5.7,unit:'henkilöä / 100 yli 64-vuotiasta',source:'paidcare',scope:'23 OECD-maan keskimääräinen työntekijämäärä, ei työtunnit tai sama otos kuin epävirallisessa hoidossa.'},
 {id:'pollination',title:'Pölytyksestä ainakin osin riippuvat ruokakasvityypit',value:75,qualifier:'yli',unit:'%',source:'pollination',scope:'Maailman ruokakasvityypit, ei 75 % ruoan tonnimäärästä tai Suomen tuotannosta.'},
 {id:'trust-voice',title:'Hallitusluottamuksen ero koetun poliittisen vaikutusvallan mukaan',value:38,unit:'prosenttiyksikköä',source:'trust',scope:'Suomi 2023, kysely-yhteys; ei koeasetelma tai uudistuksen kausaalinen vaikutus.'},
 {id:'loneliness',title:'Useimmiten tai koko ajan yksinäisyyttä kokeneet',value:6,unit:'%',source:'social',scope:'OECD:n vuoden 2025 raportin keskimääräinen havainto neljän edeltävän viikon ajalta, ei Suomen luku.'},
 {id:'volunteer',title:'Vapaaehtoistyö järjestössä viime kuukauden aikana',value:22,unit:'%',source:'volunteer',scope:'OECD 2022/23, raportin keskimääräinen osuus. Ei vapaaehtoisten hoivan tuntimäärä.'}
];
const histories=prior.historical.map(h=>({...h,interpretation:'Tarkastele pääomalajien yhteiskäyttöä sekä sitä, mitä tehtäviä, kustannuksia tai oikeuksia uudistus siirsi. Ei arvioitu korvausaste.'}));
const profiles=[
 {id:'balanced',title:'Tasapainoinen esimerkkitoiminto',weights:[1,1,1,1,1],floors:[80,80,80,80,80]},
 {id:'care',title:'Hoivan ja arjen tuen esimerkkitoiminto',weights:[1,3,1,3,2],floors:[60,85,50,85,75]},
 {id:'industry',title:'Tuotannon esimerkkitoiminto',weights:[3,3,2,1,1],floors:[80,80,75,60,65]},
 {id:'ecology',title:'Luonnonpohjaisen tulvasuojan esimerkkitoiminto',weights:[2,1,4,1,2],floors:[70,60,90,60,75]}
];
const data={schema:1,phase:96,date:'2026-12-25',title:'Yhteiskunnan pääomalajien keskinäiset riippuvuudet ja korvattavuuden rajat 1850–2050',dimensions:prior.dimensions.map(({id,title})=>({id,title})),types,relations,facts,histories,profiles,scenarios:prior.scenarios,sourceFiles:files.map(file=>({file,sha256:crypto.createHash('sha256').update(read(file)).digest('hex')})),sources,limitations:['20 suunnattua yhteyttä ovat lähteiden pohjalta jäsennettyjä tutkimushypoteeseja, eivät mitattu kausaaliverkko tai voimakkuusjärjestys.','Empiiriset havainnot ovat eri tutkimuksista, eri maista, ryhmistä ja yksiköissä. Niitä ei summata eikä käytetä simulaattorin kertoimina.','Historia on vaiheen 95 valikoitu lähteistetty otos, ei kattava aikasarja.','Vaiheen 95 varantourat siirtyvät sellaisinaan; riippuvuudet kohdistuvat kuvitteellisen toiminnon palvelukykyyn, eivät uuden pääoman varannon uusiutumisyhtälöihin. Ei dynaamista palautekytkentää.','Korvattavuuslaskurin indeksit 2026=100 ovat kalibroimattomia oletuksia; niitä tulkitaan yhden kuvitteellisen toiminnon normalisoituina panoksina, ei euroina tai pääomalajien yhteisarvona. Painot ja alarajat ovat käyttäjän muokattavia eikä niillä ole empiiristä normiasemaa.','Aritmeettinen, geometrinen, harmoninen ja minimi ovat vaihtoehtoisia toimintokyvyn funktioita. Alarajojen alitus on erillinen varoitus, ei todistettu kriittinen luonnonraja tai ennuste.']};
const dest=path.join(root,'data/korvattavuus96.json'),out=JSON.stringify(data,null,2)+'\n';if(process.argv.includes('--check')){if(fs.readFileSync(dest,'utf8')!==out)throw Error('Aineisto ei vastaa lukittua lähdettä');}else fs.writeFileSync(dest,out);
