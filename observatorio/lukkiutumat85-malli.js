'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ATLAS_LOCK85=factory();})(typeof globalThis!=='undefined'?globalThis:this,()=>{
const finite=Number.isFinite,uniq=a=>[...new Set(a)],mapBy=a=>new Map(a.map(x=>[x.id,x]));
function edges(d,mode='core'){if(!['core','expanded'].includes(mode))throw Error('Tuntematon verkko');return d.edges.filter(e=>mode==='expanded'||e.origin==='83');}
function cycles(d,mode='core',removed=[]){const es=edges(d,mode).filter(e=>!removed.includes(e.id)),nodes=d.nodes.map(n=>n.id).sort(),adj=new Map(nodes.map(n=>[n,es.filter(e=>e.from===n)])),out=[];
 for(const start of nodes){const visit=(curr,seen,route)=>{for(const e of adj.get(curr)||[]){if(e.to===start){out.push({id:[...route,e.id].join('/'),edges:[...route,e.id],nodes:[...seen]});continue;}if(e.to<start||seen.has(e.to))continue;visit(e.to,new Set([...seen,e.to]),[...route,e.id]);}};visit(start,new Set([start]),[]);}
 return out.sort((a,b)=>a.id.localeCompare(b.id));
}
function sensitivity(d,mode){const cs=cycles(d,mode);return edges(d,mode).map(e=>({id:e.id,from:e.from,to:e.to,cycles:cs.filter(c=>c.edges.includes(e.id)).length,origin:e.origin})).sort((a,b)=>b.cycles-a.cycles||a.id.localeCompare(b.id));}
function minimumCuts(d,mode){const cs=cycles(d,mode),answers=new Set();let best=Infinity;
 function visit(selected,remaining){if(!remaining.length){if(selected.length<best){best=selected.length;answers.clear();}if(selected.length===best)answers.add([...selected].sort().join(','));return;}if(selected.length>=best)return;const first=remaining.reduce((a,b)=>a.edges.length<=b.edges.length?a:b);for(const id of first.edges)visit([...selected,id],remaining.filter(c=>!c.edges.includes(id)));}
 visit([],cs);return {size:best===Infinity?0:best,count:answers.size,examples:[...answers].sort().slice(0,12).map(x=>x?x.split(','):[])};
}
function closure(d,selected){const actions=mapBy(d.actions),ids=new Set();function add(id){if(!actions.has(id))throw Error('Tuntematon pilotti: '+id);if(ids.has(id))return;ids.add(id);for(const dep of actions.get(id).depends)add(dep);}for(const id of selected)add(id);return d.actions.filter(a=>ids.has(a.id)).map(a=>a.id);}
function plan(d,selected,{mode='core',auto=true,assume=false,costFactor=100,publicShare=70,reallocated=20,annualLimit=5}={}){
 for(const [k,v,lo,hi] of [['kustannuskerroin',costFactor,10,300],['julkinen osuus',publicShare,0,100],['uudelleenkohdennus',reallocated,0,100],['vuosikatto',annualLimit,0,10000]])if(!finite(v)||v<lo||v>hi)throw Error('Tarkista '+k);
 const requested=uniq(selected),all=closure(d,requested),chosen=auto?all:requested,es=new Set(edges(d,mode).map(e=>e.id)),by=mapBy(d.actions),states=d.actions.filter(a=>chosen.includes(a.id)).map(a=>({id:a.id,added:!requested.includes(a.id),missing:closure(d,a.depends).filter(id=>!chosen.includes(id)),targets:a.targets.filter(id=>es.has(id))}));
 const candidates=uniq(states.filter(a=>!a.missing.length).flatMap(a=>a.targets)),removed=assume?candidates:[],before=cycles(d,mode),remaining=cycles(d,mode,removed),broken=before.filter(c=>c.edges.some(e=>removed.includes(e)));
 const rows=Array.from({length:9},(_,i)=>{let year=2027+i,gross=states.reduce((s,x)=>{const a=by.get(x.id);return s+a.sites*((year===a.start?a.setup:0)+(year>=a.start&&year<=a.end?a.annual:0))*costFactor/100;},0),pub=gross*publicShare/100,existing=pub*reallocated/100,additional=pub-existing;return {year,gross,public:pub,existing,additional,other:gross-pub,over:Math.max(0,additional-annualLimit)};});
 const sums=Object.fromEntries(['gross','public','existing','additional','other','over'].map(k=>[k,rows.reduce((s,x)=>s+x[k],0)]));
 return {mode,requested,chosen,states,auto,assume,costFactor,publicShare,reallocated,annualLimit,candidates,removed,before,remaining,broken,rows,sums,peak:Math.max(...rows.map(r=>r.additional)),allGatesUnverified:true};
}
function validate(d){const errors=[],nodes=mapBy(d.nodes),es=mapBy(d.edges),a=mapBy(d.actions),evidence=mapBy(d.evidence);
 for(const [n,x] of [['nodes',d.nodes],['edges',d.edges],['locks',d.locks],['actions',d.actions]])if(mapBy(x).size!==x.length)errors.push('duplicate '+n);
 if(d.phase!==85||d.nodes.length!==20||d.edges.filter(e=>e.origin==='83').length!==23||d.edges.filter(e=>e.origin==='85').length!==4||d.locks.length!==7||d.actions.length!==12)errors.push('schema counts');
 for(const e of d.edges)if(!nodes.has(e.from)||!nodes.has(e.to)||e.from===e.to||!e.claim||!e.test||!e.gap||!e.rival||!e.falsify||e.evidence.some(x=>!evidence.has(x.id))||e.origin==='85'&&e.diagnostic!=='missing')errors.push('edge '+e.id);
 for(const l of d.locks){if(l.origins.some(id=>!nodes.has(id)||nodes.get(id).role!=='origin')||l.entry.some(id=>!es.has(id))||l.cycle.some(id=>!es.has(id))||l.actions.some(id=>!a.has(id))||l.cycle.some((id,i)=>es.get(id)?.to!==es.get(l.cycle[(i+1)%l.cycle.length])?.from)||!l.metric||!l.risk)errors.push('lock '+l.id);}
 let seen=new Set();for(const x of d.actions){if(x.depends.some(id=>!seen.has(id))||x.targets.some(id=>!es.has(id))||!finite(x.sites)||!finite(x.setup)||!finite(x.annual)||x.start<2027||x.end>2035||x.start>x.end)errors.push('action '+x.id);seen.add(x.id);}
 return errors;}
return {edges,cycles,sensitivity,minimumCuts,closure,plan,validate};
});
