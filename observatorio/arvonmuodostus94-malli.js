(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Wealth94=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const finite=Number.isFinite,div=(a,b)=>finite(a)&&finite(b)&&b>0?a/b:null,sub=(a,b)=>finite(a)&&finite(b)?a-b:null,pct=(a,b)=>{const x=div(a,b);return x===null?null:100*x;};
const keys=['gdp','investment','depreciation','nominalStock','volumeStock','nominalGva','volumeGva'];
function validate(d){
 if(d?.schema!==1||d.phase!==94||d.rows.length!==124||d.categories.length!==5||d.scenarios.length!==6)throw Error('Virheellinen aineisto');
 const ids=new Set();for(const r of d.rows){const id=r.country+':'+r.year;if(ids.has(id)||!d.countries.includes(r.country)||!Number.isInteger(r.year)||r.year<1995||r.year>2025||keys.some(k=>r[k]!==null&&!finite(r[k])||!(k in r.flags)))throw Error('Virheellinen havainto '+id);ids.add(id);}
 return d;
}
function observed(d,c,y){const r=d.rows.find(x=>x.country===c&&x.year===y);if(!r)return null;const first=d.rows.find(x=>x.country===c&&x.year===1995);return {...r,netInvestment:sub(r.investment,r.depreciation),netDomesticProduct:sub(r.gdp,r.depreciation),netGva:sub(r.nominalGva,r.depreciation),netInvestmentPct:pct(sub(r.investment,r.depreciation),r.gdp),nominalIndex:pct(r.nominalStock,first.nominalStock),volumeIndex:pct(r.volumeStock,first.volumeStock),gvaVolumeIndex:pct(r.volumeGva,first.volumeGva)};}
const ranges={investment:[0,20],depreciation:[0,20],priceGrowth:[-10,15],utilization:[0,100],targetUtilization:[0,100],commonInvestment:[0,20],commonDecay:[0,20],transfer:[-50,50]};
function simulate(p){
 for(const [k,[a,b]] of Object.entries(ranges))if(!finite(p[k])||p[k]<a||p[k]>b)throw Error('Virheellinen oletus: '+k);
 let q=100,price=1,common=100,share=.5,cumQValue=0,cumReval=0;const rows=[];
 for(let year=2027;year<=2050;year++){
 const opening=q,openingPrice=price,openingValue=q*price,investment=q*p.investment/100,depreciation=q*p.depreciation/100;
 q+=investment-depreciation;price*=1+p.priceGrowth/100;
 // Exact ordered bridge: quantity change at opening price; price change at closing quantity.
 const quantityValue=(q-opening)*openingPrice,revaluation=q*(price-openingPrice),value=q*price;
 cumQValue+=quantityValue;cumReval+=revaluation;
 common=common*(1-p.commonDecay/100)+p.commonInvestment;
 if(year===2027)share+=p.transfer/100;
 const utilization=p.utilization+(p.targetUtilization-p.utilization)*Math.min(1,(year-2026)/5),service=q*utilization/100;
 const ownerA=value*share,ownerB=value-ownerA;
 rows.push({year,opening,openingValue,investment,depreciation,q,price,value,quantityValue,revaluation,cumQValue,cumReval,balance:value-openingValue-quantityValue-revaluation,utilization,service,common,ownerA,ownerB,share});
 }
 return {parameters:{...p},base:{year:2026,q:100,value:100,common:100,service:p.utilization,ownerA:50,ownerB:50},rows,final:rows.at(-1),unit:'Kuvitteelliset indeksit; ei euroennuste'};
}
return {validate,observed,simulate,ranges};
});
