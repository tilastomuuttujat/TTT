'use strict';
// Yhteinen sanasto. Tunnisteet pysyviä; lähde-ID:t säilytetään erillään.
const ATLAS_VOCABULARY = {
  "version": "1.0.0",
  "updated": "2026-12-20",
  "sources": {
    "atlas": {
      "repo": "TTT",
      "path": "suomen_rakennemuutosten_atlas.json",
      "url": "https://github.com/tilastomuuttujat/TTT/blob/HEAD/suomen_rakennemuutosten_atlas.json"
    },
    "vivid": {
      "repo": "vivid-data-visions",
      "path": "src/data/atlas.json",
      "url": "https://github.com/tilastomuuttujat/vivid-data-visions/blob/HEAD/src/data/atlas.json"
    },
    "coverage": {
      "repo": "vivid-data-visions",
      "path": "src/data/research/theme-coverage.json",
      "url": "https://github.com/tilastomuuttujat/vivid-data-visions/blob/HEAD/src/data/research/theme-coverage.json"
    },
    "peili": {
      "repo": "muutoksen-kartta",
      "path": "src/data/peili2.json",
      "url": "https://github.com/tilastomuuttujat/muutoksen-kartta/blob/HEAD/src/data/peili2.json"
    },
    "scanner": {
      "repo": "muutoksen-kartta",
      "path": "src/data/scanner.json",
      "url": "https://github.com/tilastomuuttujat/muutoksen-kartta/blob/HEAD/src/data/scanner.json"
    },
    "network": {
      "repo": "TTT",
      "path": "murrosverkosto.json",
      "url": "https://github.com/tilastomuuttujat/TTT/blob/HEAD/murrosverkosto.json"
    },
    "regional": {
      "repo": "TTT",
      "path": "alueellinen-vaesto.json",
      "url": "https://github.com/tilastomuuttujat/TTT/blob/HEAD/alueellinen-vaesto.json"
    },
    "nordic": {
      "repo": "nordic-data-benchmark",
      "path": "public/data/indicators/indicators_meta.json",
      "url": "https://github.com/tilastomuuttujat/nordic-data-benchmark/blob/HEAD/public/data/indicators/indicators_meta.json"
    },
    "reason": {
      "repo": "hyvinvointivaltion-atlas",
      "path": "public/data/reasoning-chain.json",
      "url": "https://github.com/tilastomuuttujat/hyvinvointivaltion-atlas/blob/HEAD/public/data/reasoning-chain.json"
    },
    "peili6": {
      "repo": "TTT",
      "path": "pohjoismainen-peili-6-visuaalinen.html",
      "url": "https://github.com/tilastomuuttujat/TTT/blob/HEAD/pohjoismainen-peili-6-visuaalinen.html"
    }
  },
  "themes": [
    {
      "id": "theme:vaesto",
      "slug": "vaesto",
      "label": "Väestö"
    },
    {
      "id": "theme:syntyvyys",
      "slug": "syntyvyys",
      "label": "Syntyvyys"
    },
    {
      "id": "theme:muuttoliike",
      "slug": "muuttoliike",
      "label": "Muuttoliike"
    },
    {
      "id": "theme:kaupungistuminen",
      "slug": "kaupungistuminen",
      "label": "Kaupungistuminen"
    },
    {
      "id": "theme:tyo",
      "slug": "tyo",
      "label": "Työ ja työllisyys"
    },
    {
      "id": "theme:tuotanto",
      "slug": "tuotanto",
      "label": "Tuotanto"
    },
    {
      "id": "theme:talous",
      "slug": "talous",
      "label": "Talous"
    },
    {
      "id": "theme:tulot",
      "slug": "tulot",
      "label": "Tulonjako"
    },
    {
      "id": "theme:asuminen",
      "slug": "asuminen",
      "label": "Asuminen"
    },
    {
      "id": "theme:julkinen",
      "slug": "julkinen",
      "label": "Julkinen talous"
    },
    {
      "id": "theme:verotus",
      "slug": "verotus",
      "label": "Verotus"
    },
    {
      "id": "theme:koulutus",
      "slug": "koulutus",
      "label": "Koulutus"
    },
    {
      "id": "theme:hyvinvointi",
      "slug": "hyvinvointi",
      "label": "Hyvinvointi ja hoiva"
    },
    {
      "id": "theme:instituutiot",
      "slug": "instituutiot",
      "label": "Instituutiot ja luottamus"
    },
    {
      "id": "theme:kulttuuri",
      "slug": "kulttuuri",
      "label": "Kulttuuri"
    },
    {
      "id": "theme:energia",
      "slug": "energia",
      "label": "Energia"
    },
    {
      "id": "theme:teknologia",
      "slug": "teknologia",
      "label": "Teknologia"
    },
    {
      "id": "theme:ennusteet",
      "slug": "ennusteet",
      "label": "Väestöennusteet"
    },
    {
      "id": "theme:omistus",
      "slug": "omistus",
      "label": "Omistus"
    },
    {
      "id": "theme:kauppa",
      "slug": "kauppa",
      "label": "Kauppa ja markkinat"
    },
    {
      "id": "theme:turvallisuus",
      "slug": "turvallisuus",
      "label": "Turvallisuus ja itsenäisyys"
    },
    {
      "id": "theme:kansalaisyhteiskunta",
      "slug": "kansalaisyhteiskunta",
      "label": "Kansalaisyhteiskunta ja osallisuus"
    },
    {
      "id": "theme:ymparisto",
      "slug": "ymparisto",
      "label": "Ympäristö ja luonnonvarat"
    },
    {
      "id": "theme:eriarvoisuus",
      "slug": "eriarvoisuus",
      "label": "Eriarvoisuus ja köyhyys"
    },
    {
      "id": "theme:politiikka",
      "slug": "politiikka",
      "label": "Politiikka ja päätöksenteko"
    },
    {
      "id": "theme:tieto",
      "slug": "tieto",
      "label": "Tieto ja media"
    }
  ],
  "periods": [
    {
      "id": "period:1850-1917",
      "label": "Elämänmahdollisuuksien avautuminen",
      "start": 1850,
      "end": 1917,
      "status": "historical-window",
      "description": "Miten maahan, säätyyn ja paikallisyhteisöön sidotut mahdollisuudet muuttuivat?"
    },
    {
      "id": "period:1918-1945",
      "label": "Valtio, jakautuminen ja kriisit",
      "start": 1918,
      "end": 1945,
      "status": "historical-window",
      "description": "Miten maan hallinta, toimeentulo ja yhteinen vastuu muuttuivat kriisien keskellä?"
    },
    {
      "id": "period:1946-1975",
      "label": "Rakennemuutos ja yhteiset palvelut",
      "start": 1946,
      "end": 1975,
      "status": "historical-window",
      "description": "Laajenivatko tuotanto, osallistumisen mahdollisuudet ja turva yhdessä?"
    },
    {
      "id": "period:1976-1994",
      "label": "Rahoitus, tuotanto ja kriisi",
      "start": 1976,
      "end": 1994,
      "status": "historical-window",
      "description": "Mikä muuttui ennen lamaa ja mikä itse kriisissä?"
    },
    {
      "id": "period:1995-2007",
      "label": "Kasvu ja toipumisen erot",
      "start": 1995,
      "end": 2007,
      "status": "historical-window",
      "description": "Kenelle ja minne kasvu välittyi?"
    },
    {
      "id": "period:2008-2025",
      "label": "Kriisinkestävyys ja kasautuvat paineet",
      "start": 2008,
      "end": 2025,
      "status": "historical-window",
      "description": "Mitkä rakenteet kantoivat ja mihin haitat kasautuivat?"
    },
    {
      "id": "period:2026-2050",
      "label": "Tulevaisuus ja skenaariot",
      "start": 2026,
      "end": 2050,
      "status": "scenario-window",
      "description": "Tulevaisuuteen suuntautuva tutkimusikkuna; ei toteutuneiden havaintojen jakso."
    }
  ],
  "regions": [
    {
      "id": "region:MK21",
      "slug": "MK21",
      "label": "Ahvenanmaa",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK09",
      "slug": "MK09",
      "label": "Etelä-Karjala",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK14",
      "slug": "MK14",
      "label": "Etelä-Pohjanmaa",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK10",
      "slug": "MK10",
      "label": "Etelä-Savo",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK18",
      "slug": "MK18",
      "label": "Kainuu",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK05",
      "slug": "MK05",
      "label": "Kanta-Häme",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK16",
      "slug": "MK16",
      "label": "Keski-Pohjanmaa",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK13",
      "slug": "MK13",
      "label": "Keski-Suomi",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK08",
      "slug": "MK08",
      "label": "Kymenlaakso",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK19",
      "slug": "MK19",
      "label": "Lappi",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK06",
      "slug": "MK06",
      "label": "Pirkanmaa",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK15",
      "slug": "MK15",
      "label": "Pohjanmaa",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK12",
      "slug": "MK12",
      "label": "Pohjois-Karjala",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK17",
      "slug": "MK17",
      "label": "Pohjois-Pohjanmaa",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK11",
      "slug": "MK11",
      "label": "Pohjois-Savo",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK07",
      "slug": "MK07",
      "label": "Päijät-Häme",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK04",
      "slug": "MK04",
      "label": "Satakunta",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK01",
      "slug": "MK01",
      "label": "Uusimaa",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    },
    {
      "id": "region:MK02",
      "slug": "MK02",
      "label": "Varsinais-Suomi",
      "areaVersion": "2026-01-01",
      "description": "Tilastossa käytetään 1.1.2026 aluejakoa koko aikasarjassa. Alueliitoskuntien tiedot yhdistetty. Osakuntaliitoksia ei ole huomioitu liitosta edeltävinä vuosina."
    }
  ],
  "countries": [
    {
      "id": "country:FIN",
      "label": "Suomi",
      "slug": "FIN"
    },
    {
      "id": "country:SWE",
      "label": "Ruotsi",
      "slug": "SWE"
    },
    {
      "id": "country:DNK",
      "label": "Tanska",
      "slug": "DNK"
    },
    {
      "id": "country:NOR",
      "label": "Norja",
      "slug": "NOR"
    }
  ],
  "metrics": [
    {
      "id": "metric:fertility.tfr",
      "label": "Kokonaishedelmällisyys (pitkä sarja)",
      "theme": "theme:syntyvyys",
      "unit": "lasta / nainen",
      "description": "Kokonaishedelmällisyys: laskennallinen lasten määrä naista kohti vallitsevilla ikäkohtaisilla hedelmällisyysluvuilla."
    },
    {
      "id": "metric:fertility.crude-birth-rate",
      "label": "Syntyvyys",
      "theme": "theme:syntyvyys",
      "unit": "/ 1 000 asukasta",
      "description": "Elävänä syntyneiden määrä suhteessa väestöön; ei kokonaishedelmällisyys."
    },
    {
      "id": "metric:population.total",
      "label": "Väestö",
      "theme": "theme:vaesto",
      "unit": "milj. henkeä",
      "description": "Väestön määrä, lähteessä miljoonina."
    },
    {
      "id": "metric:employment.population-share",
      "label": "Työllisten osuus väestöstä",
      "theme": "theme:tyo",
      "unit": "% väestöstä",
      "description": "Työllisten osuus koko väestöstä."
    },
    {
      "id": "metric:employment.rate-15plus",
      "label": "Työllisyysaste, 15+",
      "theme": "theme:tyo",
      "unit": "%",
      "description": "Työllisyysaste, 15 vuotta täyttäneet."
    },
    {
      "id": "metric:employment.rate-20-64",
      "label": "Työllisyysaste (20–64-vuotiaat)",
      "theme": "theme:tyo",
      "unit": "%",
      "description": "Työllisyysaste, 20–64-vuotiaat."
    },
    {
      "id": "metric:employment.unemployment",
      "label": "Työttömyysaste",
      "theme": "theme:tyo",
      "unit": "%",
      "description": "Työttömyysaste; tarkista lähteen väestö- ja määritelmärajaukset."
    },
    {
      "id": "metric:economy.real-gdp-pc-national",
      "label": "Reaalinen BKT asukasta kohden",
      "theme": "theme:talous",
      "unit": "kansallista valuuttaa, kiintein hinnoin",
      "description": "Reaalinen BKT asukasta kohti, kansallisessa valuutassa; tasoja ei verrata suoraan maiden välillä."
    },
    {
      "id": "metric:economy.real-gdp-pc-usd",
      "label": "Reaalinen BKT asukasta kohden (USD)",
      "theme": "theme:talous",
      "unit": "Yhdysvaltain dollaria, kiintein hinnoin",
      "description": "Reaalinen BKT asukasta kohti, USD kiintein hinnoin."
    },
    {
      "id": "metric:economy.gdp-pc-ppp",
      "label": "BKT/asukas, ostovoimakorjattu",
      "theme": "theme:talous",
      "unit": "kansainvälistä dollaria, vuoden 2011 hinnoin",
      "description": "Ostovoimakorjattu BKT asukasta kohti, lähteen hintavuosi 2011."
    },
    {
      "id": "metric:production.gdp-hour",
      "label": "Työn tuottavuus (BKT per työtunti)",
      "theme": "theme:tuotanto",
      "unit": "USD 2010 PPP / tunti",
      "description": "BKT työtuntia kohti, lähteen ostovoimakorjaus."
    },
    {
      "id": "metric:public.debt-gdp",
      "label": "Julkinen velka (pisin sarja)",
      "theme": "theme:julkinen",
      "unit": "% BKT:sta",
      "description": "Julkisen velan suhde BKT:hen; lähteiden sektorirajaukset tarkistettava."
    },
    {
      "id": "metric:public.central-debt-gdp",
      "label": "Valtionvelka",
      "theme": "theme:julkinen",
      "unit": "% BKT:sta",
      "description": "Valtionvelka suhteessa BKT:hen; ei koko julkinen velka."
    },
    {
      "id": "metric:health.life-expectancy-birth",
      "label": "Elinajanodote syntyessä (pitkä sarja)",
      "theme": "theme:hyvinvointi",
      "unit": "vuotta",
      "description": "Elinajanodote syntymähetkellä."
    },
    {
      "id": "metric:education.mean-years",
      "label": "Keskimääräiset koulutusvuodet (UNDP)",
      "theme": "theme:koulutus",
      "unit": "vuotta",
      "description": "Keskimääräiset koulutusvuodet; lähteen ikäraja tarkistettava."
    },
    {
      "id": "metric:income.gini-100",
      "label": "Gini-indeksi",
      "theme": "theme:tulot",
      "unit": "0–100",
      "description": "Gini-indeksi asteikolla 0–100; tulokäsite ja tulonsiirtojen käsittely tarkistettava."
    },
    {
      "id": "metric:population.dependency",
      "label": "Väestöllinen huoltosuhde",
      "theme": "theme:vaesto",
      "unit": "%",
      "description": "Väestöllinen huoltosuhde, lähteen ikärajat tarkistettava."
    },
    {
      "id": "metric:population.urban-share",
      "label": "Kaupunkiväestön osuus (WDI)",
      "theme": "theme:kaupungistuminen",
      "unit": "%",
      "description": "Kaupunkiväestön osuus; kansalliset määritelmät voivat poiketa."
    },
    {
      "id": "metric:employment.rate-15-64",
      "label": "Työllisyysaste 15–64-vuotiaat, historiallinen sarja",
      "theme": "theme:tyo",
      "unit": "% 15–64-vuotiaista",
      "description": "Työllisyysaste 15–64-vuotiailla."
    },
    {
      "id": "metric:employment.rate-25-29",
      "label": "Työllisyysaste 25–29-vuotiailla",
      "theme": "theme:tyo",
      "unit": "prosenttia 25–29-vuotiaista",
      "description": "Työllisyysaste 25–29-vuotiailla."
    },
    {
      "id": "metric:employment.rate-30-34",
      "label": "Työllisyysaste 30–34-vuotiailla",
      "theme": "theme:tyo",
      "unit": "prosenttia 30–34-vuotiaista",
      "description": "Työllisyysaste 30–34-vuotiailla."
    }
  ],
  "concepts": [
    {
      "id": "concept:toimintavara",
      "label": "Toimintavara",
      "description": "Todelliset edellytykset hyödyntää oikeuksia, resursseja ja mahdollisuuksia.",
      "theme": "theme:kansalaisyhteiskunta",
      "status": "working-definition"
    },
    {
      "id": "concept:tuottavuusoptimointi",
      "label": "Tuottavuusoptimointi",
      "description": "Toiminnan järjestäminen mitatun tuotoksen ja panosten suhteen parantamiseksi; yhteiskunnalliset sivuvaikutukset arvioidaan erikseen.",
      "theme": "theme:tuotanto",
      "status": "working-definition"
    },
    {
      "id": "concept:vastavuoroisuus",
      "label": "Vastavuoroisuus",
      "description": "Resurssien, vastuun ja hyödyn keskinäinen välittyminen ihmisten tai sukupolvien välillä.",
      "theme": "theme:vaesto",
      "status": "working-definition"
    },
    {
      "id": "concept:suojaava-kyky",
      "label": "Suojaava kyky",
      "description": "Kyky ehkäistä toimeentulon ja toimintakyvyn menetyksiä kriiseissä.",
      "theme": "theme:hyvinvointi",
      "status": "working-definition"
    },
    {
      "id": "concept:palauttava-kyky",
      "label": "Palauttava kyky",
      "description": "Kyky palauttaa menetetty toimintakyky, työpanos tai tuotanto.",
      "theme": "theme:tyo",
      "status": "working-definition"
    },
    {
      "id": "concept:uudistava-kyky",
      "label": "Uudistava kyky",
      "description": "Kyky rakentaa uusia toimeentulon, tuotannon ja yhteisen toiminnan edellytyksiä.",
      "theme": "theme:tuotanto",
      "status": "working-definition"
    },
    {
      "id": "concept:rahoittava-kyky",
      "label": "Rahoittava kyky",
      "description": "Kyky järjestää uudistumiseen tarvittava rahoitus ja sen kestävä kierto.",
      "theme": "theme:talous",
      "status": "working-definition"
    }
  ],
  "mappings": [
    {
      "id": "theme:muuttoliike",
      "source": "atlas",
      "localId": "1",
      "localLabel": "Muuttoliike",
      "relation": "exact",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:muuttoliike",
      "source": "vivid",
      "localId": "1",
      "localLabel": "Muuttoliike",
      "relation": "exact",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:omistus",
      "source": "atlas",
      "localId": "2",
      "localLabel": "Omistus",
      "relation": "exact",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:omistus",
      "source": "vivid",
      "localId": "2",
      "localLabel": "Omistus",
      "relation": "exact",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:asuminen",
      "source": "atlas",
      "localId": "3",
      "localLabel": "Asuminen",
      "relation": "exact",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:asuminen",
      "source": "vivid",
      "localId": "3",
      "localLabel": "Asuminen",
      "relation": "exact",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:koulutus",
      "source": "atlas",
      "localId": "4",
      "localLabel": "Koulutus",
      "relation": "exact",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:koulutus",
      "source": "vivid",
      "localId": "4",
      "localLabel": "Koulutus",
      "relation": "exact",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:hyvinvointi",
      "source": "atlas",
      "localId": "5",
      "localLabel": "Sosiaalinen asema ja sosiaaliturva",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:hyvinvointi",
      "source": "vivid",
      "localId": "5",
      "localLabel": "Sosiaalinen asema ja sosiaaliturva",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:eriarvoisuus",
      "source": "atlas",
      "localId": "5",
      "localLabel": "Sosiaalinen asema ja sosiaaliturva",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:eriarvoisuus",
      "source": "vivid",
      "localId": "5",
      "localLabel": "Sosiaalinen asema ja sosiaaliturva",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:syntyvyys",
      "source": "atlas",
      "localId": "6",
      "localLabel": "Perhe ja syntyvyys",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:syntyvyys",
      "source": "vivid",
      "localId": "6",
      "localLabel": "Perhe ja syntyvyys",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:vaesto",
      "source": "atlas",
      "localId": "6",
      "localLabel": "Perhe ja syntyvyys",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:vaesto",
      "source": "vivid",
      "localId": "6",
      "localLabel": "Perhe ja syntyvyys",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:hyvinvointi",
      "source": "atlas",
      "localId": "7",
      "localLabel": "Huolenpito ja terveydenhuolto",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:hyvinvointi",
      "source": "vivid",
      "localId": "7",
      "localLabel": "Huolenpito ja terveydenhuolto",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:politiikka",
      "source": "atlas",
      "localId": "8",
      "localLabel": "Julkinen valta ja päätöksenteko",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:politiikka",
      "source": "vivid",
      "localId": "8",
      "localLabel": "Julkinen valta ja päätöksenteko",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "atlas",
      "localId": "8",
      "localLabel": "Julkinen valta ja päätöksenteko",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "vivid",
      "localId": "8",
      "localLabel": "Julkinen valta ja päätöksenteko",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:energia",
      "source": "atlas",
      "localId": "9",
      "localLabel": "Energia ja ympäristö",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:energia",
      "source": "vivid",
      "localId": "9",
      "localLabel": "Energia ja ympäristö",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:ymparisto",
      "source": "atlas",
      "localId": "9",
      "localLabel": "Energia ja ympäristö",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:ymparisto",
      "source": "vivid",
      "localId": "9",
      "localLabel": "Energia ja ympäristö",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:ymparisto",
      "source": "atlas",
      "localId": "10",
      "localLabel": "Luonnonvarat",
      "relation": "narrower",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:ymparisto",
      "source": "vivid",
      "localId": "10",
      "localLabel": "Luonnonvarat",
      "relation": "narrower",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:turvallisuus",
      "source": "atlas",
      "localId": "11",
      "localLabel": "Itsenäisyys ja itsemääräämisoikeus",
      "relation": "narrower",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:turvallisuus",
      "source": "vivid",
      "localId": "11",
      "localLabel": "Itsenäisyys ja itsemääräämisoikeus",
      "relation": "narrower",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:turvallisuus",
      "source": "atlas",
      "localId": "12",
      "localLabel": "Puolustus ja turvallisuus",
      "relation": "narrower",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:turvallisuus",
      "source": "vivid",
      "localId": "12",
      "localLabel": "Puolustus ja turvallisuus",
      "relation": "narrower",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:turvallisuus",
      "source": "atlas",
      "localId": "13",
      "localLabel": "Ulkosuhteet ja kansainvälinen riippuvuus",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:turvallisuus",
      "source": "vivid",
      "localId": "13",
      "localLabel": "Ulkosuhteet ja kansainvälinen riippuvuus",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kauppa",
      "source": "atlas",
      "localId": "13",
      "localLabel": "Ulkosuhteet ja kansainvälinen riippuvuus",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kauppa",
      "source": "vivid",
      "localId": "13",
      "localLabel": "Ulkosuhteet ja kansainvälinen riippuvuus",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kulttuuri",
      "source": "atlas",
      "localId": "14",
      "localLabel": "Tiede, taide, kulttuuri, kansallistunne ja urheilu",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kulttuuri",
      "source": "vivid",
      "localId": "14",
      "localLabel": "Tiede, taide, kulttuuri, kansallistunne ja urheilu",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tyo",
      "source": "atlas",
      "localId": "15",
      "localLabel": "Työ, tuotanto ja työnjako",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tyo",
      "source": "vivid",
      "localId": "15",
      "localLabel": "Työ, tuotanto ja työnjako",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tuotanto",
      "source": "atlas",
      "localId": "15",
      "localLabel": "Työ, tuotanto ja työnjako",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tuotanto",
      "source": "vivid",
      "localId": "15",
      "localLabel": "Työ, tuotanto ja työnjako",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:teknologia",
      "source": "atlas",
      "localId": "16",
      "localLabel": "Teknologia, infrastruktuuri ja viestintä",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:teknologia",
      "source": "vivid",
      "localId": "16",
      "localLabel": "Teknologia, infrastruktuuri ja viestintä",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tieto",
      "source": "atlas",
      "localId": "16",
      "localLabel": "Teknologia, infrastruktuuri ja viestintä",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tieto",
      "source": "vivid",
      "localId": "16",
      "localLabel": "Teknologia, infrastruktuuri ja viestintä",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:talous",
      "source": "atlas",
      "localId": "17",
      "localLabel": "Raha, rahoitus, verotus ja julkinen talous",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:talous",
      "source": "vivid",
      "localId": "17",
      "localLabel": "Raha, rahoitus, verotus ja julkinen talous",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:julkinen",
      "source": "atlas",
      "localId": "17",
      "localLabel": "Raha, rahoitus, verotus ja julkinen talous",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:julkinen",
      "source": "vivid",
      "localId": "17",
      "localLabel": "Raha, rahoitus, verotus ja julkinen talous",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:verotus",
      "source": "atlas",
      "localId": "17",
      "localLabel": "Raha, rahoitus, verotus ja julkinen talous",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:verotus",
      "source": "vivid",
      "localId": "17",
      "localLabel": "Raha, rahoitus, verotus ja julkinen talous",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kauppa",
      "source": "atlas",
      "localId": "18",
      "localLabel": "Kauppa, kulutus ja markkinat",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kauppa",
      "source": "vivid",
      "localId": "18",
      "localLabel": "Kauppa, kulutus ja markkinat",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kansalaisyhteiskunta",
      "source": "atlas",
      "localId": "19",
      "localLabel": "Kansalaisoikeudet, tasa-arvo ja osallistuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kansalaisyhteiskunta",
      "source": "vivid",
      "localId": "19",
      "localLabel": "Kansalaisoikeudet, tasa-arvo ja osallistuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "atlas",
      "localId": "19",
      "localLabel": "Kansalaisoikeudet, tasa-arvo ja osallistuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "vivid",
      "localId": "19",
      "localLabel": "Kansalaisoikeudet, tasa-arvo ja osallistuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kaupungistuminen",
      "source": "atlas",
      "localId": "20",
      "localLabel": "Aluerakenne, kaupungistuminen ja eriytyminen",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kaupungistuminen",
      "source": "vivid",
      "localId": "20",
      "localLabel": "Aluerakenne, kaupungistuminen ja eriytyminen",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:muuttoliike",
      "source": "atlas",
      "localId": "20",
      "localLabel": "Aluerakenne, kaupungistuminen ja eriytyminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:muuttoliike",
      "source": "vivid",
      "localId": "20",
      "localLabel": "Aluerakenne, kaupungistuminen ja eriytyminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kansalaisyhteiskunta",
      "source": "atlas",
      "localId": "21",
      "localLabel": "Järjestöt, ammattiyhdistykset, vapaaehtoistoiminta ja hyväntekeväisyys",
      "relation": "narrower",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kansalaisyhteiskunta",
      "source": "vivid",
      "localId": "21",
      "localLabel": "Järjestöt, ammattiyhdistykset, vapaaehtoistoiminta ja hyväntekeväisyys",
      "relation": "narrower",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:politiikka",
      "source": "atlas",
      "localId": "22",
      "localLabel": "Säädyistä verkostoihin – vallan uusiutuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:politiikka",
      "source": "vivid",
      "localId": "22",
      "localLabel": "Säädyistä verkostoihin – vallan uusiutuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "atlas",
      "localId": "22",
      "localLabel": "Säädyistä verkostoihin – vallan uusiutuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "vivid",
      "localId": "22",
      "localLabel": "Säädyistä verkostoihin – vallan uusiutuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "atlas",
      "localId": "23",
      "localLabel": "Arvot, oikeutus ja yhteiskunnallinen vastuu",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "vivid",
      "localId": "23",
      "localLabel": "Arvot, oikeutus ja yhteiskunnallinen vastuu",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:turvallisuus",
      "source": "atlas",
      "localId": "24",
      "localLabel": "Rikollisuus, väkivalta ja yhteiskunnallinen kontrolli",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:turvallisuus",
      "source": "vivid",
      "localId": "24",
      "localLabel": "Rikollisuus, väkivalta ja yhteiskunnallinen kontrolli",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "atlas",
      "localId": "24",
      "localLabel": "Rikollisuus, väkivalta ja yhteiskunnallinen kontrolli",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "vivid",
      "localId": "24",
      "localLabel": "Rikollisuus, väkivalta ja yhteiskunnallinen kontrolli",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kansalaisyhteiskunta",
      "source": "atlas",
      "localId": "25",
      "localLabel": "Kansalaisyhteiskunta, kansalaisvaikuttaminen ja yhteiskunnallinen muutos",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kansalaisyhteiskunta",
      "source": "vivid",
      "localId": "25",
      "localLabel": "Kansalaisyhteiskunta, kansalaisvaikuttaminen ja yhteiskunnallinen muutos",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:eriarvoisuus",
      "source": "atlas",
      "localId": "26",
      "localLabel": "Eriarvoisuus, köyhyys ja huono-osaisuuden kasautuminen",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:eriarvoisuus",
      "source": "vivid",
      "localId": "26",
      "localLabel": "Eriarvoisuus, köyhyys ja huono-osaisuuden kasautuminen",
      "relation": "broader",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tulot",
      "source": "atlas",
      "localId": "26",
      "localLabel": "Eriarvoisuus, köyhyys ja huono-osaisuuden kasautuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tulot",
      "source": "vivid",
      "localId": "26",
      "localLabel": "Eriarvoisuus, köyhyys ja huono-osaisuuden kasautuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kansalaisyhteiskunta",
      "source": "atlas",
      "localId": "27",
      "localLabel": "Yhteisöllisyys, toimijuus ja osallisuuden edellytykset",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kansalaisyhteiskunta",
      "source": "vivid",
      "localId": "27",
      "localLabel": "Yhteisöllisyys, toimijuus ja osallisuuden edellytykset",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "atlas",
      "localId": "28",
      "localLabel": "Oikeusvaltio, lainsäädäntö ja instituutioiden toiminta",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:instituutiot",
      "source": "vivid",
      "localId": "28",
      "localLabel": "Oikeusvaltio, lainsäädäntö ja instituutioiden toiminta",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tieto",
      "source": "atlas",
      "localId": "29",
      "localLabel": "Tieto, media ja julkisuuden muodostuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:tieto",
      "source": "vivid",
      "localId": "29",
      "localLabel": "Tieto, media ja julkisuuden muodostuminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:vaesto",
      "source": "atlas",
      "localId": "30",
      "localLabel": "Väestörakenne, ikääntyminen ja sukupolvien välinen vastuu",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:vaesto",
      "source": "vivid",
      "localId": "30",
      "localLabel": "Väestörakenne, ikääntyminen ja sukupolvien välinen vastuu",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:omistus",
      "source": "atlas",
      "localId": "31",
      "localLabel": "Yritysrakenne, kilpailu ja taloudellisen vallan keskittyminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:omistus",
      "source": "vivid",
      "localId": "31",
      "localLabel": "Yritysrakenne, kilpailu ja taloudellisen vallan keskittyminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kauppa",
      "source": "atlas",
      "localId": "31",
      "localLabel": "Yritysrakenne, kilpailu ja taloudellisen vallan keskittyminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:kauppa",
      "source": "vivid",
      "localId": "31",
      "localLabel": "Yritysrakenne, kilpailu ja taloudellisen vallan keskittyminen",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:politiikka",
      "source": "atlas",
      "localId": "32",
      "localLabel": "Politiikka, ideologiat ja yhteiskunnalliset maailmankatsomukset",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:politiikka",
      "source": "vivid",
      "localId": "32",
      "localLabel": "Politiikka, ideologiat ja yhteiskunnalliset maailmankatsomukset",
      "relation": "related",
      "note": "Teemakohdistus, ei aineistojen tilastollinen vastaavuus."
    },
    {
      "id": "theme:talous",
      "source": "peili",
      "localId": "Talous",
      "localLabel": "Talous",
      "relation": "exact",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:tuotanto",
      "source": "peili",
      "localId": "Tuotanto",
      "localLabel": "Tuotanto",
      "relation": "exact",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:tyo",
      "source": "peili",
      "localId": "Työ",
      "localLabel": "Työ",
      "relation": "related",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:kauppa",
      "source": "peili",
      "localId": "Kysyntä ja ulkomaankauppa",
      "localLabel": "Kysyntä ja ulkomaankauppa",
      "relation": "related",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:talous",
      "source": "peili",
      "localId": "Hinnat ja korot",
      "localLabel": "Hinnat ja korot",
      "relation": "related",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:talous",
      "source": "peili",
      "localId": "Rahoitus",
      "localLabel": "Rahoitus",
      "relation": "related",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:julkinen",
      "source": "peili",
      "localId": "Julkinen talous",
      "localLabel": "Julkinen talous",
      "relation": "exact",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:verotus",
      "source": "peili",
      "localId": "Verotus",
      "localLabel": "Verotus",
      "relation": "exact",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:tulot",
      "source": "peili",
      "localId": "Tulonjako",
      "localLabel": "Tulonjako",
      "relation": "exact",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:hyvinvointi",
      "source": "peili",
      "localId": "Hyvinvointi",
      "localLabel": "Hyvinvointi",
      "relation": "related",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:koulutus",
      "source": "peili",
      "localId": "Koulutus",
      "localLabel": "Koulutus",
      "relation": "exact",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:koulutus",
      "source": "peili",
      "localId": "Osaaminen",
      "localLabel": "Osaaminen",
      "relation": "related",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:teknologia",
      "source": "peili",
      "localId": "Teknologia",
      "localLabel": "Teknologia",
      "relation": "exact",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:vaesto",
      "source": "peili",
      "localId": "Väestö",
      "localLabel": "Väestö",
      "relation": "exact",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:energia",
      "source": "peili",
      "localId": "Energia",
      "localLabel": "Energia",
      "relation": "exact",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:instituutiot",
      "source": "peili",
      "localId": "Instituutiot",
      "localLabel": "Instituutiot",
      "relation": "related",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:turvallisuus",
      "source": "peili",
      "localId": "Turvallisuus",
      "localLabel": "Turvallisuus",
      "relation": "related",
      "note": "Peilin oma teemaryhmä."
    },
    {
      "id": "theme:syntyvyys",
      "source": "peili",
      "localId": "Väestö",
      "localLabel": "Väestö",
      "relation": "broader",
      "note": "Syntyvyys on yksi väestöryhmän mittariperhe."
    },
    {
      "id": "theme:vaesto",
      "source": "network",
      "localId": "vaesto",
      "localLabel": "Väestö, perhe ja alueet",
      "relation": "related",
      "note": "Verkoston laaja teemaryhmä."
    },
    {
      "id": "theme:talous",
      "source": "network",
      "localId": "talous",
      "localLabel": "Talous, työ ja tuotanto",
      "relation": "related",
      "note": "Verkoston laaja teemaryhmä."
    },
    {
      "id": "theme:julkinen",
      "source": "network",
      "localId": "julkinen",
      "localLabel": "Julkinen talous ja valtio",
      "relation": "related",
      "note": "Verkoston laaja teemaryhmä."
    },
    {
      "id": "theme:hyvinvointi",
      "source": "network",
      "localId": "hyvinvointi",
      "localLabel": "Hyvinvointi ja palvelut",
      "relation": "related",
      "note": "Verkoston laaja teemaryhmä."
    },
    {
      "id": "theme:instituutiot",
      "source": "network",
      "localId": "luottamus",
      "localLabel": "Instituutiot ja luottamus",
      "relation": "related",
      "note": "Verkoston laaja teemaryhmä."
    },
    {
      "id": "theme:teknologia",
      "source": "network",
      "localId": "teknologia",
      "localLabel": "Teknologia ja tieto",
      "relation": "related",
      "note": "Verkoston laaja teemaryhmä."
    },
    {
      "id": "theme:julkinen",
      "source": "nordic",
      "localId": "resurssit",
      "localLabel": "Resurssit & Panostukset",
      "relation": "related",
      "note": "Julkiset menot, henkilöstö ja rahoitusrakenne"
    },
    {
      "id": "theme:hyvinvointi",
      "source": "nordic",
      "localId": "resurssit",
      "localLabel": "Resurssit & Panostukset",
      "relation": "related",
      "note": "Julkiset menot, henkilöstö ja rahoitusrakenne"
    },
    {
      "id": "theme:hyvinvointi",
      "source": "nordic",
      "localId": "saavutettavuus",
      "localLabel": "Tuotokset & Saavutettavuus",
      "relation": "related",
      "note": "Palvelujen käyttöaste, jonotusajat ja väestön peitto"
    },
    {
      "id": "theme:hyvinvointi",
      "source": "nordic",
      "localId": "vaikuttavuus",
      "localLabel": "Vaikuttavuus & Tulokset",
      "relation": "related",
      "note": "Terveys-, koulutus- ja hyvinvointitulokset"
    },
    {
      "id": "theme:koulutus",
      "source": "nordic",
      "localId": "vaikuttavuus",
      "localLabel": "Vaikuttavuus & Tulokset",
      "relation": "related",
      "note": "Terveys-, koulutus- ja hyvinvointitulokset"
    },
    {
      "id": "theme:tuotanto",
      "source": "nordic",
      "localId": "tehokkuus",
      "localLabel": "Tehokkuus & Panos-tuotos",
      "relation": "related",
      "note": "Kustannus per yksikkö, tuottavuus ja vertailut"
    },
    {
      "id": "theme:eriarvoisuus",
      "source": "nordic",
      "localId": "vinouma",
      "localLabel": "Järjestelmän Vinouma & Oikeudenmukaisuus",
      "relation": "related",
      "note": "Sosioekonominen gradientti, sukupuoli-, ikä- ja aluevinouma"
    },
    {
      "id": "theme:vaesto",
      "source": "nordic",
      "localId": "kestavyys",
      "localLabel": "Kestävyys & Rakenne",
      "relation": "related",
      "note": "Demografinen paine, rahoituksen kestävyys ja henkilöstön saatavuus"
    },
    {
      "id": "theme:julkinen",
      "source": "nordic",
      "localId": "kestavyys",
      "localLabel": "Kestävyys & Rakenne",
      "relation": "related",
      "note": "Demografinen paine, rahoituksen kestävyys ja henkilöstön saatavuus"
    },
    {
      "id": "theme:vaesto",
      "source": "nordic",
      "localId": "elinkaari",
      "localLabel": "Elinkaari & Väestöryhmät",
      "relation": "related",
      "note": "Lapset, nuoret, työikäiset ja ikääntyneet palveluryhmittäin"
    },
    {
      "id": "theme:politiikka",
      "source": "nordic",
      "localId": "politiikka",
      "localLabel": "Politiikka & Kausaalisuus",
      "relation": "related",
      "note": "Poliittiset päätökset, viiveet ja kausaaliketjut"
    },
    {
      "id": "period:1850-1917",
      "source": "coverage",
      "localId": "1850",
      "localLabel": "Elämänmahdollisuuksien avautuminen",
      "relation": "exact",
      "note": "Aikavälirajaus; ei väite täydestä havaintokattavuudesta."
    },
    {
      "id": "period:1918-1945",
      "source": "coverage",
      "localId": "1918",
      "localLabel": "Valtio, jakautuminen ja kriisit",
      "relation": "exact",
      "note": "Aikavälirajaus; ei väite täydestä havaintokattavuudesta."
    },
    {
      "id": "period:1946-1975",
      "source": "coverage",
      "localId": "1946",
      "localLabel": "Rakennemuutos ja yhteiset palvelut",
      "relation": "exact",
      "note": "Aikavälirajaus; ei väite täydestä havaintokattavuudesta."
    },
    {
      "id": "period:1976-1994",
      "source": "coverage",
      "localId": "1976",
      "localLabel": "Rahoitus, tuotanto ja kriisi",
      "relation": "exact",
      "note": "Aikavälirajaus; ei väite täydestä havaintokattavuudesta."
    },
    {
      "id": "period:1995-2007",
      "source": "coverage",
      "localId": "1995",
      "localLabel": "Kasvu ja toipumisen erot",
      "relation": "exact",
      "note": "Aikavälirajaus; ei väite täydestä havaintokattavuudesta."
    },
    {
      "id": "period:2008-2025",
      "source": "coverage",
      "localId": "2008",
      "localLabel": "Kriisinkestävyys ja kasautuvat paineet",
      "relation": "exact",
      "note": "Aikavälirajaus; ei väite täydestä havaintokattavuudesta."
    },
    {
      "id": "region:MK21",
      "source": "regional",
      "localId": "MK21",
      "localLabel": "Ahvenanmaa",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK09",
      "source": "regional",
      "localId": "MK09",
      "localLabel": "Etelä-Karjala",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK14",
      "source": "regional",
      "localId": "MK14",
      "localLabel": "Etelä-Pohjanmaa",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK10",
      "source": "regional",
      "localId": "MK10",
      "localLabel": "Etelä-Savo",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK18",
      "source": "regional",
      "localId": "MK18",
      "localLabel": "Kainuu",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK05",
      "source": "regional",
      "localId": "MK05",
      "localLabel": "Kanta-Häme",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK16",
      "source": "regional",
      "localId": "MK16",
      "localLabel": "Keski-Pohjanmaa",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK13",
      "source": "regional",
      "localId": "MK13",
      "localLabel": "Keski-Suomi",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK08",
      "source": "regional",
      "localId": "MK08",
      "localLabel": "Kymenlaakso",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK19",
      "source": "regional",
      "localId": "MK19",
      "localLabel": "Lappi",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK06",
      "source": "regional",
      "localId": "MK06",
      "localLabel": "Pirkanmaa",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK15",
      "source": "regional",
      "localId": "MK15",
      "localLabel": "Pohjanmaa",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK12",
      "source": "regional",
      "localId": "MK12",
      "localLabel": "Pohjois-Karjala",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK17",
      "source": "regional",
      "localId": "MK17",
      "localLabel": "Pohjois-Pohjanmaa",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK11",
      "source": "regional",
      "localId": "MK11",
      "localLabel": "Pohjois-Savo",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK07",
      "source": "regional",
      "localId": "MK07",
      "localLabel": "Päijät-Häme",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK04",
      "source": "regional",
      "localId": "MK04",
      "localLabel": "Satakunta",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK01",
      "source": "regional",
      "localId": "MK01",
      "localLabel": "Uusimaa",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "region:MK02",
      "source": "regional",
      "localId": "MK02",
      "localLabel": "Varsinais-Suomi",
      "relation": "exact",
      "note": "Vuoden 2026 aluejako lähteen koko aikasarjassa."
    },
    {
      "id": "country:FIN",
      "source": "peili",
      "localId": "FIN",
      "localLabel": "Suomi",
      "relation": "exact",
      "note": "Maatunniste, ei vakuutus historiallisten rajojen muuttumattomuudesta."
    },
    {
      "id": "country:SWE",
      "source": "peili",
      "localId": "SWE",
      "localLabel": "Ruotsi",
      "relation": "exact",
      "note": "Maatunniste, ei vakuutus historiallisten rajojen muuttumattomuudesta."
    },
    {
      "id": "country:DNK",
      "source": "peili",
      "localId": "DNK",
      "localLabel": "Tanska",
      "relation": "exact",
      "note": "Maatunniste, ei vakuutus historiallisten rajojen muuttumattomuudesta."
    },
    {
      "id": "country:NOR",
      "source": "peili",
      "localId": "NOR",
      "localLabel": "Norja",
      "relation": "exact",
      "note": "Maatunniste, ei vakuutus historiallisten rajojen muuttumattomuudesta."
    },
    {
      "id": "metric:fertility.tfr",
      "source": "peili",
      "localId": "gm_tfr",
      "localLabel": "Kokonaishedelmällisyys (pitkä sarja)",
      "relation": "source-series",
      "note": "lasta / nainen · Gapminder Fast Track (open-numbers/ddf--gapminder--fasttrack @ 1f82fd69)"
    },
    {
      "id": "metric:fertility.crude-birth-rate",
      "source": "peili",
      "localId": "wdi_birth_rate",
      "localLabel": "Syntyvyys",
      "relation": "source-series",
      "note": "/ 1 000 asukasta · World Bank – World Development Indicators"
    },
    {
      "id": "metric:population.total",
      "source": "peili",
      "localId": "pop",
      "localLabel": "Väestö",
      "relation": "source-series",
      "note": "milj. henkeä · Global Macro Database 2026_09"
    },
    {
      "id": "metric:employment.population-share",
      "source": "peili",
      "localId": "pwt_emp_pop",
      "localLabel": "Työllisten osuus väestöstä",
      "relation": "source-series",
      "note": "% väestöstä · Penn World Table 11.0"
    },
    {
      "id": "metric:employment.rate-15plus",
      "source": "peili",
      "localId": "wdi_emp_15",
      "localLabel": "Työllisyysaste, 15+",
      "relation": "source-series",
      "note": "% · World Bank – World Development Indicators"
    },
    {
      "id": "metric:employment.rate-20-64",
      "source": "peili",
      "localId": "estat_emp2064",
      "localLabel": "Työllisyysaste (20–64-vuotiaat)",
      "relation": "source-series",
      "note": "% · Eurostat – lfsi_emp_a"
    },
    {
      "id": "metric:employment.unemployment",
      "source": "peili",
      "localId": "unemp",
      "localLabel": "Työttömyysaste",
      "relation": "source-series",
      "note": "% · Global Macro Database 2026_09"
    },
    {
      "id": "metric:economy.real-gdp-pc-national",
      "source": "peili",
      "localId": "rGDP_pc",
      "localLabel": "Reaalinen BKT asukasta kohden",
      "relation": "source-series",
      "note": "kansallista valuuttaa, kiintein hinnoin · Global Macro Database 2026_09"
    },
    {
      "id": "metric:economy.real-gdp-pc-usd",
      "source": "peili",
      "localId": "rGDP_pc_USD",
      "localLabel": "Reaalinen BKT asukasta kohden (USD)",
      "relation": "source-series",
      "note": "Yhdysvaltain dollaria, kiintein hinnoin · Global Macro Database 2026_09"
    },
    {
      "id": "metric:economy.gdp-pc-ppp",
      "source": "peili",
      "localId": "mpd_gdppc",
      "localLabel": "BKT/asukas, ostovoimakorjattu",
      "relation": "source-series",
      "note": "kansainvälistä dollaria, vuoden 2011 hinnoin · Bolt and van Zanden – Maddison Project Database 2023 – with minor processing by Our World in Data"
    },
    {
      "id": "metric:production.gdp-hour",
      "source": "peili",
      "localId": "ltp_lp",
      "localLabel": "Työn tuottavuus (BKT per työtunti)",
      "relation": "source-series",
      "note": "USD 2010 PPP / tunti · Long-Term Productivity Database v2.7 (helmikuu 2026)"
    },
    {
      "id": "metric:public.debt-gdp",
      "source": "peili",
      "localId": "govdebt_GDP",
      "localLabel": "Julkinen velka (pisin sarja)",
      "relation": "source-series",
      "note": "% BKT:sta · Global Macro Database 2026_09"
    },
    {
      "id": "metric:public.central-debt-gdp",
      "source": "peili",
      "localId": "cgovdebt_GDP",
      "localLabel": "Valtionvelka",
      "relation": "source-series",
      "note": "% BKT:sta · Global Macro Database 2026_09"
    },
    {
      "id": "metric:health.life-expectancy-birth",
      "source": "peili",
      "localId": "gm_elinaika",
      "localLabel": "Elinajanodote syntyessä (pitkä sarja)",
      "relation": "source-series",
      "note": "vuotta · Gapminder Fast Track (open-numbers/ddf--gapminder--fasttrack @ 1f82fd69)"
    },
    {
      "id": "metric:education.mean-years",
      "source": "peili",
      "localId": "undp_school",
      "localLabel": "Keskimääräiset koulutusvuodet (UNDP)",
      "relation": "source-series",
      "note": "vuotta · UNDP, Human Development Report (2026) – with minor processing by Our World in Data"
    },
    {
      "id": "metric:income.gini-100",
      "source": "peili",
      "localId": "wdi_gini",
      "localLabel": "Gini-indeksi",
      "relation": "source-series",
      "note": "0–100 · World Bank – World Development Indicators"
    },
    {
      "id": "metric:population.dependency",
      "source": "peili",
      "localId": "estat_dep",
      "localLabel": "Väestöllinen huoltosuhde",
      "relation": "source-series",
      "note": "% · Eurostat – demo_pjanind"
    },
    {
      "id": "metric:population.urban-share",
      "source": "peili",
      "localId": "wdi_urban_wdi",
      "localLabel": "Kaupunkiväestön osuus (WDI)",
      "relation": "source-series",
      "note": "% · World Bank – World Development Indicators"
    },
    {
      "id": "metric:fertility.tfr",
      "source": "scanner",
      "localId": "gapminder.finland.children_per_woman_total_fertility.v20261026",
      "localLabel": "Kokonaishedelmällisyysluku, Gapminder v15",
      "relation": "same-family",
      "note": "lasta / nainen · ei varmennettu yhteneväksi Peilin sarjan kanssa"
    },
    {
      "id": "metric:fertility.tfr",
      "source": "scanner",
      "localId": "indicator_import.syntyvyys_tfr",
      "localLabel": "Kokonaishedelmällisyysluku (TFR)",
      "relation": "same-family",
      "note": "lasta naista kohden · ei varmennettu yhteneväksi Peilin sarjan kanssa"
    },
    {
      "id": "metric:fertility.tfr",
      "source": "scanner",
      "localId": "nordics.tfr_1950_2024",
      "localLabel": "Kokonaishedelmällisyysluku (TFR), Pohjoismaat 1950–2024",
      "relation": "same-family",
      "note": "lasta naista kohden · ei varmennettu yhteneväksi Peilin sarjan kanssa"
    },
    {
      "id": "metric:employment.rate-15-64",
      "source": "scanner",
      "localId": "fi.histlabour.lfs2019.employment_rate",
      "localLabel": "Työllisyysaste 15–64-vuotiaat, historiallinen sarja",
      "relation": "source-series",
      "note": "% 15–64-vuotiaista"
    },
    {
      "id": "metric:employment.rate-25-29",
      "source": "scanner",
      "localId": "safe_corridor.employment_rate_25_29",
      "localLabel": "Työllisyysaste 25–29-vuotiailla",
      "relation": "source-series",
      "note": "prosenttia 25–29-vuotiaista"
    },
    {
      "id": "metric:employment.rate-30-34",
      "source": "scanner",
      "localId": "safe_corridor.employment_rate_30_34",
      "localLabel": "Työllisyysaste 30–34-vuotiailla",
      "relation": "source-series",
      "note": "prosenttia 30–34-vuotiaista"
    },
    {
      "id": "concept:toimintavara",
      "source": "reason",
      "localId": "ruotsi-vaestoryhmien-toimintavara",
      "localLabel": "Väestöryhmien toimintavara: sääty, sukupuoli, alue ja varallisuus",
      "relation": "related",
      "note": "Ilmiö liittyy työmääritykseen; ei lähteen oma käsite-ID eikä syyväite."
    },
    {
      "id": "concept:toimintavara",
      "source": "reason",
      "localId": "palvelujen-kaytto-toimintavara-1945",
      "localLabel": "Palvelujen käyttö, saavutettavuus ja toimintavara",
      "relation": "related",
      "note": "Ilmiö liittyy työmääritykseen; ei lähteen oma käsite-ID eikä syyväite."
    },
    {
      "id": "concept:toimintavara",
      "source": "reason",
      "localId": "tulevaisuus-2026-07",
      "localLabel": "Kotitalouksien todellinen toimintavara",
      "relation": "related",
      "note": "Ilmiö liittyy työmääritykseen; ei lähteen oma käsite-ID eikä syyväite."
    },
    {
      "id": "concept:tuottavuusoptimointi",
      "source": "reason",
      "localId": "tuottavuusoptimointi-tyopanos-1990",
      "localLabel": "Yritysten tuottavuusoptimointi ja työpanoksen muutos",
      "relation": "related",
      "note": "Ilmiö liittyy työmääritykseen; ei lähteen oma käsite-ID eikä syyväite."
    },
    {
      "id": "concept:vastavuoroisuus",
      "source": "reason",
      "localId": "tulevaisuus-2026-20",
      "localLabel": "Sukupolvien välinen vastavuoroisuus",
      "relation": "related",
      "note": "Ilmiö liittyy työmääritykseen; ei lähteen oma käsite-ID eikä syyväite."
    },
    {
      "id": "metric:fertility.tfr",
      "source": "peili6",
      "localId": "vae_fertility_historical",
      "localLabel": "Kokonaishedelmällisyys (historiallinen mittari)",
      "relation": "same-family",
      "note": "Vaiheessa 3 tarkistettu mittaritunniste; ei sarjojen yhtenevyyden vahvistus."
    }
  ]
};
