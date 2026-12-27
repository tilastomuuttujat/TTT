(function(){"use strict";
function valid(o){const {cost,jobs,benefit,years,delay,rate}=o;return [cost,jobs,benefit,years,delay,rate].every(Number.isFinite)&&cost>=0&&jobs>=0&&years>=1&&delay>=0&&rate>=0&&Number.isInteger(years)&&Number.isInteger(delay)&&Number.isInteger(jobs)}
function factor(years,delay,rate){let f=0;for(let t=1;t<=years;t++)f+=1/Math.pow(1+rate/100,delay+t);return f}
function calculate(o){if(!valid(o))return null;const {cost,jobs,benefit,years,delay,rate}=o;const annual=jobs*benefit;const npv=-cost*1e6+annual*factor(years,delay,rate);return {perjob:jobs?cost*1e6/jobs:null,annual,npv}}
/* Pysyvien nettolisätyöpaikkojen määrä, jolla julkistalouden NPV = 0. null, jos hyöty/työpaikka ≤ 0. */
function breakeven(o){if(!valid({...o,jobs:0}))return null;const {cost,benefit,years,delay,rate}=o;if(benefit<=0)return null;return cost*1e6/(benefit*factor(years,delay,rate))}
if(typeof module!=="undefined"&&module.exports)module.exports={calculate,breakeven};
if(typeof document==="undefined")return;
const root=document.querySelector("[data-calculator]");if(!root)return;
const fields=["cost","jobs","benefit","years","delay","rate"],fmt=new Intl.NumberFormat("fi-FI",{maximumFractionDigits:0});
const presets=[...root.querySelectorAll("[data-jobs]")];
function refresh(){const inputs=fields.map(k=>document.getElementById(k));const ok=inputs.every(x=>x.value.trim()!==""&&x.checkValidity());const vals=Object.fromEntries(fields.map((k,i)=>[k,inputs[i].valueAsNumber]));const r=ok?calculate(vals):null;
for(const k of ["perjob","annual","npv"]){const out=document.getElementById(k);out.textContent=r&&r[k]!==null?fmt.format(r[k])+" €":"–"}
const be=document.getElementById("breakeven");if(be){const b=ok?breakeven(vals):null;be.textContent=b===null?"–":"≥ "+fmt.format(Math.ceil(b))+" työpaikkaa"}
const npv=root.querySelector(".kpi.npv");if(npv){npv.classList.toggle("neg",!!r&&r.npv<0);npv.classList.toggle("pos",!!r&&r.npv>=0)}
for(const b of presets)b.setAttribute("aria-pressed",String(String(vals.jobs)===b.dataset.jobs));
root.classList.toggle("invalid",!r)}
for(const b of presets)b.addEventListener("click",()=>{document.getElementById("jobs").value=b.dataset.jobs;refresh()});
root.addEventListener("input",refresh);refresh()})();
