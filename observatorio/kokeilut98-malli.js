(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Pilots98=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const checks=[['protocol','Protokolla, vertailuasetelma ja tavoiteraja lukittu ennakolta'],['design','Riippumaton arvio: vertailukelpoisuus, kato ja ryhmien väliset siirtymät selvitetty'],['quality','Laatu, oikeudet ja turvallisuus arvioitu ilman todettua haittaa'],['equity','Alaryhmät ja tavoittamattomat arvioitu'],['cost','Kaikki kustannuserät täsmäytetty ilman päällekkäisyyksiä'],['persistence','Pysyvyys ja toisto toisessa kontekstissa osoitettu'],['capacity','Rahoitus, henkilöstö ja toimijoiden sitoumukset varmistettu']];
const costFields=[['publicCash','Julkinen nettomenon muutos, 1 000 €'],['publicResource','Julkisten toimijoiden resurssikustannus'],['business','Yritysten resurssikustannus'],['ngo','Järjestöjen resurssikustannus'],['household','Kotitalouksien rahalla hankittujen resurssien kustannus'],['future','Myöhempi resurssikustannus (samaan hintatasoon)'],['hours','Palkattoman työn muutos, tuntia'],['hourValue','Palkattoman tunnin arvo, €/h'],['budget','Hyväksyttävä resurssikustannusten enimmäislisäys, 1 000 €']];
const finite=(v,min=-1e9,max=1e9)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const demand=(v,min,max,name)=>{if(!finite(v,min,max))throw Error('Virheellinen arvo: '+name);return v;};
function validate(d){
 if(d.phase!==98||d.schema!==1||!Array.isArray(d.pilots)||d.pilots.length!==5||new Set(d.pilots.map(p=>p.id)).size!==5)throw Error('Virheellinen aineisto');
 for(const p of d.pilots){const m=p.measure;if(p.status!=='proposed'||![-1,1].includes(m.direction)||!finite(m.target,0.00001,m.max-m.min)||!p.example.every(v=>finite(v,m.min,m.max))||p.example.length!==4||!p.sources.every(k=>d.sources[k])||!p.priorLinks.length||!p.portfolioLinks.length)throw Error('Virheellinen protokolla '+p.id);}
 if(!d.facts.every(f=>d.sources[f.source]))throw Error('Virheellinen lähde');return d;
}
function example(p){return {mode:'synthetic',values:[...p.example],drift:p.measure.unit==='%-yks.'?2:0.2,lower:null,upper:null,harm:'unknown',checks:Object.fromEntries(checks.map(([k])=>[k,false])),costs:{publicCash:-60,publicResource:-50,business:15,ngo:15,household:25,future:10,hours:2400,hourValue:20,budget:0}};}
function empty(){return {mode:'user',values:[null,null,null,null],drift:null,lower:null,upper:null,harm:'unknown',checks:Object.fromEntries(checks.map(([k])=>[k,false])),costs:Object.fromEntries(costFields.map(([k])=>[k,null]))};}
function assess(p,x){
 if(!['synthetic','user'].includes(x.mode)||!['unknown','no','yes'].includes(x.harm)||!Array.isArray(x.values)||x.values.length!==4||!checks.every(([k])=>typeof x.checks?.[k]==='boolean'))throw Error('Virheellinen syöte');
 const m=p.measure,values=x.values.map((v,i)=>v===null?null:demand(v,m.min,m.max,'mittaus '+(i+1))),range=m.max-m.min;
 const drift=x.drift===null?null:demand(x.drift,0,2*range,'herkkyys'),complete=values.every(v=>v!==null);
 const [a,b,c,d]=values,change=complete?b-a:null,comparison=complete?d-c:null,effect=complete?m.direction*(change-comparison):null;
 if((x.lower===null)!==(x.upper===null))throw Error('Syötä molemmat epävarmuusrajat tai jätä molemmat tyhjiksi');
 let interval=null;if(x.lower!==null){if(!complete)throw Error('Epävarmuusraja edellyttää neljää mittausta');const lo=demand(x.lower,-2*range,2*range,'alaraja'),hi=demand(x.upper,-2*range,2*range,'yläraja');if(lo>effect+1e-8||hi<effect-1e-8)throw Error('Välin on sisällettävä hyötysuuntainen piste-estimaatti');interval=[lo,hi];}
 const sensitivity=complete&&drift!==null?[effect-drift,effect+drift]:null,conservative=interval&&drift!==null?interval[0]-drift:null;
 const costs={};for(const [k] of costFields){const v=x.costs?.[k];costs[k]=v===null?null:demand(v,k==='hourValue'?0:-1e8,1e8,k);}
 const resourceKeys=['publicResource','business','ngo','household','future'];
 const unpaid=costs.hours!==null&&costs.hourValue!==null?costs.hours*costs.hourValue/1000:null;
 const resource=resourceKeys.every(k=>costs[k]!==null)&&unpaid!==null?resourceKeys.reduce((t,k)=>t+costs[k],unpaid):null;
 const missing=checks.filter(([k])=>!x.checks[k]).map(([,label])=>label);
 let status,reason;
 if(x.harm==='yes'){status='stop';reason='Todettu vakava haitta tai suojarajan ylitys: keskeytys ja vastuullinen selvitys.';}
 else if(!complete||drift===null||x.harm==='unknown'||!x.checks.protocol||!x.checks.design||!x.checks.quality||!x.checks.equity||!x.checks.cost||resource===null||costs.publicCash===null||costs.budget===null||!interval){status='hold';reason='Puuttuva tai todentamaton näyttö: täydennä arviointi, älä laajenna.';}
 else if(interval[1]+drift<0){status='stop';reason='Arvio viittaa haitalliseen päätulokseen myös valitulla herkkyydellä; selvitä ja keskeytä laajennus.';}
 else if(conservative+1e-8<m.target||resource>costs.budget){status='revise';reason='Ennakkotavoite ei saa riittävää tukea tai resurssiraja ylittyy: muuta mallia tai kerää lisää näyttöä.';}
 else if(missing.length){status='continue';reason='Rajattu jatkoarviointi; pysyvyys, toisto ja/tai toteutuskyky vielä avoin.';}
 else {status='candidate';reason='Ehdollinen laajentamisarvioinnin ehdokas; riippumaton päätös tarvitaan.';}
 return {mode:x.mode,effect,change,comparison,sensitivity,interval,conservative,unpaid,resource,publicCash:costs.publicCash,status,reason,missing,target:m.target,unit:m.unit,costs};
}
return {validate,example,empty,assess,checks,costFields};
});
