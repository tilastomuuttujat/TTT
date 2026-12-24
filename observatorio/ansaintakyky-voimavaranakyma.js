'use strict';
const ATLAS_EARNINGS_ACTIVATION_VIEW=(()=>{
const M=ATLAS_EARNINGS_ACTIVATION,$=id=>document.getElementById('activation76-'+id),fmt=v=>Number.isFinite(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2}).format(v):'–',el=(tag,txt,p,cls)=>{let a=document.createElement(tag);if(txt!=null)a.textContent=txt;if(cls)a.className=cls;if(p)p.append(a);return a;},row=(id,vs)=>{let tr=el('tr',null,$(id));vs.forEach(v=>el('td',v,tr));return tr;},clear=(...ids)=>ids.forEach(k=>$(k).replaceChildren()),card=(title,v,n)=>{let a=el('article',null,$('cards'),'box');el('h4',title,a);el('strong',v,a);el('p',n,a,'muted');};
for(const c of M.cases){let r=row('cases',c.slice(0,6));let a=el('a','Lähde',el('td',null,r));a.href=c[6];}
for(const [id,p] of Object.entries(M.pools)){row('pools',[p.label,p.pilot,p.actor,p.barrier,p.metric]);let a=el('option',p.label,$('pool'));a.value=id;}
for(const s of M.limitations)el('li',s,$('limits'));
const inputs={};for(const [k,[label,min,max,step]] of Object.entries(M.fields)){let l=el('label',label,$('fields'),'field'),a=el('input',null,l);a.type='number';a.min=String(min);a.max=String(max);a.step=String(step);a.id='activation76-input-'+k;inputs[k]=a;a.oninput=run;}
let result=null,settlement=null;$('pool').value='care';
function run(){clear('cards','annual');try{
 const id=$('pool').value,p=Object.fromEntries(Object.entries(inputs).map(([k,a])=>[k,a.value.trim()===''?NaN:Number(a.value)]));result=M.calculate(id,p);const v=result;
 $('unit').textContent='Määrän yksikkö: '+v.unit+'.';
 for(const [label,x,n] of [['Reaalinen resurssivaikutus',v.pv.resources,'Nettonykyarvo'],['Julkisen talouden netto',v.pv.public,'Nettonykyarvo; tulosmaksut mukana'],['Osallistujien rahallinen netto',v.pv.participants,'Nettonykyarvo'],['Operaattorin rahallinen netto',v.pv.operator,'Nettonykyarvo'],['Välirahoituksen enimmäistarve',v.bridge,'Diskonttaamaton kumulatiivinen kassavaje; ei rahoituspäätös'],['Tulosmaksut 2050 jälkeen',v.pending,'Diskonttaamaton ehdollinen velvoite, ei sisälly nykyarvoihin']])card(label,fmt(x)+' €',n);
 for(const r of v.rows)row('annual',[r.y,...['deliveries','incremental','realCost','resources','publicNet','participants','operator','outcome','cumulativeOperator'].map(k=>fmt(r[k]))]);
 $('status').textContent='Tilinpito: toimijoiden yhteenlaskettu rahallinen netto '+fmt(v.pv.cash)+' € (nykyarvo). Tämä ei ole reaalinen resurssivaikutus.';
 }catch(e){result=null;$('status').textContent=e.message;}}
function reset(){for(const [k,v] of Object.entries(M.assumptions($('pool').value)))inputs[k].value=String(v);run();}
$('pool').onchange=reset;$('reset').onclick=reset;reset();
for(const id of ['a','b','c']){$(id).value='3000';$(id).oninput=clearRun;}
function clearRun(){clear('clearing');try{settlement=M.clearing(...['a','b','c'].map(k=>$(k).value.trim()===''?NaN:Number($(k).value)));const v=settlement;for(const [name,value] of [['Sisäiset bruttovelvoitteet',v.gross],['Kierrossa kuitatut velvoitteet',v.cleared],['Jäljelle jäävät velvoitteet',v.remaining],['Teoreettinen nettoselvitystarve',v.netSettlement]])row('clearing',[name,fmt(value)+' €']);$('clear-status').textContent='Nettopositiot A, B, C: '+v.positions.map(fmt).join(' / ')+' €. Sama ennen ja jälkeen kuittauksen.';}catch(e){settlement=null;$('clear-status').textContent=e.message;}}
clearRun();
return {exportData:()=>({cases:M.cases,pools:M.pools,selectedPool:$('pool').value,scenario:result,clearing:settlement,limitations:M.limitations})};
})();
