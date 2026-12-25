'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.SUOMI1850=factory();})(typeof globalThis!=='undefined'?globalThis:this,()=>{
const ok=Number.isFinite;
function validatePopulation(d){const e=[];if(!d||d.schema!=='ttt-suomi-1850-2050-vaesto/1')return ['schema'];
 if(!Array.isArray(d.sources)||d.sources.length<3||d.sources.some(s=>!s.url||!s.title))e.push('sources');
 const o=d.observed||[],p=d.projected||[];if(o.length<170||p.length<40)e.push('coverage');
 if(o[0]?.year!==1850)e.push('start');
 const all=[...o,...p];for(let i=1;i<all.length;i++)if(all[i].year!==all[i-1].year+1)e.push('gap '+all[i].year);
 for(const r of all){if(!ok(r.population)||r.population<1e6||r.population>8e6)e.push('population '+r.year);
  if(r.age65plus!=null){const s=r.age0_14+r.age15_64+r.age65plus;if(Math.abs(s-100)>0.1)e.push('shares '+r.year);}else if(r.year>=1865)e.push('missing shares '+r.year);}
 if(p.length&&p[0].year!==o[o.length-1].year+1)e.push('projection start');
 return e;}
function rowAt(d,year){return d.observed.find(r=>r.year===year)||d.projected.find(r=>r.year===year)||null;}
function isProjected(d,year){return year>d.observed[d.observed.length-1].year;}
function change(a,b){return ok(a)&&ok(b)&&a>0?100*(b/a-1):null;}
function eraStats(d,era){const a=rowAt(d,era.from),b=rowAt(d,era.to);return {from:era.from,to:era.to,popFrom:a?.population??null,popTo:b?.population??null,change:change(a?.population,b?.population),oldFrom:a?.age65plus??null,oldTo:b?.age65plus??null,projected:isProjected(d,era.to)};}
function evidenceProfile(reg){const rows=(reg?.records||[]).filter(r=>!['P','M'].includes(r.evidenceClass)),byClass={},byLevel={};for(const r of rows){byClass[r.evidenceClass]=(byClass[r.evidenceClass]||0)+1;byLevel[r.evidenceLevel]=(byLevel[r.evidenceLevel]||0)+1;}return {total:rows.length,byClass,byLevel,classes:reg?.classes||{}};}
function validateSynthesis(s){const e=[];if(!s||!Array.isArray(s.eras)||!Array.isArray(s.theses))return ['synthesis'];let prev=1849;for(const x of s.eras){if(x.from!==prev+1)e.push('era '+x.id);prev=x.to;}if(prev!==2050)e.push('era end');for(const t of s.theses)if(!t.claim||!t.test?.falsify)e.push('thesis '+t.id);return e;}
function scale(d0,d1,r0,r1){return v=>r0+(v-d0)*(r1-r0)/(d1-d0);}
function linePath(rows,x,y,key){let s='';for(const r of rows){if(!ok(r[key]))continue;s+=(s?'L':'M')+x(r.year).toFixed(1)+' '+y(r[key]).toFixed(1);}return s;}
function fmtInt(v){return ok(v)?Math.round(v).toLocaleString('fi-FI'):'—';}
function fmtM(v,dec=2){return ok(v)?(v/1e6).toLocaleString('fi-FI',{minimumFractionDigits:dec,maximumFractionDigits:dec})+' milj.':'—';}
function fmtPct(v,dec=1,sign=false){return ok(v)?(sign&&v>0?'+':'')+v.toLocaleString('fi-FI',{minimumFractionDigits:dec,maximumFractionDigits:dec})+' %':'—';}
return {validatePopulation,validateSynthesis,rowAt,isProjected,change,eraStats,evidenceProfile,scale,linePath,fmtInt,fmtM,fmtPct};
});
