'use strict';
// Stage 69. Exchange-rate arrangements, observed annual outcomes and a stylised exporter.
const ATLAS_EARNINGS_CURRENCY=(()=>{
 const D=ATLAS_EARNINGS_CURRENCY_DATA,countries=['FI','SE','DK','NO'],names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'},ok=Number.isFinite,positive=x=>ok(x)&&x>0,delta=(a,b)=>ok(a)&&ok(b)?b-a:null,pct=(a,b)=>positive(a)&&ok(b)?100*(b/a-1):null,log=(a,b)=>positive(a)&&positive(b)?100*Math.log(b/a):null;
 const sources={
  bof:'https://publications.bof.fi/server/api/core/bitstreams/fe02a3e5-6430-4fa7-af2f-0f7d492e1445/content#page=62',
  redenomination:'https://www.suomenpankki.fi/globalassets/bof/en/publications/other-publications/bof200_part_2.pdf#page=236',
  etla:'https://www.etla.fi/wp-content/uploads/2012/09/B221.pdf#page=19',
  kiky:'https://www.eurojatalous.fi/blogit/2018/kustannuskilpailukyky-voi-parantua-tanakin-vuonna/',
  ecb:'https://www.ecb.europa.eu/press/pr/date/1998/html/pr981231_2.fi.html',
  se1:'https://www.riksbank.se/en-gb/about-the-riksbank/history/historical-timeline/1900-1999/wave-of-devaluations-starts/',
  se2:'https://www.riksbank.se/en-gb/monetary-policy/the-inflation-target/history-of-the-inflation-target/',
  dk:'https://www.nationalbanken.dk/en/what-we-do/stable-prices-monetary-policy-and-the-danish-economy/learn-about-inflation-interest-rates-and-the-fixed-exchange-rate-policy',
  no1:'https://www.norges-bank.no/en/topics/about/history/history-of-norges-bank/',
  no2:'https://www.norges-bank.no/en/news-events/publications/Norges-Bank-Papers/2024/Papers-3-2024-monetary-handbook/web-report-papers-3-2024-monetary-handbook/',
  fx:'https://databank.worldbank.org/metadataglossary/world-development-indicators/series/PA.NUS.FCRF',
  reer:'https://economy-finance.ec.europa.eu/system/files/2023-09/technical_annex_en_1%20ER%20CL%20updated%20CL2.pdf'
 };
 // Devaluation magnitude = fall in currency's external value, not rise in domestic-currency cost of foreign exchange.
 const events=[
  [1950,'FI','Dollariin sidottu markka: vuoden 1949 pariteetti 231 vanhaa markkaa/USD',null,'bof'],
  [1951,'FI','Bretton Woods: kiinteä, muutettavissa oleva dollarikytkös',null,'bof'],
  [1957,'FI','Markan devalvaatio (dollaria vastaan)',28.1,'etla'],
  [1963,'FI','Rahayksikön muutos: 100 vanhaa markkaa = 1 uusi markka',null,'redenomination'],
  [1967,'FI','Markan devalvaatio (dollaria vastaan)',23.8,'etla'],
  [1971,'FI','Bretton Woodsin jälkeen valuuttakurssi ja valuuttaindeksi',null,'bof'],
  [1976,'SE','Toistuvien kruunun devalvaatioiden jakso alkaa',null,'se1'],
  [1977,'FI','Valuuttakori: kevään ja syksyn devalvaatiot',null,'etla'],
  [1978,'FI','Valuuttakori: uusi devalvaatio',7.4,'etla'],
  [1982,'FI','Kaksi devalvaatiota, 3,8 % ja 5,7 % ulkoisen arvon lasku',null,'etla'],
  [1982,'DK','Kiinteän kurssin politiikka Saksan markkaan',null,'dk'],
  [1986,'NO','Kruunun devalvaatio',9.2,'no1'],
  [1989,'FI','Markan revalvaatio',null,'etla'],
  [1990,'NO','Kruunu sidotaan ECUun',null,'no1'],
  [1991,'FI','ECU-kytkös ja markan devalvaatio',12.3,'etla'],
  [1992,'FI','Markka kellumaan',null,'etla'],
  [1992,'SE','Kiinteästä kurssista kelluntaan',null,'se2'],
  [1992,'NO','ECU-kytkös päättyy, joustavampi valuuttakurssi',null,'no2'],
  [1993,'SE','Inflaatiotavoite julkistetaan',null,'se2'],
  [1996,'FI','Liittyminen ERM-järjestelmään',null,'etla'],
  [1999,'FI','Euro ja peruuttamaton muuntokurssi 5,94573 FIM/EUR',null,'ecb'],
  [1999,'DK','ERM II: kruunu sidottu euroon (sovittu kapea vaihteluväli)',null,'dk'],
  [2001,'NO','Inflaatiotavoite, kelluva kruunu',null,'no2'],
  [2016,'FI','Kilpailukykysopimus: työajan pidennys, työnantajamaksujen alennus ja maltillinen palkkalinja',null,'kiky'],
  [2017,'FI','Kilpailukykysopimuksen pääasiallinen toimeenpano',null,'kiky']
 ].map(([y,c,event,devaluation,source])=>({y,c,event,devaluation,source:sources[source]}));
 const regimes={FI:'Euro 1999 alkaen; ei omaa kansallista valuuttakurssia.',SE:'Kelluva kruunu 1992 alkaen, inflaatiotavoite.',DK:'Kiinteä kurssi 1982 alkaen, nykyisin eurokytkös ERM II:ssa.',NO:'Joustavampi kurssi 1992, inflaatiotavoite ja kellunta 2001.'};
 const windows=[{from:1960,to:1967,label:'1960–1967 · markan devalvaatio'},{from:1976,to:1982,label:'1976–1982 · inflaatio ja devalvaatiot'},{from:1990,to:1995,label:'1990–1995 · pankki- ja valuuttakriisit'},{from:1991,to:1995,label:'1991–1995 · kriisi ja kellunta'},{from:1998,to:2007,label:'1998–2007 · eurojärjestelmä ja kasvu'},{from:2007,to:2015,label:'2007–2015 · finanssikriisi ja rakennemurros'},{from:2015,to:2017,label:'2015–2017 · kilpailukykysopimuksen jakso'},{from:2015,to:2025,label:'2015–2025 · hidas kasvu ja kustannuskehitys'},{from:2019,to:2025,label:'2019–2025 · pandemia ja energiashokki'}];
 const idx=Object.fromEntries(Object.entries(D.eurostat).map(([k,t])=>[k,Object.fromEntries(t.ids.map(id=>[id,new Map(t.dims[id].map((x,i)=>[x,i]))]))]));
 function euro(k,c,y,extra={}){
  const t=D.eurostat[k],q={geo:c,time:String(y),...extra};let i=0;
  for(const [j,id] of t.ids.entries()){const v=q[id]??(t.dims[id].length===1?t.dims[id][0]:null),n=idx[k][id].get(String(v));if(n===undefined)return {value:null,flag:'ei luokkaa'};i=i*t.size[j]+n;}
  return {value:t.values[i]??null,flag:t.flags[String(i)]??null};
 }
 const wb=(k,c,y)=>D.wdi[k]?.values[c]?.[y-1960]??null;
 // WDI Finland 1960–1998 is in (new) FIM/USD, 1999–2025 EUR/USD. Harmonise units only, not the historical policy regime.
 const fx=(c,y)=>{const a=wb('fx',c,y);return ok(a)&&c==='FI'&&y<1999?a/5.94573:a;};
 const effective=(c,y,k)=>euro('effective',c,y,{exch_rt:k});
 const labour=(c,y,k)=>euro('labour',c,y,{na_item:k});
 const output=(c,y,k)=>euro('output',c,y,{na_item:k});
 function observed(c,y){
  const E={neer:effective(c,y,'NEER_IC37'),reerCPI:effective(c,y,'REER_IC37_CPI'),reerULC:effective(c,y,'REER_IC37_ULCT'),ulc:labour(c,y,'NULC_HW'),productivity:labour(c,y,'RLPR_HW'),compensation:labour(c,y,'D1_SAL_HW'),output:output(c,y,'B1GQ'),exportVolume:output(c,y,'P6'),goods:output(c,y,'P61'),services:output(c,y,'P62'),unemploymentEU:euro('unemployment',c,y),employment:euro('employment',c,y,{indic_em:'EMP_LFS'})};
  return {c,y,fxRaw:wb('fx',c,y),fx:fx(c,y),gdpGrowth:wb('gdp',c,y),exportsGrowth:wb('exports',c,y),inflation:wb('inflation',c,y),unemployment:wb('unemployment',c,y),currentAccount:wb('currentAccount',c,y),...Object.fromEntries(Object.entries(E).map(([k,v])=>[k,v.value])),flags:Object.fromEntries(Object.entries(E).map(([k,v])=>[k,v.flag]))};
 }
 function compound(k,c,a,b){let factor=1;for(let y=a+1;y<=b;y++){const v=wb(k,c,y);if(!ok(v)||v<=-100)return null;factor*=1+v/100;}return 100*(factor-1);}
 function interval(c,a,b){
  if(!countries.includes(c)||!D.years.includes(a)||!D.years.includes(b)||a>=b)throw Error('Valitse kelvollinen alku- ja loppuvuosi (1960–2025).');
  const x=observed(c,a),z=observed(c,b),neer=log(x.neer,z.neer),reer=log(x.reerULC,z.reerULC),cpi=log(x.reerCPI,z.reerCPI),w=log(x.compensation,z.compensation),p=log(x.productivity,z.productivity),u=log(x.ulc,z.ulc);
  // 100 log points: REER = NEER times implicit relative deflator. Positive is appreciation.
  return {c,a,b,fxDepreciation:positive(x.fx)&&positive(z.fx)?100*(1-x.fx/z.fx):null,gdp:compound('gdp',c,a,b),exports:compound('exports',c,a,b),inflation:compound('inflation',c,a,b),unemployment:delta(x.unemployment,z.unemployment),unemploymentEU:delta(x.unemploymentEU,z.unemploymentEU),employment:delta(x.employment,z.employment),currentAccount:delta(x.currentAccount,z.currentAccount),neer:pct(x.neer,z.neer),reerCPI:pct(x.reerCPI,z.reerCPI),reerULC:pct(x.reerULC,z.reerULC),ulc:pct(x.ulc,z.ulc),productivity:pct(x.productivity,z.productivity),compensation:pct(x.compensation,z.compensation),goods:pct(x.goods,z.goods),services:pct(x.services,z.services),decomposition:{neer,reerULC:reer,relativeULC:delta(neer,reer),reerCPI:cpi,relativeCPI:delta(neer,cpi),compensation:w,productivity:p,domesticULC:u,identityResidual:ok(w)&&ok(p)&&ok(u)?u-w+p:null},start:x,end:z};
 }
 const defaults={fxIncrease:10,exportPass:70,importPass:80,elasticity:1.2,importShare:30,wageExternal:2,wageInternal:-5,productivity:2,baseCost:80};
 const bounds={fxIncrease:[0,50],exportPass:[0,100],importPass:[0,100],elasticity:[0,5],importShare:[0,100],wageExternal:[-50,50],wageInternal:[-50,50],productivity:[-30,50],baseCost:[1,150]};
 function scenario(params={}){
  const p={...defaults,...params};for(const [k,[a,b]] of Object.entries(bounds))if(!ok(p[k])||p[k]<a||p[k]>b)throw Error('Tarkista laskurin syöte: '+k);
  // Equal foreign-currency price and demand response in both cases; differences in domestic revenues and costs only.
  const e=1+p.fxIncrease/100,foreignPrice=e**(-p.exportPass/100),volume=foreignPrice**(-p.elasticity),base={price:100,volume:100,unitCost:p.baseCost,revenue:100,cost:p.baseCost,surplus:100-p.baseCost,margin:100-p.baseCost};
  const calc=(k,fxFactor,wage)=>{
   const importPrice=fxFactor**(p.importPass/100),domesticPrice=100*foreignPrice*fxFactor,domesticCost=(1+wage/100)/(1+p.productivity/100),unitCost=p.baseCost*((1-p.importShare/100)*domesticCost+p.importShare/100*importPrice),revenue=domesticPrice*volume,cost=unitCost*volume;
   return {k,foreignPrice:100*foreignPrice,domesticPrice,volume:100*volume,importPrice:100*importPrice,unitCost,revenue,cost,surplus:revenue-cost,margin:100*(revenue-cost)/revenue};
  };
  return {parameters:p,base,external:calc('external',e,p.wageExternal),internal:calc('internal',1,p.wageInternal),currencyValueFall:100*(1-1/e)};
 }
 return {D,countries,names,events,regimes,windows,sources,wb,euro,fx,observed,interval,compound,defaults,bounds,scenario};
})();
