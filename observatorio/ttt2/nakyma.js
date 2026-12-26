(async function(){
'use strict';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;},num=(v,d=1)=>v===null?'—':v.toLocaleString('fi-FI',{maximumFractionDigits:d}),fmt=v=>num(v,0)+' €';
function link(s){let a=el('a',s.title);a.href=s.url;return a;}
function card(title,body,cls='card'){let n=el('article',undefined,cls);n.append(el('h3',title),el('p',body));return n;}
function tags(parent,ids,sources){let p=el('p',undefined,'meta');for(const id of ids){const s=sources.get(id);p.append(link(s),document.createTextNode(' · '));}parent.append(p);}
try{
 const response=await fetch('aineisto.json');if(!response.ok)throw Error('Aineisto ei latautunut');
 const d=TTT2.validate(await response.json()),phase=d.phases.find(p=>p.phase===Number(document.body.dataset.phase)),sources=new Map(d.sources.map(s=>[s.id,s]));
 $('status').textContent=phase.timeline.length+' historiallista tai ehdollista jaksoa · '+phase.hypotheses.length+' koeteltavaa hypoteesia';
 $('comparison-title').textContent=phase.phase===101?'Pohjoismainen väestörakenne · Nordregio':'Institutionaaliset kerrostumat';
 $('timeline').replaceChildren(...phase.timeline.map(t=>{let n=card(t.period+' · '+t.event,t.finding,'card era'+(t.future?' future':''));tags(n,t.sources,sources);return n;}));
 $('comparison').replaceChildren(...phase.comparison.map(c=>{let n=card(c.country,c.pattern);n.append(el('p',c.limit,'meta'));return n;}));
 function renderHyp(){const rows=TTT2.filter(phase,$('search').value);$('hyp-status').textContent=rows.length+' hypoteesia';$('hypotheses').replaceChildren(...rows.map(h=>{let n=card(h.id+' · '+h.claim,h.mechanism);for(const [title,value] of [['Näytön tila',h.evidence],['Vastaselitys',h.counter],['Koettelu',h.test],['Väitettä heikentävä havainto',h.falsifier]]){const p=el('p');p.append(el('strong',title+': '),document.createTextNode(value));n.append(p);}tags(n,h.sources,sources);return n;}));}
 $('search').addEventListener('input',renderHyp);renderHyp();
 const relevant=new Set(phase.timeline.concat(phase.hypotheses).flatMap(x=>x.sources));if(phase.phase===101)relevant.add('nordmap');
 $('sources').replaceChildren(...d.sources.filter(s=>relevant.has(s.id)).map(s=>{let li=el('li');li.append(link(s),document.createTextNode(' — '+s.kind));return li;}));
 $('limits').replaceChildren(...d.limitations.map(x=>el('li',x)));
 if(phase.phase===101){
  try{
   const rr=await fetch('../data/alueuudistuminen99.json');if(!rr.ok)throw Error('Vaiheen 99 aineisto ei latautunut');const rd=await rr.json();
   function renderRegions(){const y=Number($('year').value),s=TTT2.populationSummary(rd,y),q=$('municipality').value.trim().toLocaleLowerCase('fi'),order=$('order').value;
    $('metrics').replaceChildren(card('Kuntia',num(s.count,0)),card('Väestö vähentynyt '+y+'–2025',num(s.declining,0)+' kuntaa'),card('Koko maa 2025',num(s.now,0)+' asukasta'));
    $('bars').replaceChildren(el('h3','2025 kymmenen suurimman kunnan osuus koko maan väestöstä'),...[{year:y,value:s.topTenBase},{year:2025,value:s.topTenNow}].map(x=>{let n=el('div',undefined,'row'),track=el('div',undefined,'track'),fill=el('span');fill.style.width=x.value+'%';track.append(fill);n.append(el('span',String(x.year)),track,el('strong',num(x.value)+' %'));return n;}));
    const rows=TTT2.regions(rd,y).filter(r=>r.name.toLocaleLowerCase('fi').includes(q)).sort((a,b)=>order==='change'?(a.change??Infinity)-(b.change??Infinity):(b[order]??-Infinity)-(a[order]??-Infinity));
    $('region-status').textContent=rows.length+' kuntaa';$('region-rows').replaceChildren(...rows.map(r=>{let tr=el('tr');for(const v of [r.name,num(r.base,0),num(r.now,0),num(r.change),num(r.density),num(r.jobRatio)])tr.append(el('td',v));return tr;}));
   }for(const id of ['year','order','municipality'])$(id).addEventListener(id==='municipality'?'input':'change',renderRegions);renderRegions();
  }catch(e){$('region-status').textContent=e.message;}
  function renderCost(){try{const inputs={};for(const id of ['population','fixed','variable','change'])inputs[id]=$ (id).value.trim()===''?NaN:Number($(id).value);const c=TTT2.cost(inputs);$('cost-error').textContent='';$('cost-result').replaceChildren(card('Väestö muutoksen jälkeen',num(c.after,1)),card('Kokonaiskustannus / vuosi',fmt(c.beforeTotal)+' → '+fmt(c.afterTotal)),card('Kustannus / asukas / vuosi',fmt(c.beforePer)+' → '+fmt(c.afterPer)));}catch(e){$('cost-error').textContent=e.message;$('cost-result').replaceChildren();}}
  for(const id of ['population','fixed','variable','change'])$(id).addEventListener('input',renderCost);renderCost();
 }else{
  const boxes=[];for(const g of phase.gates){let lab=el('label'),input=el('input');input.type='checkbox';input.value=g.id;boxes.push(input);lab.append(input,el('span',g.title+' — '+g.description));$('gates').append(lab);}
  function renderGates(){const r=TTT2.gate(phase,boxes.filter(x=>x.checked).map(x=>x.value));$('gate-result').textContent=r.ready?'Kaikki muistilistan kohdat merkitty. Tarvitaan edelleen riippumaton näyttö ja toimivaltaisen tahon päätös.':'Käsittelemättä: '+r.missing.map(x=>x.title).join(', ')+'. Ei käyttöönottovalmiutta osoitettu.';}
  boxes.forEach(b=>b.addEventListener('change',renderGates));renderGates();
 }
}catch(e){$('status').textContent='Aineiston lataus epäonnistui: '+e.message;}
})();
