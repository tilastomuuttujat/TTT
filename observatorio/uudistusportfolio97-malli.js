(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./vauraudenuusiutuminen95-malli.js'):root.Renewal95);if(typeof module==='object'&&module.exports)module.exports=api;else root.Portfolio97=api;})(typeof globalThis==='object'?globalThis:this,function(R){
'use strict';
const ids=R.ids,finite=Number.isFinite,eps=1e-8,zero=()=>ids.map(()=>0),sum=xs=>xs.reduce((a,b)=>a+b,0),range={annualBudget:[0,200],totalBudget:[0,4000],staffLimit:[0,40]};
function validate(d){
 if(d?.schema!==1||d.phase!==97||d.dimensions.map(x=>x.id).join()!==ids.join()||d.projects.length!==8||d.interactions.length!==4||d.baselines.length!==6)throw Error('Virheellinen aineisto');
 const keys=d.projects.map(p=>p.id);if(new Set(keys).size!==keys.length)throw Error('Hanketunnisteet');
 const vector=v=>Array.isArray(v)&&v.length===5&&v.every(finite);
 for(const p of d.projects)if(!Number.isInteger(p.start)||!Number.isInteger(p.duration)||p.duration<1||p.start<2027||p.start+p.duration-1>2050||!['annualCost','annualStaff','maintenanceCost','maintenanceStaff'].every(k=>finite(p[k])&&p[k]>=0)||!vector(p.effect)||!d.sources[p.source]||p.requires.some(k=>!keys.includes(k)||k===p.id))throw Error('Virheellinen hanke '+p.id);
 const visit=(id,seen)=>{if(seen.has(id))throw Error('Kiertävä edellytys');const next=new Set([...seen,id]);for(const p of d.projects.find(p=>p.id===id).requires)visit(p,next);};keys.forEach(k=>visit(k,new Set()));
 for(const i of d.interactions)if(i.pair.length!==2||i.pair[0]===i.pair[1]||i.pair.some(k=>!keys.includes(k))||!vector(i.effect)||!d.sources[i.source])throw Error('Virheellinen yhteisvaikutus');
 return d;
}
function defaultStarts(d){return Object.fromEntries(d.projects.map(p=>[p.id,p.start]));}
function validateOptions(d,o){
 for(const [k,[a,b]] of Object.entries(range))if(!finite(o[k])||o[k]<a||o[k]>b)throw Error('Virheellinen rajoite: '+k);
 if(!d.baselines.some(s=>s.id===o.baseline))throw Error('Tuntematon perusura');
 for(const p of d.projects)if(!Number.isInteger(o.starts?.[p.id])||o.starts[p.id]<2027||o.starts[p.id]+p.duration-1>2050)throw Error('Virheellinen aloitusvuosi: '+p.title);
}
function simulate(d,o,selection){
 validateOptions(d,o);const set=new Set(selection);if(set.size!==selection.length||selection.some(id=>!d.projects.some(p=>p.id===id)))throw Error('Virheellinen hankevalinta');
 const projects=d.projects.filter(p=>set.has(p.id)).map(p=>({...p,start:o.starts[p.id],end:o.starts[p.id]+p.duration-1})),issues=[];
 for(const p of projects)for(const id of p.requires){const before=projects.find(x=>x.id===id);if(!before)issues.push({type:'prerequisite',project:p.id,required:id,message:p.title+': puuttuva edeltäjä '+id});else if(before.end>=p.start)issues.push({type:'timing',project:p.id,required:id,message:p.title+': edeltäjä valmistuu vasta '+before.end});}
 const rows=[];let totalCost=0,totalStaff=0;
 for(let year=2027;year<=2050;year++){
 const active=projects.filter(p=>year>=p.start&&year<=p.end),maintained=projects.filter(p=>year>p.end);
 const buildCost=sum(active.map(p=>p.annualCost)),maintenanceCost=sum(maintained.map(p=>p.maintenanceCost)),cost=buildCost+maintenanceCost,staff=sum(active.map(p=>p.annualStaff))+sum(maintained.map(p=>p.maintenanceStaff));totalCost+=cost;totalStaff+=staff;
 if(cost>o.annualBudget+eps)issues.push({type:'annual',year,message:year+': vuotuinen rahoitusraja ylittyy ('+cost+')'});if(staff>o.staffLimit+eps)issues.push({type:'staff',year,message:year+': toimeenpanokapasiteetti ylittyy ('+staff+')'});
 rows.push({year,active:active.map(p=>p.id),maintained:maintained.map(p=>p.id),buildCost,maintenanceCost,cost,staff,totalCost});
 }
 if(totalCost>o.totalBudget+eps)issues.push({type:'total',message:'Koko jakson rahoitusraja ylittyy ('+totalCost+')'});
 const base=d.baselines.find(s=>s.id===o.baseline),feasible=issues.length===0,summary={selection:[...selection],feasible,issues,totalCost,totalStaff,peakCost:Math.max(...rows.map(r=>r.cost)),peakStaff:Math.max(...rows.map(r=>r.staff)),rows,projects:projects.map(({id,start,end})=>({id,start,end})),options:{...o,starts:{...o.starts}}};
 if(!feasible)return {...summary,final:null,cumulative:null,interactions:[]};
 const baseline=R.simulate(base.params),pairEvents=d.interactions.filter(x=>x.pair.every(id=>set.has(id))).map(x=>({...x,year:Math.max(...x.pair.map(id=>projects.find(p=>p.id===id).end))}));
 let extra=zero(),cumulative=zero();
 for(const [i,row] of rows.entries()){
 const previousExtra=[...extra],decay=ids.map((k,j)=>extra[j]*base.params[k].loss/100);
 const shock=ids.map((k,j)=>row.year===2030?(extra[j]-decay[j])*base.params[k].shock/100:0);
 const projectEffect=zero(),pairEffect=zero();
 for(const p of projects.filter(p=>p.end===row.year))p.effect.forEach((v,j)=>projectEffect[j]+=v);
 const pairs=pairEvents.filter(x=>x.year===row.year);for(const x of pairs)x.effect.forEach((v,j)=>pairEffect[j]+=v);
 extra=extra.map((x,j)=>x-decay[j]-shock[j]+projectEffect[j]+pairEffect[j]);cumulative=cumulative.map((x,j)=>x+extra[j]);
 const baseValues=baseline.series.map(s=>s.rows[i].stock),values=baseValues.map((x,j)=>x+extra[j]);
 Object.assign(row,{previousExtra,decay,shock,projectEffect,pairEffect,extra:[...extra],base:baseValues,values,cumulative:[...cumulative],pairIds:pairs.map(x=>x.id)});
 }
 return {...summary,final:rows.at(-1),cumulative:[...cumulative],interactions:pairEvents.map(({id,year})=>({id,year}))};
}
function dominates(a,b,mode='terminal',includeCost=false){
 const x=mode==='cumulative'?a.cumulative:a.final.extra,y=mode==='cumulative'?b.cumulative:b.final.extra;
 return (!includeCost||a.totalCost<=b.totalCost+eps)&&x.every((v,i)=>v>=y[i]-eps)&&((includeCost&&a.totalCost<b.totalCost-eps)||x.some((v,i)=>v>y[i]+eps));
}
function frontier(d,o,mode='terminal',includeCost=false){
 if(!['terminal','cumulative'].includes(mode))throw Error('Virheellinen vertailutapa');validateOptions(d,o);
 const feasible=[];for(let mask=0;mask<2**d.projects.length;mask++){const selected=d.projects.filter((_,i)=>mask&(1<<i)).map(p=>p.id),r=simulate(d,o,selected);if(r.feasible)feasible.push(r);}
 const list=feasible.filter(a=>!feasible.some(b=>a!==b&&dominates(b,a,mode,includeCost))).sort((a,b)=>a.totalCost-b.totalCost||a.selection.join().localeCompare(b.selection.join()));
 return {mode,includeCost,examined:2**d.projects.length,feasible:feasible.length,frontier:list.map(r=>({selection:r.selection,totalCost:r.totalCost,peakCost:r.peakCost,peakStaff:r.peakStaff,terminal:r.final.extra,cumulative:r.cumulative}))};
}
return {ids,range,validate,defaultStarts,simulate,dominates,frontier};
});
