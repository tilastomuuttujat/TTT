(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./vauraudenuusiutuminen95-malli.js'):root.Renewal95);if(typeof module==='object'&&module.exports)module.exports=api;else root.Dependency96=api;})(typeof globalThis==='object'?globalThis:this,function(R){
'use strict';
const ids=R.ids,finite=Number.isFinite,keys=['arithmetic','geometric','harmonic','minimum'];
function validate(d){
 if(d?.schema!==1||d.phase!==96||d.dimensions.map(x=>x.id).join()!==ids.join()||d.relations.length!==20||d.facts.length!==8||d.profiles.length!==4||d.scenarios.length!==6)throw Error('Virheellinen aineisto');
 const seen=new Set();for(const r of d.relations){if(!ids.includes(r.from)||!ids.includes(r.to)||r.from===r.to||seen.has(r.id)||r.id!==r.from+'-'+r.to||!d.types[r.type]||!d.sources[r.source]||!r.test||!r.limit)throw Error('Virheellinen riippuvuus');seen.add(r.id);}
 for(const f of d.facts)if(!finite(f.value)||!d.sources[f.source]||!f.scope)throw Error('Virheellinen havainto');
 for(const p of d.profiles)inputs(p.weights,p.floors);
 return d;
}
function inputs(weights,floors){
 if(!Array.isArray(weights)||weights.length!==ids.length||weights.some(x=>!finite(x)||x<=0||x>10))throw Error('Painot 0–10 (positiivinen) vaaditaan jokaiselle panokselle.');
 if(!Array.isArray(floors)||floors.length!==ids.length||floors.some(x=>!finite(x)||x<0||x>200))throw Error('Alarajan on oltava 0–200.');
 const total=weights.reduce((a,b)=>a+b,0);return weights.map(x=>x/total);
}
function capacity(values,weights,floors){
 if(!Array.isArray(values)||values.length!==ids.length||values.some(x=>!finite(x)||x<0))throw Error('Virheellinen panos');
 const w=inputs(weights,floors),zero=values.some(x=>x===0);
 const arithmetic=values.reduce((sum,v,i)=>sum+w[i]*v,0),geometric=zero?0:Math.exp(values.reduce((sum,v,i)=>sum+w[i]*Math.log(v),0)),harmonic=zero?0:1/values.reduce((sum,v,i)=>sum+w[i]/v,0),minimum=Math.min(...values);
 return {values:[...values],weights:w,floors:[...floors],arithmetic,geometric,harmonic,minimum,spread:arithmetic-minimum,bottlenecks:ids.filter((id,i)=>Math.abs(values[i]-minimum)<1e-8),below:ids.filter((id,i)=>values[i]<floors[i]-1e-8)};
}
function trajectory(params,weights,floors){
 inputs(weights,floors);const inherited=R.simulate(params);
 const rows=[{year:2026,...capacity(ids.map(()=>100),weights,floors)},...inherited.series[0].rows.map((r,i)=>({year:r.year,...capacity(inherited.series.map(s=>s.rows[i].stock),weights,floors)}))];
 return {scenarioParams:params,weights:[...weights],floors:[...floors],rows,final:rows.at(-1),firstBreach:rows.find(r=>r.below.length)?.year??null,breachYears:rows.filter(r=>r.year>2026&&r.below.length).length,unit:'Kuvitteellisen toiminnon kapasiteetti-indeksit; ei vauraus- tai BKT-ennuste'};
}
function stress(weights,floors,drop){
 if(!finite(drop)||drop<0||drop>100)throw Error('Panosmenetys 0–100 %');
 return ids.map((id,i)=>({id,...capacity(ids.map((_,j)=>i===j?100-drop:100),weights,floors)}));
}
return {ids,keys,validate,capacity,trajectory,stress};
});
