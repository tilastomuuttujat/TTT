'use strict';
const ATLAS_EARNINGS_RESPONSIBILITY=(()=>{
 const D=ATLAS_EARNINGS_RESPONSIBILITY_DATA,S=ATLAS_EARNINGS_RESPONSIBILITY_STATS,Service=ATLAS_EARNINGS_SERVICE,Income=ATLAS_EARNINGS_INCOME;
 const countries=Service.countries,names=Service.names,actors={state:'Valtio',municipality:'Kunnat',county:'Hyvinvointialueet',insurance:'Sosiaalivakuutus',business:'Yritykset',ngo:'Järjestöt',household:'Kotitaloudet'},publicActors=['state','municipality','county','insurance'];
 const themes={care:'Hoiva ja palvelut',income:'Toimeentulo ja työ',assets:'Omistus ja asutus'},types={responsibility:'Järjestämisvastuu',finance:'Rahoitus',work:'Työnjako',asset:'Omistus'},healthCodes={TOT_HF:'Kaikki rahoitusjärjestelmät',HF1:'Julkiset ja pakolliset järjestelmät',HF11:'Julkiset järjestelmät',HF12_13:'Pakollinen vakuutus ja säästöt',HF2:'Vapaaehtoiset järjestelmät yhteensä',HF21:'Vapaaehtoinen vakuutus',HF22:'Kotitalouksia palvelevat yhteisöt',HF23:'Yritysten rahoitusjärjestelmät',HF3:'Kotitalouksien suorat maksut',HF4:'Ulkomaat',HF_UNK:'Tuntematon'};
 const ok=Number.isFinite,sum=a=>a.every(ok)?a.reduce((x,v)=>x+v,0):null,diff=(a,b)=>ok(a)&&ok(b)?a-b:null,pct=(a,b)=>ok(a)&&ok(b)&&b>0?100*a/b:null;
 function cell(key,coords){const d=S[key];let n=0;for(let i=0;i<d.id.length;i++){let k=d.id[i],ix=d.dimensions[k].index,v=String(coords[k]??Object.keys(ix)[0]),pos=Array.isArray(ix)?ix.indexOf(v):ix[v];if(pos===undefined||pos<0)return {value:null,flag:null};n=n*d.size[i]+pos;}const x=d.value[n];return {value:ok(x)?x:null,flag:d.status?.[n]??null};}
 function health(c,y){const read=(key,k)=>cell(key,{geo:c,time:y,icha11_hf:k}),items=Object.fromEntries(Object.keys(healthCodes).map(k=>[k,{share:read('healthShare',k),million:read('healthEuro',k),gdp:read('healthGDP',k)}])),groups=['HF1','HF2','HF3'],residual=diff(items.TOT_HF.share.value,sum(groups.map(k=>items[k].share.value)));return {c,y,items,residual};}
 const sectorCodes={S11:'Rahoitusalan ulkopuoliset yritykset',S12:'Rahoituslaitokset',S13:'Julkisyhteisöt',S14_S15:'Kotitaloudet ja niitä palvelevat yhteisöt',S1:'Kotimaan talous',S2:'Ulkomaat'};
 function balances(c,y){
  const read=(s,k,dir='RECV')=>cell('sector',{sector:s,na_item:k,direct:dir,geo:c,time:y}),gdp=Income.cell('B1GQ',c,y);
  let rows=Object.entries(sectorCodes).map(([s,name])=>{let b=read(s,'B9'),saving=read(s,'B8G');return {s,name,balance:b.value,balanceFlag:b.flag,balanceGDP:pct(b.value,gdp),saving:saving.value,savingFlag:saving.flag};});let get=s=>rows.find(r=>r.s===s).balance;
  return {c,y,gdp,rows,domesticResidual:diff(get('S1'),sum(['S11','S12','S13','S14_S15'].map(get))),worldResidual:sum([get('S1'),get('S2')])};
 }
 function redistribution(c,y){let v=k=>Income.cell(k,c,y),gdp=v('B1GQ'),hh='S14_S15',a=v('B5G_'+hh),b=v('B6G_'+hh),z=v('B7G_'+hh),g=v('B6G_S13'),gz=v('B7G_S13'),d63=cell('sector',{geo:c,time:y,sector:'S13',na_item:'D63',direct:'PAID'});return {c,y,gdp,primary:a,disposable:b,adjusted:z,cashNet:diff(b,a),inKind:diff(z,b),govInKind:diff(g,gz),inKindGDP:pct(diff(z,b),gdp),d63:d63.value,d63Flag:d63.flag,identity:diff(diff(z,b),diff(g,gz)),sourceDate:Income.D.extracted};}
 const householdYears=['2009','2012','2016','2017','2018','2019','2020','2022'];
 function household(y){const v=k=>cell('household',{Tiedot:k,Vuosi:y}).value,output=v('KTTESNA'),volunteer=v('VAPESNA'),gdp=v('B1GMH'),extended=v('KTVAESNABKT');return {y:Number(y),gdp,output,volunteer,combined:v('KTVAESNA'),sna:v('KTTSNA'),grossValue:v('KTTBRA'),extended,share:v('KTVAESNA_BKT'),wage:v('HP'),households:v('HHN'),rounding:diff(extended,sum([gdp,output,volunteer])),breakNote:Number(y)===2022?'Aineisto- ja täsmäytysmuutokset; ei vertailukelpoinen reaalinen vähenemä.':''};}
 function finnish(y,f='GF07'){return {y,f,rows:Service.sectors.map(s=>({...Service.finFiscal(y,f,s),name:Service.sectorNames[s]})),providers:['sotepeja','mupaja'].map(s=>({s,...Service.providers(y,s)}))};}
 const defaults={source:'county',cut:100,addState:5,addMunicipality:20,addCounty:0,addInsurance:15,addBusiness:5,addNgo:10,addHousehold:25,householdHours:1,ngoHours:.5,hourValue:20,from:'household',to:'county',payment:15,quality:-10};
 const addKeys={state:'addState',municipality:'addMunicipality',county:'addCounty',insurance:'addInsurance',business:'addBusiness',ngo:'addNgo',household:'addHousehold'};
 function range(p,k,min,max,int=false){const x=p[k];if(!ok(x)||x<min||x>max||int&&!Number.isInteger(x))throw Error('Virheellinen oletus: '+k);}
 function incidence(p={}){
  const o={...defaults,...p};for(let k of ['source','from','to'])if(!Object.hasOwn(actors,o[k]))throw Error('Tuntematon toimija');for(let k of ['cut','payment',...Object.values(addKeys)])range(o,k,0,100000);for(let k of ['householdHours','ngoHours','hourValue'])range(o,k,0,1000);range(o,'quality',-100000,100000);if(o.from===o.to&&o.payment!==0)throw Error('Valitse rahasiirrolle eri maksaja ja saaja.');
  const rows=Object.entries(actors).map(([a,label])=>{let saved=a===o.source?o.cut:0,added=o[addKeys[a]],paid=a===o.from?o.payment:0,received=a===o.to?o.payment:0,time=(a==='household'?o.householdHours:a==='ngo'?o.ngoHours:0)*o.hourValue;return {a,label,saved,added,paid,received,time,cash:saved-added-paid+received,resource:saved-added-time};});
  const total=k=>rows.reduce((s,r)=>s+r[k],0),cash=total('cash'),publicNet=rows.filter(r=>publicActors.includes(r.a)).reduce((s,r)=>s+r.cash,0),resources=total('resource'),social=resources+o.quality;
  return {assumptions:o,rows,cash,publicNet,resources,social,transferResidual:total('received')-total('paid'),totalAdded:total('added'),time:total('time'),quality:o.quality};
 }
 const debtDefaults={cost:1000,start:2026,share:60,interest:2,repay:2036,discount:3};
 function financing(p={}){
  const o={...debtDefaults,...p};range(o,'cost',0,100000);range(o,'start',2026,2050,true);range(o,'share',0,100);range(o,'interest',0,20);range(o,'repay',o.start,2050,true);range(o,'discount',0,20);let stock=0,rows=[],pvNow=0,pvDebt=0,interestSum=0,principalSum=0;const borrowing=o.cost*o.share/100,n=2051-o.repay;
  for(let y=2026;y<=2050;y++){const draw=y===o.start?borrowing:0;stock+=draw;const interest=stock*o.interest/100,principal=y>=o.repay?Math.min(stock,borrowing/n):0;stock-=principal;const upfront=y===o.start?o.cost-borrowing:0,now=y===o.start?o.cost:0,payment=upfront+interest+principal,df=(1+o.discount/100)**(-(y-2026)),pop=Service.forecast('SSS',y),working=pop.working,payerCost=ok(working)&&working>0?payment*1e6/working:null;
   pvNow+=now*df;pvDebt+=payment*df;interestSum+=interest;principalSum+=principal;rows.push({y,draw,interest,principal,upfront,payment,now,stock,working,payerCost,popKind:pop.kind,pvNow,pvDebt});}
  return {assumptions:o,borrowing,rows,pvNow,pvDebt,interestSum,principalSum,finalDebt:stock,after2035:rows.filter(r=>r.y>=2036).reduce((s,r)=>s+r.payment,0)};
 }
 return {D,S,Service,Income,countries,names,actors,publicActors,themes,types,healthCodes,sectorCodes,householdYears,cell,health,balances,redistribution,household,finnish,defaults,incidence,debtDefaults,financing};
})();
