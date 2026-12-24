'use strict';
// Phase 71: independent measures of representation, coordination, trust and outcomes.
const ATLAS_EARNINGS_INSTITUTIONS=(()=>{
 const D=ATLAS_EARNINGS_INSTITUTIONS_DATA,C=ATLAS_EARNINGS_CURRENCY,countries=['FI','SE','DK','NO'],names=C.names,ok=Number.isFinite,delta=(a,b)=>ok(a)&&ok(b)?b-a:null;
 const events=[
 [1850,'ALL','Teollistumisen ja palkkatyön laajeneminen','Taustajakso: työn ja pääoman välinen suhde muuttui; ei yhtä pohjoismaista päätöstä.','history'],
 [1898,'DK','Ammattiliittojen keskusjärjestö','Valtakunnallinen järjestäytyminen.','history'],
 [1898,'SE','LO perustettiin','Valtakunnallinen työntekijöiden edustus.','history'],
 [1899,'DK','Syyskuun sopimus','Työnantajien ja työntekijöiden keskinäinen tunnustaminen ja konfliktien sääntely.','history'],
 [1899,'NO','LO perustettiin','Valtakunnallinen järjestäytyminen.','history'],
 [1907,'FI','Suomen Ammattijärjestö perustettiin','Keskusjärjestö loi valtakunnallisen neuvotteluvalmiuden.','sak'],
 [1935,'NO','Työmarkkinoiden perussopimus','Yhteiset menettelyt työmarkkinakiistoihin.','history'],
 [1938,'SE','Saltsjöbadenin sopimus','Työmarkkinaosapuolten neuvottelu- ja konfliktikäytäntöjen vakiinnuttaminen.','history'],
 [1940,'FI','Tammikuun kihlaus','Työnantajat tunnustivat ay-liikkeen neuvotteluosapuoleksi.','sak'],
 [1946,'FI','Työehtosopimusjärjestelmän vakiintuminen','Kollektiivisesta sopimisesta laaja käytännön mekanismi.','ep'],
 [1968,'FI','Tulopoliittinen kokonaisratkaisu','Palkkaratkaisut ja valtion sosiaali- ja talouspolitiikka kytkeytyivät yhteen.','fi'],
 [1970,'FI','Yleissitovuuden periaate 1970-luvulta','Edustavan alan sopimuksen vähimmäisehdot ulottuvat myös järjestäytymättömiin työnantajiin; toteutus ei ole sama kuin jäsenyys.','fi2'],
 [2001,'FI','Yleissitovuuden vahvistamismenettely','Sopimusten edustavuuden vahvistaminen erillisessä menettelyssä.','fi2'],
 [2016,'FI','Kilpailukykysopimus ja keskustason murros','Kolmikantainen sopimus; EK luopui keskustason sopimisesta.','fi'],
 [2017,'FI','Liittokohtainen sopimuskierros','Kierros 2017–2018 ilman edeltävää valtakunnallista kokonaisratkaisua.','fi'],
 [2020,'FI','Metsäteollisuuden ilmoitus paikallisemmasta sopimisesta','Esimerkki toimialakohtaisesta eriytymisestä, ei koko järjestelmän muutos.','fi2'],
 [2025,'FI','Paikallisen sopimisen laajennus','Lakimuutos mahdollisti paikallisen sopimisen aiempaa laajemmin.','reform'],
 [2025,'FI','Sovittelujärjestelmän muutos','Muutokset sovitteluun; osapuolet voivat edelleen keskenään sopia.','mediationReform']
 ];
 const mechanisms=[
 {id:'stability',title:'Vakaus ja luottamus',benefit:'Ennakoitavat pelisäännöt, ristiriitojen ratkaisu, riskien jakaminen.',risk:'Pitkään säilyvät sopimukset saattavat sitoa päätöksiä vanhaan toimintaympäristöön.',test:'Työriitojen kesto ja menetetyt työpäivät; kriisin jälkeinen työllisyyden palautuminen.',counter:'Koordinointi voi nopeuttaa kriisin hoitoa ja vähentää työriitoja.'},
 {id:'representation',title:'Edustus ja osallistuminen',benefit:'Laajat sopimukset voivat turvata myös järjestäytymättömien vähimmäisehdot.',risk:'Vanhat edustusrakenteet eivät välttämättä tavoita uusia työn muotoja tai työmarkkinoiden ulkopuolisia.',test:'Jäsenyys, sopimuskattavuus, koettu vaikutusmahdollisuus ja työmuotojen erot.',counter:'Jäsenyyden lasku ei osoita sopimuskattavuuden tai vaikutusvallan laskua.'},
 {id:'renewal',title:'Uudistuminen ja toimeenpano',benefit:'Yhteinen valmistelu voi vähentää korjauskierroksia ja vastarintaa.',risk:'Pitkittyvä valmistelu siirtää hyötyjen alkamista; nopeus voi toisaalta lisätä korjauskuluja.',test:'Valmistelu-, hyväksyntä- ja toimeenpanoviive erikseen; arvioitujen hyötyjen toteutuminen.',counter:'Nopea päätös ei tarkoita nopeaa tai laadukasta toimeenpanoa.'},
 {id:'mobility',title:'Työn ja pääoman siirtyminen',benefit:'Yhteinen turva ja muutosturva voivat helpottaa uudelleen kouluttautumista ja siirtymistä.',risk:'Eriytyneet pysyvät ja epävarmat työsuhteet voivat vaikeuttaa siirtymiä.',test:'Työstä työhön -siirtymät, pitkäaikaistyöttömyys, osaamisen ja asuinpaikan kohtaanto.',counter:'Asunto-, terveys-, suhdanne- ja toimialarakenteet voivat selittää eron ilman sopimusjärjestelmää.'}
 ];
 function point(k,c,y){if(!['density','coverage'].includes(k)||!countries.includes(c))throw Error('Tuntematon sarja tai maa');const t=D[k][c][String(y)];return {c,y,k,value:t?.[0]??null,flag:t?.[1]??null,observed:ok(t?.[0])};}
 function latest(k,c,asOf=2024){for(let y=Math.min(asOf,2024);y>=1960;y--){const x=point(k,c,y);if(x.observed)return x;}return null;}
 function annual(c,y){const density=point('density',c,y),coverage=point('coverage',c,y),m=C.observed(c,y);return {c,y,density,coverage,gap:delta(density.value,coverage.value),productivity:m.productivity,gdpGrowth:m.gdpGrowth,employment:m.employment,unemployment:m.unemploymentEU,flags:m.flags};}
 function profile(c){const density=latest('density',c),coverage=latest('coverage',c),same=coverage?point('density',c,coverage.y):null,t=D.trust[c],employer=D.employer[c];return {c,density,coverage,sameYearDensity:same,gap:delta(same?.value,coverage?.value),employer:{year:employer[0],value:employer[1]},trust:Object.fromEntries(D.trustColumns.map((k,i)=>[k,t[i]])),bargaining:'Toimialataso + järjestäytynyt hajautus; vahva koordinointi (OECD 2026)'};}
 function interval(c,a,b){if(!Number.isInteger(a)||!Number.isInteger(b)||a<1960||b>2024||a>=b)throw Error('Valitse vuodet 1960–2024, alku ennen loppua.');const x=annual(c,a),z=annual(c,b),m=C.interval(c,a,b);const changes={density:delta(x.density.value,z.density.value),coverage:delta(x.coverage.value,z.coverage.value),productivity:m.productivity,employment:m.employment,unemployment:m.unemploymentEU,gdp:m.gdp};const breaks=[];for(let y=a+1;y<=b;y++){for(const k of ['density','coverage'])if(point(k,c,y).flag==='B')breaks.push({k,y});}return {c,a,b,start:x,end:z,changes,breaks};}
 // Counterfactual of ONE reform. Input values are not estimated from union or trust figures.
 const defaults={benefit:100,cost:150,discount:3,prepA:4,prepB:1,consultA:15,consultB:5,riskA:10,riskB:35,rework:100,extraDelay:3,ramp:3};
 const bounds={benefit:[0,100000],cost:[0,100000],discount:[0,20],prepA:[0,24],prepB:[0,24],consultA:[0,100000],consultB:[0,100000],riskA:[0,100],riskB:[0,100],rework:[0,100000],extraDelay:[0,24],ramp:[1,25]};
 function scenario(params={}){
  const p={...defaults,...params};for(const [k,[a,b]] of Object.entries(bounds))if(!ok(p[k])||p[k]<a||p[k]>b||(['prepA','prepB','extraDelay','ramp'].includes(k)&&!Number.isInteger(p[k])))throw Error('Virheellinen laskentaoletus: '+k);
  // 2026 = t0; preparation cost paid immediately, investment paid when implementation begins,
  // conditional correction cost paid then if rework occurs; benefit starts at actual launch and ramps.
  const path=(prep,consult,risk)=>{
   const q=risk/100;let cumulative=0,pv=0;const rows=[];
   for(let year=2026;year<=2050;year++){
    const t=year-2026,benefitAt=delay=>t<delay?0:p.benefit*Math.min(1,(t-delay+1)/p.ramp);
    const gross=(1-q)*benefitAt(prep)+q*benefitAt(prep+p.extraDelay),preparation=t===0?consult:0,implementation=(t===prep?(1-q)*p.cost:0)+(t===prep+p.extraDelay?q*p.cost:0),correction=t===prep?q*p.rework:0,cost=preparation+implementation+correction,net=gross-cost,present=net/(1+p.discount/100)**t;
    cumulative+=net;pv+=present;rows.push({year,gross,preparation,implementation,correction,cost,net,present,cumulative,pv});
   }
   return {prep,consult,risk,expectedLaunch:2026+prep+q*p.extraDelay,rows,final:rows.at(-1),gross:rows.reduce((s,r)=>s+r.gross,0),cost:rows.reduce((s,r)=>s+r.cost,0)};
  };
  const A=path(p.prepA,p.consultA,p.riskA),B=path(p.prepB,p.consultB,p.riskB);
  const x=path(p.prepB,p.consultB,0).final.pv,z=path(p.prepB,p.consultB,100).final.pv;
  const breakEvenRisk=Math.abs(z-x)>1e-10?100*(A.final.pv-x)/(z-x):null;
  return {parameters:p,A,B,netDifference:A.final.pv-B.final.pv,breakEvenRisk,breakEvenFeasible:ok(breakEvenRisk)&&breakEvenRisk>=0&&breakEvenRisk<=100};
 }
 return {D,C,countries,names,events,mechanisms,point,latest,annual,profile,interval,defaults,bounds,scenario};
})();
