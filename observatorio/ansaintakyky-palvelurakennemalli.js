'use strict';
// Stage 70. Institutional responsibility, observable service network and an illustrative cost model.
const ATLAS_EARNINGS_SERVICE=(()=>{
 const D=ATLAS_EARNINGS_SERVICE_DATA,R=ATLAS_EARNINGS_REGION,countries=['FI','SE','DK','NO'],names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'},ok=Number.isFinite,ratio=(a,b,k=1)=>ok(a)&&ok(b)&&b>0?k*a/b:null,sub=(a,b)=>ok(a)&&ok(b)?a-b:null,pct=(a,b)=>ok(a)&&ok(b)&&b>0?100*(a/b-1):null,sum=a=>a.every(ok)?a.reduce((s,x)=>s+x,0):null;
 const source={
  fi1865:'https://julkaisut.kuntaliitto.fi/2228#page=7',
  fi1950:'https://kaks.fi/wp-content/uploads/2013/03/Jauhiainen_Huovari.pdf#page=16',
  fi2025:'https://www.kuntaliitto.fi/kuntaliitto/tietotuotteet-ja-palvelut/kaupunkien-ja-kuntien-lukumaarat-ja-vaestotiedot/kuntanumerot-ja-kuntapohjaiset-aluejaot',
  fi2026:'https://www.kuntaliitto.fi/kuntaliitto/tietotuotteet-ja-palvelut/kaupunkien-ja-kuntien-lukumaarat-ja-vaestotiedot',
  tasks:'https://www.kuntaliitto.fi/file/5908/download?token=Gv84gTn3#page=7',
  paras:'https://valtioneuvosto.fi/documents/10184/369117/vanhanen-hallitusohjelman-seurantaraportti-14.2.2007.pdf/b890849c-29c5-47f4-929f-f1d999ea4041/vanhanen-hallitusohjelman-seurantaraportti-14.2.2007.pdf.pdf#page=141',
  sote:'https://valtioneuvosto.fi/-/1271139/vuodenvaihteen-muutokset-sosiaali-ja-terveysministerion-hallinnonalalla-2',
  sote2021:'https://julkaisut.valtioneuvosto.fi/server/api/core/bitstreams/6d5ba0ba-8755-4d3b-b3ad-74265bfdb7ff/content#page=9',
  paijat:'https://stat.fi/fi/tilasto/paijat',
  school:'https://stat.fi/fi/julkaisu/cmfqsoz6r1jdy08ulhvf63kc4',
  seHistory:'https://www.oecd.org/en/publications/oecd-territorial-reviews-gotland-sweden_aedfc930-en/full-report/component-9.html',
  se:'https://skr.se/kommunerochregioner.8279.html',
  seDuties:'https://skr.se/kommunerochregioner/sastyrssverige.8287.html',
  dkHistory:'https://www.oecd.org/content/dam/oecd/en/publications/reports/2012/02/reforming-fiscal-federalism-and-local-government_g1g14c82/9789264119970-en.pdf#page=76',
  dkHealth:'https://admin.ism.dk/Media/638545635292256419/Hovedrapport-tilg%C3%A6ngelig-fil.pdf#page=52',
  noHistory:'https://www.regjeringen.no/no/tema/kommuner-og-regioner/kommunestruktur/historisk-informasjon-om-kommune-og-fylkesinndelingen/utviklingen-av-den-norske-kommunestruktu/id751352/',
  noDuties:'https://www.regjeringen.no/no/dokumenter/nou-2024-3/id3027182/?ch=6',
  oecd:'https://www.oecd.org/content/dam/oecd/en/publications/reports/2014/02/oecd-economic-surveys-finland-2014_g1g39433/eco_surveys-fin-2014-en.pdf#page=103'
 };
 const fiCode=y=>'https://stat.fi/fi/luokitukset/kunta/kunta_1_'+y+'0101';
 const counts=[
  [1950,'FI',547,source.fi1950],[1970,'FI',520,fiCode(1970)],[1980,'FI',466,fiCode(1980)],[1990,'FI',460,fiCode(1990)],[2000,'FI',452,fiCode(2000)],[2005,'FI',423,source.fi1950],[2010,'FI',342,fiCode(2010)],[2013,'FI',320,source.fi1950],[2020,'FI',310,fiCode(2020)],[2025,'FI',308,source.fi2025],[2026,'FI',308,source.fi2026],
  [1930,'SE',2532,source.seHistory],[1974,'SE',278,source.oecd],[2025,'SE',290,source.se],
  [2006,'DK',271,source.dkHistory],[2007,'DK',98,source.dkHistory],[2025,'DK',98,source.dkHealth],
  ...[[1838,392],[1930,747],[1957,744],[1967,454],[1974,443],[1978,454],[1994,435],[2014,428],[2020,356],[2024,357],[2025,357]].map(([y,n])=>[y,'NO',n,source.noHistory])
 ].map(([y,c,count,url])=>({y,c,count,url}));
 const tasks=[[1930,40],[1940,56],[1950,59],[1960,86],[1970,114],[1980,176],[1990,265],[2000,399],[2010,506],[2012,535]].map(([y,count])=>({y,count,url:source.tasks}));
 const events=[
  [1865,'FI','Maalaiskuntien hallinto erotetaan seurakunnista; paikallinen vastuu alkaa rakentua.',source.fi1865],
  [1925,'FI','Kuntajaon riippumattomuus seurakuntajaosta.',source.fi1865],
  [1952,'SE','Kuntauudistus: maaseudun kuntia yhdistetään suuremmiksi yksiköiksi.',source.seHistory],
  [1967,'NO','Schei-uudistusten jälkeinen kuntamäärä 454.',source.noHistory],
  [1970,'DK','Laaja kuntarakenneuudistus ja sairaalavastuun alueellistuminen.',source.dkHealth],
  [1974,'SE','Yhdistämiskierrosten jälkeen 278 kuntaa.',source.oecd],
  [2005,'FI','PARAS-hanke käynnistyy; kuntien talous- ja palvelupohjaa pyritään vahvistamaan.',source.paras],
  [2007,'FI','Paras-lainsäädäntö; terveydenhuollon ja siihen liittyvien sosiaalipalvelujen järjestämiselle tavoitellaan noin 20 000 asukkaan väestöpohjaa.',source.paras],
  [2007,'DK','271 kunnasta 98; sairaaloiden järjestämistä koottiin viiteen alueeseen.',source.dkHistory],
  [2020,'NO','Kuntauudistuksen jälkeen 356 kuntaa; vuonna 2024 määrä 357.',source.noHistory],
  [2021,'FI','Hyvinvointialueet perustetaan.',source.sote2021],
  [2023,'FI','Sote ja pelastustoimi siirtyvät 21 hyvinvointialueelle. Helsinki järjestää omat palvelunsa, HUS vastaa erikseen säädetyistä tehtävistä; Ahvenanmaa erillinen.',source.sote]
 ].map(([y,c,event,url])=>({y,c,event,url}));
 const institutions={FI:'308 kuntaa (2025); koulutus ja paikalliset palvelut. 21 hyvinvointialuetta + Helsinki, HUS erikseen; Ahvenanmaa omalla järjestelmällään.',SE:'290 kuntaa; 21 aluetta (Gotlanti hoitaa molempia rooleja). Kunnissa koulutus ja vanhushoiva, alueilla erityisesti terveydenhuolto.',DK:'98 kuntaa, vuonna 2025 viisi aluetta. Kunnat vastaavat mm. paikallisista palveluista, alueet sairaaloista; vuoden 2007 rakenne.',NO:'357 kuntaa. Kunnilla mm. perusopetus, perusterveys- ja hoivapalvelut; erikoissairaanhoito valtion alueellisten terveysorganisaatioiden vastuulla.'};
 const idx=Object.fromEntries(Object.entries(D).filter(([k,t])=>t.ids).map(([k,t])=>[k,Object.fromEntries(t.ids.map(id=>[id,new Map(t.dims[id].map((x,i)=>[x,i]))]))]));
 function cell(k,q){const t=D[k];let i=0;for(const [j,id] of t.ids.entries()){const v=q[id]??(t.dims[id].length===1?t.dims[id][0]:null),n=idx[k][id].get(String(v));if(n===undefined)return {value:null,flag:'ei luokkaa'};i=i*t.size[j]+n;}return {value:t.values[i]??null,flag:t.flags[String(i)]??null};}
 function school(a,y,t='11'){
  const q={timeperiod_y:String(y),alue_23_20230101:a,oppilaittostyyp_6_20180101:t},n=cell('schools',{...q,contentscode:'kjarj-oppilaitoksia'}),p=cell('schools',{...q,contentscode:'Oppyht'});
  return {a,y,t,n:n.value,pupils:p.value,size:ratio(p.value,n.value),flags:[n.flag,p.flag]};
 }
 function schoolChange(y){const v=k=>cell('schoolChanges',{timeperiod_y:String(y),contentscode:k}).value,n=school('SSS',y).n,prev=school('SSS',y-1).n,closed=v('lakk'),merged=v('yhd'),opened=v('kjarj-uusi'),balance=sum([prev,opened,ok(closed)?-closed:null,ok(merged)?-merged:null]);return {y,n,prev,closed,merged,opened,residual:sub(n,balance)};}
 const obsYears=[2005,2010,2015,2020,2021,2022,2023,2024,2025],projYears=[2025,2030,2035,2040,2045],groupKeys=D.observedAge.groups;
 function age(a,y,table='observedAge'){
  const t=D[table],r=t.rows[a+':'+y],s=table==='projectionAge'&&a==='KU507'?t.rows['KU588:'+y]:null,values=Object.fromEntries(groupKeys.map((k,i)=>[k,r?(s?sum([r[i],s[i]]):r[i]):null])),old=sum([values.old1,values.old2,values.old3]);
  return {a,y,...values,old,oldPer100Working:ratio(old,values.working,100),flags:[...new Set([...(r?.at(-1)||[]),...(s?.at(-1)||[])])]};
 }
 function municipal(a,y){const sc=school(a,y),old=age(a,y),pop=R.population(a,y),area=R.cell('population',a,y,'vaerak-maa_pa').value;return {a,y,label:R.areas[a]||a,...sc,age:old,pop,area,schoolsPer1000Children:ratio(sc.n,old.school,1000),areaPerSchool:ratio(area,sc.n),populationPerSchool:ratio(pop,sc.n)};}
 function paired(a,from,to){const x=municipal(a,from),z=municipal(a,to);return {a,label:z.label,from,to,start:x,end:z,schoolChange:pct(z.n,x.n),pupilChange:pct(z.pupils,x.pupils),childChange:pct(z.age.school,x.age.school),olderChange:pct(z.age.old3,x.age.old3),sizeChange:pct(z.size,x.size)};}
 function association(rows,x,y){const data=rows.filter(q=>ok(q[x])&&ok(q[y])),n=data.length;if(n<3)return {n,r:null};const a=data.reduce((s,q)=>s+q[x],0)/n,b=data.reduce((s,q)=>s+q[y],0)/n;let xx=0,yy=0,xy=0;for(const q of data){const u=q[x]-a,v=q[y]-b;xx+=u*u;yy+=v*v;xy+=u*v;}return {n,r:xx>0&&yy>0?xy/Math.sqrt(xx*yy):null};}
 const fiscalFunctions=['TOTAL','GF01','GF0103','GF03','GF0302','GF06','GF07','GF0702','GF0703','GF09','GF0901','GF0902','GF10'],functionNames={TOTAL:'Yhteensä',GF01:'Yleinen julkishallinto',GF0103:'Yleiset hallintopalvelut',GF03:'Järjestys ja turvallisuus',GF0302:'Palo- ja pelastustoimi',GF06:'Asuminen ja yhdyskunnat',GF07:'Terveydenhuolto',GF0702:'Avohoito',GF0703:'Sairaalapalvelut',GF09:'Koulutus',GF0901:'Esiaste ja alempi perusaste',GF0902:'Ylempi perusaste ja keskiaste',GF10:'Sosiaaliturva'};
 const sectors=['S13','S1311','S1313','S13131','S13132','S1314'],sectorNames={S13:'Julkisyhteisöt',S1311:'Valtionhallinto',S1313:'Paikallishallinto',S13131:'Paikallishallinto ilman hyvinvointialuehallintoa',S13132:'Hyvinvointialuehallinto',S1314:'Sosiaaliturvarahastot'};
 function euroFiscal(c,y,f,sector='S1313'){const q={geo:c,time:String(y),cofog99:f,sector},m=cell('fiscal',{...q,unit:'MIO_EUR'}),p=cell('fiscal',{...q,unit:'PC_GDP'});return {c,y,f,sector,million:m.value,gdp:p.value,flags:[m.flag,p.flag]};}
 function finFiscal(y,f,sector){const key=f==='TOTAL'?'SSS':f.replace('GF','G'),q={timeperiod_y:String(y),julkisyht_teht_3_20010101:key,sektoriluokitus_7_20230101:sector},m=cell('finFiscal',{...q,contentscode:'jmete-cp'}),g=cell('finFiscal',{...q,contentscode:'jmete-bkt_suhde'}),p=cell('finFiscal',{...q,contentscode:'percapita'});
  // S13132 did not carry service responsibility before 2023; do not imply absence of health services.
  return {y,f,sector,million:m.value,gdp:g.value,perCapita:p.value,flags:[m.flag,g.flag,p.flag]};
 }
 function providers(y,s){const q={timeperiod_y:String(y),paik_hallinto_1_20230101:s},v=k=>cell('providers',{...q,taloustoimi_1_20180101:k}),fields={revenue:'OTR',expenditure:'OTE',balance:'B9',compensation:'D1K',inputs:'P2K',investment:'P51K',stateTransfers:'D73RS1311',localTransfers:'D73RS1313',directTaxes:'D5R'},d=cell('debt',q);
  return {y,s,...Object.fromEntries(Object.entries(fields).map(([k,x])=>[k,v(x).value])),debt:d.value,flags:[...Object.values(fields).map(k=>v(k).flag),d.flag].filter(Boolean)};
 }
 function nordic(c,y){const n=counts.find(x=>x.c===c&&x.y===2025)?.count,pop=cell('population',{geo:c,time:'2025'}).value;return {c,y,count2025:n,popJan2025:pop,meanMunicipality2025:ratio(pop,n),institutions:institutions[c],fiscal:fiscalFunctions.map(f=>({f,local:euroFiscal(c,y,f),all:euroFiscal(c,y,f,'S13')}))};}
 // Projection snapshots: 2025 observed, 2030–2045 official 2024 projection, 2050 explicit linear extrapolation.
 function forecast(a,y){if(!Number.isInteger(y)||y<2025||y>2050)throw Error('Vuosi 2025–2050.');
  const at=t=>t===2025?age(a,2025):age(a,t,'projectionAge');
  let u,v,t;if(y>=2045){u=at(2040);v=at(2045);t=(y-2040)/5;}else{const lo=2025+Math.floor((y-2025)/5)*5;u=at(lo);v=at(lo+5);t=(y-lo)/5;}
  const values=Object.fromEntries(groupKeys.map(k=>[k,t===0?u[k]:t===1?v[k]:ok(u[k])&&ok(v[k])?Math.max(0,u[k]+t*(v[k]-u[k])):null]));
  return {a,y,...values,old:sum([values.old1,values.old2,values.old3]),kind:y===2025?'havainto':y>2045?'lineaarinen jatko (oletus)':projYears.includes(y)?'2024 väestöennuste':'lineaarinen väliarvo'};
 }
 const defaults={fixed:450000,variable:7000,adminShare:10,adminSaving:30,responsiveness:80,travel:500,transition:200000,weight75:2,weight85:4};
 const bounds={fixed:[0,10000000],variable:[0,100000],adminShare:[0,100],adminSaving:[0,100],responsiveness:[0,100],travel:[0,20000],transition:[0,10000000],weight75:[0,20],weight85:[0,20]};
 function scenario(a,params={}){
  const p={...defaults,...params};for(const [k,[lo,hi]] of Object.entries(bounds))if(!ok(p[k])||p[k]<lo||p[k]>hi)throw Error('Tarkista laskurin syöte: '+k);
  const base=school(a,2025),b=forecast(a,2025),ageNeed=x=>sum([x.old1,ok(x.old2)?p.weight75*x.old2:null,ok(x.old3)?p.weight85*x.old3:null]),need0=ageNeed(b),rows=[];
  const schoolAvailable=ok(base.n)&&base.n>0&&ok(base.pupils)&&base.pupils>0&&ok(b.school)&&b.school>0;
  let previous=base.n,cumulativeShared=0,cumulativeAdaptive=0;
  for(let y=2025;y<=2050;y++){const f=forecast(a,y),need=ratio(ageNeed(f),need0,100);let schoolRow=null;
   if(schoolAvailable&&ok(f.school)){const pupil=base.pupils*f.school/b.school,sites=Math.max(pupil>0?1:0,Math.round(base.n*(1+(pupil/base.pupils-1)*p.responsiveness/100))),savedAdmin=p.fixed*p.adminShare/100*p.adminSaving/100,affected=pupil*Math.max(0,base.n-sites)/base.n,travel=affected*p.travel,transition=y===2025?0:Math.abs(previous-sites)*p.transition,unchanged=base.n*p.fixed+pupil*p.variable,shared=base.n*(p.fixed-savedAdmin)+pupil*p.variable,adaptive=sites*(p.fixed-savedAdmin)+pupil*p.variable+travel+transition;
    if(y>2025){cumulativeShared+=unchanged-shared;cumulativeAdaptive+=unchanged-adaptive;}schoolRow={pupil,sites,unchanged,shared,adaptive,affected,travel,transition,sharedDifference:unchanged-shared,adaptiveDifference:unchanged-adaptive,cumulativeShared,cumulativeAdaptive,unchangedSize:ratio(pupil,base.n),adaptiveSize:ratio(pupil,sites)};previous=sites;
   }
   rows.push({y,forecast:f,need,oldPer100Working:ratio(f.old,f.working,100),school:schoolRow});
  }
  return {a,parameters:p,schoolAvailable,rows,base:rows[0],final:rows.at(-1),projectionNote:'2030–2045 ennuste, 2050 lineaarinen jatko; kustannukset oletuksia vuoden 2025 euroissa.'};
 }
 return {D,R,countries,names,source,counts,tasks,events,institutions,fiscalFunctions,functionNames,sectors,sectorNames,obsYears,projYears,cell,school,schoolChange,age,municipal,paired,association,euroFiscal,finFiscal,providers,nordic,forecast,scenario,defaults,bounds};
})();
