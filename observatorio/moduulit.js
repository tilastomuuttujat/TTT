// Analyysikompassin moduulirekisteri. Muokkaa tätä tiedostoa, älä näkymän logiikkaa.
// href on julkaisuosoite; path osoittaa todettuun lähdetiedostoon.
const ATLAS_DIRECTIONS = [
  {
    "id": "historia",
    "dir": "Pohjoinen",
    "short": "P",
    "name": "Historiallinen kehitys",
    "label": [
      "Historiallinen",
      "kehitys"
    ],
    "color": "#3d657f",
    "question": "Miten nykytilaan on päädytty?",
    "description": "Tarkastele Suomen pitkää kehityskaarta, aikakausia, murroskohtia ja niiden historiallista taustaa."
  },
  {
    "id": "peili",
    "dir": "Koillinen",
    "short": "KO",
    "name": "Pohjoismainen peili",
    "label": [
      "Pohjoismainen",
      "peili"
    ],
    "color": "#286d78",
    "question": "Miten Suomi eroaa muista Pohjoismaista?",
    "description": "Vertaa Suomea Ruotsiin, Tanskaan ja Norjaan. Tarkastele poikkeamia, erkaantumista ja lähentymistä sekä niitä ympäröiviä historiallisia tapahtumia."
  },
  {
    "id": "tilastot",
    "dir": "Itä",
    "short": "I",
    "name": "Tilastollinen analyysi",
    "label": [
      "Tilastollinen",
      "analyysi"
    ],
    "color": "#477b5c",
    "question": "Mitä mittarit ja poikkeamat kertovat?",
    "description": "Etsi datasta rakenteellisia muutoksia ja vertaa useiden teemojen kehitystä."
  },
  {
    "id": "alueet",
    "dir": "Kaakko",
    "short": "KA",
    "name": "Alueellinen kehitys",
    "label": [
      "Alueellinen",
      "kehitys"
    ],
    "color": "#727a3f",
    "question": "Missä muutokset tapahtuvat?",
    "description": "Tarkastele Suomen sisäistä alueellista eriytymistä, väestöä, työtä ja taloutta."
  },
  {
    "id": "tulevaisuus",
    "dir": "Etelä",
    "short": "E",
    "name": "Tulevaisuus",
    "label": [
      "Tulevaisuus",
      "ja skenaariot"
    ],
    "color": "#946725",
    "question": "Mihin nykyiset kehityskulut johtavat?",
    "description": "Tutki vaihtoehtoisia kehityspolkuja, oletuksia ja voimavarojen käyttöä. Skenaariot eivät ole toteutuneita havaintoja."
  },
  {
    "id": "paatokset",
    "dir": "Lounas",
    "short": "LO",
    "name": "Päätökset ja instituutiot",
    "label": [
      "Päätökset ja",
      "instituutiot"
    ],
    "color": "#9b6047",
    "question": "Miten päätökset muokkaavat kehitystä?",
    "description": "Tarkastele lainsäädäntöä, uudistuksia ja päätösten yhteyttä rakenteiden muutoksiin."
  },
  {
    "id": "mekanismit",
    "dir": "Länsi",
    "short": "L",
    "name": "Mekanismit ja yhteydet",
    "label": [
      "Mekanismit ja",
      "yhteydet"
    ],
    "color": "#76608e",
    "question": "Mitkä rakenteet tuottavat havaittuja ilmiöitä?",
    "description": "Etsi yhteyksiä teemojen ja käsitteiden välillä sekä tarkastele selitysketjuja ja niiden perusteluja."
  },
  {
    "id": "havainto",
    "dir": "Luode",
    "short": "LU",
    "name": "Uudistuminen, havainnot ja näyttö",
    "label": [
      "Uudistuminen",
      "ja näyttö"
    ],
    "color": "#53668e",
    "question": "Mitä voidaan uudistaa ja miten vaikutukset todennetaan?",
    "description": "Tutki uudistusten vaihtoehtoja, havaintoja, näyttöä ja päätelmiä. Mallilaskelma ei ole toteutunut vaikutus."
  }
];
const ATLAS_MODULES = [
  {
    "id": "ttt:suomen_rakennemuutosten_atlas.html",
    "direction": "historia",
    "repo": "TTT",
    "path": "suomen_rakennemuutosten_atlas.html",
    "title": "Suomen rakennemuutosten atlas",
    "description": "Pitkä kehityskaari ja historialliset ankkurit.",
    "href": "../suomen_rakennemuutosten_atlas.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/tasapainoaikajana.html",
    "direction": "historia",
    "repo": "TTT",
    "path": "observatorio/tasapainoaikajana.html",
    "title": "Tasapainon aikajana 1850–2050",
    "description": "Neljän yhteiskunnallisen kyvyn historiallinen kehitys ja skenaariojakso.",
    "href": "tasapainoaikajana.html",
    "tags": [
      "historia",
      "neljä",
      "kykyä",
      "aikajana"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/tilannekuva.html",
    "direction": "historia",
    "repo": "TTT",
    "path": "observatorio/tilannekuva.html",
    "title": "Neljän kyvyn tilannekuva",
    "description": "Suojaava, palauttava, uudistava ja rahoittava kyky lähdeaineistossa.",
    "href": "tilannekuva.html",
    "tags": [
      "neljä",
      "kykyä"
    ],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/aikakartta.tsx",
    "direction": "historia",
    "repo": "muutoksen-kartta",
    "path": "src/routes/aikakartta.tsx",
    "title": "Aikakartta",
    "description": "Historiallisten muutosten aikarakenne.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/aikakartta/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/aikamaasto.tsx",
    "direction": "historia",
    "repo": "muutoksen-kartta",
    "path": "src/routes/aikamaasto.tsx",
    "title": "Aikamaasto",
    "description": "Historiallisen kehityksen maastomainen esitys.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/aikamaasto/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:atlas/maisema.html",
    "direction": "historia",
    "repo": "TTT",
    "path": "atlas/maisema.html",
    "title": "Maisema 3D",
    "description": "Rakennemuutosten, teemojen ja kriisien kolmiulotteinen historiamaisema.",
    "href": "../atlas/maisema.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:murrosatlas.html",
    "direction": "historia",
    "repo": "TTT",
    "path": "murrosatlas.html",
    "title": "Murrosatlas",
    "description": "Suomen muutoksen mekanismit 1850–2050.",
    "href": "../murrosatlas.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/atlas.tsx",
    "direction": "historia",
    "repo": "muutoksen-kartta",
    "path": "src/routes/atlas.tsx",
    "title": "Murrosmatriisin atlas",
    "description": "Rakennemuutosten atlas.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/atlas/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/pallo.tsx",
    "direction": "historia",
    "repo": "muutoksen-kartta",
    "path": "src/routes/pallo.tsx",
    "title": "Muutoksen pallo",
    "description": "Muutosten pallomainen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/pallo/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/maasto.tsx",
    "direction": "historia",
    "repo": "muutoksen-kartta",
    "path": "src/routes/maasto.tsx",
    "title": "Yhteiskunnan maasto",
    "description": "Yhteiskunnan rakenteiden maastomainen esitys.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/maasto/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/tahtikartta.tsx",
    "direction": "historia",
    "repo": "muutoksen-kartta",
    "path": "src/routes/tahtikartta.tsx",
    "title": "Tähtikartta",
    "description": "Historiallisten aineistojen ja lukureittien näkymä.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/tahtikartta/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/index.tsx",
    "direction": "historia",
    "repo": "vivid-data-visions",
    "path": "src/routes/index.tsx",
    "title": "Vivid Atlas",
    "description": "Kehityksen karttamainen atlas, aika-, 2D- ja 3D-näkymät.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/kehityskaari.tsx",
    "direction": "historia",
    "repo": "vivid-data-visions",
    "path": "src/routes/kehityskaari.tsx",
    "title": "Kehityskaari",
    "description": "Suomen kehityksen historiallinen kokonaisuus.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/kehityskaari",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/murrokset.tsx",
    "direction": "historia",
    "repo": "vivid-data-visions",
    "path": "src/routes/murrokset.tsx",
    "title": "Murrokset",
    "description": "Rakennemuutosten tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/murrokset",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/planeetta.tsx",
    "direction": "historia",
    "repo": "vivid-data-visions",
    "path": "src/routes/planeetta.tsx",
    "title": "Planeetta",
    "description": "Atlaksen planeettamainen näkymä.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/planeetta",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/sukupolvet.tsx",
    "direction": "historia",
    "repo": "muutoksen-kartta",
    "path": "src/routes/sukupolvet.tsx",
    "title": "Sukupolvilinssi",
    "description": "Sukupolvien kehityksen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/sukupolvet/",
    "tags": [
      "väestö",
      "elinkaari"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli006.js",
    "direction": "historia",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli006.js",
    "title": "Elinkaarisukupolvi-indeksi",
    "description": "Yhdistää elinkaarivaiheen (lapsuus, nuoruus, työikä, vanhuus) ja neljä tarkastelukulmaa yhdeksi sukupolvipisteeksi (0–100). Näyttää indeksien kehityksen 1990–2024.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli006%22%5D%7D",
    "tags": [
      "sukupolvet",
      "indeksi",
      "elinkaari",
      "kehitys"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli010.js",
    "direction": "historia",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli010.js",
    "title": "Suomen syntyvyyskriisin aikajana",
    "description": "Interaktiivinen aikajana yhdistää keskeiset päätökset, kriisit ja TFR-muutokset vuosilta 1990–2024. Näyttää mekanismit ja viiveet.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli010%22%5D%7D",
    "tags": [
      "syntyvyys",
      "aikajana",
      "päätökset",
      "kriisit",
      "historia"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli016.js",
    "direction": "historia",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli016.js",
    "title": "Elinkaarikoordinaatisto — TTT-analyysi",
    "description": "Interaktiivinen 9×6-koordinaatisto: yhdeksän elämänvaiheen ja kuuden aikakauden risteykset neljästä tulokulmasta (rakenteellinen, taloudellinen, kulttuurinen, subjektiivinen). J-koodiluokitus historiallisesta julkaisuotoksesta. Kriisiketjut ja väestöpainepalkki ovat havainnollistavia, eivät vahvistettuja mittauksia.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli016%22%5D%7D",
    "tags": [
      "elinkaari",
      "koordinaatisto",
      "kriisit",
      "kausaaliketjut",
      "demografia",
      "tilannekuva",
      "luokitusotos"
    ],
    "legacy": false
  },
  {
    "id": "ttt:pohjoismainen-peili-6-visuaalinen.html",
    "direction": "peili",
    "repo": "TTT",
    "path": "pohjoismainen-peili-6-visuaalinen.html",
    "title": "Pohjoismainen peili 6",
    "description": "Teemakäyrät, indikaattorit, suuntalinssi ja tapahtumat.",
    "href": "../pohjoismainen-peili-6-visuaalinen.html",
    "tags": [
      "Ruotsi",
      "Tanska",
      "Norja",
      "vertailu"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/ansaintakyky.html",
    "direction": "peili",
    "repo": "TTT",
    "path": "observatorio/ansaintakyky.html",
    "title": "Työllisyydestä ansaintakykyyn 1990–2050",
    "description": "Kokoaikatyö, työpanos, palkkataso, mediaanipalkkakynnykset ja ehdollinen rahoituslaskelma.",
    "href": "ansaintakyky.html",
    "tags": [
      "työ",
      "työllisyys",
      "ansiot",
      "palkka",
      "tuottavuus",
      "Pohjoismaat"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/vertailukelpoisuus.html",
    "direction": "peili",
    "repo": "TTT",
    "path": "observatorio/vertailukelpoisuus.html",
    "title": "Vertailukelpoisuus",
    "description": "Tarkista, mitä tilastojen välillä voidaan verrata.",
    "href": "vertailukelpoisuus.html",
    "tags": [
      "mittarit",
      "Pohjoismaat",
      "vertailu"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/aikasarjavertailu.html",
    "direction": "peili",
    "repo": "TTT",
    "path": "observatorio/aikasarjavertailu.html",
    "title": "Aikasarjavertailu",
    "description": "Vertaile harmonisoituja havaintoja yhteisessä aikaikkunassa.",
    "href": "aikasarjavertailu.html",
    "tags": [
      "mittarit",
      "Pohjoismaat",
      "vertailu"
    ],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/maavertailu.tsx",
    "direction": "peili",
    "repo": "muutoksen-kartta",
    "path": "src/routes/maavertailu.tsx",
    "title": "Pohjoismaiden sormenjäljet",
    "description": "Maiden kehityksen rinnakkainen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/maavertailu/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/erkaantuminen.tsx",
    "direction": "peili",
    "repo": "muutoksen-kartta",
    "path": "src/routes/erkaantuminen.tsx",
    "title": "Erkaantumiskartta",
    "description": "Tarkastele Suomen erkaantumista verrokeista.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/erkaantuminen/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/pohjoismainen-peili-3.tsx",
    "direction": "peili",
    "repo": "muutoksen-kartta",
    "path": "src/routes/pohjoismainen-peili-3.tsx",
    "title": "Pohjoismainen peili 3",
    "description": "Muutoksen kartan pohjoismainen peilinäkymä.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/pohjoismainen-peili-3/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/index.html",
    "direction": "peili",
    "repo": "nordic-data-benchmark",
    "path": "public/index.html",
    "title": "Nordic Data Benchmark",
    "description": "Vertailevien moduulien yhdisteltävä työpöytä.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli007.js",
    "direction": "peili",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli007.js",
    "title": "Pohjoismainen vertailu",
    "description": "Vertaa Suomea Tanskaan, Ruotsiin ja Norjaan viidellä keskeisellä indikaattorilla. Radar-kuvaaja ja bar chart -vertailu.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli007%22%5D%7D",
    "tags": [
      "pohjoismaat",
      "vertailu",
      "indikaattorit",
      "radar"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli008.js",
    "direction": "peili",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli008.js",
    "title": "Kriisisignaalien varoitusvalo",
    "description": "Nopea tilannekuva: liikennevalot (punainen/keltainen/vihreä) keskeisille indikaattoreille suhteessa pohjoismaiden keskiarvoon.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli008%22%5D%7D",
    "tags": [
      "tilannekuva",
      "indikaattorit",
      "pohjoismaat",
      "varoitus"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli018.js",
    "direction": "peili",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli018.js",
    "title": "Pohjoismaat – Hyvinvointijärjestelmävertailu",
    "description": "Vertaileva analyysi Suomesta, Tanskasta, Norjasta ja Ruotsista: BKT, työttömyys, COFOG-menot, etuuskorvausasteet, TFR, lapsettomuus, PISA ja synteesi-radar.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli018%22%5D%7D",
    "tags": [
      "pohjoismaat",
      "vertailu",
      "talous",
      "syntyvyys",
      "koulutus",
      "etuudet",
      "radar"
    ],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/skanneri.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/skanneri.tsx",
    "title": "Murrosskanneri",
    "description": "Etsi tarkempaa tutkimista vaativia muutosjaksoja.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/skanneri/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/aineistot.html",
    "direction": "tilastot",
    "repo": "TTT",
    "path": "observatorio/aineistot.html",
    "title": "Turso- ja Neon-aineistot",
    "description": "Lähdesarjat, alkuperä ja tutkimuspöydän lähdehavainnot.",
    "href": "aineistot.html",
    "tags": [
      "Turso",
      "Neon",
      "data",
      "lähteet"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/indikaattorirekisteri.html",
    "direction": "tilastot",
    "repo": "TTT",
    "path": "observatorio/indikaattorirekisteri.html",
    "title": "Indikaattorirekisteri",
    "description": "Etsi mittareita ja niiden lähteitä.",
    "href": "indikaattorirekisteri.html",
    "tags": [
      "mittarit",
      "tilastot"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/mittariharmonisointi.html",
    "direction": "tilastot",
    "repo": "TTT",
    "path": "observatorio/mittariharmonisointi.html",
    "title": "Mittarien harmonisointi",
    "description": "Käsitteiden, yksiköiden ja sarjojen kohdistukset.",
    "href": "mittariharmonisointi.html",
    "tags": [
      "mittarit",
      "vertailu"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/muutosskanneri.html",
    "direction": "tilastot",
    "repo": "TTT",
    "path": "observatorio/muutosskanneri.html",
    "title": "Muutosskanneri",
    "description": "Tunnista aikasarjojen muutoksia ja poikkeamia.",
    "href": "muutosskanneri.html",
    "tags": [
      "tilastot",
      "murrokset"
    ],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/lampokartta.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/lampokartta.tsx",
    "title": "Aineisto vuosikymmenittäin",
    "description": "Vuosikymmenittäinen lämpökartta.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/lampokartta/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/tutka.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/tutka.tsx",
    "title": "Satelliittitutka",
    "description": "Tarkastele kehityksen ulottuvuuksia.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/tutka/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/observatorio.tsx",
    "direction": "tilastot",
    "repo": "vivid-data-visions",
    "path": "src/routes/observatorio.tsx",
    "title": "Observatorio",
    "description": "Eri yhteiskunnallisten ilmiöiden tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/observatorio",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/laboratorio.tsx",
    "direction": "tilastot",
    "repo": "vivid-data-visions",
    "path": "src/routes/laboratorio.tsx",
    "title": "Laboratorio",
    "description": "Tilastosarjoja kokoava tutkimusnäkymä.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/laboratorio",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/teemavertailu.tsx",
    "direction": "tilastot",
    "repo": "vivid-data-visions",
    "path": "src/routes/teemavertailu.tsx",
    "title": "Teemavertailu",
    "description": "Vertaa useita teemoja toisiinsa.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/teemavertailu",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/erotus.tsx",
    "direction": "tilastot",
    "repo": "vivid-data-visions",
    "path": "src/routes/erotus.tsx",
    "title": "Erotus",
    "description": "Erojen ja kehityksen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/erotus",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/erotus-tulot.tsx",
    "direction": "tilastot",
    "repo": "vivid-data-visions",
    "path": "src/routes/erotus-tulot.tsx",
    "title": "Erotus – tulot",
    "description": "Tulojen erot.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/erotus-tulot",
    "tags": [
      "tulonjako"
    ],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/erotus-tuotanto.tsx",
    "direction": "tilastot",
    "repo": "vivid-data-visions",
    "path": "src/routes/erotus-tuotanto.tsx",
    "title": "Erotus – tuotanto",
    "description": "Tuotannon kehityksen erot.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/erotus-tuotanto",
    "tags": [
      "työ",
      "tuottavuus"
    ],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/vertailu.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/vertailu.tsx",
    "title": "Erotusvertailu",
    "description": "Tarkastele kehityksen erotuksia.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/vertailu/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/poikkeamat.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/poikkeamat.tsx",
    "title": "Poikkeamat",
    "description": "Mikä poikkesi normaalista?",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/poikkeamat/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/seisminen-profiili.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/seisminen-profiili.tsx",
    "title": "Seisminen profiili",
    "description": "Muutosten voimakkuuden tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/seisminen-profiili/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/mikroskooppi.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/mikroskooppi.tsx",
    "title": "Yhteiskunnan mikroskooppi",
    "description": "Tarkennettu aineistotarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/mikroskooppi/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/seula.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/seula.tsx",
    "title": "Seula",
    "description": "Aineiston poikkeamien ja ilmiöiden seulonta.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/seula/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/kuntotestit.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/kuntotestit.tsx",
    "title": "Kuntotestit yhdellä silmäyksellä",
    "description": "Kuntotestien koonti.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/kuntotestit/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/kasvun-kuntotesti.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/kasvun-kuntotesti.tsx",
    "title": "Kasvun kuntotesti",
    "description": "Teemakohtainen diagnostinen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/kasvun-kuntotesti/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/velan-kuntotesti.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/velan-kuntotesti.tsx",
    "title": "Velan kuntotesti",
    "description": "Teemakohtainen diagnostinen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/velan-kuntotesti/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/vaeston-kuntotesti.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/vaeston-kuntotesti.tsx",
    "title": "Väestön kestävyyden kuntotesti",
    "description": "Teemakohtainen diagnostinen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/vaeston-kuntotesti/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/kotitalouksien-kuntotesti.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/kotitalouksien-kuntotesti.tsx",
    "title": "Kotitalouksien kuntotesti",
    "description": "Teemakohtainen diagnostinen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/kotitalouksien-kuntotesti/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/siirtyman-kuntotesti.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/siirtyman-kuntotesti.tsx",
    "title": "Siirtymän kuntotesti",
    "description": "Teemakohtainen diagnostinen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/siirtyman-kuntotesti/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/uudistuvuuden-kuntotesti.tsx",
    "direction": "tilastot",
    "repo": "muutoksen-kartta",
    "path": "src/routes/uudistuvuuden-kuntotesti.tsx",
    "title": "Uudistuvuuden kuntotesti",
    "description": "Teemakohtainen diagnostinen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/uudistuvuuden-kuntotesti/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli001.js",
    "direction": "tilastot",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli001.js",
    "title": "Väestörakenne ja huoltosuhde 1985–2045",
    "description": "Demografinen perusrakenne: pyramidi + huoltosuhde, joka kytkee hoivan, eläkkeet ja työvoiman.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli001%22%5D%7D",
    "tags": [
      "demografia",
      "tilannekuva"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli002.js",
    "direction": "tilastot",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli002.js",
    "title": "Sektorimenot per asukas – minne raha menee?",
    "description": "Small-multiples + summa-stack: 5 sektorin €/asukas-kehitys 1990–2024.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli002%22%5D%7D",
    "tags": [
      "talous",
      "tilannekuva"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli004.js",
    "direction": "tilastot",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli004.js",
    "title": "TFR ja osa-aikatyö · Korrelaatioanalyysi 1990–2024",
    "description": "Tutkii syntyvyyden ja epävarman työn yhteyttä neljällä aikajaksolla, trendi-irrotusta, vuosimuutos-korrelaatiota, spuriousness-testiä ja 1990-luvun falsifiointia.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli004%22%5D%7D",
    "tags": [
      "syntyvyys",
      "työmarkkinat",
      "korrelaatio",
      "kausaalisuus"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli013.js",
    "direction": "tilastot",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli013.js",
    "title": "Mielenterveyskriisin syvyys",
    "description": "Kattava kokonaiskuva nuorten ja työikäisten mielenterveyden kehityksestä ja palvelujärjestelmän vastauskyvystä. Diagnoositrendi ikäryhmittäin, palvelupolku-suppilo, alueellinen eriarvoisuus hoitoonpääsyssä, talousvaikutukset ja kansainvälinen vertailu.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli013%22%5D%7D",
    "tags": [
      "mielenterveys",
      "diagnoosit",
      "palvelut",
      "alue",
      "talous",
      "pohjoismaat",
      "tilannekuva"
    ],
    "legacy": false
  },
  {
    "id": "ttt:alueellinen-eriytyminen.html",
    "direction": "alueet",
    "repo": "TTT",
    "path": "alueellinen-eriytyminen.html",
    "title": "Alueellinen eriytyminen",
    "description": "Suomen alueiden kehitys pitkällä aikavälillä.",
    "href": "../alueellinen-eriytyminen.html",
    "tags": [
      "kunnat",
      "maakunnat"
    ],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/polku-kaupungistuminen.tsx",
    "direction": "alueet",
    "repo": "muutoksen-kartta",
    "path": "src/routes/polku-kaupungistuminen.tsx",
    "title": "Miksi Suomi muutti kaupunkeihin?",
    "description": "Kaupungistumisen historiallinen tutkimuspolku.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/polku-kaupungistuminen/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/varaa-lahtea.tsx",
    "direction": "alueet",
    "repo": "muutoksen-kartta",
    "path": "src/routes/varaa-lahtea.tsx",
    "title": "Kenellä on varaa lähteä työn perässä?",
    "description": "Liikkuvuuden ja työmahdollisuuksien tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/varaa-lahtea/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "municipalities:municipalities-tsne.html",
    "direction": "alueet",
    "repo": "municipalities",
    "path": "municipalities-tsne.html",
    "title": "Kuntien t-SNE-visualisointi",
    "description": "Vanhempi kuntien ryhmittely; lähdekoodi löytyi, selaintoimintaa ei ole varmistettu.",
    "href": "https://tilastomuuttujat.github.io/municipalities/municipalities-tsne.html",
    "tags": [
      "kunnat",
      "ryhmittely"
    ],
    "legacy": true
  },
  {
    "id": "kuntatilastomuuttujat:kuntakartta.html",
    "direction": "alueet",
    "repo": "kuntatilastomuuttujat",
    "path": "kuntakartta.html",
    "title": "Kuntakartta",
    "description": "Suomen kuntien tilastot kartalla; vanhempi toteutus.",
    "href": "https://tilastomuuttujat.github.io/kuntatilastomuuttujat/kuntakartta.html",
    "tags": [
      "kuntatilastot",
      "kartta"
    ],
    "legacy": true
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli011.js",
    "direction": "alueet",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli011.js",
    "title": "Hyvinvointi maakunnittain — alueellinen eriarvoisuuskartta",
    "description": "Interaktiivinen maakuntakartta, joka värjää alueet valitun hyvinvointiindikaattorin mukaan. Klikkaus avaa maakuntakortin vertailuineen. Ranking-lista, tilastoboksi ja automaattinen analyysi.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli011%22%5D%7D",
    "tags": [
      "alue",
      "maakunta",
      "kartta",
      "eriarvoisuus",
      "vertailu",
      "indikaattorit"
    ],
    "legacy": false
  },
  {
    "id": "ttt:simulaattorit/index.html",
    "direction": "tulevaisuus",
    "repo": "TTT",
    "path": "simulaattorit/index.html",
    "title": "Hyvinvointi-ilmiöiden simulaattori",
    "description": "Ilmiöiden väliset mahdolliset vaikutukset.",
    "href": "../simulaattorit/index.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/uudistusstressi.html",
    "direction": "tulevaisuus",
    "repo": "TTT",
    "path": "observatorio/uudistusstressi.html",
    "title": "Uudistusohjelmien kestävyystestaus",
    "description": "Ehdollinen stressitestaus eri toimintaympäristöissä.",
    "href": "uudistusstressi.html",
    "tags": [
      "skenaario",
      "stressi"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/sopeutuva-uudistus.html",
    "direction": "tulevaisuus",
    "repo": "TTT",
    "path": "observatorio/sopeutuva-uudistus.html",
    "title": "Sopeutuva uudistusohjelma",
    "description": "Aikataulujen sopeutuminen ennalta asetettujen sääntöjen mukaan.",
    "href": "sopeutuva-uudistus.html",
    "tags": [
      "skenaario",
      "sopeutuminen"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/uudistumisstrategiat.html",
    "direction": "tulevaisuus",
    "repo": "TTT",
    "path": "observatorio/uudistumisstrategiat.html",
    "title": "Uudistumisstrategioiden vertailu",
    "description": "Kiinteän ja sopeutuvien strategioiden ehdollinen vertailu.",
    "href": "uudistumisstrategiat.html",
    "tags": [
      "skenaario",
      "strategia"
    ],
    "legacy": false
  },
  {
    "id": "ttt:hyvinvointisimulaattori.html",
    "direction": "tulevaisuus",
    "repo": "TTT",
    "path": "hyvinvointisimulaattori.html",
    "title": "Hyvinvointisimulaattori",
    "description": "Systeemianalyysin itsenäinen toteutus.",
    "href": "../hyvinvointisimulaattori.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:simuloi.html",
    "direction": "tulevaisuus",
    "repo": "TTT",
    "path": "simuloi.html",
    "title": "Yhteiskunnan suunnan simulaattori",
    "description": "Indikaattorit, säädösvivut ja 25–34-vuotiaiden elämänpolut.",
    "href": "../simuloi.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/mitajos.tsx",
    "direction": "tulevaisuus",
    "repo": "muutoksen-kartta",
    "path": "src/routes/mitajos.tsx",
    "title": "Mitä jos?",
    "description": "Vaihtoehtoisten kehityskulkujen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/mitajos/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/voimavarat.tsx",
    "direction": "tulevaisuus",
    "repo": "muutoksen-kartta",
    "path": "src/routes/voimavarat.tsx",
    "title": "Kun rahasta on pulaa, mutta voimavaroja on käyttämättä",
    "description": "Voimavarojen käyttö ja uudistumisen mahdollisuudet.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/voimavarat/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli009.js",
    "direction": "tulevaisuus",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli009.js",
    "title": "Mitä jos -skenaariotyökalu",
    "description": "Käyttäjä voi lisätä rahoitusta valitsemaansa sektoriin ja nähdä elastisuuksien perusteella, millä viiveellä ja kuinka paljon indikaattori muuttuu.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli009%22%5D%7D",
    "tags": [
      "skenaario",
      "ennuste",
      "elastisuus",
      "interaktiivinen"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli012.js",
    "direction": "tulevaisuus",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli012.js",
    "title": "Sukupolvien välinen tasapaino",
    "description": "Animoitu ikäpyramidi (1980–2040 liukusäätimellä), huoltosuhde-aikasarja, julkiset tulonsiirrot ikäryhmittäin ja simulaattori (eläkeikä / TFR / maahanmuutto → huoltosuhde 2040).",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli012%22%5D%7D",
    "tags": [
      "demografia",
      "sukupolvet",
      "ikärakenne",
      "huoltosuhde",
      "simulaattori",
      "eläkkeet"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli014.js",
    "direction": "tulevaisuus",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli014.js",
    "title": "Hyvinvointilmiösimulaattori",
    "description": "Interaktiivinen 6-ilmiön systeemikartta: driveri-säätimet, ilmiö↔ilmiö-ketjut, skenaariot ja järjestelmäpaine 1990–2024.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli014%22%5D%7D",
    "tags": [
      "systeemikartta",
      "ilmiöt",
      "skenaariot",
      "interaktiivinen",
      "tilannekuva"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli015.js",
    "direction": "tulevaisuus",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli015.js",
    "title": "Hyvinvointisimulaattori – systeemianalyysi",
    "description": "Standalone-systeemisimulaattori: ilmiövalinta, aikajana 1990–2024, vipusäätimet, skenaariot ja vaikutuskaavio.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli015%22%5D%7D",
    "tags": [
      "systeemi",
      "simulaattori",
      "skenaariot",
      "interaktiivinen"
    ],
    "legacy": false
  },
  {
    "id": "ttt:murrosmatriisi-saadossimulaattori-v6.html",
    "direction": "paatokset",
    "repo": "TTT",
    "path": "murrosmatriisi-saadossimulaattori-v6.html",
    "title": "Säädössimulaattori 6",
    "description": "Lainsäädäntöön kytkeytyvien muutospaineiden tarkastelu.",
    "href": "../murrosmatriisi-saadossimulaattori-v6.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/paatokset.tsx",
    "direction": "paatokset",
    "repo": "muutoksen-kartta",
    "path": "src/routes/paatokset.tsx",
    "title": "Päätöksen pitkä kaari",
    "description": "Päätösten ja kehityksen rinnakkainen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/paatokset/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/uudistukset.tsx",
    "direction": "paatokset",
    "repo": "muutoksen-kartta",
    "path": "src/routes/uudistukset.tsx",
    "title": "Uudistusten jälki",
    "description": "Historiallisten uudistusten tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/uudistukset/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:atlas/murros/arviointikartta-paine.html",
    "direction": "paatokset",
    "repo": "TTT",
    "path": "atlas/murros/arviointikartta-paine.html",
    "title": "Painekartta",
    "description": "Murroskartta ja Atlas–Lakikartta-painediagnoosi.",
    "href": "../atlas/murros/arviointikartta-paine.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/polku-peruskoulu.tsx",
    "direction": "paatokset",
    "repo": "muutoksen-kartta",
    "path": "src/routes/polku-peruskoulu.tsx",
    "title": "Mitä peruskoulu-uudistus muutti?",
    "description": "Peruskoulu-uudistuksen tutkimuspolku.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/polku-peruskoulu/",
    "tags": [
      "koulutus"
    ],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/polku-lama.tsx",
    "direction": "paatokset",
    "repo": "muutoksen-kartta",
    "path": "src/routes/polku-lama.tsx",
    "title": "Miten 1990-luvun lama muutti valtion rahankäyttöä?",
    "description": "Laman ja julkisen talouden tutkimuspolku.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/polku-lama/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/vari-vai-valine.tsx",
    "direction": "paatokset",
    "repo": "muutoksen-kartta",
    "path": "src/routes/vari-vai-valine.tsx",
    "title": "Väri vai väline?",
    "description": "Päätösten ja poliittisten välineiden vertailu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/vari-vai-valine/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/veropohja.tsx",
    "direction": "paatokset",
    "repo": "muutoksen-kartta",
    "path": "src/routes/veropohja.tsx",
    "title": "Seuraako verotus vaurauden kertymistä?",
    "description": "Verotuksen ja vaurauden tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/veropohja/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:murrosverkosto.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "murrosverkosto.html",
    "title": "Murrosverkosto",
    "description": "Rakennemuutosten ja mekanismien verkostomainen näkymä.",
    "href": "../murrosverkosto.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/asutusperinto.html",
    "direction": "alueet",
    "repo": "TTT",
    "path": "observatorio/asutusperinto.html",
    "title": "Koko maan asuttamisen taloudellinen perintö 1850–2050",
    "description": "Asutuspolitiikka, pohjoismainen väestövertailu, hajautuneisuus, palvelujen saavutettavuus ja ehdollinen kustannuslaskenta.",
    "href": "asutusperinto.html",
    "tags": ["asuminen","alueet","historia","julkinen talous","pohjoismaat"],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/uudistamispolku.html",
    "direction": "tulevaisuus",
    "repo": "TTT",
    "path": "observatorio/uudistamispolku.html",
    "title": "Yhteiskunnan uudistamispolku 2027–2050",
    "description": "Kokeilut, ehdollinen laajentaminen ja uudistusten pitkä seuranta; riippuvuudet ja avoimet näyttöehdot.",
    "href": "uudistamispolku.html",
    "tags": ["uudistuminen","kyvyt","skenaario","päätökset"],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/vipupisteet.html",
    "direction": "paatokset",
    "repo": "TTT",
    "path": "observatorio/vipupisteet.html",
    "title": "Yhteiskunnan uudistamisen vipupisteet",
    "description": "Uudistusyhdistelmien kartta: yhteiset pullonkaulat, vahvistumisen ja haitan hypoteesit, ehdollinen tarkistusjärjestys.",
    "href": "vipupisteet.html",
    "tags": ["uudistuminen","mekanismi","kyvyt","päätökset"],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/uudistusvaihtoehdot.html",
    "direction": "paatokset",
    "repo": "TTT",
    "path": "observatorio/uudistusvaihtoehdot.html",
    "title": "Rakenteellisten uudistamisvaihtoehtojen vertailu",
    "description": "Pullonkaulasta ratkaisuihin: neljä kykyä, voimavarat, kustannussiirtymät ja tutkimusehdot.",
    "href": "uudistusvaihtoehdot.html",
    "tags": ["uudistuminen","mekanismi","kyvyt","päätökset"],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/pullonkaulat.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/pullonkaulat.html",
    "title": "Rakenteelliset pullonkaulat",
    "description": "Neljän kyvyn malli: oireiden yhteiset mekanismihypoteesit, historialliset käännekohdat ja mittarivertailu.",
    "href": "pullonkaulat.html",
    "tags": ["mekanismi","historia","kyvyt","uudistuminen"],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/kaannekohdat.html",
    "direction": "historia",
    "repo": "TTT",
    "path": "observatorio/kaannekohdat.html",
    "title": "Historialliset käännekohdat",
    "description": "Kuusi tutkimustapausta: mahdolliset vaikutusketjut, vaihtoehdot ja ennen–jälkeen-vertailu.",
    "href": "kaannekohdat.html",
    "tags": ["historia","mekanismi","vertailu"],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/vaikutushistoria.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/vaikutushistoria.html",
    "title": "Vaikutusverkoston historiallinen muutos",
    "description": "Seitsemän aikakauden lähdekattavuus, käännekohdat ja saman mittariparin viivevertailu.",
    "href": "vaikutushistoria.html",
    "tags": [
      "mekanismi",
      "historia",
      "vertailu",
      "vaikutus"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/vaikutusverkosto.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/vaikutusverkosto.html",
    "title": "Yhteiskunnan vaikutusverkosto",
    "description": "Suunnatut hypoteesit, palautekytkennät, vaikutusreitit ja uudistamiskohteet.",
    "href": "vaikutusverkosto.html",
    "tags": [
      "mekanismi",
      "vaikutus",
      "verkosto",
      "uudistuminen"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/todentamismatriisi.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/todentamismatriisi.html",
    "title": "Mekanismien todentamismatriisi",
    "description": "Hypoteesin näyttö, vastanäyttö, vaihtoehtoiset selitykset, kriteerit ja tietopuutteet.",
    "href": "todentamismatriisi.html",
    "tags": [
      "mekanismi",
      "näyttö",
      "vastanäyttö",
      "hypoteesi"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/ristiinanalyysi.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/ristiinanalyysi.html",
    "title": "Ilmiöiden ristiinanalyysi",
    "description": "Useiden teemojen yhteinen aikajana, vuosimuutosten viivevertailu ja mekanismihypoteesit.",
    "href": "ristiinanalyysi.html",
    "tags": [
      "ilmiö",
      "viive",
      "vertailu",
      "mekanismi"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/selityskerros.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/selityskerros.html",
    "title": "Selityskerros",
    "description": "Yhdistä havaitut muutokset mahdollisiin selityksiin.",
    "href": "selityskerros.html",
    "tags": [
      "syyt",
      "mekanismit",
      "hypoteesit"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/hypoteesivertailu.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/hypoteesivertailu.html",
    "title": "Hypoteesivertailu",
    "description": "Tarkastele vaihtoehtoisten selitysten näyttöä ja rajoja.",
    "href": "hypoteesivertailu.html",
    "tags": [
      "syyt",
      "hypoteesit"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/mekanismiverkosto.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/mekanismiverkosto.html",
    "title": "Mekanismiverkosto",
    "description": "Tutki mekanismien välisiä yhteyksiä.",
    "href": "mekanismiverkosto.html",
    "tags": [
      "verkosto",
      "mekanismit"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/jannitekartta.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/jannitekartta.html",
    "title": "Rakenteellisten jännitteiden kartta",
    "description": "Tarkastele kahden mittarin tutkimusehtoja.",
    "href": "jannitekartta.html",
    "tags": [
      "jännitteet",
      "tasapaino"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/palautekytkennat.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "observatorio/palautekytkennat.html",
    "title": "Palautekytkentöjen kartta",
    "description": "Tutki itseään vahvistavia ja vaimentavia palautekehähypoteeseja.",
    "href": "palautekytkennat.html",
    "tags": [
      "palautekehät",
      "mekanismit"
    ],
    "legacy": false
  },
  {
    "id": "ttt:atlas/index.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "atlas/index.html",
    "title": "Selitysatlas v6",
    "description": "Rakenteiden, päätösten, shokkien ja sopeutumisen lukupolut.",
    "href": "../atlas/index.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:atlas/murros/atlasverkko.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "atlas/murros/atlasverkko.html",
    "title": "Atlasverkko",
    "description": "Murrosatlaksen ja Selitysatlaksen välinen verkosto.",
    "href": "../atlas/murros/atlasverkko.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:atlas/murros/verkko.html",
    "direction": "mekanismit",
    "repo": "TTT",
    "path": "atlas/murros/verkko.html",
    "title": "Verkkoatlas",
    "description": "Murrosvaiheiden verkostoesitys.",
    "href": "../atlas/murros/verkko.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/solmukohdat.tsx",
    "direction": "mekanismit",
    "repo": "muutoksen-kartta",
    "path": "src/routes/solmukohdat.tsx",
    "title": "Solmukohdat",
    "description": "Keskeisten kehityssolmujen tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/solmukohdat/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/heijastukset.tsx",
    "direction": "mekanismit",
    "repo": "muutoksen-kartta",
    "path": "src/routes/heijastukset.tsx",
    "title": "Heijastusaalto",
    "description": "Muutosten heijastusten tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/heijastukset/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/selitykset.tsx",
    "direction": "mekanismit",
    "repo": "muutoksen-kartta",
    "path": "src/routes/selitykset.tsx",
    "title": "Selitysten punnitus",
    "description": "Tutki vaihtoehtoisia selityksiä ja niiden yhteyksiä.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/selitykset/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/selittamaton.tsx",
    "direction": "mekanismit",
    "repo": "muutoksen-kartta",
    "path": "src/routes/selittamaton.tsx",
    "title": "Selittämätön",
    "description": "Avoimet kysymykset ja selittämättömät ilmiöt.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/selittamaton/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/liikkumavara.tsx",
    "direction": "mekanismit",
    "repo": "muutoksen-kartta",
    "path": "src/routes/liikkumavara.tsx",
    "title": "Kun turva riittää arkeen, mutta ei elämänmuutokseen",
    "description": "Kotitalouden toimintavaran tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/liikkumavara/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/selityspolku.tsx",
    "direction": "mekanismit",
    "repo": "vivid-data-visions",
    "path": "src/routes/selityspolku.tsx",
    "title": "Selityspolku",
    "description": "Käsitteiden ja ilmiöiden selityspolut.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/selityspolku",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/minka-varaan.tsx",
    "direction": "mekanismit",
    "repo": "vivid-data-visions",
    "path": "src/routes/minka-varaan.tsx",
    "title": "Minkä varaan Suomi rakentuu?",
    "description": "Rakenteiden ja toimintakyvyn kokonaisuus.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/minka-varaan",
    "tags": [],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli005.js",
    "direction": "mekanismit",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli005.js",
    "title": "Päätös → Asuminen → Syntyvyys (v2)",
    "description": "Korjattu ketjuanalyysi: miten asuntopolitiikan päätökset vaikuttavat syntyvyyteen. Sisältää TFR:n, vuokrarasituksen, rahoitusparadoksit ja pohjoismaisen vertailun.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli005%22%5D%7D",
    "tags": [
      "syntyvyys",
      "asuminen",
      "ketjuanalyysi",
      "pohjoismaat"
    ],
    "legacy": false
  },
  {
    "id": "nordic-data-benchmark:public/plugins/moduli017.js",
    "direction": "mekanismit",
    "repo": "nordic-data-benchmark",
    "path": "public/plugins/moduli017.js",
    "title": "TTT-Navigaattori · Klusteri × Aika × Vanavesi",
    "description": "Oletuksena Turso-viennin 12 jäljitettävää aikasarjaa. Vanha klusteri × aika × vanavesi -visualisointi avataan erillisenä synteettisenä esittelytilana.",
    "href": "https://tilastomuuttujat.github.io/nordic-data-benchmark/#ws=%7B%22panes%22%3A%5B%22moduli017%22%5D%7D",
    "tags": [
      "navigaattori",
      "klusteri",
      "vanavesi",
      "aikajana",
      "turso",
      "tutkimusaineisto"
    ],
    "legacy": false
  },
  {
    "id": "hyvinvointivaltion-atlas:src/routes/index.tsx",
    "direction": "havainto",
    "repo": "hyvinvointivaltion-atlas",
    "path": "src/routes/index.tsx",
    "title": "Hyvinvointivaltion atlas",
    "description": "Atlas-pallo, Neonin havainnot, käsitteet ja selitysrakenteet.",
    "href": "https://tilastomuuttujat.github.io/hyvinvointivaltion-atlas/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/ilmioanalyysi.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "observatorio/ilmioanalyysi.html",
    "title": "Ilmiöanalyysi",
    "description": "Rinnakkaiset tarkastelusuunnat, yhteinen tutkimuskonteksti ja lähdeankkurit.",
    "href": "ilmioanalyysi.html",
    "tags": [
      "ilmiö",
      "analyysi",
      "tutkimus",
      "vertailu"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/uudistussimulaattori.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "observatorio/uudistussimulaattori.html",
    "title": "Uudistusten vaikutussimulaattori",
    "description": "Havainnollistavat vaikutuslaskelmat 2026–2050.",
    "href": "uudistussimulaattori.html",
    "tags": [
      "uudistuminen",
      "vaikutukset",
      "skenaario"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/uudistusten-todentaminen.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "observatorio/uudistusten-todentaminen.html",
    "title": "Uudistusten todentaminen",
    "description": "Tutkimushypoteesit, pilotit ja näytön arviointi.",
    "href": "uudistusten-todentaminen.html",
    "tags": [
      "uudistuminen",
      "todentaminen",
      "näyttö"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/uudistusohjelma.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "observatorio/uudistusohjelma.html",
    "title": "Rakenteellinen uudistusohjelma",
    "description": "Vertaa uudistusten ajoitusta ja yhteisvaikutuksia mallissa.",
    "href": "uudistusohjelma.html",
    "tags": [
      "uudistuminen",
      "ohjelma"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/uudistuspriorisointi.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "observatorio/uudistuspriorisointi.html",
    "title": "Uudistusten priorisointi",
    "description": "Tutki vaihtoehtoja valituilla rajoitteilla ja painotuksilla.",
    "href": "uudistuspriorisointi.html",
    "tags": [
      "uudistuminen",
      "priorisointi"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/migraatiotarkastus.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "observatorio/migraatiotarkastus.html",
    "title": "Migraatiotarkastus",
    "description": "Tarkastele aineistolähteiden siirtymää ja yhteensopivuutta.",
    "href": "migraatiotarkastus.html",
    "tags": [
      "Turso",
      "Neon",
      "migraatio"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/paattelyverkosto.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "observatorio/paattelyverkosto.html",
    "title": "Päättelyverkosto",
    "description": "Tutki omien havaintojen, hypoteesien ja päätelmien suhteita.",
    "href": "paattelyverkosto.html",
    "tags": [
      "näyttö",
      "tutkimuspöytä"
    ],
    "legacy": false
  },
  {
    "id": "ttt:observatorio/uudistumiskeskus.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "observatorio/uudistumiskeskus.html",
    "title": "Uudistumiskyvyn tilannekeskus",
    "description": "Historiallinen konteksti ja ehdollinen tulevaisuustarkastelu.",
    "href": "uudistumiskeskus.html",
    "tags": [
      "tilannekeskus",
      "uudistuminen"
    ],
    "legacy": false
  },
  {
    "id": "hyvinvointivaltion-atlas:src/routes/tieto.tsx",
    "direction": "havainto",
    "repo": "hyvinvointivaltion-atlas",
    "path": "src/routes/tieto.tsx",
    "title": "Tieto – artikkelinäkymä",
    "description": "Atlas-aineiston artikkelien lukuväline.",
    "href": "https://tilastomuuttujat.github.io/hyvinvointivaltion-atlas/tieto/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/naytto.tsx",
    "direction": "havainto",
    "repo": "muutoksen-kartta",
    "path": "src/routes/naytto.tsx",
    "title": "Näyttöverkko",
    "description": "Tutkimuksellisen näytön tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/naytto/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "muutoksen-kartta:src/routes/synteesi.tsx",
    "direction": "havainto",
    "repo": "muutoksen-kartta",
    "path": "src/routes/synteesi.tsx",
    "title": "Synteesi",
    "description": "Kerrosten välisten havaintojen vastakokeiden tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/muutoksen-kartta/synteesi/",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:atlas/murros/arviointikartta.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "atlas/murros/arviointikartta.html",
    "title": "Arviointikartta",
    "description": "Murrosten vaikutusten linssikohtainen tarkastelu.",
    "href": "../atlas/murros/arviointikartta.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:atlas/murros/arviointi-indikaattorit.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "atlas/murros/arviointi-indikaattorit.html",
    "title": "Indikaattorituki arvioinneille",
    "description": "Arvioiden indikaattorikattavuuden diagnostiikka.",
    "href": "../atlas/murros/arviointi-indikaattorit.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:atlas/murroskartta.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "atlas/murroskartta.html",
    "title": "Murroskartta 1800–2050",
    "description": "Murrosten linssikohtainen vaikutuskartta.",
    "href": "../atlas/murroskartta.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "ttt:artikkelit.html",
    "direction": "havainto",
    "repo": "TTT",
    "path": "artikkelit.html",
    "title": "Julkaisusarjan artikkelit",
    "description": "Suomen rakennemuutoksia käsittelevät kirjoitukset.",
    "href": "../artikkelit.html",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/aineisto.tsx",
    "direction": "havainto",
    "repo": "vivid-data-visions",
    "path": "src/routes/aineisto.tsx",
    "title": "Aineisto",
    "description": "Atlaksen aineiston tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/aineisto",
    "tags": [],
    "legacy": false
  },
  {
    "id": "vivid-data-visions:src/routes/kokonaiskuva.tsx",
    "direction": "havainto",
    "repo": "vivid-data-visions",
    "path": "src/routes/kokonaiskuva.tsx",
    "title": "Kokonaiskuva",
    "description": "Kokoava tarkastelu.",
    "href": "https://tilastomuuttujat.github.io/vivid-data-visions/#/kokonaiskuva",
    "tags": [],
    "legacy": false
  }
];

