'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),commit='b5b15a7dbd8a6391d2aac17468aef4d7f95aa078',p=JSON.parse(read('data/epatasapaino83.json'));
const files=['ansaintakyky-a64-meta.js','ansaintakyky-a64-fi.js','ansaintakyky-a64-se.js','ansaintakyky-a64-dk.js','ansaintakyky-a64-no.js','ansaintakyky-a64-malli.js','ansaintakyky-uudistumisaineisto.js','ansaintakyky-uudistumismalli.js','ansaintakyky-eriytymisaineisto.js','ansaintakyky-uudistusviiveaineisto.js','ansaintakyky-uudistusviivemalli.js'];
const ctx=vm.createContext({});for(const f of files)vm.runInContext(read(f),ctx,{filename:f});
const A=vm.runInContext('ATLAS_EARNINGS_A64',ctx),R=vm.runInContext('ATLAS_EARNINGS_RENEWAL',ctx),D=vm.runInContext('ATLAS_EARNINGS_DIVERGENCE_DATA',ctx),T=vm.runInContext('ATLAS_EARNINGS_DELAY',ctx);
const periods=[[1995,2007],[2007,2009],[2009,2019],[2019,2025],[2008,2025],[2008,2024]],peers=['SE','DK','NO'],scopes=Object.keys(R.scopes);
const rows=p.rows.map(r=>({...r,workingAge:D.core[r.country].pop[r.year-D.from]??null}));
const sector=[];for(const peer of peers)for(const [from,to] of periods)for(const scope of scopes){
 try{const x=R.replacement(peer,from,to,scope),compact=c=>({index:c.index,official:c.official,expansion:c.expansion,contraction:c.contraction,net:c.net,replacementRatio:c.replacementRatio,restKnown:c.restKnown,residual:c.residual,chainDifference:c.chainDifference,hourGainRate:c.hourGainRate,hourLossRate:c.hourLossRate,minHours:Math.min(...c.coverage.map(r=>r.hours)),minGva:Math.min(...c.coverage.map(r=>r.gva)),contributions:c.rows.filter(r=>r.selected).map(r=>({sector:r.sector,contribution:r.contribution})).sort((a,b)=>a.contribution-b.contribution)});
 sector.push({peer,from,to,scope,matched:x.matched.length,selected:x.selected.length,fi:compact(x.fi),other:compact(x.other)});
 }catch(e){sector.push({peer,from,to,scope,error:e.message});}
}
const timings=T.D.cases.map(c=>{const a=T.timing(c),b=T.timing(c,'specific');return {id:c.id,title:c.title||c.name,country:c.country,start:a.selectedStart,specificStart:b.selectedStart,launch:a.launch,broad:a.startToLaunch,specific:b.startToLaunch,law:a.law,terminated:a.terminated??null,scope:c.scope,source:[...new Set(c.events.map(e=>e[3]).filter(Boolean))].map(k=>({id:k,url:T.D.sources[k]}))};});
const plans={
 a01:['sector','A64:n toimialakontribuutiot ja C26:n osuus','Toimialan altistusta ulkoiselle shokille ei ole identifioitu.'],
 a02:['sector','Positiivisten ja negatiivisten nettokontribuutioiden suhde, kolme toimialarajausta','Nettokontribuutio ei mittaa yritysten syntymää eikä kontrafaktuaalia.'],
 a03:['sector','Arvonlisän kasvuero, työpanos/työikäinen ja A64-kontribuutiot','Kirjanpidollinen hajotelma ei identifioi tuotantovajeen syytä.'],
 a04:['proxy','Työtuntien ja palkkasumman muutos; viivekorrelaatio','Työntekijäkoostumus ja työsuhteiden ominaisuudet puuttuvat.'],
 a05:['proxy','Palkkasumma työikäistä kohti vs. tunnit työikäistä kohti','Henkilöiden vuositulojen jakauma puuttuu.'],
 a06:['proxy','Palkkasumman, vero-osuuden ja rahoitusaseman rinnakkaistesti','Vero-osuus ei ole verotulojen määrä; identiteetti ei ole kausaalinen.'],
 a07:['case','Vaiheen 66 aluehavaintojen lähdeankkurit','Tarvitaan saavutettavuuden ja työpaikkaosumien yhteinen paneeli.'],
 a08:['case','Vaiheen 68 ja 76 tapausankkurit','Tarvitaan käyttöaste, kunto ja vaihtoehtoisen käytön tieto.'],
 a09:['missing','Ei suoraa havaintosarjaa','Tarvitaan tarvevakioidut suoritteet ja elinkaarikustannukset.'],
 a10:['case','Vaiheen 74 vastuunjaon tapahtumat','Vastuun muuttuminen ei osoita kokonaisresurssien kasvua.'],
 a11:['case','Eläke- ja sote-uudistusten rajatut tutkimushavainnot','Yhteinen ajankäyttö- ja toimintakykyaineisto puuttuu.'],
 a12:['missing','Ei palveluun pääsyn ja myöhemmän tarpeen yksilöpaneelia','Tarvitaan lähtöterveys, saavutettavuus ja vertailuryhmät.'],
 a13:['timing','Valmistelun alkuvuoden määrittelyn herkkyys','Tapausten vaativuus ja resurssit eivät ole vertailukelpoisia.'],
 a14:['case','Viive- ja vaikutusarvioiden lähdeankkurit','Tarvitaan korjauskierrosten ja kustannusten ajoitus.'],
 a15:['case','Vaiheen 73 toteutuneet tavoitteet','Ei yhtenäistä diskontattua hyöty- ja kustannusaineistoa.'],
 a16:['proxy','Arvonlisä- ja työtuntisarjojen eriytyminen','Ei työntekijä- tai yrityskohtaista nettotyöpaikkavirtaa.'],
 a17:['missing','Ei henkilökohtaista työpaikkaosumaa','Tarvitaan työmatka- ja osaamispaneeli.'],
 a18:['case','Eläkeuudistuksen työmarkkinatilojen tutkimus','Ei yhteistä palautumisen ja työpanoksen seurantaa.'],
 a19:['missing','Ei hankekohtaisia päätös- ja käyttöönottoaikoja','Tarvitaan hankkeen viiveen syy, kysyntä ja toteutuneet investoinnit.'],
 a20:['proxy','Julkisten perusmenojen ja rahoitusaseman hajotelma','Kohdekohtainen kiinteä meno ja palvelutuotos puuttuvat.'],
 a21:['case','Uudistusviiveen ja tavoitearvioiden tapausankkurit','Ei toteutuneiden nettovaikutusten yhtenäistä aikasarjaa.'],
 fb1:['missing','Ei toimijakohtaista kustannussiirtojen paneelia','Tarvitaan päätökset, muut vastuut ja kokonaisresurssit.'],
 fb2:['proxy','Julkisen rahoitusaseman ja nettoinvestointiosuuden viivekorrelaatio','Yksittäisten hankkeiden valmistelu, päätös ja rahoitus puuttuvat.']
};
const nodes=Object.fromEntries(p.nodes.map(n=>[n.id,n.title]));
const audit=p.edges.map(e=>({id:e.id,from:e.from,to:e.to,title:nodes[e.from]+' → '+nodes[e.to],claim:e.claim,kind:e.kind,rival:e.rival,test:e.test,falsify:e.falsify,evidence:e.evidence.map(x=>x.id),diagnostic:plans[e.id][0],available:plans[e.id][1],gap:plans[e.id][2],causal:'Ei tunnistettu'}));
const sources=['data/epatasapaino83.json',...files].map(f=>({path:f,commit,sha256:crypto.createHash('sha256').update(read(f)).digest('hex')}));
const data={schema:1,phase:84,date:'2026-12-25',title:'Rakenteellisten mekanismien koettelu ja vaihtoehtoiset selitykset',countries:p.countries,countryNames:p.countryNames,series:{...p.series,workingAge:{label:'20–64-vuotiaat',unit:'henkilöä',limit:'Työikäinen väestö; ei työvoima.'}},rows,periods,scopes:R.scopes,sectorLabels:A.D.sectors,sector,timings,audit,evidence:p.evidence,sources,limitations:['Testit ovat kuvailevia, eivät kausaaliestimaatteja. Ei p-arvoja, merkitsevyysväitteitä tai tuntemattomien vaikutusten pisteytystä.','Vertailukori on yhtä painotettu verrokkien logaritmisten muutosten keskiarvo, ei synteettinen kontrolli.','A64: yhteiset ryhmät ja vuosittaiset edellisvuoden hinnat; korkean tuottavuuden rajaus Suomen lähtövuoden mukaan. Suomen ja verrokin valinta vaikuttaa otokseen.','A64: kontribuutiot ovat kokonaisarvonlisän indeksipisteitä; makropaneelin log-pisteet eivät ole sama yksikkö.','Palkkasumman Suomen 2010 katkos, COFOG 2025 puuttuu. Ei imputointia.','Viivekorrelaatio lasketaan vuosimuutoksista (ei tasoista). Pienet otokset, samanaikaiset shokit ja autokorrelaatio; ei kausaalista tulkintaa.','Ajoituksen valikoiva tarkastelu: kynnys ja pysyvyys ovat kuvailevia käyttäjän valitsemia ehtoja; ei rakenteellisen murroksen tilastotesti.','Väestöhajotelma erottaa työikäisten määrän ja arvonlisän työikäistä kohden; ei ikävakiointi eikä väestön vaikutusestimaatti.','Ei uutta ulkoista tilastopoimintaa. Vuosien 1850–1994 tai 2026–2050 mekanismeja ei empiirisesti testata tällä paneelilla.']};
const dest=path.join(root,'data','todentaminen84.json'),out=JSON.stringify(data)+'\n';if(process.argv.includes('--check')){if(fs.readFileSync(dest,'utf8')!==out)throw Error('Vaiheen 84 aineisto ei toistu');}else fs.writeFileSync(dest,out);
console.log(rows.length+' maa-vuosiriviä; '+sector.length+' toimialatestiä; '+audit.length+' kytkentää; '+timings.length+' uudistustapausta.');
