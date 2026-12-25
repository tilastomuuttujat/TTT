'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ATLAS_WORK91=factory();})(typeof globalThis!=='undefined'?globalThis:this,()=>{
const fields={
 needHours:{title:'Tarpeen työmäärä ennen tehostamista (h/v)',min:0,max:1e9,step:1000},
 paidShare:{title:'Palkalliseksi suunniteltu osuus (0–1)',min:0,max:1,step:.05},
 productivity:{title:'Tuottavuuskerroin (1 = ennallaan)',min:.1,max:10,step:.1},
 annualHours:{title:'Työtunnit henkilötyövuodessa',min:100,max:4000,step:50},
 funding:{title:'Vuotuinen toiminnan rahoitus (€)',min:0,max:1e10,step:100000},
 nonlabour:{title:'Muut toiminnan menot (€/v)',min:0,max:1e10,step:50000},
 labourCost:{title:'Työvoimakustannus (€/htv/v)',min:1,max:1e6,step:1000},
 displacementShare:{title:'Osuus bruttotyöstä, joka siirtyy muualta (0–1)',min:0,max:1,step:.05},
 otherLoss:{title:'Muu erillinen työpanoksen vähenemä (htv/v)',min:0,max:1e7,step:1},
 rampYears:{title:'Käynnistyminen (vuotta)',min:1,max:24,step:1,integer:true},
 fundedYears:{title:'Suunniteltu rahoitusjakso (vuotta)',min:1,max:24,step:1,integer:true},
 continuationShare:{title:'Rahoitusjakson jälkeen jatkuva osuus (0–1)',min:0,max:1,step:.05}
};
function validate(d){const errors=[];if(d.phase!==91||d.schema!==1)errors.push('schema');const ids=new Set();for(const h of d.historical){if(ids.has(h.id)||!h.source?.url||!h.hypothesis||!h.test||!h.limit||!h.observation||h.year<1850||h.year>2026||h.actors.some(x=>!Object.hasOwn(d.actors,x)))errors.push(h.id);ids.add(h.id);}for(const m of d.metrics)if(!d.sources[m.source]||!m.unit||Object.values(m.values).some(n=>!Number.isFinite(n)))errors.push(m.id);for(const r of d.routes)if(!r.pilot.every(id=>d.pilots.some(p=>p.id===id))||!r.test||!r.risk)errors.push(r.id);for(const s of d.scenarios)try{validateParams(s.params);}catch(e){errors.push(s.id);}return errors;}
function validateParams(p){for(const [k,f] of Object.entries(fields)){const v=p[k];if(!Number.isFinite(v)||v<f.min||v>f.max||(f.integer&&!Number.isInteger(v)))throw Error('Virheellinen arvo: '+f.title);}if(p.rampYears>p.fundedYears)throw Error('Käynnistysjakso ei voi ylittää rahoitusjaksoa.');return p;}
function simulate(input){const p=validateParams({...input}),demand=p.needHours*p.paidShare/p.productivity/p.annualHours,budget=Math.max(0,p.funding-p.nonlabour)/p.labourCost,gross=Math.min(demand,budget),rows=[];
for(let year=2027;year<=2050;year++){const i=year-2026,scale=i<=p.fundedYears?Math.min(1,i/p.rampYears):p.continuationShare;const planned=demand*scale,financed=budget*scale,actual=gross*scale,transferred=actual*p.displacementShare,other=p.otherLoss*scale,net=actual-transferred-other,labour=actual*p.labourCost,nonlabour=p.nonlabour*scale,available=p.funding*scale;rows.push({year,scale,planned,financed,gross:actual,transferred,other,net,labour,nonlabour,available,spend:labour+nonlabour,gap:Math.max(0,labour+nonlabour-available),unmetPlannedHours:Math.max(0,planned-actual)*p.annualHours*p.productivity,notPlannedPaidHours:p.needHours*(1-p.paidShare)*scale});}
const totals=Object.fromEntries(['gross','transferred','other','net','spend','available','gap'].map(k=>[k,rows.reduce((s,r)=>s+r[k],0)]));return {params:p,rows,totals,full:rows[p.rampYears-1],binding:demand<budget?'demand':budget<demand?'funding':'both',baseDemand:demand,baseBudget:budget};}
function filter(d,mechanism='all'){return d.historical.filter(h=>mechanism==='all'||h.mechanism===mechanism);}
function compare(d){return d.scenarios.map(s=>({id:s.id,title:s.title,...simulate(s.params)}));}
return {fields,validate,validateParams,simulate,filter,compare};
});
