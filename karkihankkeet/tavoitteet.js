/* Tavoitteet: julkisen talouden skenaariolaskuri. Sivu toimii ilman skriptiä (oletusarvot tulostettu). */
(function(){"use strict";
function payback(o){const {jobs,per,pub}=o;if(![jobs,per,pub].every(Number.isFinite)||jobs<0||per<0||pub<0)return null;const annual=jobs*per/1e6;return {annual,years:annual>0?pub/annual:null}}
if(typeof module!=="undefined"&&module.exports)module.exports={payback};
if(typeof document==="undefined")return;
const root=document.querySelector("[data-goal-calc]");if(!root)return;
const f1=new Intl.NumberFormat("fi-FI",{maximumFractionDigits:1});
const ids=["g-jobs","g-per","g-pub"],el=ids.map(i=>document.getElementById(i));
const outA=document.getElementById("g-annual"),outP=document.getElementById("g-payback"),kp=outP.closest(".kpi");
function refresh(){const ok=el.every(x=>x.value.trim()!==""&&x.checkValidity());const r=ok?payback({jobs:el[0].valueAsNumber,per:el[1].valueAsNumber,pub:el[2].valueAsNumber}):null;
 root.classList.toggle("invalid",!r);if(!r){outA.textContent="–";outP.textContent="–";return}
 outA.textContent=f1.format(r.annual)+" M€";outP.textContent=r.years===null?"ei takaisinmaksua":f1.format(r.years)+" v";
 kp.classList.toggle("pos",r.years!==null&&r.years<=15);kp.classList.toggle("neg",r.years===null||r.years>30)}
el.forEach(x=>x.addEventListener("input",refresh));refresh();
})();
