# Vaihe 104 – Alueellisen arvonmuodostuksen, tulovirtojen ja taloudellisten riippuvuuksien maantiede 1850–2050

27.12.2026 · TTT II · tutkimusliite. TTT 1.0.0 ja vaihe 100 säilyvät muuttumattomina.

## Tutkimuskysymys

Missä arvo syntyy, missä tulonsaaja asuu, missä investointi toteutuu ja mistä tuotannon edellytykset tulevat? Alueiden kasvu ja kansantalouden kokonaiskyky eivät ole sama suure. Keskittymisen vaikutuksia ei päätellä korrelaatiosta.

## Lapin esimerkki

Lapin suhdannekatsauksen 2025 ennakkoarvio: yritysten liikevaihto lähes 17 mrd. €, kasvua 4,2 %. Saman vuoden vaiheeseen 99 tallennettu Lapin bruttoarvonlisäys on 7,595 mrd. € (ennakollinen). Ero ei osoita siirtoa Helsinkiin: liikevaihto mittaa myyntiä, GVA tuotannossa syntyvää lisäarvoa ja kattaa kaikki sektorit. Yritysten tuotannon bruttoarvo ja jalostusarvo ovat vielä erilliset tilastokäsitteet.

## Poikkileikkaus 2024

Osuudet suhteutettu 19 maakunnan yhteenlaskettuihin lukuihin; ei ulkoaluetta.

| Mittari | Uusimaa | Lappi |
|---|---:|---:|
| Väestö | 31,6 % | 3,1 % |
| Kaikkien sektorien bruttoarvonlisäys | 39,5 % | 3,0 % |
| Yritysten toimipaikkojen liikevaihto | 45,6 % | 3,2 % |
| Valmistavan teollisuuden (C) toimipaikkojen jalostusarvo | 26,5 % | 2,2 % |
| Kotitalouksien käytettävissä oleva nettotulo | 34,8 % | 3,0 % |
| Kotitalouksien omaisuustulot sis. luovutusvoitot ja -tappiot | 40,8 % | 2,5 % |
| Rahamääräiset sosiaalietuudet (sis. eläkkeet) | 30,1 % | 3,4 % |
| Kiinteän pääoman bruttomuodostus | 43,9 % | 2,8 % |

Uudenmaan osuus valmistavan teollisuuden jalostusarvosta on pienempi kuin sen väestöosuus ja kaikkien sektorien bruttoarvonlisäysosuus. Se ei kuitenkaan osoita, että pääkonttorit siirtäisivät muiden maakuntien tehdastuotannon Uudellemaalle. Yritystilasto ja kansantalouden aluetilinpito ovat eri kattavuuden tilastoja. Luvut ovat nimellisiä.

## Menetelmä

- [Vaiheen 99 lukittu alueaineisto](../data/alueuudistuminen99.json): väestö 2024, arvonlisäys, kiinteät investoinnit.
- [StatFin 12bf](https://pxdata.stat.fi/PXWeb/pxweb/fi/StatFin/StatFin__altp/12bf.px/): 2000, 2010, 2020 ja 2024; 19 maakuntaa ja koko maa; 13 tulotilien erää; korjattu 26.11.2026. 
- [StatFin 13ww](https://pxdata.stat.fi/PxWeb/pxweb/fi/StatFin/StatFin__alyr/13ww.px/), [13x2](https://pxdata.stat.fi/PXWeb/pxweb/fi/StatFin/StatFin__alyr/13x2.px): 2024, 19 maakuntaa ja koko maa; yhteensä sekä toimialat B, C, G, I, J. Päivitetty 19.12.2025. Aluerajaukset 2025 ja 2021; maakuntatunnukset yhtenevät. Puuttuvat solut eivät ole nollia.
- Tarkat hakuehdot, alkuperäinen JSON-stat2-taulukko (dimensiot ja arvot) sekä lähteet sisältyvät [aineistoon](vaihe104.json). Laskurit eivät nouda tilastoja ajon aikana.

Viisi tarkastelukerrosta: väestö, tuotanto, tulot, investoinnit, riippuvuudet. Neljä havaintoihin perustuvaa karttakerrosta; riippuvuudet ovat erillinen ehdollinen laskuri, ei mitattu aluevirta. Kartta on kaaviomainen maakuntaruutuasettelu.

## Seitsemän hypoteesia

1. Arvoketjujen alueellinen keskittyminen.
2. Omistustulojen kohdentuminen eri alueille.
3. Logistiikkainvestointien vaikutus kilpailukykyyn.
4. Rakennetun kapasiteetin kaksinkertainen kustannus.
5. Rahoituspohjan kestävyys.
6. Paikallinen riskipääoma ja omistuksen jatkuvuus.
7. Teollisuuden ja palvelujen erilainen sijoittumislogiikka.

Jokaisella vastaselitys, tutkimusasetelma ja väitettä mahdollisesti heikentävä havainto. Perintöveron poisto on koeteltava politiikkavaihtoehto, ei tutkimustulos. Nykyinen ehdollinen sukupolvenvaihdoshuojennus huomioitava. Ulkoinen pääoma voi myös mahdollistaa tuotannon.

## Havainnollistava laskuri

100 M€ arvonlisäystä, palkansaajakorvaukset 60 %, paikallisesti kohdentuvat palkansaajakorvaukset 80 % ja bruttotoimintajäämä 25 %. Paikallinen laskennallinen kohdentuminen 58 M€, muu 42 M€. Tuotanto säilyy 100 M€ riippumatta jaosta. Bruttotoimintajäämä ei ole jaettu omistajatulo; muut tuotantoverot ja -tuet oletetaan nollaksi. Ei todellinen rahavirta eikä ennuste.

## Rajaus

Ei alueiden välistä havaittua nettovirtaa, perintöveron vaikutusarviota, kausaalisesti osoitettua keskittymisvaikutusta, ruututasolla laskettua tuotantokarttaa tai historiallisia tekaistuja aluearvoja. Tulovirtojen todentaminen edellyttää omistaja-, yritys-, työssäkäynti- ja panos-tuotosmatriiseja.

[Interaktiivinen moduuli](vaihe104.html) · [Aineisto](vaihe104.json)
