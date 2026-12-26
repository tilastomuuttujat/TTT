(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TTT103=api;})(globalThis,function(){
'use strict';
const defaults={volume:23,realization:50,road:30,alternative:16,transfer:7,externalRoad:2,externalAlternative:1,capex:5000,annual:40,rate:3,delay:5};
function validate(d){
 if(d.phase!==103||d.schema!==1||d.baseVersion!=='1.0.0'||d.hypotheses.length!==6||d.audit.length!==12||d.portfolios.length!==2)throw Error('Virheellinen tutkimusaineisto');
 const ids=new Set(d.sources.map(x=>x.id));if(ids.size!==d.sources.length)throw Error('Sama lähdetunniste kahdesti');
 for(const row of [...d.timeline,...d.audit,...d.hypotheses,d.flows])if(!row.sources.length||!row.sources.every(id=>ids.has(id)))throw Error('Tuntematon lähde');
 for(const p of d.portfolios)if(!ids.has(p.source)||!p.rows.every(x=>Number.isFinite(x.value)&&x.value>=0))throw Error('Virheellinen salkku');
 for(const h of d.hypotheses)if(!h.counter||!h.test||!h.falsifier)throw Error('Puuttuva koettelu');
 if(d.scenarios[1].capexLow!==null||d.scenarios[2].target!==23)throw Error('Skenaarioraja rikki');
 return d;
}
function portfolio(p){const total=p.rows.reduce((s,x)=>s+x.value,0);return {total,rows:p.rows.map(x=>({...x,share:total?100*x.value/total:null})),landShare:total?100*p.rows.filter(x=>x.mode!=='Vesiväylät').reduce((s,x)=>s+x.value,0)/total:null};}
function regionStats(d,ids,year=1990){
 if(!d.years.includes(year)||year===2025||new Set(ids).size!==ids.length||!ids.every(id=>d.regions.some(r=>r.id===id)))throw Error('Virheellinen aluerajaus');
 const rows=d.regions.filter(r=>ids.includes(r.id)).map(r=>({id:r.id,name:r.name,base:r.population[year],now:r.population[2025],change:r.population[year]>0?(r.population[2025]/r.population[year]-1)*100:null,gva:r.gva,investment:r.investment}));
 const sum=(rs,key)=>rs.reduce((s,r)=>s+r[key],0),base=sum(rows,'base'),now=sum(rows,'now'),all=d.regions.reduce((s,r)=>s+r.population[2025],0);
 return {rows,base,now,change:base>0?100*(now/base-1):null,share:all>0?100*now/all:null,gva:sum(rows,'gva'),investment:sum(rows,'investment')};
}
function simulate(a){
 for(const k of Object.keys(defaults))if(!Number.isFinite(a[k])||a[k]<0)throw Error('Kaikkien oletusten oltava ei-negatiivisia lukuja');
 if(a.realization>100||a.rate>100||!Number.isInteger(a.delay)||a.delay>23)throw Error('Toteuma 0–100 %, korko 0–100 %, viive 0–23 kokonaista vuotta');
 const volume=a.volume*a.realization/100,firmUnit=a.road-a.alternative-a.transfer,socialUnit=firmUnit+a.externalRoad-a.externalAlternative,firmAnnual=volume*firmUnit,annual=volume*socialUnit-a.annual;
 let npv=-a.capex,pvFactor=0,rows=[];for(let year=2027;year<=2050;year++){let t=year-2026,active=t>a.delay,factor=(1+a.rate/100)**(-t),net=active?annual:0;if(active)pvFactor+=factor;npv+=net*factor;rows.push({year,active,net,npv});}
 const threshold=socialUnit>0&&pvFactor>0?(a.capex/pvFactor+a.annual)/socialUnit:null;
 return {volume,firmUnit,socialUnit,firmAnnual,annual,npv,pvFactor,threshold,rows};
}
function filter(d,status,query){const q=query.trim().toLocaleLowerCase('fi');return d.audit.filter(x=>(status==='all'||x.status===status)&&JSON.stringify(x).toLocaleLowerCase('fi').includes(q));}
return {defaults,validate,portfolio,regionStats,simulate,filter};
});
