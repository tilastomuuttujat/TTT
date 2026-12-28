# Ratkaisukartasto – alustava

Itsenäiset HTML-sivut: kolme kärkihanketta (etela-kymenlaakso, etela-savo, kemi-tornio), kaksi yhteistä osaamiskeskusta (kainuu, satakunta), yhteinen johdanto, strategia, JSON-aineistot, maakuntakartta ja laskuri. Ei palvelin- tai tietokantariippuvuutta. Kaikki 10 M€ kehykset ovat vertailuskenaarioita, eivät rahoituspäätöksiä. Maakuntaluvut luettu TTT:n alueaineistosta, lähde- ja sarja-avaimet mukana. Etelä-Kymenlaakson ja Kemi–Tornion tarkat kuntatiedot sekä kaikki aluevalinnat täydennetään. Historiaketjut ovat alustavia tulkintoja. Ei Facebook-julkaisua.

Testi: node observatorio/tests/karkihankkeet.test.cjs

Päivitys 27.12.2026: laskurissa kolme lähtöoletusta (0 / 50 / 200 työpaikkaa, oletus 50) ja kannattavuusraja; jokaiselle hankkeelle laajempi historia, aluevalinnan perustelu ja vastanäyttö, kuka maksaa / kuka hyötyy, Lyhyesti-osio ja kaksi aikasarjakuvaajaa (alueellinen-*.json); koko maan työttömyysaste 2024 laskettu (n. 11,7 %); Tilastokeskuksen linkit taulukkosivuille; Etelä-Savon mekanismi jaettu kahteen erilliseen hypoteesiin; Kemi–Tornion luottamuksellisten tietojen saatavuus lisätty tietotarpeisiin. Historiajaksot ovat edelleen tarkistamattomia.

Päivitys 27.12.2026 (visuaalinen ja viestinnällinen uudistus): uusi editoriaalinen tyylijärjestelmä (tyyli.css), lukukokemusskripti ux.js (edistymispalkki, sisällysvalikon korostus, kaavioiden piirtyminen, kartan ja korttien yhteiskorostus; sivut toimivat ilman sitä). Etusivulla Kekkosen 1952 kysymys avauksena, interaktiivinen kartta, ajatus kolmessa kohdassa, vertailutaulukon minipalkit, näytön tasojen lukuohje, aikajana 2027–2050 ja palautekutsu. Hankesivuilla alueen sijaintikartta, lukuohje, uudistetut mekanismi-, aikajana-, laskuri- ja rahoitusosiot, palautekutsu sekä edellinen/seuraava-navigointi. Jakokuvat og/*.png (1200×630) Facebookia varten. Sisältö, luvut ja testattavat rakenteet ennallaan.

Päivitys 28.12.2026: kärkihanke 2 laajennettu Järvi-Suomen puurakentamisen keitaaksi 2027–2050. Etelä-Savo on yhteisöasumisen koealue. Tehdaskohteet ja kolmen vesistöalueen alustava tuotantoverkosto on lähteistetty erilliseen JSON-tiedostoon; nykyisiä tiloja ja reittejä ei oleteta käyttövalmiiksi. 10 M€ pilottikehys, muut neljä hanketta ja yhteinen arviointikehys säilyvät. Varsinaiset tehdas-, asunto- ja kanavainvestoinnit arvioidaan erikseen.


Päivitys 28.12.2026: kärkihanke 1:n teollisen strategian täsmennys energia- ja datakeskusteknologian verkostoksi 2027–2050. Perhepolitiikan ja kahden uran kokeilu säilyy. Lähteistetyt lähtökohdat ja päätösportit erillisessä JSONissa; 3 M€ yritysohjelma sisältyy edelleen 10 M€ pilottikehykseen. Ei päätettyjä kumppanuuksia eikä reaktori- tai tehdasinvestointia pilotissa.

## Nykyinen ohjelmarakenne 28.12.2026
Kolme aktiivista kärkihanketta (3 × 10 M€ = 30 M€ havainnollistava kehys). Kajaani ja Satakunta ovat yhteisiä osaamiskeskuksia; niiden aiemmat 10 M€ laskelmat ovat historiallisia skenaarioita, eivät nykyistä budjettia. Kaikki URL- ja alueavaimet säilyvät. Ohjelman vastuut, lähteet ja päätösportit: data/karkiohjelma.json. Tehdasinvestoinnit ja hyödyt avoimia. Ei rahoitus- tai kumppanuuspäätöksiä.

Päivitys 28.12.2026 (esitys kolmen hankkeen rakenteeseen): etusivun kortit kolmessa sarakkeessa ja kärkihanke 1 nimetty yhtenäisesti (Kaakkois-Suomen energia- ja datakeskusteknologian verkosto). Vertailutaulukko on jaettu kärkihankkeisiin ja osaamiskeskuksiin. Kajaanin ja Satakunnan sivuilla on osaamiskeskuksen otsikko, aiempi alueanalyysi alaotsikkona sekä omat palautekysymykset ja navigointi. Kaikilla sivuilla on yhtenäinen alanavigointi (1–3, K, S). Facebook-jakokuvat og/*.png ja og-metatiedot on päivitetty, ja testin vertailuotsikko vastaa uutta rakennetta. Luvut ja laskelmat ovat ennallaan.
