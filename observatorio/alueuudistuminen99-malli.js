(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Regions99=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const ok=Number.isFinite,ratio=(a,b)=>ok(a)&&ok(b)&&b>0?a/b:null,mul=(x,k)=>x===null?null:x*k,pct=(a,b)=>mul(ratio(a,b),100),chg=(a,b)=>ok(a)&&ok(b)?pct(b-a,a):null;
function metrics(r){return {...r,density:ratio(r.population[2025],r.land),change10:chg(r.population[2015],r.population[2025]),change35:chg(r.population[1990],r.population[2025]),jobsPer100: pct(r.jobs,r.population[2024]),selfSuff:pct(r.jobs,r.employed),gvaPerPerson:mul(ratio(r.gva,r.population[2024]),1e6),investShare:pct(r.investment,r.gva)};}
function matches(r,id){
 const m=metrics(r),p=r.population[2025];
 switch(id){case 'all':return true;case 'large':return ok(p)&&p>=100000;case 'medium':return ok(p)&&p>=20000&&p<100000;case 'small':return ok(p)&&p<20000;case 'sparse':return m.density!==null&&m.density<=10;case 'shrinking':return m.change10!==null&&m.change10<=-5;default:throw Error('Tuntematon profiili');}
}
function validate(d){
 if(d.phase!==99||d.schema!==1||d.municipalities.length!==308||d.regions.length!==19||new Set(d.municipalities.map(x=>x.id)).size!==308||d.profiles.length!==5||d.pilots.length!==5||d.national.length!==176||d.forecast.length!==22)throw Error('Virheellinen alueaineisto');
 for(const r of [...d.municipalities,...d.regions]){if(!d.years.every(y=>r.population[y]===null||ok(r.population[y])&&r.population[y]>=0)||!(r.workingAge===null||ok(r.workingAge)&&r.workingAge>=0&&r.workingAge<=100)||!(r.land===null||ok(r.land)&&r.land>0))throw Error('Virheellinen aluerivi '+r.id);}
 return d;
}
function summarize(d,id){
 const rows=d.municipalities.filter(r=>matches(r,id));
 const sum=(key,y)=>rows.every(r=>ok(y?r[key][y]:r[key]))?rows.reduce((s,r)=>s+(y?r[key][y]:r[key]),0):null;
 const p=sum('population',2025),base=sum('population',2015),jobs=sum('jobs'),employed=sum('employed'),pop24=sum('population',2024),land=sum('land');
 return {id,count:rows.length,pop:p,change:chg(base,p),density:ratio(p,land),jobsPer100:pct(jobs,pop24),selfSuff:pct(jobs,employed)};
}
const defaults={growth:0,targetShare:2,annualBudget:250000,setup:50000,fixed:40000,variable:700,staff:4,productivity:80,travel:15,slots:400};
const fields=[['growth','Väestön vuotuinen muutos (%)',-5,5],['targetShare','Kohdejoukon osuus väestöstä (%)',0,100],['annualBudget','Vuosibudjetti (€)',0,1e9],['setup','Kertaluonteinen valmistelukulu (€)',0,1e9],['fixed','Vuosittainen kiinteä kulu (€)',0,1e9],['variable','Muuttuva kustannus / toteutunut vuosipaikka (€)',1,1e6],['staff','Käytettävissä oleva palveluhenkilöstö (htv)',0,1e6],['productivity','Vuosipaikat / htv ennen matka- ja koordinointiaikaa',0,1e6],['travel','Muuhun kuin välittömään palveluun kuluva työaika (%)',0,100],['slots','Tilojen ja muiden resurssien vuosipaikkaraja',0,1e7]];
function simulate(r,x){
 for(const [k,,min,max] of fields)if(!ok(x[k])||x[k]<min||x[k]>max)throw Error('Virheellinen oletus: '+k);
 if(!ok(r.population[2025])||r.population[2025]<0)throw Error('Väestön lähtötaso puuttuu');
 const capStaff=Math.floor(x.staff*x.productivity*(1-x.travel/100)+1e-8),capSpace=Math.floor(x.slots),rows=[];
 let opened=false;
 for(let year=2027;year<=2050;year++){
  const population=r.population[2025]*(1+x.growth/100)**(year-2025),target=Math.round(population*x.targetShare/100),setup=opened?0:x.setup,required=x.fixed+setup,capBudget=Math.max(0,Math.floor((x.annualBudget-required)/x.variable)),served=Math.min(target,capStaff,capSpace,capBudget),cost=served>0?required+served*x.variable:0;
  if(served>0)opened=true;
  const limits={target,staff:capStaff,space:capSpace,budget:capBudget};
  const bottlenecks=Object.entries(limits).filter(([,n])=>n===served).map(([k])=>k);
  rows.push({year,population,target,served,unmet:target-served,cost,setupCost:served>0?setup:0,fixedCost:served>0?x.fixed:0,variableCost:served*x.variable,perPlace:ratio(cost,served),coverage:pct(served,target),capStaff,capSpace,capBudget,bottlenecks});
 }
 return {id:r.id,assumptions:{...x},rows,totalCost:rows.reduce((a,b)=>a+b.cost,0),placeYears:rows.reduce((a,b)=>a+b.served,0),unmetYears:rows.reduce((a,b)=>a+b.unmet,0),final:rows.at(-1),first:rows[0]};
}
return {validate,metrics,matches,summarize,simulate,defaults,fields,pct,chg};
});
