const assert=require("node:assert/strict");const fs=require("node:fs");const path=require("node:path");const root=path.resolve(__dirname,"../..");const dir=path.join(root,"karkihankkeet");const read=f=>fs.readFileSync(path.join(dir,f),"utf8");const json=f=>JSON.parse(read("data/"+f+".json"));const ids=["etela-kymenlaakso","etela-savo","oulu-kemi"];const profiles=json("alueprofiilit"),fund=json("rahoitusmallit"),mechanisms=json("vaikutusmekanismit"),metrics=json("arviointimittarit");for(const d of [profiles,fund,mechanisms,metrics]){assert.equal(d.status,"preliminary");assert.deepEqual(d.projects.map(p=>p.id),ids)}for(const p of profiles.projects){assert.equal(p.stats.length,7);assert.equal(p.sectors.length,4);for(const s of p.stats){assert.ok(s.key&&s.source&&s.file);assert.ok(s.start===null||Number.isFinite(s.start));assert.ok(s.end===null||Number.isFinite(s.end));}for(const s of p.sectors)assert.ok(s.local>=0&&s.local<=100&&s.national>=0&&s.national<=100)}for(const p of fund.projects){assert.equal(p.status,"illustrative");assert.ok(Math.abs(p.actions.reduce((v,a)=>v+a.cost,0)-p.publicCostCeiling)<1e-8)}for(const id of ids){const html=read(id+".html");assert.ok(html.includes('data-calculator'));assert.ok(html.includes("Hypoteesi"));assert.ok(html.includes("Skenaario"));assert.ok(html.includes("Hankesuunnitelma"));assert.ok(html.includes("Maakuntataso"));assert.ok(html.includes('rel="canonical"'));for(const section of ["diagnoosi","historia","mekanismi","toimet","rahoitus","arviointi","lahteet"])assert.ok(html.includes('id="'+section+'"'));assert.ok(read("index.html").includes(id+".html"));assert.ok(read("facebook-johdanto.txt").includes(id+".html"))}for(const f of ["index.html","uudistumisstrategia.html","kartta.svg","tyyli.css","laskuri.js"])assert.ok(read(f).length>0);const {calculate,breakeven}=require(path.join(dir,"laskuri.js"));for(const id of ids){const h=read(id+".html");assert.ok(h.includes('id="valinta"'));assert.ok(h.includes("data-jobs=\"50\""));assert.ok(!h.includes("PxWeb/api/v1"))}const base={cost:10,jobs:200,benefit:15000,years:10,delay:0,rate:0};assert.deepEqual(calculate(base),{perjob:50000,annual:3000000,npv:20000000});assert.equal(calculate({...base,jobs:0}).npv,-10000000);assert.equal(calculate({...base,jobs:0}).perjob,null);assert.equal(calculate({...base,rate:3,delay:3}).npv<calculate({...base,rate:3,delay:0}).npv,true);assert.equal(calculate({...base,years:0}),null);assert.equal(calculate({...base,jobs:-1}),null);assert.equal(calculate({...base,cost:NaN}),null);assert.equal(Math.round(breakeven({cost:10,benefit:15000,years:10,delay:0,rate:0})),67);assert.equal(breakeven({cost:10,benefit:0,years:10,delay:0,rate:0}),null);console.log("Kärkihankkeet: 3 hankesivua, JSON-rakenteet, lähdeavaimet, budjetit, linkit ja laskuri OK");
// The overview must show the exact budget, and distinguish commercial investment and conditional benefit.
for(const p of fund.projects){const h=read(p.id+".html");const start=h.indexOf('id="pika"');assert.ok(start>0&&start<h.indexOf('id="diagnoosi"'));const q=h.slice(start,h.indexOf("</section>",start));for(const word of ["Tavoite","Mitä kokeilu maksaa?","Mitä kehitetään ja investoidaan?","Mitä hyötyä pitkällä aikavälillä?","Arvioidaan pilotissa","päätösportissa 2031"])assert.ok(q.includes(word));assert.ok(q.includes(p.publicCostCeiling+' <span>milj. €</span>'));const amounts=[...q.matchAll(/<b>([\d,]+) M€<\/b>/g)].map(m=>Number(m[1].replace(",",".")));assert.equal(amounts.length,4);assert.ok(Math.abs(amounts.reduce((a,b)=>a+b,0)-p.publicCostCeiling)<1e-8);for(const section of ["mekanismi","toimet","rahoitus","arviointi"])assert.ok(q.includes('href="#'+section+'"'))}assert.ok(read("index.html").indexOf('id="hankkeet"')<read("index.html").indexOf("Kolme kärkihanketta samoilla mittareilla"));assert.equal((read("index.html").match(/class="hub-mini"/g)||[]).length,3);console.log("Pika-analyysi: 3 aktiivista hanketta, budjetit, investointirajaus ja vertailukortit OK");

// Etelä-Savon laajennus säilyttää pilotin vertailtavuuden ja erottaa hypoteesit investointipäätöksistä.
const network=json("puurakentamisen-verkosto");assert.equal(network.status,"preliminary");assert.equal(network.project,"etela-savo");assert.equal(network.publicPilotMillionEur,10);assert.equal(network.commercialInvestmentMillionEur,null);assert.equal(network.benefitsEstimate,null);assert.equal(network.routes.length,3);assert.ok(network.candidates.length>=5);for(const c of network.candidates)assert.ok(c.site&&c.fact&&c.source.startsWith("https://"));const es=read("etela-savo.html");for(const token of ["id=\"verkosto\"","Järvi-Suomen puurakentamisen keidas","Pilotti ei edellytä uutta merikanavaa","data/puurakentamisen-verkosto.json","€/toimitettu asuinneliö","Etelä-Savon asumisen kokeilu"])assert.ok(es.includes(token),token);assert.ok(read("index.html").includes(network.title));assert.ok(read("facebook-johdanto.txt").includes(network.title));for(const p of fund.projects)assert.equal(p.publicCostCeiling,10);assert.equal(fund.projects.filter(p=>p.portfolioRole==="flagship").reduce((a,p)=>a+p.publicCostCeiling,0),30);console.log("Etelä-Savon puurakentamisverkosto: lähtötiedot, rajaukset ja budjetit OK");

// Kärkihanke 1: uusi teknologia täydentää perhepolitiikkaa muuttamatta kustannuskehystä.
const energy=json("energia-datakeskus-verkosto"), ek=read("etela-kymenlaakso.html");
assert.equal(energy.project,"etela-kymenlaakso");
assert.equal(energy.status,"preliminary");
assert.equal(energy.publicPilotMillionEur,10);
assert.equal(energy.businessProgrammeWithinPilotMillionEur,fund.projects[0].actions.find(a=>a.title==="Yritystoiminnan ohjelma").cost);
assert.equal(energy.commercialInvestmentMillionEur,null);
assert.equal(energy.benefitsEstimate,null);
assert.equal(energy.noReactorConstructionInPilot,true);
assert.equal(energy.partnersCommitted,false);
for(const c of energy.candidates){assert.ok(c.site&&c.fact&&c.sources.every(s=>s.startsWith("https://")));}
for(const token of ['id="teknologia"',energy.title,'50 MW lämpöä, ei sähköä','Kahden uran palvelu','data/energia-datakeskus-verkosto.json'])assert.ok(ek.includes(token),token);
for(const m of energy.metrics){assert.ok(metrics.projects[0].metrics.includes(m));assert.ok(ek.includes(m));}
assert.ok(read("index.html").includes("Energia- ja datakeskusteknologia"));
assert.ok(read("facebook-johdanto.txt").includes("Energia- ja datakeskusteknologian"));
console.log("Etelä-Kymenlaakson teknologiaverkosto: lähteet, rajaukset, mittarit ja budjetti OK");


const portfolio=json("karkiohjelma");assert.deepEqual(portfolio.projects.map(p=>p.id),["etela-kymenlaakso","etela-savo","oulu-kemi"]);assert.equal(portfolio.sharedCompetenceCentres,undefined);for(const f of ["kainuu.html","satakunta.html"])assert.ok(!fs.existsSync(path.join(dir,f)),f);for(const f of ["index.html","uudistumisstrategia.html",...ids.map(i=>i+".html"),"facebook-johdanto.txt"])assert.ok(!/kainuu\.html|satakunta\.html|osaamiskeskus/i.test(read(f)),f);assert.equal(portfolio.publicPilotMillionEur,30);assert.equal(portfolio.commercialInvestmentMillionEur,null);assert.equal(portfolio.benefitsEstimate,null);assert.equal(portfolio.partnersCommitted,false);assert.equal(portfolio.projects.reduce((a,p)=>a+p.publicPilotMillionEur,0),30);assert.equal(portfolio.publicRoles.length,7);assert.ok(read("uudistumisstrategia.html").includes("id=\"julkinen-rooli\""));assert.ok(read("oulu-kemi.html").includes("Veitsiluodon 190 hehtaarin"));console.log("Kolme kärkihanketta, ei osaamiskeskuksia, julkinen työnjako ja budjettirajaus OK");

// Tavoitteet 2035 ja 2050: tavoitteet, skenaariot ja toteutuneet erillään; summat ja oletukset täsmäävät.
const goals=json("tavoitteet");assert.equal(goals.status,"target-scenario");assert.equal(goals.realised,null);assert.deepEqual(goals.projects.map(p=>p.id),ids);
const A=goals.assumptions;for(const k of ["turnoverMillionEur","exportMillionEur","directJobs","valueAddedMillionEur"])assert.ok(Math.abs(goals.projects.reduce((a,p)=>a+p[k],0)-goals.economic2035[k])<1e-6,k);
assert.deepEqual(goals.economic2035,{turnoverMillionEur:300,exportMillionEur:180,directJobs:1000,valueAddedMillionEur:90});
for(const p of goals.projects){assert.ok(Math.abs(p.exportMillionEur-p.turnoverMillionEur*A.exportShare)<1e-6);assert.ok(Math.abs(p.valueAddedMillionEur-p.turnoverMillionEur*A.valueAddedShare)<1e-6);assert.ok(Math.abs(p.directJobs-p.turnoverMillionEur*1e6/A.turnoverPerEmployeeEur)<=5);const h=read(p.id+".html");assert.ok(h.includes('id="tavoitteet"'));assert.ok(h.includes('href="#tavoitteet"'));assert.ok(h.includes(String(p.directJobs)))}
const pf=goals.publicFinance;assert.equal(pf.netJobsFinland*pf.netEffectPerJobEur/1e6,pf.annualNetEffectMillionEur);assert.equal(Math.round(pf.publicInputMillionEur/pf.annualNetEffectMillionEur*10)/10,pf.simplePaybackYears);
const {payback}=require(path.join(dir,"tavoitteet.js"));assert.deepEqual(payback({jobs:600,per:15000,pub:70}).annual,9);assert.equal(payback({jobs:0,per:15000,pub:70}).years,null);assert.equal(payback({jobs:-1,per:1,pub:1}),null);
assert.equal(goals.structural2050.length,7);assert.equal(goals.capabilities.length,4);assert.ok(goals.demographic2035.every(d=>d.metric&&d.target));assert.ok(!goals.demographic2035.some(d=>/syntyneiden lasten määrä/i.test(d.metric)));
const ix=read("index.html");for(const t of ['id="tavoitteet"','data-goal-calc','Syntyvyydelle ei aseteta tulostavoitetta','eivät ennusteita','itsenäisesti toimivia teollisia keskittymiä','Toteutunut','tavoitteet.js'])assert.ok(ix.includes(t),t);
console.log("Tavoitteet 2035/2050: summat, oletukset, hankesivut ja laskuri OK");


 // Maakuntakartat: 19 maakuntaa, saman geometrian käyttö valintaväreissä, ei tummia taustamaakuntia.
 const mapSelections={"etela-kymenlaakso.html":["08"],"etela-savo.html":["04","06","08","10","11","12","13"],"oulu-kemi.html":["17","19"],"index.html":["04","06","08","10","11","12","13","17","19"],"kartta.svg":["04","06","08","10","11","12","13","17","19"]};
 for(const [f,wanted] of Object.entries(mapSelections)){
   const raw=read(f),svg=f==="kartta.svg"?raw:raw.match(/<figure class="hero-map[^"]*">([\s\S]*?)<\/figure>/)[1];
   const base=svg.match(/<g class="fi-base">([\s\S]*?)<\/g>/);
   assert.ok(base,f);const rx=/<path data-mk="(\d{2})" d="([^"]+)" fill="([^"]+)"/g;
   const byCode=new Map([...base[1].matchAll(rx)].map(m=>{assert.equal(m[3],"#e9eee9");return [m[1],m[2]]}));assert.equal(byCode.size,19,f);
   const overlays=[...svg.slice(base.index+base[0].length).matchAll(rx)];assert.deepEqual(overlays.map(m=>m[1]).sort(),wanted.slice().sort(),f);
   for(const m of overlays)assert.equal(m[2],byCode.get(m[1]),f+" maakunta "+m[1]);
 }
 assert.ok(read("tyyli.css").includes(".fi-map .fi-base path{fill:#e9eee9;"));
 console.log("Maakuntakartat: 19 vaaleaa viitemaakuntaa, valinnat ja yhtenevät rajat OK");

for(const f of [...fs.readdirSync(dir).filter(f=>/\.(html|svg|txt|md)$/.test(f)),...fs.readdirSync(path.join(dir,"data")).map(f=>"data/"+f)])assert.ok(!/tornio/i.test(read(f)),`Vanhentunut alueviittaus: ${f}`);console.log("Oulu–Kemi: kartat, tekstit ja aineistot yhtenäistetty");

for(const f of ["index.html","kartta.svg","etela-savo.html"]){const raw=read(f);const after=raw.split('<g class="fi-base">')[1].split('</g>')[1]+raw.split('<g class="fi-base">')[1].split('</g>').slice(2).join('</g>');const colors=new Map([...after.matchAll(/<path data-mk="(\d{2})" d="[^"]+" fill="([^"]+)"/g)].map(m=>[m[1],m[2]]));assert.equal(colors.get("10"),"#397952",f);for(const mk of ["04","06","11","12","13"])assert.equal(colors.get(mk),"#b9dcb6",f);assert.equal(colors.get("08"),f==="etela-savo.html"?"#b9dcb6":"url(#kh12-shared)",f);}
console.log("Järvi-Suomen kartat: koealue, verkosto ja Kymenlaakson päällekkäisyys OK");

for(const f of ["index.html","oulu-kemi.html","uudistumisstrategia.html","kartta.svg","facebook-johdanto.txt","data/karkiohjelma.json"]){assert.ok(read(f).includes("Pohjois-Suomen ympäristö- ja infrastruktuuriteknologian keskus 2027–2050"),f)}assert.equal(json("tavoitteet").projects.find(p=>p.id==="oulu-kemi").name,"Pohjois-Suomi");assert.ok(read("oulu-kemi.html").includes("Oulu: tutkimus ja teknologiakehitys; Kemi: mahdollinen valmistus ja vienti"));console.log("Pohjois-Suomi: nimi, Oulun ja Kemin roolit sekä tavoitteet OK");

// Etusivun linkkien lukumäärä ja nimet tulevat ohjelmasta, eivät HTML:n vanhasta luettelosta.
(async()=>{const {projectChoices,mountProjects}=await import("../../js/karkihankkeet-etusivu.mjs");const active=json("karkiohjelma");const choices=projectChoices(active);assert.equal(choices.projects.length,3);assert.equal(choices.heading,"3 alueellista kärkihanketta · 2027–2050");assert.deepEqual(choices.projects.map(p=>p.id),active.projects.map(p=>p.id));for(const p of choices.projects)assert.ok(fs.existsSync(path.join(root,p.href)));const single=projectChoices({...active,projects:active.projects.slice(0,1)});assert.equal(single.projects.length,1);assert.ok(single.heading.startsWith("1 alueellinen kärkihanke"));assert.throws(()=>projectChoices({...active,projects:[...active.projects,active.projects[0]]}));assert.throws(()=>projectChoices({...active,projects:[{id:"../../foo",title:"foo",region:"foo"}]}));const index=fs.readFileSync(path.join(root,"index.html"),"utf8");assert.ok(!index.includes("Viisi alueellista kärkihanketta"));assert.ok(index.includes("id=\"home-projects-grid\"")&&index.includes("import('./js/karkihankkeet-etusivu.mjs')"));const mkNode=()=>({children:[],style:{setProperty(){}},append(...nodes){this.children.push(...nodes)},replaceChildren(fragment){this.children=fragment.children.slice()},setAttribute(){}});const heading=mkNode(),grid=mkNode(),panel={isConnected:true,ownerDocument:{createElement:mkNode,createDocumentFragment:mkNode},querySelector:id=>id==="#home-projects-grid"?grid:heading};assert.equal(await mountProjects(panel,async()=>({ok:false})),false);assert.equal(grid.children.length,0);let fetched=0;assert.equal(await mountProjects(panel,async url=>{fetched++;assert.ok(url.pathname.endsWith("/karkihankkeet/data/karkiohjelma.json"));return {ok:true,json:async()=>active}}),true);assert.equal(heading.textContent,choices.heading);assert.deepEqual(grid.children.map(el=>el.href),choices.projects.map(p=>p.href));assert.deepEqual(grid.children.map(el=>el.children[0].children[1].textContent),active.projects.map(p=>p.title));assert.equal(await mountProjects(panel,()=>{throw new Error("Välimuistin tulisi toimia")}),true);assert.equal(fetched,1);assert.equal(grid.children.length,3);panel.isConnected=false;assert.equal(await mountProjects(panel),false);console.log("Etusivu: aktiivinen hankeohjelma, dynaaminen määrä ja linkit OK")})().catch(error=>{console.error(error);process.exitCode=1});

 
// Kanavakäytävä: erillinen tutkimusvaihtoehto, ei pilotin investointipäätös.
const canal=json("kanavakaytava"), {calculateCanalScenario}=require(path.join(dir,"kanavalaskuri.js"));
assert.equal(canal.project,"etela-savo");assert.equal(canal.relatedProject,"etela-kymenlaakso");
assert.equal(canal.publicPilotMillionEur,fund.projects[1].publicCostCeiling);
assert.equal(canal.logisticsWithinPilotMillionEur,fund.projects[1].actions.find(a=>a.title==="Logistiikka ja vientikonsepti").cost);
assert.deepEqual(canal.alternatives.map(a=>a.id),["A","B","C"]);
assert.equal(canal.canalConstructionInPilot,false);assert.equal(canal.partnersCommitted,false);
for(const key of ["canalPairCostEstimateMillionEur","canalPairBenefitEstimateMillionEur","verifiedCargoTonnes"])assert.equal(canal[key],null);
assert.deepEqual(canal.canals.map(c=>c.priceYear),[2025,2000]);assert.equal(canal.canals[1].updatedCostMillionEur,null);
assert.ok(canal.sources.every(s=>s.url.startsWith("https://")));assert.equal(canal.scenario.status,"illustrative-not-estimate");
const ca=calculateCanalScenario(canal.scenario);assert.ok(Math.abs(ca.annual-118.2)<0.1);
assert.equal(ca.wood,2);assert.equal(ca.total,22);assert.ok(Math.abs(ca.threshold-5.91)<0.01);assert.ok(Math.abs(ca.balance+96.2)<0.1);
assert.equal(calculateCanalScenario({...canal.scenario,ratePct:0}).annual,72.5);
assert.equal(calculateCanalScenario({...canal.scenario,netSavingEurPerTonne:0}).threshold,null);
assert.equal(calculateCanalScenario({...canal.scenario,years:0}),null);
assert.equal(calculateCanalScenario({...canal.scenario,investmentMillionEur:-1}),null);
for(const token of ['id="kanavakaytava"','kanavalaskuri.js','data-canal-calculator','data/kanavakaytava.json','href="#kanavakaytava"'])assert.ok(es.includes(token),token);
for(const token of ['annual','wood','total','threshold','coverage','balance'])assert.ok(es.includes('data-canal-out="'+token+'"'));
assert.ok(read("index.html").includes("etela-savo.html#kanavakaytava"));
assert.ok(read("uudistumisstrategia.html").includes("etela-savo.html#kanavakaytava"));
console.log("Kanavakäytävä: vaihtoehdot, lähteet, rahoitusrajaus ja mittakaavalaskuri OK");

assert.ok(ek.includes("etela-savo.html#kanavakaytava"));assert.ok(read("facebook-johdanto.txt").includes("etela-savo.html#kanavakaytava"));

// Lukijaäänestys: yhdeksän hyväksyntäkysymystä, kaksi vastausvaihtoehtoa, sivujen merkintä ja laskenta.
const vote=require(path.join(dir,"aanestys.js"));
assert.match(vote.ENDPOINT,/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/);
const qids=Object.keys(vote.QUESTIONS);assert.equal(qids.length,9);
for(const id of ids){const h=read(id+".html"),mine=qids.filter(q=>vote.QUESTIONS[q].project===id);assert.equal(mine.length,3);
  assert.ok(h.includes('id="aanesta"'));assert.ok(h.includes('data-vote-summary="'+id+'"'));assert.ok(h.includes("aanestys.js"));assert.ok(h.includes("ei edustava kysely"));
  for(const q of mine){assert.ok(h.includes('data-vote="'+q+'"'),q);}
  assert.ok(!/En osaa sanoa/i.test(h));assert.equal((h.match(/data-v="yes"/g)||[]).length,3);assert.equal((h.match(/data-v="no"/g)||[]).length,3);}
assert.ok(es.includes("Kanavapari on hankkeen pitkän aikavälin tutkimusvaihtoehto"));
const vix=read("index.html");for(const q of qids)assert.ok(vix.includes('data-vote-mini="'+q+'"'),q);
assert.deepEqual(vote.share({yes:3,no:1}),{total:4,yes:75,no:25});assert.deepEqual(vote.share({yes:0,no:0}),{total:0,yes:0,no:0});
let r={"js-kanava":{yes:2,no:1}};r=vote.applyVote(r,"js-kanava","yes","no");assert.deepEqual(r["js-kanava"],{yes:1,no:2});r=vote.applyVote(r,"js-tehdasalueet","","yes");assert.deepEqual(r["js-tehdasalueet"],{yes:1,no:0});
assert.ok(vote.teaserText({},"etela-savo").includes("Ota kantaa 3 kysymykseen"));
assert.ok(vote.teaserText({"js-kanava":{yes:3,no:1}},"etela-savo").includes("Mäntyharjun ja Kymijoen kanavapari 75"));
console.log("Lukijaäänestys: 9 kysymystä, sivumerkinnät, kanavarajaus ja laskenta OK");

assert.equal(vote.QUESTIONS["ks-elamanaloitus"].label,"Kotiseutuvähennys");
assert.equal(vote.QUESTIONS["js-kanava"].label,"Mäntyharjun ja Kymijoen kanavapari");
assert.ok(vix.includes('data-vote-mini="js-kanava"><span>Mäntyharjun ja Kymijoen kanavapari</span>'));
assert.equal((es.match(/Tulisiko valtion investoida Mäntyharjun ja Kymijoen kanavapariin\?/g)||[]).length,2);
assert.equal((ek.match(/Tulisiko alueelle muuttaville ja siellä asuville nuorille aikuisille myöntää kotiseutuvähennys\?/g)||[]).length,2);
assert.equal(fund.projects[0].actions.find(a=>a.title==="Kotiseutuvähennys").cost,1.8);
for(const f of ["etela-kymenlaakso.html","index.html","aanestys.js","data/rahoitusmallit.json","data/arviointimittarit.json","data/vaikutusmekanismit.json"])assert.ok(!/elämänaloitusvähenn/i.test(read(f)),f);
console.log("Kotiseutuvähennys ja kanavaparin äänestyskysymys: nimitykset, budjetti ja tunnisteet OK");

// Lukijakeskustelu: hankekohtainen ketju Osallistu-kehyksessä, nimimerkki, roskapostiansa ja kannan merkintä.
for(const id of ids){const h=read(id+".html"),sec=h.slice(h.indexOf('id="aanesta"'),h.indexOf("</section>",h.indexOf('id="aanesta"')));
  assert.equal((h.match(/data-thread="/g)||[]).length,1);assert.ok(sec.includes('data-thread="'+id+'" hidden'),id);
  for(const t of ['name="nimi"','maxlength="40"','name="teksti"','maxlength="600"','name="www"','data-thread-list','Viestit näkyvät heti nimimerkilläsi'])assert.ok(sec.includes(t),id+" "+t);}
assert.equal(vote.stance({"js-kanava":"yes","js-tehdasalueet":"no","ps-veitsiluoto":"yes"},"etela-savo"),"1/2");assert.equal(vote.stance({},"oulu-kemi"),"");
assert.equal(vote.stanceText("2/3"),"Hyväksyi 2/3 toimista");assert.equal(vote.stanceText("3/3"),"Hyväksyi kaikki toimet");assert.equal(vote.stanceText("0/2"),"Ei hyväksynyt toimia");assert.equal(vote.stanceText("x"),"");
assert.equal(vote.ago(new Date(Date.now()-10*60000).toISOString()),"10 min sitten");assert.equal(vote.msgsText(1),"1 viesti");
assert.ok(!/innerHTML/.test(read("aanestys.js")),"viestit lisätään textContentilla");
console.log("Lukijakeskustelu: 3 hankeketjua, lomake, kannan merkintä ja turvallinen näyttö OK");

// Kolmas strategia on läpileikkaava, ei neljäs pilotti tai rahoituspäätös.
const structure=json("toimintaymparisto");assert.equal(structure.status,"preliminary");assert.equal(structure.scope,"cross-cutting");assert.equal(structure.publicPilotMillionEur,30);assert.equal(structure.additionalFundingMillionEur,null);assert.equal(structure.partnersCommitted,false);assert.deepEqual(structure.projects.map(p=>p.id),ids);assert.equal(structure.themes.length,6);assert.deepEqual(portfolio.strategies.map(s=>s.id),[1,2,3]);assert.equal(portfolio.strategies[2].scope,"cross-cutting");assert.equal(structure.review.year,2031);assert.equal(structure.review.independent,true);assert.equal(structure.review.causalAttributionRequired,true);assert.deepEqual(structure.review.decisions,["continue","modify","stop"]);assert.equal(structure.jarvi2050.jointBudgetMillionEur,null);assert.equal(structure.jarvi2050.verifiedSavingsMillionEur,null);assert.equal(structure.jarvi2050.partnersCommitted,false);assert.equal(structure.jarvi2050.tttExistingLogisticsMillionEur,canal.logisticsWithinPilotMillionEur);for(const id of ids){const h=read(id+".html");assert.ok(h.includes('id="toimintaymparisto"'));assert.ok(h.includes('toimintaymparisto.html#arviointi'));assert.deepEqual(metrics.projects.find(p=>p.id===id).structuralMetrics,structure.projects.find(p=>p.id===id).metrics)}for(const p of ["index.html","uudistumisstrategia.html"]){assert.ok(read(p).includes('id="strategiat"'));assert.ok(read(p).includes('href="toimintaymparisto.html"'));}assert.ok(read("toimintaymparisto.html").includes('id="arviointi"'));console.log("Kolmas strategia: kolme aktiivista hanketta, arviointi, JÄRVI-ehdotus ja muuttumaton budjetti OK");

// Versionoitu päätöksentekijän lausuntoaineisto: HTML ja PDF ovat samassa repossa.
const briefName="paatoksentekijan-aineisto-0.1";const brief=read(briefName+".html");assert.equal((brief.match(/<section class="page"/g)||[]).length,4);for(const token of ["Lausuntoversio 0.1","30 M€","350 M€","70 M€","2031","ei hallitusohjelma","yhteistyötä ei ole sovittu"])assert.ok(brief.includes(token),token);for(const f of ["index.html","uudistumisstrategia.html"])assert.ok(read(f).includes(briefName+".html"));assert.ok(brief.includes(briefName+".pdf"));assert.ok(fs.readFileSync(path.join(dir,briefName+".pdf")).subarray(0,5).toString()==="%PDF-");console.log("Päätöksentekijän aineisto: versio, rahoitusrajaus, 4 osiota, linkit ja PDF OK");
