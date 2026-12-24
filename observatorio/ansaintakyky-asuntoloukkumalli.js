'use strict';
// Stage 68: observed transaction levels, migration and jobs; hypothetical liquidity constraint.
const ATLAS_EARNINGS_HOUSING=(()=>{
 const D=ATLAS_EARNINGS_HOUSING_DATA,R=ATLAS_EARNINGS_REGION,ok=Number.isFinite,ratio=(a,b,k=1)=>ok(a)&&ok(b)&&b>0?k*a/b:null,sub=(a,b)=>ok(a)&&ok(b)?a-b:null,sum=a=>a.every(ok)?a.reduce((s,x)=>s+x,0):null;
 const years=Array.from({length:36},(_,i)=>1990+i),countries=['FI','SE','DK','NO'],ages=Array.from({length:9},(_,i)=>`${20+5*i}-${24+5*i}`);
 const idx=Object.fromEntries(Object.entries(D).map(([k,t])=>[k,Object.fromEntries(t.ids.map(id=>[id,new Map(t.dims[id].map((x,i)=>[x,i]))]))]));
 function cell(table,selectors){
  const t=D[table];let i=0;
  for(const [j,id] of t.ids.entries()){const v=selectors[id]??(t.dims[id].length===1?t.dims[id][0]:null),n=idx[table][id].get(String(v));if(n===undefined)return {value:null,flag:'ei luokkaa'};i=i*t.size[j]+n;}
  return {value:t.values[i]??null,flag:t.flags[String(i)]??null};
 }
 const val=(...a)=>cell(...a).value;
 const mk=(table,a,y,c,extra={})=>cell(table,{[D[table].ids.find(x=>x.startsWith('alue_'))]:a,timeperiod_y:String(y),contentscode:c,...extra});
 function municipal(a,y){
  const pop=R.population(a,y),prev=R.population(a,y-1),jobs=R.cell('jobs',a,y).value,employed=R.cell('employed',a,y).value,price=R.cell('prices',a,y,'keskihinta_aritm_nw'),sales=R.cell('prices',a,y,y<2020?'lkm_julk19':'lkm_julk20');
  const g=c=>mk('gross',a,y,'muutl-vm43_'+c).value,inflow=g('tulo'),outflow=g('lahto'),net=g('netto');
  const byAge=c=>sum(ages.map(age=>mk('age',a,y,'muutl-vm43_'+c,{ikaryhma_10_20180101:age}).value)),ageIn=byAge('tulo'),ageOut=byAge('lahto');
  const tenure=c=>mk('tenure',a,y,'asku-Lkm',{hallintaperuste_14_20120101:c}).value,total=tenure('SSS'),owner=tenure('1-2'),rent=tenure('3-5');
  return {a,label:R.areas[a],y,pop,prev,jobs,employed,jobSelf:ratio(jobs,employed,100),price:price.value,sales:sales.value,priceFlag:price.flag,salesFlag:sales.flag,inflow,outflow,net,netRate:ratio(net,prev,1000),outRate:ratio(outflow,prev,1000),inRate:ratio(inflow,prev,1000),ageIn,ageOut,ageNet:sub(ageIn,ageOut),total,owner,rent,ownerShare:ratio(owner,total,100),rentShare:ratio(rent,total,100),salesPer1000Households:ratio(sales.value,total,1000)};
 }
 function index(a,y){const n=mk('index',a,y,'ind15'),r=mk('index',a,y,'rind15');return {a,y,nominal:n.value,real:r.value,flags:[n.flag,r.flag]};}
 function debt(a,y){const c=k=>mk('debt',a,y,k);return {a,y,count:c('velkas_lkm').value,share:c('velall_pros').value,median:c('des50').value,mean:c('velat_mean').value,flags:['velkas_lkm','velall_pros','des50','velat_mean'].map(k=>c(k).flag)};}
 function nordic(c,y){const v=tenure=>cell('nordicTenure',{geo:c,time:String(y),tenure}),p=cell('nordicPrice',{geo:c,time:String(y),unit:'I15_A_AVG'});return {c,y,index:p.value,owner:v('OWN').value,mortgage:v('OWN_L').value,noMortgage:v('OWN_NL').value,rent:v('RENT').value,flags:[p.flag,...['OWN','OWN_L','OWN_NL','RENT'].map(k=>v(k).flag)]};}
 function pearson(rows,x,y){const data=rows.filter(r=>ok(r[x])&&ok(r[y])),n=data.length;if(n<3)return {n,r:null};const mx=data.reduce((s,v)=>s+v[x],0)/n,my=data.reduce((s,v)=>s+v[y],0)/n;let xx=0,yy=0,xy=0;for(const v of data){const a=v[x]-mx,b=v[y]-my;xx+=a*a;yy+=b*b;xy+=a*b;}return {n,r:xx>0&&yy>0?xy/Math.sqrt(xx*yy):null};}
 function associations(rows){return ['netRate','outRate','inRate','jobSelf','salesPer1000Households'].map(k=>({metric:k,...pearson(rows,'price',k)}));}
 const defaults={area:70,loan:40000,savings:10000,sellCost:3,buyCost:2,borrowShare:80,moveCost:2000};
 const bounds={area:[10,300],loan:[0,2000000],savings:[0,2000000],sellCost:[0,20],buyCost:[0,20],borrowShare:[0,100],moveCost:[0,50000]};
 function scenario(origin,destination,params={}){
  const p={...defaults,...params};for(const [k,[a,b]] of Object.entries(bounds))if(!ok(p[k])||p[k]<a||p[k]>b)throw Error('Tarkista laskurin syöte: '+k);
  if(!ok(origin.price)||origin.price<=0||!ok(destination.price)||destination.price<=0)return {available:false,parameters:p};
  const oldValue=origin.price*p.area,newValue=destination.price*p.area,saleCost=oldValue*p.sellCost/100,purchaseCost=newValue*p.buyCost/100,equity=oldValue-saleCost-p.loan,newLoan=newValue*p.borrowShare/100,upfront=newValue-newLoan+purchaseCost+p.moveCost,cash=equity+p.savings,balance=cash-upfront;
  return {available:true,parameters:p,oldValue,newValue,priceDifference:newValue-oldValue,saleCost,purchaseCost,equity,newLoan,upfront,cash,balance,additionalCash:Math.max(0,-balance),negativeEquity:Math.max(0,-equity)};
 }
 return {D,R,years,countries,ages,cell,municipal,index,debt,nordic,associations,pearson,scenario,defaults,bounds};
})();
