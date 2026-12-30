> **30.12.2026:** Kärkihankkeiden jatkovalmistelun ensisijainen ylläpitopaikka on [SUOMI 2050](https://suomi2050.fi/karkihankkeet/). Tämä TTT-kokonaisuus säilyy julkaistussa osoitteessaan tutkimus- ja lähtöaineistona. Lukijaäänestys ja keskustelut säilyvät tässä repossa; niitä ei kopioida eri verkkotunnukselle. Kaikki toteutus- ja rahoituspäätökset ovat erillisiä.

# Ratkaisukartasto – alustava

Itsenäiset HTML-sivut: kolme kärkihanketta (etela-kymenlaakso, etela-savo, oulu-kemi), yhteinen johdanto, strategia, JSON-aineistot, maakuntakartta ja laskuri. Ainoa ulkoinen riippuvuus on lukijaäänestyksen Google Sheets / Apps Script -taustapalvelu (aanestys.js); muuten ei palvelin- tai tietokantariippuvuutta. Kaikki 10 M€ kehykset ovat vertailuskenaarioita, eivät rahoituspäätöksiä. Maakuntaluvut luettu TTT:n alueaineistosta, lähde- ja sarja-avaimet mukana. Etelä-Kymenlaakson ja Oulu–Kemin tarkat kuntatiedot sekä kaikki aluevalinnat täydennetään. Historiaketjut ovat alustavia tulkintoja. Ei Facebook-julkaisua.

Testi: node observatorio/tests/karkihankkeet.test.cjs

Päivitys 27.12.2026: laskurissa kolme lähtöoletusta (0 / 50 / 200 työpaikkaa, oletus 50) ja kannattavuusraja; jokaiselle hankkeelle laajempi historia, aluevalinnan perustelu ja vastanäyttö, kuka maksaa / kuka hyötyy, Lyhyesti-osio ja kaksi aikasarjakuvaajaa (alueellinen-*.json); koko maan työttömyysaste 2024 laskettu (n. 11,7 %); Tilastokeskuksen linkit taulukkosivuille; Etelä-Savon mekanismi jaettu kahteen erilliseen hypoteesiin; Oulu–Kemin luottamuksellisten tietojen saatavuus lisätty tietotarpeisiin. Historiajaksot ovat edelleen tarkistamattomia.

Päivitys 27.12.2026 (visuaalinen ja viestinnällinen uudistus): uusi editoriaalinen tyylijärjestelmä (tyyli.css), lukukokemusskripti ux.js (edistymispalkki, sisällysvalikon korostus, kaavioiden piirtyminen, kartan ja korttien yhteiskorostus; sivut toimivat ilman sitä). Etusivulla Kekkosen 1952 kysymys avauksena, interaktiivinen kartta, ajatus kolmessa kohdassa, vertailutaulukon minipalkit, näytön tasojen lukuohje, aikajana 2027–2050 ja palautekutsu. Hankesivuilla alueen sijaintikartta, lukuohje, uudistetut mekanismi-, aikajana-, laskuri- ja rahoitusosiot, palautekutsu sekä edellinen/seuraava-navigointi. Jakokuvat og/*.png (1200×630) Facebookia varten. Sisältö, luvut ja testattavat rakenteet ennallaan.

Päivitys 28.12.2026: kärkihanke 2 laajennettu Järvi-Suomen puurakentamisen keitaaksi 2027–2050. Etelä-Savo on yhteisöasumisen koealue. Tehdaskohteet ja kolmen vesistöalueen alustava tuotantoverkosto on lähteistetty erilliseen JSON-tiedostoon; nykyisiä tiloja ja reittejä ei oleteta käyttövalmiiksi. 10 M€ pilottikehys, muut neljä hanketta ja yhteinen arviointikehys säilyvät. Varsinaiset tehdas-, asunto- ja kanavainvestoinnit arvioidaan erikseen.


Päivitys 28.12.2026: kärkihanke 1:n teollisen strategian täsmennys energia- ja datakeskusteknologian verkostoksi 2027–2050. Perhepolitiikan ja kahden uran kokeilu säilyy. Lähteistetyt lähtökohdat ja päätösportit erillisessä JSONissa; 3 M€ yritysohjelma sisältyy edelleen 10 M€ pilottikehykseen. Ei päätettyjä kumppanuuksia eikä reaktori- tai tehdasinvestointia pilotissa.

## Nykyinen ohjelmarakenne 28.12.2026
Kolme aktiivista kärkihanketta (3 × 10 M€ = 30 M€ havainnollistava kehys). Kajaani ja Satakunta on karsittu ohjelmasta (ks. alla). Ohjelman vastuut, lähteet ja päätösportit: data/karkiohjelma.json. Tehdasinvestoinnit ja hyödyt avoimia. Ei rahoitus- tai kumppanuuspäätöksiä.

Päivitys 28.12.2026 (esitys kolmen hankkeen rakenteeseen): etusivun kortit kolmessa sarakkeessa ja kärkihanke 1 nimetty yhtenäisesti (Kaakkois-Suomen energia- ja datakeskusteknologian verkosto). Vertailutaulukko on jaettu kärkihankkeisiin ja osaamiskeskuksiin. Kajaanin ja Satakunnan sivuilla on osaamiskeskuksen otsikko, aiempi alueanalyysi alaotsikkona sekä omat palautekysymykset ja navigointi. Kaikilla sivuilla on yhtenäinen alanavigointi (1–3, K, S). Facebook-jakokuvat og/*.png ja og-metatiedot on päivitetty, ja testin vertailuotsikko vastaa uutta rakennetta. Luvut ja laskelmat ovat ennallaan.

## Päivitys 28.12.2026: Kajaani ja Satakunta karsittu, tavoitteet lisätty
- Kajaanin (kainuu.html) ja Satakunnan (satakunta.html) sivut, jakokuvat ja aineistorivit poistettu; ohjelmassa on vain kolme kärkihanketta. Navigointi, kartta, vertailu ja Facebook-teksti päivitetty. Oulu–Kemin osaamispaneeli muutettu avoimeksi kumppanuushauksi.
- Uusi `data/tavoitteet.json` ja etusivun osio `#tavoitteet`: kansantaloudelliset tavoitteet 2035 (300 M€ liikevaihto, 180 M€ vienti, 1 000 suoraa työpaikkaa, 90 M€ jalostusarvo), tavoitteet hankkeittain, väestölliset tavoitteet, julkisen talouden skenaariolaskuri (`tavoitteet.js`), rakennetavoitteet 2050 ja yhteys neljään kykyyn. Jokaisella hankesivulla oma tavoiteosio.
- Toteutunut, tavoite ja skenaario on merkitty erikseen. Tavoitteet ovat laskennallisia, eivät ennusteita. 350 M€ kokonaisrahoitus ja 70 M€ julkinen panos ovat skenaarion oletuksia, eivät päätöksiä.
- Hankekohtaiset työpaikat johdettu liikevaihdosta (300 000 €/työntekijä) ja pyöristetty kymmeniin: 330 / 300 / 370.

Päivitys 28.12.2026 (kartat): kaikki karttanäkymät (etusivu, hankesivut, kartta.svg ja jakokuvat og/*.png) piirretty uudelleen Tilastokeskuksen vuoden 2026 maakunta- ja kuntarajoista (geo.stat.fi, maakunta1000k_2026 ja kunta1000k_2026, ETRS-TM35FIN). Korjattu etusivun kartasta puuttuneet kaksi maakuntaa (Kainuu ja Satakunta poistuivat pohjakartasta hankkeiden mukana). Kartoissa erotetaan hankkeen ydinalue (kunnat) ja tilastojen viitemaakunta. Oulu–Kemi-merkintä siirretty Keski-Lapista Perämeren rannikolle: ydinkunnat Oulu (Pohjois-Pohjanmaa), Kemi (Lappi) yhdistetään käytävänä; viitemaakunta Lappi ei sisällä Oulua. Etelä-Kymenlaakson ydinalue: Kotka, Hamina, Pyhtää, Virolahti ja Miehikkälä.

Päivitys 28.12.2026: hankkeen 3 rajaus Ouluun ja Kemiin. Maakuntakartassa korostetaan Lappia ja Pohjois-Pohjanmaata; tilastojen Lapin viitemaakunta ei kata Oulua. Vanha sivuosoite ohjaa nykyiseen hankesivuun.

Päivitys 28.12.2026: Järvi-Suomen kartalla Etelä-Savo on asumisen koealue (tummanvihreä). Pohjois-Savo, Pohjois-Karjala, Keski-Suomi, Pirkanmaa, Kymenlaakso ja Satakunta ovat alustavia tuotanto- ja logistiikkaverkoston tarkastelualueita (vaaleanvihreä). Yleiskartalla Kymenlaakso on raidallinen, koska sillä on myös kärkihanke 1. Kartta ei merkitse investointipäätöksiä.

Päivitys 28.12.2026: kärkihankkeen 3 uusi nimi on Pohjois-Suomen ympäristö- ja infrastruktuuriteknologian keskus 2027–2050. Oulu ja Kemi säilyvät keskeisinä tutkimus- ja tuotantokeskittyminä; kumppanuudet ovat avoimia. Lapin viitemaakunnan tilastot, maakuntaväritys, talous- ja väestötavoitteet sekä olemassa olevat sivuosoitteet säilyvät ennallaan.

Päivitys 28.12.2026: kärkihanke 2 laajennettu Järvi-Suomen ja Kaakkois-Suomen tuotanto- ja logistiikkakäytävän tutkimuskehykseen (data/kanavakaytava.json). Kanavaparin kustannus- ja tavaravirtalaskuri, A/B/C-vertailu ja päätösportit; nykyinen 10 M€ pilottikehys ja tavoitteet säilyvät. Ei kanavien toteuttamis- tai rahoituspäätöstä.

Päivitys 28.12.2026 (viestinnällinen viimeistely): keskeneräisyyttä ilmentävät merkinnät (alustava, ei vielä arvioitu, luonnos, tarkistettava) korvattu suunnitelmaa kuvaavilla muotoiluilla; rajaukset kerrotaan kerran (tavoitteet eivät ole ennusteita, jatkosta päätetään 2031). Etusivun avainluvut näyttävät hyödyt (1 000 työpaikkaa, 180 M€ vienti) kustannuksen (30 M€) rinnalla, ja otsikon "maltti" avataan. Hankesivuille lisätty Arki vuonna 2035 -skenaario ja Syventävä osa -erotin. Mobiilissa otsikko ennen karttaa. Facebook-teksti uudistettu. Luvut, laskelmat ja aineistot ennallaan.

Päivitys 28.12.2026 (lukijaäänestys): jokaisen hankesivun lopussa on osio "Hyväksytkö, että valtio rahoittaa nämä?" kolmella hankkeen keskeistä interventiota koskevalla kysymyksellä (Hyväksyn / En hyväksy). Äänimäärät näkyvät kaikille heti, ääniä on yksi selainta kohden kysymystä kohden ja vastausta voi vaihtaa. Hankesivun alussa on tiivis tulosrivi ja etusivulla kaikkien yhdeksän kysymyksen yhteenveto. Äänet tallentuvat Google Sheets -taulukkoon Apps Scriptin kautta (osoite aanestys.js-tiedoston ENDPOINT-muuttujassa); selaimen satunnainen tunniste tallennetaan vain tiivisteenä, henkilötietoja ei kerätä. Merkintä: lukijoiden mielipiteet, ei edustava kysely.

Päivitys 29.12.2026 (lukijakeskustelu): Osallistu-kehyksen vasemmassa sarakkeessa on hankekohtainen keskustelu. Viestit lähetetään nimimerkillä (2–40 merkkiä, viesti enintään 600 merkkiä) ja ne näkyvät heti; ylläpitäjä piilottaa viestin kirjoittamalla x Google-taulukon Viestit-välilehden sarakkeeseen "piilota". Viestin viereen tulee merkintä kirjoittajan omista äänistä (esim. Hyväksyi 2/3 toimista). Roskapostia rajoitetaan piilokentällä ja nopeusrajoilla (3 viestiä / 10 min selainta kohden, 20 / min yhteensä). Keskustelu näkyy vasta, kun Apps Scriptin versio 2 on käytössä.

## Kolmas strategia (29.12.2026)

Kansallisen toimintaympäristön rakenteellinen uudistaminen on kaikkia kolmea kärkihanketta koskeva arviointikehys, ei neljäs hanke. [Strategiasivu](toimintaymparisto.html) ja [data](data/toimintaymparisto.json) kuvaavat kuusi tutkimusaluetta, hankekohtaiset kysymykset ja 2031 syy-erottelun. JÄRVI 2050:n yhteensovittaminen on Hintsasen ehdotus, ei sovittu yhteistyö tai rahoituspäätös. 30 M€ pilottikehys ennallaan.
