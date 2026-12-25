'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),json=f=>JSON.parse(read(f));
const commit='cabe59c96d3505de88a86fea1d06003a03199ae1', date='2026-12-25', original='0ca0586b1a0123bc9c684c8f4ad703f290a6492f';
const {rebuildFingerprint}=require('../nakyma-luokittelu-malli');
const load=(f,v)=>vm.runInNewContext(read(f)+'\n'+v);
const regionFile='ansaintakyky-aluekohtantoaineisto.js', ageFile='ansaintakyky-palvelurakenneaineisto.js';
const R=load(regionFile,'ATLAS_EARNINGS_REGION_DATA'),S=load(ageFile,'ATLAS_EARNINGS_SERVICE_DATA');
const sha=f=>crypto.createHash('sha256').update(read(f)).digest('hex');
const source=(f,extra={})=>({sourceRepo:'tilastomuuttujat/TTT',sourceCommit:commit,sourcePath:'observatorio/'+f,...extra});
function cell(t,a,y,c){let i=0;for(const [j,id] of t.ids.entries()){let v=id.startsWith('alue_')?a:id.includes('timeperiod')?String(y):id==='contentscode'&&c?c:t.dims[id][0];const n=t.dims[id].indexOf(v);if(n<0)return null;i=i*t.size[j]+n;}return t.values[i]??null;}
const candidates=[
['KU091','up-helsinki-01','Asuminen','Selvitä kohtuuhintaisen asumisen ja työpaikkojen kohtaanto','Asumismenojen osuus käytettävistä tuloista'],
['KU049','up-esp-01','Palvelut','Kokeile palveluverkon ennakoivaa suunnittelua','Palvelujen saavutettavuus ja kokonaisresurssit'],
['KU092','up-vantaa-01','Työ','Kokeile työn ja joukkoliikenteen parempaa kohtaantoa','Työmatka-aika ja työpaikan pysyvyys'],
['KU853','up-turku-01','Tuotanto','Kytke osaamispoolit alueen yritysten tarpeisiin','Uusi pysyvä työllistyminen ja arvonlisä'],
['KU837','up-tampere-01','Osaaminen','Kokeile yhteisiä tutkimus- ja tuotantotiloja','Uusien tuotteiden käyttöönotto'],
['KU564','up-oulu-01','Uudistuminen','Selvitä tutkimusosaamisen ja kaupallistamisen pullonkauloja','Uusi kotimainen arvonlisä'],
['KU286','up-kouvola-01','Rakennemuutos','Kokeile vajaakäyttöisten tilojen yhteiskäyttöä','Käyttöaste ja vältetyt kokonaiskulut'],
['KU734','up-salo-01','Rakennemuutos','Kokeile uudelleenkoulutuksen ja yritysten yhteistä tuotantopilottia','Työllistyminen 12 kk seurannassa'],
['KU205','up-kajaani-01','Työ','Selvitä työpaikkojen osaamistarpeet ja paikallinen kohtaanto','Avoimien paikkojen täyttö ja pysyvä työ'],
['KU593','up-pieksamaki-01','Palvelut','Kokeile yhteisten asiointi- ja arkiapuresurssien mallia','Saavutettavuus ja läheisten ajankäyttö'],
['KU765','up-sotkamo-01','Tuotanto','Kokeile kausittaisen työ- ja välinekapasiteetin jakamista','Lisätunnit ja käytön lisäisyys'],
['KU687','up-rautavaara-01','Hoiva','Kokeile vapaaehtoisuuteen perustuvaa yhteisöllistä arkiapua','Saavutettavuus, palkaton aika ja koettu hyvinvointi']];
const metricSource={population:source(regionFile,{table:R.population.url,sha256:sha(regionFile)}),jobs:source(regionFile,{table:R.jobs.url}),employed:source(regionFile,{table:R.employed.url}),age:source(ageFile,{table:S.observedAge.sources[0].url,sha256:sha(ageFile)})};
const ratio=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?100*a/b:null;
const paths=candidates.map(([code,id,theme,intervention,indicator])=>{const p=y=>cell(R.population,code,y,'vaerak-vaesto'),age=S.observedAge.rows[code+':2025'],jobs=cell(R.jobs,code,2024),employed=cell(R.employed,code,2024);return {id,code,region:R.population.labels[R.population.ids[0]][code],title:intervention,theme,metrics:{population1990:p(1990),population2015:p(2015),population2025:p(2025),change2015to2025:ratio(p(2025)-p(2015),p(2015)),jobs2024:jobs,employed2024:employed,selfSuff2024:ratio(jobs,employed),age65Plus2025:age?ratio(age[3]+age[4]+age[5],age[0]):null,age85Plus2025:age?ratio(age[5],age[0]):null},intervention,indicator,baselineYear:null,targetYear:2030,status:'ehdotettu',expectedEffect:'Tutkittava vaikutus, ei vaikutusennuste',evaluation:'Kerää lähtötaso ennen pilottia; vertaa soveltuvaan verrokkialueeseen; tarkista kustannusten ja työn siirtymät.',guardrail:'Ei heikennetä saatavuutta, turvallisuutta eikä vapaaehtoisuutta.'};});
const regional={schema:2,version:'2.0.0',generatedAt:date,description:'Harkinnanvaraiset kuntaprofiilit aiemmista StatFin-poiminnoista. Ei edustava otos, alueiden sijoitus tai vaikutusarvio. Pilottimittareille ei ole keksitty lähtötasoja.',metricSource,paths};
const lines=read('README.md').split('\n');const headings=[{phase:2,title:'Analyysikompassi',startLine:1}];for(let i=0;i<lines.length;i++){const m=lines[i].match(/^#{1,4} Vaihe (\d+)\s*[:–-]?\s*(.*)$/);if(m&&+m[1]<=77)headings.push({phase:+m[1],title:m[2],startLine:i+1});else if(/^## Tutkimusmoduuli – Työllisyydestä/.test(lines[i]))headings.push({phase:43,title:lines[i].slice(3),startLine:i+1});}
const next=lines.findIndex(l=>/^### Vaihe 78/.test(l));const end=next>=0?next-1:lines.length-1;const phaseIndex=headings.map((h,i)=>({...h,endLine:(headings[i+1]?.startLine??end+1)-1,provenance:source('README.md',{startLine:h.startLine,endLine:(headings[i+1]?.startLine??end+1)-1})}));
const phaseMap=new Map(phaseIndex.map(h=>[h.phase,h]));
const classes={A:'Tilastohavainto',B:'Tutkimus- tai viranomaisarvio',C:'Johdettu laskenta',D:'Tulkintakehys',E:'Testattava hypoteesi',F:'Havainnollistava skenaario',G:'Toimenpide-ehdotus',P:'Julkaisukuvaus',M:'Tarkistamaton vanha merkintä'};
const records=phaseIndex.map(h=>({id:'vaihe:'+h.phase,type:'julkaisukuvaus',evidenceClass:'P',evidenceLevel:'tarkistettava',status:'dokumentoitu',phase:h.phase,title:h.title,description:'Moduulin dokumentaatio ja rajaukset; ei itsenäinen tutkimushavainto.',sourceId:'readme:'+h.phase,provenance:h.provenance,limit:'Dokumentaatio ei osoita tutkimusväitteen paikkansapitävyyttä.'}));
const findings=[
[55,'A','Työpaikkojen arvonlisä ja palkkasumma','Neljä maata, toimialakohtaiset arvonlisän, palkkasumman ja työtuntien lähdeotokset.','Keskipalkka ei ole mediaani.'],
[56,'C','Tuottavuuseron hajotelma','Samanaikainen tasoero jaetaan toimialan sisäiseen eroon ja työpanososuuksien eroon.','Kirjanpidollinen hajotelma, ei kausaalinen kasvutilinpito.'],
[57,'A','A64:n puuttuvat havainnot','Ruotsin 2025 ja Norjan 2024–2025 toimialahavainnot ovat huomattavan vajaita.','Puuttuvaa ei korvata nollalla.'],
[58,'C','Korvautumissuhde','Positiivisten ja negatiivisten toimialakontribuutioiden suhde kuvaa tuotannon rakenteellista vaihtumista.','Ei kausaalinen vaikutus eikä tuntituottavuus.'],
[59,'D','Osaamisesta tuotannoksi','Innovaatioindikaattorit ryhmitellään viiteen vaiheeseen ja verrataan toteumiin.','Indeksierot eivät ole yritysten muuntumisasteita.'],
[60,'A','Suomen arvonlisä ja työpanos 2025','Arvonlisä 246,255 mrd. €, BKT 281,714 mrd. €, 4 224 milj. työtuntia.','Eri aineistovintaažit; ei henkilökohtainen ansainta.'],
[60,'F','Uudistumisvajeen vastinlaskelma','Verrokin tuottavuuskasvun soveltaminen Suomen toteutumaan havainnollistaa vaihtoehtoista polkua.','Ei mitattu menetys eikä ennuste.'],
[61,'G','Toimialaveturien vaihtoehdot','17 disjunktia NACE-ryhmää muodostavat ehdollisen uudistumissalkun.','Painot ovat oletuksia, eivät suositus tai ennuste.'],
[66,'A','Kuntien väestö ja työpaikat','308 kunnan väestötiedot 1990–2025; työpaikat 1987–2024.','Vuoden 2026 kuntajako; 2025 työpaikkarivi ei ole nolla.'],
[66,'C','Työpaikkaomavaraisuus','Työpaikat sijainnin mukaan jaettuna työllisillä asuinpaikan mukaan × 100.','Ei työllisyysaste eikä yksittäisen asukkaan työpaikka.'],
[67,'F','Asuttamisen elinkaarikustannus','Synteettinen tieverkkolaskelma erottaa geometrisen väestömuutoksen ja verkon sopeutumisen.','Ei todellista verkon kustannusarviota.'],
[68,'A','Asuntojen kaupankäynti','Vanhojen osakeasuntojen neliöhinnat ja kaupat; aineistomuutos 2020.','Neliöhinta ei ole laatuvakioitu hintaindeksi.'],
[68,'F','Asuntoloukun herkkyys','Myynnin nettovarat ja uuden asunnon omarahoitus erotetaan.','Ei todellinen lainalupaus tai arvonmääritys.'],
[69,'C','Valuuttakurssin vertailu','Markka muunnetaan euroyksiköksi kertoimella 5,94573.','Muunnos poistaa rahayksikön katkoksen, ei historiallista kurssimuutosta.'],
[70,'A','Palveluvastuun sektorimuutos','Sote ja pelastustoimi siirtyivät hyvinvointialueille 2023, Helsinki erillinen.','Sektorimuutos ei ole säästö.'],
[70,'A','Kuntien ikärakenne','308 kunnan 2025 ikäryhmittäinen väestöhavainto.','2050 jatko ei ole virallinen ennuste.'],
[71,'B','Neuvottelurakenteet ja luottamus','OECD:n sopimuskattavuus ja luottamuskysely rinnakkaisina lähdeotoksina.','Ei osoita sopimusjärjestelmän kausaalista vaikutusta.'],
[71,'E','Instituutioiden uudistumisviive','Päätösten valmistelu, korjauskierrokset ja toimeenpano voivat vaikuttaa uudistuksen nettohyötyyn.','Testattava mekanismi, ei päätelty maaero.'],
[72,'B','Uudistusten aikajaksot','Kymmenen lähteistettyä pohjoismaista tapausta; valmistelu, päätös, toimeenpano ja arviointi erikseen.','Ei edustava otos eikä vältettävissä olevan viiveen estimaatti.'],
[72,'F','Viiveen vaihtoehtoiskustannus','Havainnollistava nettonykyarvoero voi olla myös negatiivinen.','Ei todellinen kustannusarvio.'],
[73,'A','Eläkkeellesiirtymisiän odote','Suomen tavoite 62,4 vuotta ja toteuma 63,2 vuotta vuonna 2025.','25-vuotiaan vakuutetun odote, ei lakisääteinen eläkeikä eikä kausaalivaikutus.'],
[73,'B','Uudistuksen tavoitteet ja pysyvyys','15 tavoitekohtaista arviointiriviä kymmenestä tapauksesta.','Ei yhteismitallista kokonaisarvosanaa.'],
[73,'F','Julkinen ja yhteiskunnallinen säästö','Skenaario erottaa bruttomenon, resurssikustannuksen, palkattoman ajan ja laadun.','Ei toteutunut uudistusarvio.'],
[74,'B','Historiallinen vastuunjako','13 lähteistettyä päätöstä 1852–2025.','Sektorimuutos ei yksin osoita resurssivaikutusta.'],
[74,'A','Kotitaloustuotanto','StatFin 12qx, 2009–2022, kansantalouden tilinpidon ulkopuolinen tuotanto.','Metodimuutos 2022; ei suoraan käytettävissä oleva resurssi.'],
[74,'C','Sektorien nettovirrat','Rahamaksu vähennetään maksajalta ja lisätään saajalle.','Rahamaksu ei ole yhteiskunnan resurssikäyttö.'],
[74,'F','Velan ajallinen jakautuminen','Tasalyhennykset ja reaalikorko 2026–2050; suhteutus 20–64-vuotiaisiin.','Ei sukupolvittainen nettomaksurasite.'],
[75,'D','Neljän kyvyn kehys','Suojaava, palauttava, uudistava ja rahoittava kyky.','Laadullinen tutkimuskehys, ei kokonaisarvosana.'],
[75,'F','Säästö, siirtymä ja ehkäisy','Kolme vaihtoehtoista kuvitteellista toimenpidettä suhteessa vertailupolkuun.','Ei ennuste, vältettävä kaksoislaskenta.'],
[76,'G','Viisi voimavarapoolia','Energia, tilat, osaaminen ja työ, koneet ja välineet, hoiva ja arkiapu.','Pilottiehdotuksia; ei todistettuja hyötyjä.'],
[76,'F','Tulosperusteinen rahoitus','Oletettuun julkiseen bruttohyötyyn sidottu ehdollinen tulosmaksu.','Ei rahoitussopimus tai kannattavuusarvio.'],
[77,'G','Neljän kyvyn uudistumisohjelma','12 toimenpidettä neljällä ajanjaksolla, suojarajat, riippuvuudet ja arviointiehdot.','Tutkimusehdotus, ei hallitusohjelma eikä säästöennuste.']
];
for(const [phase,evidenceClass,title,description,limit] of findings){const h=phaseMap.get(phase);records.push({id:'ttt:'+phase+':'+(records.filter(r=>r.phase===phase).length),type:'tutkimusmerkintä',evidenceClass,evidenceLevel:({A:'mitattu',B:'lähteetodistettu',C:'looginen',E:'hypoteesi'})[evidenceClass]||'tarkistettava',status:'lähdemoduuli dokumentoitu',phase,title,description,limit,sourceId:'readme:'+phase,provenance:h.provenance});}
const legacy=json('data/tutkimusrekisteri-legacy.json');
for(const old of legacy.records){records.push({id:old.id,type:'vanha merkintä',evidenceClass:'M',evidenceLevel:'tarkistettava',status:'tarkistettava',title:old.title,description:old.description,limit:'Alkuperäinen lähdeviite ja tarkiste eivät olleet varmennettavissa tästä otoksesta. Ei käytetä mekanismin näyttönä.',sourceId:'legacy:'+old.id,provenance:{sourceRepo:'tilastomuuttujat/TTT',sourceCommit:original,sourcePath:'observatorio/data/tutkimusrekisteri.json'}});}
for(const r of records){r.revisionHistory=[{date,author:'TTT',change:r.evidenceClass==='M'?'Vanha merkintä erotettu varmennettavista lähteistä':'Lähdeankkurointi ja näytön lajittelu',previousFingerprint:null}];r.fingerprint=rebuildFingerprint(r);}
const registry={schema:3,version:'2.0.0',generatedAt:date,description:'Julkaisuhakemisto ja tutkimusmerkinnät. Luokka kertoo näytön lajin, ei vahvuusjärjestystä. Ankkuri todentaa aiempaan dokumentaatioon kuulumisen, ei riippumatonta tutkimusvalidointia.',fingerprintAlgorithm:'sha256',classes,phaseIndex,documentationGaps:[{phase:1,reason:'Vaiheen 1 otsikkoa ei löytynyt README-otoksesta; ei päätellä sisältöä.'}],comparisonReviews:[],records};
const specs=[
['mek-001','asuminen','Asuntovarallisuus ja liikkuvuus','Asuntovarallisuuden heikko realisoitavuus voi rajoittaa muuttoa työpaikan perässä.',[68],[],['Asuntojen kauppamäärä','Kuntien välinen muuttoliike']],
['mek-002','palvelut','Palveluverkon ja väestön eritahtisuus','Väestön muuttuessa kiinteä palveluverkko voi lisätä kustannusta tai siirtää työtä läheisille.',[66,70,74],[],['Väestö','Ikäjakauma','Palkaton työ']],
['mek-003','talous','Arvoketjun ja ansaintakyvyn eriytyminen','Tuotannon kasvu ei välttämättä muutu riittäviksi työtuloiksi ja julkiseksi rahoituspohjaksi.',[55,56,60],[],['Arvonlisä','Palkkasumma','Työtunnit']],
['mek-004','hallinto','Uudistusviive ja vaihtoehtoiskustannus','Toimeenpanon lykkääminen voi vähentää tai lisätä nettonykyarvoa.',[72,73],[],['Päätös- ja toteutusvuosi','Vaikutusten pysyvyys']],
['mek-005','hallinto','Instituutiot ja uudistumiskyky','Neuvottelurakenteet voivat tukea koordinaatiota tai hidastaa muutoksia.',[71,72],['mek-004'],['Sopimuskattavuus','Valmistelun kesto']],
['mek-006','uudistus','Neljän kyvyn yhteensovitus','Suojaavan, palauttavan, uudistavan ja rahoittavan kyvyn epätasapaino voi heikentää tulevaa toimintavaraa.',[75,77],['mek-002','mek-003','mek-005'],['Eri kykyjen omat mittarit']],
['mek-007','talous','Työn tuottavuus ja työpanos','Tuottavuuden ja työtuntien erilainen kehitys vaikuttaa tuotannon kasvuun.',[56,57,60],[],['Reaalinen arvonlisä/tunti','Työtunnit']],
['mek-008','uudistus','Osaamisen kaupallistaminen','Osaamisen hyödyntämisen esteet voivat rajoittaa kotimaista tuotantoa.',[58,59,61],['mek-007'],['T&K','Uusi arvonlisä']],
['mek-009','talous','Kustannusten siirtyminen','Yhden budjetin säästö voi kasvattaa yhteiskunnan resurssikuluja.',[73,74,75],['mek-002'],['Julkinen netto','Kotitalouksien aika','Laatu']],
['mek-010','uudistus','Vajaat voimavarat','Jakamis- ja kohtaantomalli voi aktivoida vajaita resursseja, jos lisäisyys toteutuu.',[75,76],['mek-009'],['Lisäisyys','Käyttöaste','Koordinointikulut']],
['mek-011','alueet','Työpaikkojen ja väestön kohtaanto','Työpaikkojen ja väestön eri sijainnit voivat lisätä liikkuvuus- tai asumistarvetta.',[66,68],['mek-001'],['Työpaikkaomavaraisuus','Väestönmuutos']],
['mek-012','talous','Sopeutumismekanismin muutos','Valuuttakurssijärjestelmä voi muuttaa kustannusten ja kilpailukyvyn sopeutumistapaa.',[69],[],['REER','Yksikkötyökustannus','Työllisyys']],
['mek-013','hallinto','Tavoitteen ja kokonaisvaikutuksen ero','Tavoitteen saavuttaminen ei yksin osoita yhteiskunnan nettovaikutusta.',[73,74],['mek-004','mek-009'],['Tavoite–toteuma','Kokonaisresurssit']],
['mek-014','uudistus','Pilotista laajennukseen','Todennettu lisäisyys ja kustannusten siirtymättömyys voivat rajata laajentamista.',[76,77],['mek-006','mek-010','mek-013'],['Arviointiehdot','Suojarajat']]];
const mechanisms=specs.map(([id,theme,title,longEffect,phases,dependencies,measurableIndicators])=>({id,theme,title,type:'rakenteellinen',evidenceClass:'E',confidence:'tarkistettava',longEffect,dependencies,dependencyMeaning:'Käsitteellinen tutkimuskytkös, ei osoitettu kausaalinen suunta.',sources:records.filter(r=>phases.includes(r.phase)&&r.evidenceClass!=='P').map(r=>r.id),measurableIndicators,alternativeExplanation:'Myös väestö-, suhdanne-, toimiala- ja instituutioerot voivat selittää havaittua muutosta.',limit:'Tutkimushypoteesi; testattava erikseen, ei vaikutuskerrointa.'}));
const graph=Object.fromEntries(mechanisms.map(m=>[m.id,mechanisms.filter(n=>n.dependencies.includes(m.id)).map(n=>n.id)]));
const model={schema:2,version:'2.0.0',generatedAt:date,description:'Käsitteellinen tutkimusverkosto. Riippuvuudet eivät ole kausaalitodisteita; mahdolliset palautekytkennät tutkitaan erikseen.',mechanisms,dependencyGraph:graph};
for(const [f,d] of [['uudistumispolut.json',regional],['tutkimusrekisteri.json',registry],['mekanismitietomalli.json',model]]){const out=JSON.stringify(d,null,2)+'\n',p=path.join(root,'data',f);if(process.argv.includes('--check')){if(fs.readFileSync(p,'utf8')!==out)throw Error('Ei toistettavissa: '+f);}else fs.writeFileSync(p,out);}
console.log(paths.length+' kuntaprofiilia; '+phaseIndex.length+' julkaisuviitettä; '+records.length+' rekisteritietuetta; '+mechanisms.length+' mekanismia.');
