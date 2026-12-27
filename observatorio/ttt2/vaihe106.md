# Vaihe 106 – Suomen vesistöverkosto tuotannollisena voimavarana 1850–2050

27.12.2026 · riippumaton esiselvitys TTT II. [Moduuli](vaihe106.html) · [Aineisto, lähteet ja toistettavat poiminnat](vaihe106.json).

## Kysymys

Voisiko olemassa olevien kotimaisten, teknisesti käyttökelpoisten vesireittien hyödyntäminen parantaa teollisuuden kilpailukykyä ja pienentää maantien kuljetussuoritetta? Ei oleteta, että Saimaan kanavan kansainvälinen liikenne palautuu. Ei uutta kanavaa oletuksena eikä eri liikennemuotojen tarkoitushakuista vastakkainasettelua. Nykyisten vesireittien kehitys arvioidaan suhteessa myös raideliikenteeseen.

## Havaittu lähtötaso

Tilastokeskus 12iq ja 15f4, poimittu 27.12.2026. Uitto 1980 7 550 000 tonnia, 2025 633 989 tonnia (−91,6 %). Vuoden 1980 sisävesialusten kuljetusmäärä puuttuu, ei nolla. Vuonna 2025 sisävesialukset 771 512 t, uitto ja alukset yhteensä 1 405 501 t ja 389 797 313 tonnikilometriä. Kotimaan maantiekuljetukset 199 830 000 t ja 24 051 000 000 tonnikilometriä, ilman maa-aineskuljetuksia 145 414 000 t. Tilastojen tavaramäärät kuvaavat suoritteita eivätkä yksilöityjä tavaraeriä; yhdistelmäkuljetuksissa tavara voi sisältyä eri liikennemuotojen tilastoon.

Traficomin 2026 tilannekuvan mukaan valtion sisävesiväyliä on hieman alle 8 000 km: osa on matalaväyliä ja veneilyä palvelevia väyliä. Väyläpituus ei mittaa siirrettävää tavaramäärää. Ensisijainen seulonta Vuoksen vesistössä, Päijänteen ja Kokemäenjoen alueilla tekninen ja kaupallinen tietotarve. Ennen 1980 ei esitetä yhteismitallista tilastosarjaa.

## Laskenta

Siirtyvä määrä q (t/v), suora maantiematka d, syöttöosuudet f, vesimatka w. Vältetyt maantietonnikilometrit q(d−f); kuormatut ajoneuvokilometrit jaetaan oletetulla hyötykuormalla. Negatiivinen arvo on maantiesuoritteen lisäys. Tyhjä ajo ja akselipainot eivät sisälly.

Muuttuvat yrityskulut €/t: suora d × tierahdin yksikkökulu; vaihtoehtoinen f × tierahdin yksikkökulu + w × vesirahdin yksikkökulu + lastaus + aika/varastointi. Yritysten vuosittainen käyttötalouden netto = erotus × q − lisäkiinteät kulut. Julkinen = aidosti vältetty tieylläpito − vesiväylien lisäylläpito − menetetty nettomaksutulo. Muut ulkoisvaikutukset = käyttäjän syöttämä nettohyöty × q. Yritysrahdit sisältävät nettomaksut; julkisen tulon menetys kumoaa siirtoerän yhteiskunnan kokonaislaskelmassa. Ei samojen kulujen tai hyötyjen kaksinkertaista kirjaamista. Julkinen vaikutus sisältää investoinnin eikä ole sama kuin budjetin vuosittainen kassavaikutus.

Nettonykyarvot: vakaan vuosisumman annuiteettitekijä (1−(1+r)^−n)/r tai n, jos r=0; vähennetään yksityinen ja julkinen lisäinvestointi alussa. Ei jäännösarvoa, oletuksena kotimaiset toimijat. Yhteiskunnan netto on näiden ja muiden ulkoisvaikutusten summa. Käytetään reaalikorkoa.

Oletusesimerkki: 1 Mt/v, 300 km suora tie, 50 km liityntä, 300 km vesitie, 40 t hyötykuorma: 250 Mt-km/v ja 6,25 milj. kuormattua ajoneuvokm/v vähemmän. Oletukset 0,10 €/tkm tie, 0,04 €/tkm vesi, 4 €/t lastaus, 1 €/t aika, 1 M€/v yksityinen kiinteä meno, 1 M€/v julkinen menolisäys, 10 + 20 M€ investointi, 25 vuotta, 3 %. Muuttuva kustannus 30 → 22 €/t; yritysten NPV +111,89 M€, julkinen −37,41 M€, yhteiskunta +74,48 M€. Ei päästö- tai korjausvelkasäästöä oletuksena. Tämä on valittu havainnollistamaan kustannusrakennetta, ei todennettu tarjous tai arvio todellisesta hankkeesta. Suuri 23 Mt/v skenaario on erikseen mittakaavan stressitesti (16,36 × nykyinen sisävesimäärä), ei kapasiteetti.

## Koettelu ja jatko

Vuoksen pilottireitti: vahvista tavaravirta, väylä, syväys, lastaus, kausi, vaihtoehtoinen maantie- ja raidereitti, sääntely ja toimitusvarmuus. Toteuta vasta turvallisen ja luvallisen, kysyntään sidotun toteutuksen jälkeen. Vertaa todellisia kustannuksia ja suoritteita ennen/jälkeen sekä verrokkiin. Yksikään hypoteesi ei ole todistettu pelkällä laskurilla. Kustannusvastuun siirtyminen eri tahoille ja huoltovarmuus arvioidaan erikseen. Vuoteen 2050 laajennus vain havaittujen hyötyjen, elinkaarilaskelman ja ympäristöarvion perusteella.

TTT 1.0 ja aikaisemmat aineistot säilyvät. Ei Supabase/Turso-muutoksia; itsenäinen TTT II -skeema 1.
