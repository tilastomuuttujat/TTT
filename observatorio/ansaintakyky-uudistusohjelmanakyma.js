'use strict';
const ATLAS_EARNINGS_PROGRAM_VIEW=(()=>{
 const M=ATLAS_EARNINGS_PROGRAM,$=id=>document.getElementById('program77-'+id),fmt=v=>Number.isFinite(v)?new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2}).format(v):'–',el=(tag,txt,p,cls)=>{let a=document.createElement(tag);if(txt!=null)a.textContent=txt;if(cls)a.className=cls;if(p)p.append(a);return a;},row=(id,vs)=>{let tr=el('tr',null,$(id));vs.forEach(v=>el('td',v,tr));return tr;},clear=(...id)=>id.forEach(k=>$(k).replaceChildren()),link=(p,label,href)=>{const a=el('a',label,p);a.href=href;return a;},card=(title,v,n)=>{let a=el('article',null,$('cards'),'box');el('h4',title,a);el('strong',v,a);el('p',n,a,'muted');};
 for(const p of M.periods)row('periods',[p.from+'–'+p.to,p.title,p.task,p.gate]);
 for(const [id,s] of Object.entries(M.sources)){const r=row('sources',[s.kind,s.finding,s.limit]);link(el('td',null,r),s.name,s.url);}
 for(const a of M.actions){const r=row('actions',[a.id+' · '+M.abilities[a.ability],a.title,a.pilot,a.actors,a.funding,a.start+'–'+a.end,a.depends.join(', ')||'–',a.metric,a.guard,a.evaluation]);const td=el('td',null,r);for(const id of a.sourceIds){const p=el('p',null,td);link(p,M.sources[id].name,M.sources[id].url);}
 const o=el('option',a.id+' · '+a.title,$('check-action'));o.value=a.id;}
 for(const s of M.limitations)el('li',s,$('limits'));
 const inputSites={},fields={asOf:['Oletettu arviointivuosi',2026,2050,1],scaleSites:['Lisälaajennuksen kohteet / ehdot täyttävä toimi',0,100,1],costFactor:['Yhteinen kustannuskerroin %',10,300,1],publicShare:['Julkisen rahoituksen osuus %',0,100,1],reallocated:['Olemassa olevasta määrärahasta katettava osuus julkisesta rahoituksesta %',0,100,1],annualLimit:['Julkisen lisärahoituksen vuosikatto, milj. €',0,10000,.1],discount:['Reaalinen diskonttokorko %',0,20,.1]},inputs={},gateInputs={};
 let checks=M.defaults().checks,result=null;
 for(const a of M.actions){let l=el('label',a.id+' · '+a.title+' (pilottikohteita)',$('site-fields'),'field');let n=el('input',null,l);n.type='number';n.min='0';n.max='100';n.step='1';n.id='program77-sites-'+a.id;inputSites[a.id]=n;n.oninput=run;}
 for(const [k,[label,min,max,step]] of Object.entries(fields)){let l=el('label',label,$('fields'),'field'),a=el('input',null,l);a.type='number';a.min=String(min);a.max=String(max);a.step=String(step);a.id='program77-input-'+k;inputs[k]=a;a.oninput=run;}
 for(const [k,label] of Object.entries(M.gates)){const l=el('label',label,$('gate-fields'),'field');let a=el('input',null,l);a.type='checkbox';a.id='program77-gate-'+k;gateInputs[k]=a;a.onchange=()=>{checks[$('check-action').value][k]=a.checked;run();};}
 function syncChecks(){const c=checks[$('check-action').value];for(const k of Object.keys(gateInputs))gateInputs[k].checked=c[k];}
 function run(){clear('cards','status-table','annual','ability-costs','unit-costs');try{
 const num=a=>a.value.trim()===''?NaN:Number(a.value);
 result=M.calculate({...Object.fromEntries(Object.entries(inputs).map(([k,a])=>[k,num(a)])),sites:Object.fromEntries(Object.entries(inputSites).map(([k,a])=>[k,num(a)])),checks});const r=result;
 for(const [label,v,n] of [['Valitut toimet',r.count,'Pilottivalinnat, ei toteuma'],['Pilottivalmius',r.ready,'Oletetut käynnistysehdot'],['Laajennusehdot täyttävät toimet',r.scaleReady,'Oletettu arviointitilanne'],['Suunniteltu kokonaisrahoitus',fmt(r.sums.total)+' milj. €','Pilotit ja ehdollinen lisälaajennus'],['Julkinen lisärahoitus',fmt(r.sums.additional)+' milj. €','Määrärahan uudelleenkohdennuksen jälkeen, ei nettosäästö'],['Vuosikaton ylitys yhteensä',fmt(r.gap)+' milj. €','Ei rahoituspäätös']])card(label,String(v),n);
 for(const a of M.actions){const s=r.states.find(x=>x.id===a.id);row('status-table',[a.id,a.title,s.sites,s.status,s.missing.join(', ')||'–',s.blocked.join(', ')||'–',s.scaleStart??'–']);row('unit-costs',[a.id,fmt(a.setup*r.assumptions.costFactor/100),fmt(a.annual*r.assumptions.costFactor/100),fmt(s.sites*(a.setup+(a.end-a.start+1)*a.annual)*r.assumptions.costFactor/100)]);}
 for(const [k,v] of Object.entries(r.abilityCosts))row('ability-costs',[M.abilities[k],fmt(v.pilot),fmt(v.scale),fmt(v.pilot+v.scale)]);
 for(const q of r.rows)row('annual',[q.y,...['pilot','scale','total','public','existing','additional','other','over'].map(k=>fmt(q[k]))]);
 $('status').textContent='Julkisen lisärahoituksen huippu '+fmt(r.peak)+' milj. €/v. Nykyarvo '+fmt(r.sums.pvAdditional)+' milj. € (2027). Vuosikaton ylitysvuodet: '+(r.overYears.join(', ')||'ei ylitystä')+'. Muu rahoitus '+fmt(r.sums.other)+' milj. € ja olemassa oleva julkinen määräraha '+fmt(r.sums.existing)+' milj. € ovat oletuksia.';
 }catch(e){result=null;$('status').textContent=e.message;}}
 function reset(){const d=M.defaults();checks=d.checks;for(const [k,a] of Object.entries(inputs))a.value=String(d[k]);for(const [k,a] of Object.entries(inputSites))a.value=String(d.sites[k]);$('check-action').value='F1';syncChecks();run();}
 $('check-action').onchange=syncChecks;$('reset').onclick=reset;reset();
 return {exportData:()=>({abilities:M.abilities,actions:M.actions,periods:M.periods,sources:M.sources,gates:M.gates,selectedCheckAction:$('check-action').value,scenario:result,limitations:M.limitations})};
})();
