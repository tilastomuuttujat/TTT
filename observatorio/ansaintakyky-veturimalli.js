'use strict';
// Vaihe 61: kansantalouden lisäarvonlisän toimialakohdennus, ei investointisuositus.
const ATLAS_EARNINGS_DRIVERS=(()=>{
 const A=ATLAS_EARNINGS_A64,T=ATLAS_EARNINGS_PRODUCTIVITY,R=ATLAS_EARNINGS_REFORM,X=ATLAS_EARNINGS_EXPORT_DATA,D=ATLAS_EARNINGS_DRIVERS_DATA;
 const groups=[
  {id:'primary',name:'Maa-, metsä- ja kalatalous',a10:'A',codes:['A01','A02','A03'],skills:'Metsä-, maatalous- ja biotalousosaaminen',foreign:35},
  {id:'energy',name:'Energia, kaivokset ja ympäristö',codes:['B','D35','E36','E37-E39'],skills:'Sähköverkot, energia, prosessi- ja ympäristötekniikka',foreign:30},
  {id:'forest',name:'Puu, paperi ja painaminen',codes:['C16','C17','C18'],skills:'Puurakentamisen tuotteet, materiaalit ja prosessit',foreign:70},
  {id:'pharma',name:'Lääketeollisuus',codes:['C21'],skills:'Biolääketiede, laadunohjaus ja sääntelyosaaminen',foreign:75},
  {id:'process',name:'Elintarvike-, kemian- ja muu prosessiteollisuus',codes:['C10-C12','C13-C15','C19','C20','C22','C23','C24'],skills:'Kemia, elintarviketeknologia ja metallurgia',foreign:55},
  {id:'technology',name:'Elektroniikka ja sähkölaitteet',codes:['C26','C27'],skills:'Mikroelektroniikka, sähkötekniikka ja automaatio',foreign:75},
  {id:'machines',name:'Koneet, kulkuneuvot ja metallituotteet',codes:['C25','C28','C29','C30','C31_C32','C33'],skills:'Konetekniikka, robotiikka, tuotanto ja huolto',foreign:65},
  {id:'construction',name:'Rakentaminen',a10:'F',codes:['F'],skills:'Rakennustekniikka, korjaaminen ja energiatehokkuus',foreign:5},
  {id:'trade',name:'Kauppa, liikenne ja majoitus',a10:'G-I',codes:A.sectors.filter(s=>/^[GHI]/.test(s)),skills:'Logistiikka, kauppa ja matkailupalvelut',foreign:15},
  {id:'digital',name:'Ohjelmistot, tieto- ja telepalvelut',codes:['J61','J62_J63'],skills:'Ohjelmistot, tekoäly, kyberturva ja tietoverkot',foreign:50},
  {id:'media',name:'Kustannus- ja audiovisuaaliset palvelut',codes:['J58','J59_J60'],skills:'Sisältö, pelit ja digitaalinen jakelu',foreign:40},
  {id:'finance',name:'Rahoitus ja vakuutus',a10:'K',codes:['K64','K65','K66'],skills:'Rahoitus, riskit, data ja vakuutusosaaminen',foreign:15},
  {id:'property',name:'Kiinteistöala',a10:'L',codes:['L68'],skills:'Tilojen käyttöaste, kiinteistötekniikka',foreign:0},
  {id:'knowledge',name:'Ammatilliset ja tieteelliset palvelut',codes:A.sectors.filter(s=>s.startsWith('M')),skills:'Tutkimus, suunnittelu, konsultointi ja kaupallistaminen',foreign:35},
  {id:'support',name:'Hallinto- ja tukipalvelut',codes:A.sectors.filter(s=>s.startsWith('N')),skills:'Palveluohjaus, automaatio ja työprosessit',foreign:10},
  {id:'public',name:'Hallinto, koulutus, terveys ja hoiva',a10:'O-Q',codes:['O84','P85','Q86','Q87_Q88'],skills:'Opetus, hoiva, terveys ja palvelujen organisointi',foreign:0},
  {id:'other',name:'Kulttuuri, järjestöt ja muut palvelut',a10:'R-U',codes:A.sectors.filter(s=>/^[RSTU]/.test(s)),skills:'Kulttuuri, hyvinvointi ja yhteisölliset palvelut',foreign:10}
 ];
 const ids=groups.flatMap(g=>g.codes);if(ids.length!==A.sectors.length||new Set(ids).size!==ids.length||A.sectors.some(s=>!ids.includes(s)))throw Error('Toimialajoukko ei kata A64:ää täsmälleen kerran');
 const valid=Number.isFinite,sum=(a)=>a.every(valid)?a.reduce((s,v)=>s+v,0):null,ratio=(a,b)=>valid(a)&&valid(b)&&b>0?a/b:null;
 const by=id=>groups.find(g=>g.id===id);
 const portfolios={export:['energy','forest','pharma','process','technology','machines','digital','media','knowledge'],broad:groups.filter(g=>!['property','public'].includes(g.id)).map(g=>g.id),all:groups.map(g=>g.id)};
 const portfolioNames={export:'Vientiin suuntautuvat veturit (oma rajaus)',broad:'Monipuolinen tuotantopohja (ilman L ja O–Q)',all:'Kaikki toimialat'};
 function obs(g,c,y){
  if(g.a10){const r=T.get(c,y,g.a10);return {nac:r.nac,eur:r.eur,hours:r.hours,pyp:r.pyp,volume:r.volume,flags:Object.entries(r.flags).map(([k,v])=>g.a10+' '+k+':'+v)}}
  const x=g.codes.map(s=>A.get(c,y,s));return {nac:sum(x.map(r=>r.nac)),eur:sum(x.map(r=>r.eur)),hours:sum(x.map(r=>r.hours)),pyp:sum(x.map(r=>r.pyp)),volume:null,flags:x.flatMap((r,i)=>Object.entries(r.flags).map(([k,v])=>g.codes[i]+' '+k+':'+v))};
 }
 function investment(g){
  const codes=g.a10?[g.a10]:g.codes,records=codes.map(c=>D.values[c]??[null,null]),amount=sum(records.map(r=>r[0])),v=obs(g,'FI',D.year).eur;
  return {year:D.year,amount:valid(amount)?amount/1000:null,rate:ratio(amount,v)===null?null:amount/v*100,flags:records.flatMap((r,i)=>r[1]?[codes[i]+': '+r[1]]:[]),codes};
 }
 function snapshot(){
  return groups.map(g=>{const r=obs(g,'FI',2025);return {id:g.id,name:g.name,codes:g.codes,skills:g.skills,gva:valid(r.eur)?r.eur/1000:null,hours:valid(r.hours)?r.hours/1000:null,productivity:ratio(r.eur,r.hours)===null?null:r.eur/r.hours*1000,investment:investment(g),flags:r.flags}});
 }
 function growth(g,c,start,end){
  const a=obs(g,c,start),b=obs(g,c,end);
  if(g.a10){const v=ratio(b.volume,a.volume);return {factor:v,missing:v===null?['volyymi-indeksi']:[],flags:[...a.flags,...b.flags]}}
  let factor=1,missing=[],flags=[...a.flags];
  for(let y=start+1;y<=end;y++){const p=obs(g,c,y-1),q=obs(g,c,y),r=ratio(q.pyp,p.nac);if(!valid(r)||r<=0)missing.push(y);else factor*=r;flags.push(...q.flags)}
  return {factor:missing.length?null:factor,missing,flags:[...new Set(flags)]};
 }
 function evidence(peer,start=2008){
  if(!R.peers.includes(peer)||![2008,2010,2015].includes(start))throw Error('Virheellinen vertailu');
  const end=A.latest(peer,start),rows=snapshot().map(s=>{
   const g=by(s.id),f=growth(g,'FI',start,end),p=growth(g,peer,start,end),common=obs(g,'FI',end),compare=valid(f.factor)&&valid(p.factor)&&f.factor>0;
   const gap=compare?(p.factor-f.factor)*100:null,benchmark=compare&&valid(common.eur)?common.eur/1000*(p.factor/f.factor-1):null;
   return {...s,commonYear:end,fiGrowth:valid(f.factor)?(f.factor-1)*100:null,peerGrowth:valid(p.factor)?(p.factor-1)*100:null,gap,benchmark,fiMissing:f.missing,peerMissing:p.missing,historicalFlags:[...new Set([...f.flags,...p.flags])]};
  });
  return {peer,start,end,rows,comparable:rows.filter(r=>valid(r.benchmark)).length,coverage:rows.filter(r=>valid(r.benchmark)).reduce((s,r)=>s+r.gva,0)/rows.reduce((s,r)=>s+r.gva,0)*100};
 }
 function weights(peer,start,portfolio='export',method='size'){
  if(!Object.hasOwn(portfolios,portfolio)||!['size','gap','equal'].includes(method))throw Error('Virheellinen painotus');
  const rows=evidence(peer,start).rows,allowed=portfolios[portfolio];
  const w=Object.fromEntries(rows.map(r=>[r.id,allowed.includes(r.id)?method==='equal'?1:method==='gap'?Math.max(0,r.benchmark??0):r.gva:0]));
  const total=Object.values(w).reduce((a,b)=>a+b,0);if(total<=0)throw Error('Valitussa joukossa ei ole positiivista vertailuvajetta. Käytä muuta painotusta.');
  return Object.fromEntries(Object.entries(w).map(([k,v])=>[k,v/total*100]));
 }
 const defaultForeign=Object.fromEntries(groups.map(g=>[g.id,g.foreign]));
 const exportEvidence=X.sectorLevels;
 function calculate(peer,start,scenario,inputWeights,foreign=defaultForeign,capitalScale=100,macroParams=null){
  if((!Object.hasOwn(R.presets,scenario)&&!(scenario==='custom'&&macroParams))||!valid(capitalScale)||capitalScale<0||capitalScale>300)throw Error('Virheellinen skenaario');
  const e=evidence(peer,start),macro=R.calculate(peer,scenario==='custom'?macroParams:R.presets[scenario],start),m=macro.last;
  const w=groups.map(g=>inputWeights[g.id]),fo=groups.map(g=>foreign[g.id]);
  if([...w,...fo].some(v=>!valid(v)||v<0||v>100)||sum(w)<=0)throw Error('Painot ja ulkomaisen kysynnän osuudet 0–100; ainakin yksi paino positiivinen.');
  const rawGva=sum(e.rows.map(s=>s.gva)),rawHours=sum(e.rows.map(s=>s.hours));
  if(!valid(rawGva)||!valid(rawHours)||rawGva<=0||rawHours<=0)throw Error('Toimialojen lähtöaineisto puuttuu.');
  const ww=sum(w);
  const sector=e.rows.map((s,i)=>{
   const share=w[i]/ww,baseGva=m.baseGva*s.gva/rawGva,baseHours=m.baseHours*s.hours/rawHours,baseProductivity=baseGva/baseHours*1000,extraGva=m.extraGva*share;
   return {...s,observedGva:s.gva,observedHours:s.hours,observedProductivity:s.productivity,weight:w[i],share,foreignShare:fo[i],baseGva,baseHours,baseProductivity,extraGva,fullHours:extraGva/baseProductivity*1000};
  });
  const required=sum(sector.map(s=>s.fullHours)),available=Math.max(0,m.extraHours),allocated=Math.min(available,required),hoursShare=required>0?allocated/required:0;
  const rows=sector.map(s=>{
   const extraHours=s.fullHours*hoursShare,gva=s.baseGva+s.extraGva,hours=s.baseHours+extraHours,productivity=gva/hours*1000,labourGva=extraHours*s.baseProductivity/1000,productivityGva=s.extraGva-labourGva;
   const extraInvestment=valid(s.investment.rate)?s.extraGva*s.investment.rate/100*capitalScale/100:s.extraGva===0?0:null;
   return {...s,extraHours,extraEmployment:extraHours*1e6/R.base.annualHours,gva,hours,productivity,productivityLift:(productivity/s.baseProductivity-1)*100,outputLift:s.extraGva/s.baseGva*100,labourGva,productivityGva,extraInvestment,foreignGva:s.extraGva*s.foreignShare/100,domesticGva:s.extraGva*(1-s.foreignShare/100)};
  });
  const totals={baseGva:m.baseGva,baseHours:m.baseHours,extraGva:sum(rows.map(r=>r.extraGva)),extraHours:sum(rows.map(r=>r.extraHours)),extraEmployment:sum(rows.map(r=>r.extraEmployment)),fullHours:required,fullEmployment:required*1e6/R.base.annualHours,unusedHours:available-allocated,labourGva:sum(rows.map(r=>r.labourGva)),productivityGva:sum(rows.map(r=>r.productivityGva)),extraInvestment:sum(rows.map(r=>r.extraInvestment)),foreignGva:sum(rows.map(r=>r.foreignGva)),domesticGva:sum(rows.map(r=>r.domesticGva)),rawGva,rawHours,gvaScale:R.base.gva/rawGva,hourScale:R.base.hours/rawHours};
  // Vuosittaiset tavoitepolut samoilla portfolio-osuuksilla, oma tuntibudjetti joka vuosi.
  const path=macro.rows.filter(x=>x.year>=2027).map(x=>{
   const h=x.baseHours,mG=x.baseGva,need=rows.map(s=>x.extraGva*s.share/(mG*s.observedGva/rawGva/(h*s.observedHours/rawHours)*1000)*1000),full=sum(need),used=Math.min(Math.max(0,x.extraHours),full);
   return {year:x.year,extraGva:x.extraGva,extraHours:used,extraEmployment:used*1e6/R.base.annualHours,extraInvestment:sum(rows.map(s=>valid(s.investment.rate)?x.extraGva*s.share*s.investment.rate/100*capitalScale/100:s.share===0?0:null)),foreignGva:sum(rows.map(s=>x.extraGva*s.share*s.foreignShare/100)),rows:rows.map((s,i)=>({id:s.id,extraGva:x.extraGva*s.share,extraHours:full>0?used*need[i]/full:0}))};
  });
  return {peer,start,scenario,capitalScale,evidence:e,macroTarget:{extraGva:m.extraGva,extraHours:m.extraHours,extraEmployment:m.extraEmployment,year:m.year,parameters:macro.parameters},rows,totals,path};
 }
 return {D,groups,portfolios,portfolioNames,defaultForeign,exportEvidence,evidence,weights,calculate,snapshot,names:R.names,presetNames:R.presetNames,peers:R.peers};
})();
