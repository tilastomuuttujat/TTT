# Analyysikompassi – vaihe 2

Kompassi on staattinen HTML-sovellus. Lähderepot säilyvät itsenäisinä, eikä välineitä kopioida TTT:hen.

- `index.html`: käyttöliittymä ja haku
- `moduulit.js`: kahdeksan suuntaa (`ATLAS_DIRECTIONS`) ja moduulirekisteri (`ATLAS_MODULES`)
- `tests/catalog.test.cjs`: rekisterin ja käyttöliittymälogiikan testit (Node.js, ei ulkoisia riippuvuuksia)

## Moduulin tiedot

`id` pysyvä lähdepolkuun perustuva tunniste, `direction` ensisijainen tarkastelusuunta, `repo` ja `path` lähderepo ja tiedosto, `title`, `description`, `href` julkaisuosoite, `tags` hakusanat ja `legacy` vanhojen tarkistamattomien näkymien tunniste.

Lisää väline vain kerran ja luokittele se ensisijaisen tutkimuskysymyksen mukaan. Haku kattaa kaikki suunnat valittaessa koko rekisteri. Vanhemmat kuntavisualisoinnit ovat oletuksena piilossa. Linkit avautuvat uuteen välilehteen.

## Inventointi 20.12.2026

96 rekisteritietuetta seitsemästä reposta; 94 oletuksena näkyvää ja kaksi vanhempaa kuntavisualisointia.

- TTT: julkiset atlas-, verkosto-, kartta-, artikkeli- ja simulaattorinäkymät. Pääosin uusin versio, ei ylläpitoeditoreita, testisivuja tai vanhoja saman näkymän versioita.
- muutoksen-kartta: julkaisutyönkulussa määritellyt analyysireitit. Peilin versiot 1 ja 2 jätetty pois uuden version rinnalta.
- vivid-data-visions: standalone-sovelluksen hash-reitit (ei virheellisiä alihakemistolinkkejä).
- hyvinvointivaltion-atlas: atlas ja tieto-lukunäkymä.
- nordic-data-benchmark: työpöytä ja yksittäiset moduulit `#ws=`-tilalinkillä. Moduli003 ja moduli013b jätetty pois päällekkäisinä versioina.
- municipalities ja kuntatilastomuuttujat: valitut vanhemmat näkymät erikseen rajattavina. Esimerkiksi municipalities/index.html:n puuttuvat paikalliset riippuvuudet havaittu, joten tämä linkki poistettu päävalikoimasta. Muihin vanhoihin kokeiluihin ei ole tehty kattavaa toimivuusarviota.

Lähdepolut tarkastettu repoista, modernien reittien osoitteet reitti- ja julkaisumäärityksistä. Tämä ei ole HTTP- tai selaintoimivuustarkastus eikä aineistojen sisällöllinen varmennus. Osassa näkymiä data voi päivittyä tai olla keskeneräistä.

## Testaus

```sh
node observatorio/tests/catalog.test.cjs
```

## Vaihe 3 – yhteinen tutkimuskonteksti

`konteksti.js` sisältää teemarekisterin, maakunnat (19, alueellinen-vaesto.json), verrokkivalinnat, URL-tilan ja sovittimet. Kompassin osoite säilyttää parametrit `teema`, `alku`, `loppu`, `maakunta` ja `verrokit`. Suunta säilyy hashissa. Oletusaika on 1990–2025; tyhjä teema, maakunta tai verrokkiasetus tarkoittaa, ettei rajausta pyydetä. Tutkimuslinkin voi kopioida tai jakaa osoiteriviltä.

Sovitettu avaus ei muuta kohdesovelluksen lähdekoodia. Se käyttää vain tarkistettuja parametreja ja näyttää sovituksen, puuttuvat valinnat sekä linkin ilman yhteisiä rajauksia. Muut moduulit avataan alkuperäisessä osoitteessa. Konteksti ei synkronoidu takaisin kohdesovelluksesta; avoin kompassi säilyttää valinnat.

| Kohde | Lähdekoodista tunnistettu rajapinta | Huomio |
| --- | --- | --- |
| TTT Pohjoismainen peili 6 | `readURL`: alku, vuosi, verrokit, valitut, mittari | Diskreetti alkuvuosi ja kohdevuosi, ei rajattu koko aikaväli. Syntyvyys avaa kokonaishedelmällisyyden mittarin. |
| Muutoksen kartan peili 3 | `validateSearch`, JAKSOT ja tila | Diskreetti alku, enintään 2024, syntyvyys väestöryhmän kautta. |
| TTT Alueellinen eriytyminen | `readDeepLink`, `applyDeepLink`: teema, maakunta, jakso | 1990–2025 perusikkuna, kohde sovittaa sarjakohtaiset vuodet. Ennusteiden aikajakso jätetään kohteelle. |
| Muutoksen kartan skanneri | `kohde`, DEFAULT_TARGET | Syntyvyyden hedelmällisyysmittari; a/b ovat vertailuvuosia, eivät aikaväli, joten niitä ei käytetä jakson rajaukseen. |
| Muutoksen kartan selitykset | `ilmio=syntyvyys` | Vain todettu ilmiö. |
| Muutoksen kartan mikroskooppi | `vuosi`, Y0–Y1 | Kohdevuosi 1870–2025. |
| TTT Murrosverkosto | `readUrl`: linssi, murrosverkosto.json | Teemaan liittyvä, ei identtinen, tulkintalinssi. |
| TTT Arviointikartta ja Murroskartta | `readState`: hash y=alku-loppu | Aikaväli 1850–2050, ei automaattista linssikohdistusta. |
| TTT Säädössimulaattori 6 | `readState`: f, Y0/Y1 | Simulaation kohdevuosi 2025–2050, ei historiallinen havainto. |
| TTT Yhteiskunnan suunnan simulaattori | `urlToState`: ls, le, year | Elämänpolun jakso 2000–2050, ei yleinen historiallinen suodatus. |

Kohteita 11 kaikkiaan, mutta aktiivisten sovitinten määrä riippuu valitusta kontekstista. Sovellus ei väitä julkaisujen tai niiden lähdedatan olevan selaimessa varmennettuja; tarkistettu lähdekoodin tulkinta ja ohjelmallisesti tuotetut linkit. `tests/catalog.test.cjs` tarkistaa myös sovittimet, kontekstin säilymisen, virheelliset vuosivälit ja yhteensopivien välineiden suodatuksen.

## Vaihe 4 – yhteinen sanasto

`sanasto.js` sisältää versionoidun yhteisen tunnistekerroksen (teema, aikakausi, maakunta, maa, mittari ja avainkäsite). `sanasto.html` on haku- ja tarkastelunäkymä; kompassin teema- ja maakuntavalinnat luetaan samasta rekisteristä. Aikakausi valitsee vuosivälin, mutta URL-parametrit säilyvät ennallaan.

Tunnisteet ovat pysyviä: `theme:syntyvyys`, `period:1946-1975`, `region:MK02`, `metric:fertility.tfr`, `concept:toimintavara`. Älä käytä nimeä avaimena äläkä vaihda vanhaa tunnistetta nimen muuttuessa. Lähteen paikallinen tunniste säilytetään `mappings`-taulukossa yhdessä lähdetiedoston kanssa. Lähdekohdistuksen suhde kuvaa lähdetermiä suhteessa yhteiseen tunnisteeseen: exact (nimike tai rajaus), broader, narrower, related, source-series tai same-family. Kohdistukset ovat toimituksellinen pilotti, eivät tilastollisen vastaavuuden todistus, kausaalisuhteita tai lähdejärjestelmien migraatio. Mittariin liittyvän vertailun edellytykset on tarkistettava lähteestä.

Aikakaudet perustuvat vivid-data-visionsin theme-coverage-jaksoihin; 2026–2050 on erillinen skenaarioikkuna. Maakuntakoodit noudattavat alueellisen väestöaineiston 2026 aluejakoa. Avainkäsitteet ovat työmäärityksiä; mahdolliset ilmiölinkit eivät tarkoita lähteen omaa käsitetunnistetta. Täydentäminen: tarkista lähde-ID ja määritelmä, lisää kohdistus ja aja `node observatorio/tests/catalog.test.cjs`. Vaihe 5 voi hyödyntää yhteisiä tunnisteita tutkimuspolkujen ja päällekkäisten työkalujen jäsentämisessä.


## Vaihe 5 – temaattiset tutkimuspolut

`tutkimuspolut.js` sisältää kuusi toimituksellista tutkimuspolkua ja 33 askelta, jotka viittaavat moduuli- ja sanastotunnisteisiin. `polut.html` näyttää tutkimuskysymyksen, askelkohtaisen tarkistusohjeen, kohdevälineen, välittyvät ja välittämättä jäävät rajaukset sekä liittyvät yhteisen sanaston käsitteet. Kompassi suosittelee polkua valitun teeman tai siihen liittyvän teeman perusteella; ohjattu polku vaihtaa pääteeman valittuun tutkimusaiheeseen ja säilyttää aikavälin, maakunnan ja verrokit. Syntyvyyden alueaskel käyttää nimenomaisesti väestöä taustateemana. Simulaatiot avataan olemassa oleviin välineisiin, eivätkä ne tuota tässä käyttöliittymässä uusia ennusteita.

Polun URL-parametrit: `polku`, `askel`, `valmis` ja `polkukonteksti` (normalisoidun kontekstin tunniste). Läpikäyntimerkinnät säilyvät samalla tutkimuslinkillä ja nollautuvat polun tai kontekstin vaihtuessa; ne eivät kuvaa näytön vahvuutta. Kohdevälineet eivät synkronoi tuloksia takaisin. Testi kattaa tunnisteiden eheyden, kaikki kahdeksan tarkastelusuuntaa, URL-tilan, kontekstin, etenemisen sekä polkunäkymän ohjelmallisesti. Uuden polun lisääminen ei edellytä lähdesovellusten muuttamista.

## Vaihe 6 – yhteinen tutkimuspöytä

`tutkimuspoyta.html` kokoaa käyttäjän omat kirjaukset kahdeksaan tyyppiin (tilastohavainto, historiallinen tapahtuma, mekanismi, tutkimusnäyttö, vastanäyttö, hypoteesi, päätelmä ja skenaario). Kompassin välinekortista ja polun vaiheesta avautuu lomake, jossa konteksti, välinetunniste ja mahdollinen polku/vaihe ovat valmiina. Lähde, linkki, rajaukset, oma tarkistustila, sanastotunniste ja viittaukset muihin kirjauksiin ovat erillisiä kenttiä. Syntyvyyspolun alueaskel tallentaa väestörajausta kuvaavan erillisen vaihekontekstin.

`tutkimuspoyta.js` sisältää versionoidun skeeman, syötteiden tarkistuksen, haku- ja vientilogiikan. Tallennus on paikallinen (`localStorage`, avain `ttt.observatorio.tutkimuspoyta.v1`), ei automaattista verkkotallennusta tai yhteiskäyttöä. JSON-vienti on varmuuskopio kaikista kirjauksista; Markdown-vienti ryhmittelee rajatun näkymän tyypeittäin. JSON-tuonti lisää uudet tunnisteet eikä ylikirjoita vanhoja tai ristiriitaisia. Muut laitteet eivät synkronoidu. Selaindatan tyhjennys poistaa paikalliset kirjaukset. Usean välilehden muutoksissa vanhentunut näkymä ei ylikirjoita uutta tallennusta. Tarkistustila on käyttäjän oma merkintä, ei automaattinen varmennus. Polun eteneminen ei tarkoita näytön vahvistamista. Lähdesovelluksista ei lueta tietoja automaattisesti.

## Vaihe 7 – päättelyverkosto

`paattelyverkosto.html` avaa paikallisen tutkimuspöydän kirjauksen keskiöön ja näyttää sen saapuvat ja lähtevät suhteet, myös eri teemoista. Solmusta voidaan siirtyä toiseen kirjaukseen. Verkostossa on kuusi suunnattua suhdetyyppiä: tukee, haastaa, mahdollinen vaikutus, ajallinen yhteys, tarkentaa ja liittyy. Kukin suhde sisältää perustelun, oman tarkistustilan sekä valinnaisen lähteen ja linkin. Tarkistetuksi merkitseminen vaatii lähteen. Suhteiden lukumäärät eivät mittaa näytön vahvuutta. Verkosto ei päättele kausaliteettia automaattisesti. Aiemmat `refs`-viittaukset piirretään luokittelemattomina ja säilytetään erillään uusista suhteista.

Tallennusmuoto on versio 2: suhteet ovat lähtökirjauksen `relations`-taulukossa. Versio 1 luetaan ilman tietohävikkiä; puuttuva suhdeluettelo tulkitaan tyhjäksi. Sama localStorage-avain säilyy, ja pöydän JSON-varmuuskopio sekä Markdown-raportti sisältävät suhteet. Vanhat versiot eivät voi turvallisesti lukea uutta versiota. Päivitä vanha välilehti ennen muokkaamista. Kirjauksen poisto jättää muista kirjauksista tulevat viittaukset näkyviksi puuttuvina päätepisteinä. Suhteen poisto ei poista kirjauksia. JSON-tuonti ei ylikirjoita ristiriitaisia kirjauksia eikä tee automaattista suhteiden yhdistämistä. Kaikki kirjaukset ja suhteet säilyvät vain paikallisessa selaimessa; ei Neon-/Supabase-synkronointia.

## Vaihe 8 – Turso ja Neon

Kompassin `aineistot.html` avaa kaksi paikallista julkista otosta: Muutoksen kartan Turso-viennin (`perinto-turso.json`, 525 sarjaa) sekä Hyvinvointivaltion atlaksen Neon-ilmiöketjut (`reasoning-chain.json`, 196 ilmiötä ja 198 siirtymää). Lähdecommitit ja vientiajot ovat `data/lahteet.json`-tiedostossa. Julkista Turson laajaa luetteloa voidaan hakea erikseen vivid-data-visionsin Pages-julkaisusta; sarjatiedoston SHA-256 tarkistetaan ennen käyttöä. Neonin julkaistun atlas.json-tilannekuvan havaintoja ja väitteitä voi hakea erikseen Hyvinvointivaltion atlaksen Pagesista. Verkkolukujen saatavuus riippuu lähteen julkaisusta ja CORSista; tallennetut otokset toimivat ilman näitä verkkolukuja. Ei tietokanta-avaimia selaimessa eikä Supabase-fallbackia.

Valittu havaintorivi tai Neonin tietue tuodaan tutkimuspöydälle omalla pysyvällä lähdetunnisteella (SHA-256 lähteen ja havaintorivin identiteetistä), version ja alkuperän kanssa. Tuonti ei korvaa aiempaa kirjausta, ei vahvista tutkimusnäyttöä eikä rakenna kausaalisuhteita automaattisesti. Turso-otoksen vuosiperuste ja yksikkö eivät aina ole täydellisiä; puuttuva arvo ei muutu nollaksi. Julkisen Turso-viennin desimaaliteksti ja ryhmäkentät säilytetään kirjauksen tekstissä. Tallennusmuoto 3 lukee myös versiot 1 ja 2; uudet alkuperäkentät säilyvät muokkauksissa ja JSON-/Markdown-viennissä.

Otokset päivitetään Actions → **Refresh Observatorio public Turso and Neon snapshots**. Skripti hakee julkiset lähdetiedostot täsmällisestä commitista ja validoi molemmat ennen tiedostojen vaihtoa. Jos haku tai testit epäonnistuvat, uusi commit jää tekemättä. Ei uutta tietokantasiirtoa tai kirjoitusta.

### TTT:n Supabase-migraation rajaus

- `scripts/export-atlas-statistics.mjs` ja `Export Atlas Statistics JSON from Turso` käyttävät nyt Turson `public__statistic_series` ja `public__statistic_values` -tauluja (vanha 12 sarjan Atlas-rajapinta, ei laaja indicator-sarjasto). Vain julkaistujen sarjojen arvot, read-only SQL, ei Supabase service role -avainta. Vanha JSON säilytetään, jos luku tai validointi epäonnistuu. Aiemman tiedoston lähdemerkintää ei vaihdeta ennen onnistunutta Turso-ajoa.
- TTT-repositorion Actionsissa on asetettava lukukelpoinen `TURSO_AUTH_TOKEN`-salaisuus, jos sitä ei vielä ole. `TURSO_DATABASE_URL`-muuttuja on valinnainen; oletus osoittaa samaan murrosmatriisi-Tursoon kuin vividin migraatioskriptit. Älä laita salaisuutta GitHub-tiedostoihin tai selaimeen.
- Vanha `Export Atlas JSON` -työnkulku kutsuu nyt samaa Turso-tilastovientiä. Artikkeli-, liite-, murrosatlas- ja muiden staattisten JSONien kokonaisvienti on jätetty tarkoituksella muuttamatta, kunnes niiden julkisuusrajaukset ja Turso-kuva-arkiston osoitteet varmistetaan. Vanha Supabase-kokonaisvienti ei enää ylikirjoita näitä aineistoja.
- `admin.html`, `admin1.html` ja `suomen_rakennemuutosten_atlas.html` sisältävät vielä Supabaseen viittaavia ylläpito- tai auth-polkuja. Muutoksen kartan Supabase-integraatiohakemisto ja Nordic Data Benchmarkin vanha Supabase-moduulikuvaus ovat erillisiä tarkistuskohteita. Näitä ei tulkita Turso-yhteydeksi eikä muuteta ilman niiden toiminnan erillistä auditointia. Historiallisten JSON-lähdemerkintöjen muuttaminen ilman uutta vientiä olisi virheellistä.

## Vaihe 9 – viiden repon migraatiotarkastus

`migraatiotarkastus.html` yhdistää committeihin lukitun lähdekoodi- ja julkaisuajotarkastuksen (`data/migraatiotarkastus.json`) ja erillisen automaattisen signaaliotoksen (`data/migraatio-signaalit.json`). P0-havainnot käsitellään ensin: Nordic Data Benchmarkin tietoputken validointi ja pseudoarvojen erottaminen tutkimusdatasta. P1-havainnoissa erotellaan luku, kirjoitus, tunnistautuminen ja tallennuspalvelu; Supabase-historiaviitteitä tai migraatiotyökaluja ei poisteta automaattisesti.

Actions → **Audit Atlas data migrations** tuottaa päivitettävän signaaliraportin artefaktiksi. Manuaalinen ajo ilman tietokantatunnuksia, ei tietokantayhteyksiä eikä muiden repojen koodin suorittamista. Tallenna tarkistettu JSON TTT:hen erillisellä commitilla, jos haluat päivittää selainraportin; käsin arvioitu raportti pysyy omassa lähdecommitissaan. Skanneri ohittaa generoidut, suuret, nimetyt salaisuustiedostot ja useimmat data-JSONit; signaalit eivät osoita aktiivista käyttöä. Aja paikallisesti `node scripts/test-audit-repositories.mjs`.

## Vaihe 10 – Nordic Data Benchmarkin lukupolku

Nordic-repon [korjauscommit](https://github.com/tilastomuuttujat/nordic-data-benchmark/commit/b5ce5b0366d584d77b7f79c86db09b8c783acfa1) erottaa Turso-viennin tutkimustilan vanhasta synteettisestä esittelytilasta, korvaa elinkaarikoordinaatiston suoran Supabase-haun historiallisella J-koodiluokituksella ja korvaa rikkinäisen tietoputkiajurin vain lukevalla validoinnilla. Turso-otos sisältää 12 valittua sarjaa ja 208 lähdearvoa. Ei tietokantakirjoituksia eikä vanhojen analyysivaiheiden automaattista siirtoa. Vaiheen 9 raportti säilyy alkuperäisten commitien tarkastuksena.

## Vaihe 11 – yhteinen indikaattorirekisteri

`indikaattorirekisteri.html` kokoaa 5 reposta lähdekohtaiset mittarit ja metatiedot. `data/indikaattorirekisteri-lahteet.json` lukitsee lähdecommitit; `data/indikaattorirekisteri.json` on hakemisto ja numeroidut JSONit sisältävät tietueet (SHA-256 tarkistetaan). Sama avain ei tarkoita samaa mittaria. TTT:n 525 sarjan kopio on todettu identtiseksi Muutoksen kartan lähteen kanssa, ja Nordic-valikoiman 12 sarjaa vastaavat otosta alkuperäisen ryhmän säilyttämisen jälkeen. Vividin kattavuus- ja päämittarimetatiedot, Muutoksen kartan skanneri ja Nordicin vanha luettelo säilyvät erillään. Neon-ilmiöt ovat käsitteellinen hakemisto, eivät indikaattoreita. Aineiston määrityksiä, lähdearvoja tai kausaalisuutta ei validoida itsenäisesti. Puuttuva mittayksikkö jää puuttuvaksi.

Rekisteri on lukittu tilannekuva eikä päivity automaattisesti lähdeotosten päivitysten yhteydessä. Avaa nykyinen aineisto tutkimussivulta hakutunnisteella, joka ei itsessään vahvista version vastaavuutta. `python scripts/build-indicator-register.py --check` validoi julkaistun kokonaisuuden. `python scripts/build-indicator-register.py --manifest observatorio/data/indikaattorirekisteri-lahteet.json --output candidate/indikaattorirekisteri.json` rakentaa uuden ehdokkaan lukituista julkisista GitHub-lähteistä; päivitä manifestin commitit harkiten samassa yhteydessä. Actions → **Build indicator register candidate** tuottaa tarkistettavan artefaktin eikä kirjoita tietokantoihin tai automaattisesti julkaise.

## Vaihe 12 – mittarisanasto ja harmonisointi

`mittariharmonisointi.html` tarjoaa käsitteellisen koontinäkymän. `data/mittarisanasto.json` määrittelee 10 mittariperhettä ja 58 varianttia, jotka ankkuroituvat nykyiseen sanastoon (21 mittaritunnistetta) ja täsmällisiin rekisteriavaimiin. Ensimmäisen kohdistuksen 195 tietuetta/163 avainta muodostavat kohdennetun otoksen; muut tietueet säilyvät rekisterissä kohdistamattomina. Sama avain, sama variantti tai sama yksikkömerkintä ei todista vertailukelpoisuutta. Variantin määritelmä on työmääritys, ei lähteen riippumaton tarkistus. Tietueiden alkuperäiset metatiedot säilyvät. 102 avoimelle avainosumalle ja 51 puuttuvalle yksikölle on oma jono. Jono ei väitä poikkeavia metatietomerkintöjä virheiksi eikä päättele puuttuvia yksiköitä.

`node scripts/build-metric-harmonization.mjs` rakentaa raportin nykyisistä SHA-256-tarkistetuista indikaattorirekisterin osista. `--check` tarkastaa, että julkaistu raportti vastaa niitä sekä sanastoa. Rekisteripäivityksen jälkeen rakenna ja katselmoi myös raportti; puuttunut kohdistusavain, päällekkäinen variantti, väärä sanastoviite tai vanhentunut raportti estää uuden julkaisun. Sivut eivät muodosta tietokantayhteyttä tai kirjoita dataa. Ei automaattisia yksikkömuunnoksia tai sarjojen liittämistä.


## Vaihe 13 – vertailukelpoisuuden todentaminen

`vertailukelpoisuus.html` sallii kahden rekisteritietueen valinnan, näyttää niiden määritelmät, metatiedot, lähdeversiot ja avoimet tarkistustarpeet sekä luokituksen: vertailukelpoinen, muunnettavissa, ehdollinen, ei vertailukelpoinen, tarkistamatta. Arvio koskee **paria ja ilmoitettua käyttötarkoitusta**. Sama nimi, avain, variantti tai päällekkäinen aikarajaus ei osoita vertailukelpoisuutta. Valitse myös muista kuin pilottipareista; ne ovat oletusarvoisesti tarkistamatta. Luokat eivät ole riippumatonta tilastollista validointia.

Ensimmäinen rajattu pilotti: 28 paria, 47 eri tietuetta (rekisterissä 1820). 12 identtisen Nordic/Turso-julkaisuotoksen paria merkitään vertailukelpoisiksi **ainoastaan otosidentiteetin osalta**, ei riippumattomaksi rinnakkaisnäytöksi. Kuusi EU-LFS:n Suomen, Ruotsin ja Tanskan 25–29- ja 30–34-vuotiaiden työllisyysasteparia ovat ehdollisia: ikä, yksikkö ja lähdekuvaus vastaavat toisiaan, mutta katkokset ja arvotyypit on tarkistettava. Kahdeksan paria erotetaan saman mittarin tai saman väestön sarjaketjutuksesta (ikärajat, tulokäsitteet, syntymäjärjestys, kohortin seurantahetki, väestöryhmä ja tulon hintaperusta); yksi velkasarjapari jää nimenomaisesti tarkistamatta, koska vanhan mittariluettelon sektorirajaus on epäselvä. Eri ryhmien rinnakkainen analyysi voi olla tarkoituksenmukainen, vaikka niitä ei voi yhdistää yhdeksi sarjaksi.

Yksi todellinen muunnos: Muutoksen kartan skannerin BKT/työtunti-tasosarjasta 1975=100-indeksiin, 51 vuosiparia (1975–2025); suurin ero 0,067806 indeksipistettä, sallittu 0,1. Alkuperäiset kaksi sarjariviä ovat `data/vertailusaannot.json`-tiedostossa, ja niiden SHA-256 vastaa lukittua rekisteriä (alkuperäisten JSON-kenttien kanonisointi). Muunnos on suuntaa tasosta indeksiksi ja pyöristetty; se ei oikeuta vieraiden sarjojen indeksointiin eikä tarkkaan käänteismuunnokseen.

`python scripts/build-comparability.py` rakentaa raportin; `--check` tarkistaa raportin ajantasaisuuden. Säännöt sisältävät tietueiden tarkat ID:t ja sisältötiivisteet. Rekisterin osat, harmonisointiraportti ja sääntötiedosto tarkistetaan selaimessa; muuttunut lähtöaineisto vaatii uuden katselmoinnin. Avoimet 102 avainosumaa jäävät edelleen harmonisointijonoon, eikä pilotti sulje niitä automaattisesti. Ei tietokantakirjoituksia eikä Supabase-yhteyttä.


## Vaihe 14 – yhteinen aikasarjavertailu

`aikasarjavertailu.html` avaa 1057 julkaistua vuosipohjaista sarjatietuetta kolmesta lukitusta lähdeotoksesta: TTT:n Turso-otos (525), Muutoksen kartan skanneri (520) ja Nordic Data Benchmarkin Turso-valikoima (12). Yhteensä 44 587 numeerista vuosiarvoa ja 1601 puuttuvaa vuosipaikkaa, aineistojen ilmoitettu laajin vuosirajaus 1751–2025. Nämä eivät ole kaikki riippumattomia havaintoja; esimerkiksi Nordic-valikoima sisältää tunnistettuja otoskopioita. 763 pelkkää metatietuetta jäävät rekisteriin eikä niille tuoteta lukuja. Neon-ilmiöketjut eivät ole numeerista aikasarjadataa. Vividin vaiheessa 11 inventoitu metatieto säilyy erillään; sen live-Turso-julkaisua ei liitetä lukittuun rekisteriin tällä vaiheella.

Kolme valintaa, hakusuodatus, alku- ja loppuvuosi, tarkasteluvuoden liukusäädin, alkuperäisten arvojen taulukko, CSV-vienti ja jaettava URL (a, b, c, alku, loppu). Oletus on Suomen, Ruotsin ja Tanskan 25–29-vuotiaiden työllisyysaste. Vaiheen 13 luokitukset tarkistetaan kaikilta valituilta pareilta. Ehdollisen maavertailun yhteinen asteikko vaatii käyttäjän nimenomaisen hyväksynnän ja näyttää vain kaikkien valittujen sarjojen yhteiset numeeriset kalenterivuodet. Hyväksyntä ei tallennu URLiin. Todennettu tasosta indeksiksi -muunnos vaatii hyväksynnän, säilyttää alkuperäisen arvon ja rajoittuu 1975–2025-perusjaksoon. Sama varmennettu otos piirretään kerran; molemmat lähteet ja alkuperäiset arvot näkyvät taulukossa. Muut parit piirretään erillisillä asteikoilla ilman erolaskentaa; ei oleteta vertailukelpoisuutta, interpoloida puuttuvia arvoja, ketjuteta sarjoja eikä luoda ennusteita.

`data/aikasarjat/` sisältää kolme alkuperäistä julkista lähdetiedostoa täsmällisistä vaiheen 11 committeista. Ne ovat tarkoituksellisesti erillään päivittyvästä Turso-otoksesta. `data/aikasarjavertailu.json` lukitsee SHA-256-tarkisteet, lähdecommitit ja vaiheen 13 raportin. `python scripts/build-series-comparison.py` tarkistaa lähteiden kanoniset tiivisteet, jokaisen rivin tiivisteen ja kattavuuden rekisteriä vasten; `--check` estää vanhentuneen manifestin julkaisun. Selaimessa tarkistetaan lähdetiedostojen ja rekisteriosien tiedostotiivisteet sekä vertailuraportin versio. Rekisterin päivitykseen tarvitaan vastaava uusi lukittu otos ja katselmoidut vertailusäännöt. Ei uusia tietokantakirjoituksia, ei selaimen tietokantatunnuksia eikä Supabase-fallbackia.


## Vaihe 15 – muutosskanneri

`muutosskanneri.html` ja `muutosskanneri-malli.js` muodostavat valituille 1–3 vuosiaikasarjalle muutossignaalit vaiheen 14 lukituista aineistoista (1057 sarjatietuetta, 44 587 numeerista arvoa). Samat lähdetiedosto-, rekisteri- ja vertailuraporttitarkisteet tarkistetaan ennen käyttöä. Kompassista pääsee suoraan skanneriin, ja aikasarjavertailusta välittyvät valitut ID:t sekä alku- ja loppuvuosi. Ei uusia tietokantakirjoituksia tai suoria Supabase-/Turso-yhteyksiä.

Yksittäiselle sarjalle käytetään valitun jakson peräkkäisten numeeristen vuosimuutosten itseisarvojen mediaania, vähintään 1 % vaihteluvälistä ja pientä numeerista alarajaa. Vähintään seitsemän vuosimuutosta; herkkyyskerroin 2, 3 tai 4. Trendikäänne vertailee kahta neljän peräkkäisen arvon lineaarista kulmakerrointa yhteisen rajavuoden ympärillä. Äkillinen muutos edellyttää sekä vuosiaskeleen että etäisyyden kolmen edeltävän arvon mediaanista ylittävän rajan; ensimmäistä paluuta tai mediaanin ylitystä seurataan enintään ikkunan loppuun tai katkokseen, toleranssi 0,5 × mittakaava. Tasosiirtymäehdokas: kaksi viiden vuoden ikkunaa, edeltävä trendi melko vakaa, mediaaniero yli kynnyksen ja vähintään 4/5 jälkimmäistä arvoa selvästi samalla puolella. Saman tyypin signaalit harvennetaan lähiympäristöstä (3/2/4 vuotta), vahvin ensin; tasatilanteessa tasosiirtymän suurempi yhdenmukaisuus ensin. Eri tyypit voivat kuvata samaa muutosta. Käyttäjä voi suodattaa listaa tyypin ja aikajanan ajanjakson avulla.

Eron kehitys lasketaan pareittain ja **vain** vaiheen 13 ehdolliselle maavertailulle tai todennetulle indeksimuunnokselle käyttäjän hyväksyttyä ehdot. Ensimmäisen ja viimeisen kolmen peräkkäisen yhteisen vuoden eron mediaanien itseisarvojen muutos, skaalana peräkkäisten eromuutosten mediaani ja numeerinen alaraja; vähintään 7 eromuutosta. Samaa otosta tai arvioimattomia, erillisiä käsitteitä ei verrata erolaskennalla. Alkuperäisten arvojen näkymä avataan linkistä.

Viivehaku on erillinen opt-in-tutkimus: molemmilla tietueilla lähteen aikaperuste calendar, ei identtistä otoskopiota; Pearsonin korrelaatio ensimmäisistä vuosierotuksista (samat ankkurivuodet kaikille viiveille, vähintään 15), ±1–5 vuotta. Vihje vain, jos vahvin itseisarvoinen korrelaatio on ei-nollaviiveellä ≥0,65, ylittää nollaviiveen itseisarvon vähintään 0,15 ja toiseksi parhaan vähintään 0,05. Positiivisella viiveellä B on myöhemmän vuoden muutos. Tulokset näyttävät korrelaatioprofiilin ja otoskoon. Ei kausaaliväitteitä, tilastollisia merkitsevyystestejä, puuttuvien arvojen täyttöä tai automaattista kriisien nimeämistä. Käyttökynnykset ovat eksploratiivisia; ei riippumatonta vahvistusta aikasarjojen havainto-/arviostatukselle, aikasarjakatkoille, rakenteellisen pysyvyyden tai syy-yhteyden todentamista.

URL-tila: a, b, c, alku, loppu, herkkyys ja viive; ehtojen hyväksyntä ja viivetutkimuksen suostumus eivät tallennu linkkiin. `node observatorio/tests/change-scanner.test.cjs` tarkistaa vakaat ja lineaariset sarjat, aukkojen käsittelyn, käänteen, palautumisen, tasosiirtymän, todellisen pohjoismaisen eron, yhteisen asteikon portin, tunnetun synteettisen viiveen, lukitut lähteet ja DOM-valinnat. GitHub Pages -työnkulku suorittaa testit.


## Vaihe 16 – muutossignaalien selityskerros

`selityskerros.html` avautuu kompassista tai skannerin trendikäänteen, äkillisen muutoksen, tasosiirtymän tai eron kehityksen kortista. Signaali lasketaan uudelleen vaiheen 14 lukitusta aineistosta alkuperäisillä sarjatunnisteilla, vuosirajauksella ja herkkyydellä. Parin erolaskenta edellyttää uutta hyväksyntää; URL ei välitä suostumusta. Viivevihjeet jäävät skannerin erilliseen tarkasteluun. Oma vuosihaku on mahdollista myös ilman signaalia.

Lähdekerrokset: murrosatlas (340 lähdetietuetta, joista 274 historia- ja säädösehdokasta; tulevaisuusskenaariot, sukupolviprofiilit ja analyyttiset kehykset rajattu pois), selitysatlas (14 mekanismia, 16 hypoteesia ja niiden poikkeukset/vastakohdat, 87 teemaa nimiviittauksina), Neon-julkaistu ilmiö- ja siirtymäaineisto (196 ilmiötä ja 198 siirtymää). Yhteensä 698 ehdokasta ennen hakurajausta. Säädösehdokas tunnistetaan otsikon sanastosta, ei virallisesta säädösrekisteristä. Ajoitus ja hakusanojen osumat näytetään, myös ajallisesti myöhemmät ja ajoittamattomat ehdokkaat erotetaan. Teemahaku on eksploratiivinen, ei kattavuus- tai kausaalitodistus. Hypoteesien lähteen oma verdict ja confidence eivät ole uuden signaalin näyttöarvioita.

Valinnainen noin 9 Mt:n Neon-tutkimusjulkaisu ladataan vain käyttäjän käskystä tietystä commitista ja verrataan Git-blob SHA-1 -tarkisteeseen sekä tiedostokokoon. Mahdollinen latausvirhe ei estä muuta hakua. Tutkimushavaintojen lähde-, tarkistustila- ja rajauskentät säilytetään; ei automaattista tuki- tai vastanäyttöluokitusta. `data/selityslahteet.json` sisältää paikallisten lähdetiedostojen SHA-256-tarkisteet, määrät ja lähdecommitit. Jos lähde vaihtuu, katselmoi ja päivitä lähdelukitukset ennen julkaisua. `python3 scripts/build-explanation-sources.py --check` tarkistaa lukituksen, ja `node observatorio/tests/explanation-layer.test.cjs` tarkistaa ehdokkaat, aika- ja teemahaun, signaalin toistettavuuden sekä tutkimusjulkaisun rakenteen. Ei suoria tietokantakyselyitä, Supabase-fallbackia eikä tietokantakirjoituksia.

Tutkimuspöytä: käyttäjän valitsemat yksittäiset kirjaukset tallennetaan paikallisesti tarkistettavina, lähdeversio ja rajaukset mukana. Jos signaali on toistettu ja vuosirajaus on edelleen sama, ehdokkaalle luodaan signaaliin vain ehdotettu ajallinen tai temaattinen suhde. Ei automaattisia kausaali- tai näyttösuhteita; ei aiemman kirjauksen ylikirjoitusta.


## Vaihe 17 – vaihtoehtoisten selitysten vertailu

`hypoteesivertailu.html` avautuu kompassista, selityskerroksesta ja tutkimuspöydältä. Kun signaali tai ehdokas kirjataan selityskerroksessa, linkki välittää vain tutkimuspöydän tunnisteet (kohde, ehdokas); käyttäjä hyväksyy niiden lisäämisen, eikä olemassa olevaa luonnosta korvata. Mahdollisia mekanismeja ja hypoteeseja valitaan tutkimuspöydältä (2–4 vaihtoehtoa) tai kirjoitetaan itse. Kullekin vaihtoehdolle kirjataan väite, odotettava havainto, haastava havainto, avoin tieto, oma tarkastelutila ja enintään kuusi lähdekirjausta.

Käyttäjä luokittelee lähdekirjauksen suhteen erikseen kullekin vaihtoehdolle (mahdollisesti tukee, mahdollisesti haastaa, taustatieto) ja perustelee sen. Sama kirjaus voi olla eri vaihtoehdoille eri suhteessa; päällekkäiset kirjaukset merkitään yhteisiksi, ei riippumattomaksi näytöksi. Matriisi näyttää kirjattujen havaintojen määrät, ei pisteitä, painoja eikä paremmuusjärjestystä. Puuttuvat kirjaukset, tarkistamattomat lähteet ja lähdekirjauksen muuttuminen liittämisen jälkeen näytetään erikseen. Lähteen tarkistustila on tutkimuspöydän käyttäjän oma merkintä; ei automaattista kausaalista todentamista. Aiempia tukee/haastaa-suhteita näytetään vain viitteinä, ei automaattisesti lisätä vertailuun.

Yksi aktiivinen version 1 luonnos säilytetään erillisellä localStorage-avaimella käyttäjän tallennettua sen. JSON-vienti ja palautus säilyttävät luonnoksen sekä viittaukset, eivät tutkimuspöydän kirjauksia. Vie tutkimuspöytä erikseen laitteiden välillä. Luonnoksen ylikirjoitus toisesta välilehdestä estetään. Tutkimuspöydälle tallennetaan uusi `paatelma`-tyyppinen tarkistettava kooste, jossa lähdetunnisteet, perustelut, lähdetilat, avoimet kysymykset ja viittaukset ovat näkyvissä; alkuperäisiä kirjauksia tai suhteita ei muuteta. Koosteen pituus noudattaa tutkimuspöydän 12 000 merkin rajaa; pidempi luonnos voidaan viedä JSON-muodossa. Ei suoria tietokantayhteyksiä tai kirjoituksia, ei Supabase-riippuvuutta.

`node observatorio/tests/hypothesis-comparison.test.cjs` tarkistaa mallin, lähde- ja puuttuvan tiedon käsittelyn, jaetut kirjaukset, versiomuutoksen, JSON-kierron, tutkimuspöytäyhteensopivuuden, syvälinkin, DOM-tallennuksen ja vanhentuneen välilehden suojauksen. GitHub Pages -työnkulku suorittaa testit.


## Vaihe 18 – mekanismien arviointiverkosto

`mekanismiverkosto.html` kokoaa tutkimuspöydän mekanismit, hypoteesivertailut ja kirjattuja suhteita yhteiseen verkostoon. Vaiheesta 18 alkaen uusi hypoteesivertailun kooste tallentaa ihmisluettavan tekstin lisäksi muuttumattoman version 1 rakenteisen JSON-otoksen `comparison`-kenttään. Tutkimuspöydän tallennusmuoto on nyt versio 4; versiot 1–3 luetaan edelleen, vanhojen kirjausten sisältö säilyy, tavallinen editori säilyttää rakenteisen kentän. JSON-varmuuskopio sisältää rakenteisen otoksen. Vanhat hypoteesivertailun tekstikoosteet näkyvät vain luokittelemattomina viittauksina; näyttösuhteita ei päätellä koosteiden vapaasta tekstistä. Jos vanha luonnos on käytettävissä, sen voi tallentaa uutena koostena. Vanhempaa versiota käyttävä selainvälilehti tulee päivittää ennen muokkaamista.

Verkoston solmut ovat vertailuja, mekanismeja/selityksiä, havaintoja ja muita tutkimuspöydän kirjauksia. Rakenne perustuu täsmällisiin kirjaustunnisteisiin, ei automaattiseen nimien yhdistelyyn. Rakenteisen vertailun vaihtoehto-, kohde- ja näyttöliitokset erotetaan tutkimuspöydän eksplisiittisistä suhteista. Eri vertailuissa identtisen tunnisteen kautta toistuvat mekanismit ja jaetut havainnot näytetään erikseen, ei riippumattomana lisänäyttönä. Puuttuvat ja muuttuneet lähteet sekä avoimet kysymykset tuodaan esiin; puuttuva kirjattu näyttö ei kumoa hypoteesia. Virheelliset rakenteiset otokset jäävät varoituksiksi ilman tulkittuja suhteita.

Suodatus vertailun, solmun tai suhdetyypin mukaan, napsautettava ja näppäimistöllä käytettävä verkosto, yhteystaulukko, toistuvuudet, tutkimusaukot ja rajatun näkymän JSON-vienti. Kuva rajoittuu 14 solmuun saraketta kohden ja 160 yhteyteen luettavuuden vuoksi; taulukosta yhteydet voi selata ilman tätä kuvarajaa. Tutkimusrajauksien järjestys näytetään erillisenä kontekstina eikä siitä lasketa vaikutusviivettä. Käyttäjä voi nimenomaisesti kirjata kahden eri tutkimuspöydän tietueen välille ehdotetun mahdollisen vaikutussuhteen ja perustellun 0–200 vuoden viiveoletuksen. Tämä ei ole mitattu vaikutusviive eikä automaattinen syy-yhteys. Ei automaattisia tietokantakirjoituksia, ei suoria Turso-/Neon-kyselyitä eikä Supabase-riippuvuutta.

`node observatorio/tests/mechanism-network.test.cjs` tarkistaa version 4 JSON-kierron ja vanhat versiot, tarkan tunnisteen, jaetut lähteet, erisuuntaiset näyttösuhteet, puuttuvat/vanhentuneet tiedot, vanhat ja virheelliset koosteet, suodatuksen, viiveoletuksen rajat ja DOM-toiminnot. Vaiheen 17 testi tarkistaa lisäksi, että tallennettu kooste sisältää uuden rakenteisen kentän. Pages-työnkulku suorittaa testit.


## Vaihe 19 – yhteiskunnan järjestelmätason tilannekuva

`tilannekuva.html` yhdistää suojaavan, palauttavan, uudistavan ja rahoittavan kyvyn näkökulmat, lukitut aikasarjat, selitysatlaksen mekanismit ja paikallisen tutkimuspöydän. Neljä kykyä ovat analyyttisia tulkintakehyksiä, eivät yhteenlaskettavia mitattuja suureita. Kolme valikoitua välillistä mittaria per kyky (12 yhteensä) näyttävät ensimmäisen ja viimeisen numeerisen vuosipaikan, alkuperäisen yksikön, erotuksen, kattavuuden ja lähdeversion. Puuttuvat vuosipaikat säilyvät käyrässä katkoksina. Aikasarjan arvolaji ei välttämättä ole eritelty. Oletusjakso 2008–2025 on muokattavissa (1850–2050), mutta aineistot eivät kata kaikkia vuosia. Mittarivalinta ei ole kattava eikä erotuksen merkki automaattinen kykyarvio; GMD:n velkasuhde esitetään alkuperäisellä yksikkömerkinnällä. `tilannekuva-aineistot.js` tarkistaa aiempien vaiheiden aikasarja-, rekisteri- ja selityslähteiden tarkisteet; verkosto ja kirjaukset toimivat ilman lähdehakua.

Arvioitava kohde valitaan 14 lukitusta selitysatlaksen mekanismista tai tutkimuspöydän mekanismista, hypoteesista tai rakenteisesta vertailusta. Mekanismiverkoston kohdelinkki välittää vain tunnisteen. Käyttäjä kirjaa jokaiselle kyvylle suunnan (ei arvioitu, mahdollisesti vahvistaa, mahdollisesti heikentää tai kaksisuuntainen/ehdollinen), perustelun ja enintään kolme havaintoviitettä. Kohteen tai havaintoviitteen muuttuminen tai puuttuminen näytetään; alkuperäisen lähteen tarkistustila ei takaa tulkintaa. Vastakkaissuuntaiset arviot saman mekanismiarvion sisällä näkyvät mahdollisina jännitteinä, eivät todennettuina vaikutuksina. Aikaväliin limittyvät arviot ja rakenteiset hypoteesivertailut suodatetaan, ja toistuvat mekanismit sekä tutkimusaukot ovat näkyvissä. Kirjausten lukumäärät eivät ole pisteitä tai riippumatonta tutkimusnäyttöä.

Tutkimuspöytä on nyt tallennusversio 5 (versiot 1–4 luetaan). Uusi `capabilityAssessment`-kenttä säilyttää rakenteisen arvion erillään tekstikoosteesta. Tavallinen editori säilyttää kentän, alkuperäisiä kirjauksia ei korvata. Arvio tallennetaan nimenomaisella painikkeella uutena tarkistettavana päätelmänä; JSON-vienti sisältää valitun jakson arviorakenteet ja jännitteet. Tutkimuspöydän JSON-varmuuskopio säilyttää arvioiden kentät ja lähdekirjaukset. Vanhat selainnäkymät päivitetään ennen muokkaamista. Ei suoria tietokantakirjoituksia, Supabase-riippuvuutta tai automaattisia kausaali-/kokonaisindeksipäätelmiä.

`node observatorio/tests/situation-overview.test.cjs` tarkistaa 12 sarjan tunnisteet ja SHA-lukitukset, 14 mekanismia, rajaukset, puuttuvat/vanhentuneet tiedot, vastakkaiset vaikutustulkinnat, tutkimuspöydän versiomigraation, syvälinkin ja DOM-tallennuksen. Pages-työnkulku suorittaa testit.


## Vaihe 20 – rakenteellisen tasapainon aikajana 1850–2050

`tasapainoaikajana.html` esittää neljän kyvyn rinnakkaiset kehityslinjat kahdeksalla harkinnanvaraisella, ei-päällekkäisellä tutkimusjaksolla. Sarakkeet eivät ole ajallisesti skaalattuja. Jokaisessa solussa on toimitettu tutkimusteema ja yksi tai kaksi murrosatlaksen lähdeankkuria. Ankkurien tunniste, ajallinen limittyminen, laji ja Murrosatlas-otoksen SHA-256 tarkistetaan, mutta lähteen luottamusarvio ja kysymyksen muotoilu eivät osoita kausaalista vaikutusta. Vuoteen 2025 asti näkyy historiallinen tutkimus; 2026–2050 sisältää vain nimenomaisia skenaarioankkureita. Laaja historiallinen ankkuri voi ulottua tulevaan, mikä ilmoitetaan.

Vaiheen 19 12 mittarin lisäksi mukana on neljä pitkää historiallista sarjaa: elinajanodote (OWID), reaalikulutus asukasta kohti, investointien BKT-osuus ja historiallisten julkisten tulojen BKT-osuus (JST R6). Kaikki 16 ovat lukitussa vaiheiden 14–19 aineisto-otoksessa. Jokaisella mittarilla näytetään alkuperäinen yksikkö ja lähdeversio, ensimmäinen ja viimeinen numeerinen vuosipaikka, erotus, kattavuus ja katkot; ei yhteenlaskua, automaattista vaikutussuuntaa, puuttuvien arvojen täydentämistä tai JST:n ja Eurostatin sarjojen yhdistämistä. Arvolaji saattaa olla erittelemätön. Aikajana ei esitä mittariarvoja 2026–2050.

Kaksi tutkimusjaksoa voi asettaa rinnakkain (`?jakso=1945&vertailu=2008`), vaihtaa keskenään tai kopioida näkymän osoitteen. Paikallisen tutkimuspöydän vaiheen 19 arvioista näytetään samaan jaksoon limittyvät suunnat, saman arvioinnin kaksi tai useampi mahdollisesti vahvistuva kyky sekä vastakkaiset vaikutustulkinnat. Lähteen ja kohteen tarkistustilat säilyvät. Sama arvio voi limittyä useaan jaksoon; historiallisesta tulevaisuuteen ulottuvaa arviota ei tulkita tapahtuneeksi vaikutukseksi. Ei uusia tietokantakirjoituksia tai tallennusversion muutosta. Tilannekuvaan voi siirtyä valitulla rajauksella (`?alku=1945&loppu=1969`); vanha kohdesyvälinkki toimii edelleen. Käytössä ovat samat staattiset Turso-/Neon-arkkitehtuuriin liittyvät lähdeotokset ja paikallinen tutkimuspöytä, ei Supabase-riippuvuutta.

`node observatorio/tests/timeline.test.cjs` tarkistaa jaksot, kaikki 32 ankkuriryhmää, 16 täsmällistä mittaritunnistetta, puuttuvat vuosipaikat, skenaariot, lähteen tarkistesuojan, yhteisvahvistumisen ja jännitteet, lukuvirhetilan sekä DOM-valinnan, vertailun ja vain luku -toiminnot. Vaiheen 19 testi tarkistaa lisäksi ajanjakson syvälinkin ja tallentamisen oikealle rajaukselle. Pages-työnkulku suorittaa testit.


## Vaihe 21 – rakenteellisten jännitteiden kartta

`jannitekartta.html` esittää neljän kyvyn kuusi paria ja kaksi toimitettua tutkimusehtoa kullekin parille. Verkoston viiva on tarkasteltava yhteys, ei mitattu vaikutus tai kausaalisuunta. Käyttäjä voi valita yhden vaiheen 20 aikakausista tai oman jakson 1850–2050 ja tarkastella valitun kykyparin ehtoja kaikilla kahdeksalla aikakaudella. 12 mittariehtoa käyttävät vain vaiheissa 19–20 määritettyjä 16 sarjaa; päätepisteet valitaan samoilta yhteisiltä numeerisilta vuosipaikoilta, vaaditaan vähintään kolme yhteistä vuosipaikkaa, puuttuvat vuodet säilytetään ja molemmat käyrät esitetään samalla aika-akselilla mutta omissa alkuperäisissä yksiköissään. Ehto täyttyy, kun molempien päätepiste-erotusten merkit ovat ennalta määritetyn tutkimuskysymyksen mukaiset; ei täyty ei merkitse jännitteen puuttumista. Nollamuutos ei ole kasvu eikä lasku. Ehto ei arvioi tilastollista merkitsevyyttä, viivettä, muutossuuruuden vastaavuutta, syy-yhteyttä tai kyvyn vahvuutta. Jokaisella ehdolla on vaihtoehtoisia selityksiä ja rajauksia. Pitkän aikavälin sarjoja ei liitetä Eurostat-sarjoihin. Arvolaji voi olla erittelemätön.

Mittaritestejä ei lasketa 2026–2050, ja rajan ylittävä jakso käyttää mittaritesteihin vain vuotta 2025 ja aiempia. Vaiheen 19 kirjaukset ryhmitellään erikseen: vastakkaiset arvioidut suunnat, molemmat mahdollisesti vahvistuvat, molemmat mahdollisesti heikentyvät, ehdolliset/kaksisuuntaiset ja keskeneräiset arviot. Kohteen ja havaintojen tarkistus- ja versiotila näkyvät. Sama kirjaus voi limittyä useaan jaksoon; tulevaisuuteen ulottuva arvio ei ole toteutunut vaikutus. Vaiheen 20 historialliset ankkurit ja skenaariot näytetään erikseen kontekstina, eivät todisteena mittariehdon syystä. `?pari=recover-renew&alku=2008&loppu=2025` on jaettava osoite. Aikajana linkittää jännitekarttaan valitulla jaksolla, ja jännitekartta tilannekuvaan samalla rajauksella. Ei uusia tietokantakirjoituksia tai Supabase-riippuvuutta; aineistot ladataan olemassa olevista lukituista lähdeotoksista.

`node observatorio/tests/tension-map.test.cjs` tarkistaa kaikki kuusi paria ja 12 ehtoa, samoihin vuosiin rajatut päätepisteet, aukot, suunnat, 2025-rajan, lähdesarjojen tunnisteet, tallennettujen arvioiden ryhmittelyn ja lähdetilan, jaettavan osoitteen, aikarajauksen sekä vain luku -DOM-toiminnot. Pages-työnkulku suorittaa testin.


## Vaihe 22 – rakenteellisten palautekytkentöjen kartta

`palautekytkennat.html` esittää kahdeksan toimitettua, suunnattua vaikutushypoteesia: työttömyys, hoiva, alueellinen eriytyminen, velka ja investointivaje, asuminen ja perheellistyminen, osaamisen käytön vahvistuva kehä, tuloturvan sekä ennaltaehkäisyn tasapainottavat kehät. Jokainen nuoli määrittelee muuttujan, ehdollisen vaikutussuunnan (+ sama, − vastakkainen), tutkimushypoteesin, mahdollisen vaikutuskohdan ja todentamiskysymyksen. Napaisuus lasketaan merkkien tulosta, ei mittariaineistosta. Positiivinen napaisuus tarkoittaa itseään vahvistavaa, ei välttämättä toivottavaa kehää; negatiivinen napaisuus tasapainottavaa. Käyttäjä voi havainnollistaa yhden linkin poistamista ja palauttaa sen. Mallikehän reitti avautuu, mutta muita tosielämän reittejä, vaikutuksen kokoa, kustannusta, viivettä tai ennustetta ei lasketa.

Rajattava vuosiväli 1850–2050 ja jaettava osoite (`?keha=hoiva&linkki=2&alku=2008&loppu=2025`) säilyttävät kehän, vaikutuslinkin ja rajauksen, eivät muistiinpanoja tai katkaisukokeilua. Vaiheen 21 kykypari välittyy paluulinkissä, ja jännitekartan linkki valitsee ensimmäisen kyseiseen pariin liitetyn kehän. Neon-ilmiöiden 196 tietueen ja 198 siirtymän lukittu JSON-otos tarkistetaan SHA-256:lla; selitysatlas ja Turso-/skanneri-aikasarjat käyttävät aiempien vaiheiden lähdetarkistuksia. Lähdeankkurit ovat kontekstia, eivät todiste yksittäisestä nuolesta. Rajauksen ulkopuoliset ja hypoteettiset lähdeilmiöt merkitään; mittarit ovat välillisiä, eivätkä ne määritä kehän napaisuutta. 2026–2050 jaksolle ei esitetä historiallisia arvoja, ja rajan ylittävä mittarijakso päättyy viimeistään vuoteen 2025. Alueellisen kehän mittarit jätetään tarkoituksella avoimiksi, kun sopivaa alueellista sarjaa ei ole valittu.

Tutkimuspöydältä haetaan vain nimenomaisista `mahdollinen-vaikutus`-suhteista muodostuvat yksinkertaiset suunnatut 2–6 solmun kehät, joilla on yhteinen kirjausrajaus. Haku käyttää kanonista aloitustunnistetta kiertojen toistojen välttämiseksi, enintään 60 tulosta ja 50 000 tarkastettua linkkiä; rajan täyttymisestä ilmoitetaan. Ei päätellä napaisuutta tekstistä, eikä ajallinen limittyminen osoita syy-yhteyttä. Käyttäjä voi perustelun kirjoitettuaan tallentaa uuden tarkistettavan hypoteesin tai skenaarion paikalliseen tutkimuspöytään nimenomaisella painikkeella. Tallenne säilyttää kehän oletukset, valitun vaikutuskohdan, todentamiskysymyksen, oman perustelun ja lähdetunnisteet versioineen tekstikoosteena. Ei muutoksia aiempiin kirjauksiin, tallennusskeemaan, Turso- tai Neon-tietokantaan; ei Supabase-riippuvuutta.

`node observatorio/tests/feedback-map.test.cjs` tarkistaa kahdeksan kehää, napaisuudet, lähteiden tunnisteet ja Neon-tarkisteen, mittarien aikarajauksen, sulkeutuvien vaikutusketjujen haun ja yhteisen ajan, hakurajan, syvälinkin, katkaisu- ja palautustoiminnot sekä nimenomaisen paikallistallennuksen. Pages-työnkulku suorittaa testit.


## Vaihe 23 – Rakenteellisten uudistusten vaikutussimulaattori

`uudistussimulaattori.html` vertailee kahta itsenäistä vaihtoehtoa 2026–2050: nollavertailu, yhteisökortteli ja hoivan työnjako, resurssipoolit, työn organisointi, ennaltaehkäisy ja uusi tuotanto. Käyttäjä muuttaa 14 oletusta. Lineaarinen käyttöönotto, viive ja toteutumisaste määrittävät tavoitetut ja hyötyvät kohdeyksikkövuodet. Neljä kykyä kuvataan erillisissä yksiköissä: vältetty ratkaisematon avuntarve (kpl), toimintaan palautuvat tunnit, uuteen toimintaan käytettävät tunnit ja julkinen nettokassa (euroa). Ammattilaisten vapautuva työaika ja muille siirtyvä lisätyö näkyvät erillään; kassaan lasketaan vain oletettu realisoituva osuus vältettävästä menosta vähennettynä kerta- ja käyttökustannuksilla. Ei yhdistelmäpisteitä, automaattista palautekehälaskentaa, diskonttausta, inflaatiota, syntyvien työpaikkojen määrää eikä vaikutusten päällekkäisyyden oikaisua. Kaikki esimerkkikertoimet ovat keksittyjä, eivät kalibroituja. Herkkyys ±20 prosenttiyksikköä toteutumisasteelle ei ole luottamusväli. 

Vaiheen 22 linkit ja niiden todentamiskysymykset, tarkistetut Neon-ilmiöt ja Turso-pohjaiset historialliset aikasarjat ovat lähdekontekstina, eivät vaikutuskertoimia. Ei tietokantakirjoituksia eikä Supabase-riippuvuutta. Asetukset voi jakaa osoitelinkkinä (ei muistiinpanoja), vertailla JSON-viennissä ja tallentaa perustellun tarkistettavan skenaarion paikalliseen tutkimuspöytään. Lähdeversiot kirjataan vientiin; puuttuva lähde merkitään null-arvolla. Testi `node observatorio/tests/reform-simulator.test.cjs` tarkistaa laskennan, rajat, herkkyyden, lähdekontekstin, käyttöliittymän, linkin ja paikallistallennuksen osana Pages-työnkulkua.
