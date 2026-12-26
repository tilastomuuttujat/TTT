(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TTT2=api;})(globalThis,function(){
'use strict';
const uniq=xs=>new Set(xs.map(x=>x.id)).size===xs.length;
function validate(d){
 if(d.schema!==1||d.basePhase!==100||d.baseVersion!=='1.0.0'||d.phases.map(p=>p.phase).join(',')!=='101,102'||!uniq(d.sources))throw Error('Virheellinen TTT II -aineisto');
 const ids=new Set(d.sources.map(x=>x.id));for(const p of d.phases){
 if(!uniq(p.timeline)||!uniq(p.hypotheses)||!p.timeline.at(-1).future)throw Error('Virheellinen aikajana');
 for(const x of [...p.timeline,...p.hypotheses])if(!x.sources.length||!x.sources.every(id=>ids.has(id)))throw Error('Puuttuva lähdeviite');
 for(const h of p.hypotheses)if(!h.counter||!h.test||!h.falsifier||!h.evidence)throw Error('Puuttuva koetteluehto');
 }if(!uniq(d.phases[1].gates))throw Error('Päällekkäinen portti');return d;
}
function regions(d,year=1990){
 if(!d.years.includes(year)||year===2025)throw Error('Tuntematon vertailuvuosi');
 return d.municipalities.map(r=>{const base=r.population[year],now=r.population[2025];return {id:r.id,name:r.name,base,now,change:base>0?(now/base-1)*100:null,density:r.land>0?now/r.land:null,jobRatio:r.employed>0?r.jobs/r.employed*100:null};});
}
function populationSummary(d,year=1990){
 const rows=regions(d,year),base=rows.reduce((s,r)=>s+r.base,0),now=rows.reduce((s,r)=>s+r.now,0),top=rows.slice().sort((a,b)=>b.now-a.now).slice(0,10);
 return {count:rows.length,declining:rows.filter(r=>r.now<r.base).length,base,now,topTenBase:100*top.reduce((s,r)=>s+r.base,0)/base,topTenNow:100*top.reduce((s,r)=>s+r.now,0)/now};
}
function cost({population,fixed,variable,change}){
 if(![population,fixed,variable,change].every(Number.isFinite)||population<=0||fixed<0||variable<0||change<=-100||change>100)throw Error('Anna kelvolliset oletukset');
 const after=population*(1+change/100),beforeTotal=fixed+variable*population,afterTotal=fixed+variable*after;
 return {after,beforeTotal,afterTotal,beforePer:beforeTotal/population,afterPer:afterTotal/after};
}
function gate(phase,checked){
 const missing=phase.gates.filter(g=>!checked.includes(g.id));return {missing,ready:missing.length===0};
}
function filter(phase,query=''){const q=query.trim().toLocaleLowerCase('fi');return phase.hypotheses.filter(h=>JSON.stringify(h).toLocaleLowerCase('fi').includes(q));}
return {validate,regions,populationSummary,cost,gate,filter};
});
