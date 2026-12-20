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

Vaihe 3: yhteiset teema-, ajanjakso- ja aluevalinnat sekä moduulikohtaisesti todetut tuetut URL-parametrit. Nykyiset suodattimet koskevat moduuliluetteloa, eivät kohdesovellusten tietoja.
