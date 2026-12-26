(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Final100=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const uniq=(xs,key='id')=>new Set(xs.map(x=>x[key])).size===xs.length;
function validate(d){
 if(d.phase!==100||d.schema!==1||d.version!=='1.0.0'||d.phaseIndex.length!==100||!d.phaseIndex.every((p,i)=>p.phase===i+1)||d.theses.length!==12||d.crosswalk.length!==5||d.abilities.length!==4||d.eras.length!==7||d.edges.length!==27||d.audit.length!==23||d.pilots.length!==5||d.sourceFiles.length!==20)throw Error('Virheellinen päätösaineisto');
 for(const xs of [d.theses,d.facts,d.evidence,d.crosswalk,d.nodes,d.edges,d.audit,d.actions,d.pilots,d.abilities,d.locks])if(!uniq(xs))throw Error('Päällekkäinen tunniste');
 const ids=xs=>new Set(xs.map(x=>x.id)),nodes=ids(d.nodes),ev=ids(d.evidence),facts=ids(d.facts),theses=ids(d.theses),locks=ids(d.locks),tracks=ids(d.tracks),actions=ids(d.actions),abilities=ids(d.abilities);
 if(!d.edges.every(e=>nodes.has(e.from)&&nodes.has(e.to))||!d.theses.every(t=>t.evidence.every(e=>ev.has(e.id))&&t.factIds.every(e=>facts.has(e))&&t.abilities.every(x=>abilities.has(x)))||!d.crosswalk.every(c=>c.theses.every(x=>theses.has(x))&&c.tracks.every(x=>tracks.has(x))&&c.locks.every(x=>locks.has(x)))||!d.actions.every(a=>a.depends.every(x=>actions.has(x))&&abilities.has(a.ability))||!d.audit.every(a=>a.causal==='Ei tunnistettu')||!d.pilots.every(p=>p.status==='proposed'))throw Error('Rikkoutunut viite tai näyttötila');
 if(d.phaseIndex[0].status!=='missing'||d.phaseIndex[42].status!=='inferred'||d.phaseIndex[99].status!=='current')throw Error('Dokumentaatiotila ristiriitainen');
 return d;
}
function phases(d,query='',group='all'){
 const q=query.trim().toLocaleLowerCase('fi-FI');
 return d.phaseIndex.filter(x=>(group==='all'||group===x.group)&&(!q||String(x.phase)===q||[x.title,x.group,x.description].join(' ').toLocaleLowerCase('fi-FI').includes(q)));
}
function selectTheses(d,ability='all',mechanism='all'){
 const c=mechanism==='all'?null:d.crosswalk.find(x=>x.id===mechanism);if(mechanism!=='all'&&!c)throw Error('Tuntematon mekanismi');
 return d.theses.filter(t=>(ability==='all'||t.abilities.includes(ability))&&(!c||c.theses.includes(t.id)));
}
function network(d,track='all'){
 if(track!=='all'&&!d.tracks.some(t=>t.id===track))throw Error('Tuntematon polku');
 const nodes=new Map(d.nodes.map(x=>[x.id,x]));
 return d.edges.filter(e=>track==='all'||nodes.get(e.from).track===track||nodes.get(e.to).track===track).map(e=>({...e,fromTitle:nodes.get(e.from).title,toTitle:nodes.get(e.to).title,causal:'Ei tunnistettu',review:d.audit.find(a=>a.id===e.id)??null}));
}
function auditSummary(d){return {explicit:d.phaseIndex.filter(p=>p.status==='explicit').length,inferred:d.phaseIndex.filter(p=>p.status==='inferred').length,missing:d.phaseIndex.filter(p=>p.status==='missing').length,sourceFiles:d.sourceFiles.length,anchors:d.evidence.length,registry:d.evidenceClasses.reduce((s,x)=>s+x.count,0),causalUnknown:d.audit.filter(x=>x.causal==='Ei tunnistettu').length,edgeHypotheses:d.edges.length,pilots:d.pilots.length};}
return {validate,phases,selectTheses,network,auditSummary};
});
