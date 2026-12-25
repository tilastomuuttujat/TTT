'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),files=['ansaintakyky-paaomaaineisto.js','ansaintakyky-kayttoarvoaineisto.js','data/omistus93.json','data/osaoptimointi87.json'];
const read=f=>fs.readFileSync(path.join(root,f)),c=vm.runInNewContext(read(files[0]).toString()+'\nATLAS_EARNINGS_CAPITAL_DATA'),u=vm.runInNewContext(read(files[1]).toString()+'\nATLAS_EARNINGS_USE_DATA'),o=JSON.parse(read(files[2])),h=JSON.parse(read(files[3]));
const rows=[];
for(const country of c.countries)for(const year of c.years){
 const g=c.data.gdp[country]?.[year],d=c.data['dep-a64'][country]?.[year],s=u.data.stock[country]?.[year]?.TOTAL,v=u.data.output[country]?.[year]?.TOTAL;
 const pairs={gdp:g?.B1GQ,investment:g?.P51G,depreciation:d?.P51C,nominalStock:s?.stock,volumeStock:s?.volume,nominalGva:v?.gva,volumeGva:v?.volume};
 const row={country,year,flags:{}}; for(const [k,p] of Object.entries(pairs)){row[k]=p?.[0]??null;row.flags[k]=p?.[1]??null;}rows.push(row);
}
const categories=[
 {id:'production',title:'Uusi tuotettu arvo',meaning:'Tavara tai palvelu, josta muodostuu arvonlisää; investointi voi kartuttaa tuotettua pääomaa.',measure:'Brutto- ja nettoarvonlisä, nettokiinteän pääoman muodostus, tuotoksen määrä.',test:'Kasvoiko tuotoksen määrä tai laatu suhteessa käytettyihin resursseihin?'},
 {id:'price',title:'Omaisuuden arvostus',meaning:'Olemassa olevan varan hinnan muutos; voi muuttaa vakuusarvoa ja ostovoimaa, ei itsessään tuota lisää asuntoja tai koneita.',measure:'Hintaindeksi, taseen uudelleenarvostus, määräindeksi.',test:'Muuttuiko varan määrä tai käyttökelpoisuus, vai vain sen hinta?'},
 {id:'activation',title:'Käyttämättömän voimavaran aktivointi',meaning:'Olemassa oleva tila, laite tai osaaminen palvelee useampaa tarvetta.',measure:'Käyttöaste, lisäpalveluyksiköt, käyttöönottokulut ja korvautuva toiminta.',test:'Syntyikö lisäpalvelua ilman vastaavaa uuden kapasiteetin rakentamista?'},
 {id:'common',title:'Yhteinen toimintakyky',meaning:'Infrastruktuuri, osaaminen, luottamus ja luonnon kantokyky mahdollistavat myöhempää toimintaa; osa kirjataan tilinpitoon, osa ei.',measure:'Saavutettavuus, palvelun laatu, osaaminen, ekologiset fyysiset mittarit.',test:'Paraniko usean toimijan kestävä mahdollisuus toimia?'},
 {id:'transfer',title:'Arvon ja oikeuksien siirtyminen',meaning:'Omistus, tulot tai käyttöoikeus vaihtavat haltijaa. Jakautuminen voi vaikuttaa myöhempään tuotantoon.',measure:'Omistus- ja tulonjako, siirtojen vastakirjaukset, käyttöoikeudet.',test:'Kuka hyötyi, kuka luopui ja syntyikö erikseen mitattavaa uutta arvoa?'}
];
const tags={rail:['production','common'],pellervo:['activation','common','transfer'],valio:['production','common'],outokumpu:['production','transfer'], 'event-1918':['transfer','activation'],'event-1945':['production','transfer','common'],'event-1962':['transfer','common'],sitra:['common','activation'],tax1993:['transfer'],savings:['transfer'],state2025:['price','transfer']};
const historical=o.historical.map(x=>({...x,categories:tags[x.id],interpretation:'Mahdollinen mekanismi, ei mitattu vaikutus tai yksiselitteinen luokitus.'}));
const base={investment:4,depreciation:4,priceGrowth:0,utilization:60,targetUtilization:80,commonInvestment:2,commonDecay:2,transfer:0};
const scenarios=[
 {id:'maintenance',title:'Säilyttävä perusura',parameters:{...base,targetUtilization:60}},
 {id:'price',title:'Hintojen nousu ilman lisäkapasiteettia',parameters:{...base,targetUtilization:60,priceGrowth:3}},
 {id:'growth',title:'Tuotantokannan kasvattaminen',parameters:{...base,investment:6,targetUtilization:60}},
 {id:'activation',title:'Käytön tehostaminen',parameters:{...base}},
 {id:'common',title:'Yhteisen kapasiteetin vahvistaminen',parameters:{...base,targetUtilization:60,commonInvestment:4}},
 {id:'transfer',title:'Omistusoikeuden siirto',parameters:{...base,targetUtilization:60,transfer:20}}
];
const sources={gdp:c.sources.gdp,dep:c.sources['dep-a64'],stock:u.sources.stock,output:u.sources.output,esa:{title:'Eurostat ESA 2010, luku 6: muut virrat',url:'https://ec.europa.eu/eurostat/esa2010/chapter/view/6/'},wealth:{title:'World Bank, The Changing Wealth of Nations 2024',url:'https://www.worldbank.org/en/publication/the-changing-wealth-of-nations'},household:{title:'Tilastokeskus, kotitaloustuotannon satelliittitili (vaihe 87)',url:'https://stat.fi/tilasto/kotsa'}};
const data={schema:1,phase:94,date:'2026-12-25',title:'Yhteiskunnan arvonmuodostus ja yhteisen vaurauden rakentaminen 1850–2050',countries:c.countries,rows,categories,historical,sources,household:h.observations.household,scenarios,sourceFiles:files.map(file=>({file,sha256:crypto.createHash('sha256').update(read(file)).digest('hex')})),limitations:['Historialliset esimerkit ovat valikoituja; eivät kattava aikasarja 1850–2050.','Määrällinen otos 1995–2025 on aiempien vaiheiden Eurostat-poiminta, ei uusi reaaliaikainen lataus. Puuttuvat solut säilyvät null-arvoina.','Käypähintainen jälleenhankinta-arvo ei ole markkina-arvo. Ketjutetun volyymin ja nimellisarvon erotus ei ole tilinpidon uudelleenarvostustili.','Nettokiinteän pääoman muodostus ei yksin selitä koko pääomakannan muutosta. Nettokansantuote ei ole kansallinen nettovarallisuus.','Simulaattori ei ole ennuste, yhteiskunnan tase, investointilaskelma tai hyvinvointimittari; yhteisen kapasiteetin indeksiä ja palveluyksiköitä ei lasketa rahamääräisen varallisuuden päälle. Luonnonvarat, ulkomaiset nettosaamiset, rahoitusriskit, käyttökustannukset ja tulonjako jäävät osin avoimiksi.']};
const dest=path.join(root,'data/arvonmuodostus94.json'),out=JSON.stringify(data,null,2)+'\n';if(process.argv.includes('--check')){if(fs.readFileSync(dest,'utf8')!==out)throw Error('Aineisto ei vastaa lähteitä');}else fs.writeFileSync(dest,out);
