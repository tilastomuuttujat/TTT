(async function(){
'use strict';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;},num=(v,d=1)=>v===null?'—':v.toLocaleString('fi-FI',{maximumFractionDigits:d}),fmt=v=>num(v)+' M€';
function card(title,body){let n=el('article',undefined,'card');n.append(el('h3',title),el('p',body));return n;}
function link(s){let a=el('a',s.title);a.href=s.url;return a;}
try{
 const res=await fetch('vaihe103.json');if(!res.ok)throw Error('Aineisto ei latautunut');const d=TTT103.validate(await res.json()),sources=new Map(d.sources.map(s=>[s.id,s]));
 function tags(node,ids){let p=el('p',undefined,'meta');for(const id of ids)p.append(link(sources.get(id)),document.createTextNode(' · '));node.append(p);}
 $('status').textContent=d.timeline.length+' historiallista tai ehdollista jaksoa · '+d.audit.length+' lähdekoettelua · '+d.hypotheses.length+' hypoteesia';
 $('timeline').replaceChildren(...d.timeline.map(x=>{let n=card(x.period+' · '+x.title,x.text);n.className='card era';n.append(el('p',x.status,'meta'));tags(n,x.sources);return n;}));
 $('portfolios').replaceChildren(...d.portfolios.map(p=>{const s=TTT103.portfolio(p),n=card(p.title,fmt(s.total)+' · tie + rata '+num(s.landShare)+' %');for(const r of s.rows){let row=el('div',undefined,'row'),track=el('div',undefined,'track'),fill=el('span');fill.style.width=r.share+'%';track.append(fill);row.append(el('span',r.mode+(r.count?' ('+r.count+')':'')),track,el('strong',num(r.value,0)));n.append(row);}n.append(el('p',p.limit,'meta'));tags(n,[p.source]);return n;}));
 const f=d.flows;$('flows').replaceChildren(card('Maantie, kotimaa',num(f.roadMt,2)+' Mt · '+num(f.roadBtkm,3)+' mrd. tkm'),card('Kotimaan vesiliikenne',num(f.domesticWaterMt)+' Mt · '+num(f.domesticWaterBtkm)+' mrd. tkm'),card('Saimaan kanavan tavaraliikenne',num(f.canalMt,0)+' Mt'));$('flow-limit').textContent=f.limit;tags($('flows'),f.sources);
 function audit(){const rows=TTT103.filter(d,$('audit-status').value,$('query').value);$('audit-count').textContent=rows.length+' havaintoa';$('audit').replaceChildren(...rows.map(x=>{let n=card(x.id+' · '+x.claim,x.detail);n.append(el('p',x.status,'meta'));tags(n,x.sources);return n;}));}
 $('audit-status').addEventListener('change',audit);$('query').addEventListener('input',audit);audit();
 $('scenarios-list').replaceChildren(...d.scenarios.map(s=>{let amount=s.capexLow===null?'Nykykustannus avoin':s.capexLow===s.capexHigh?fmt(s.capexLow):fmt(s.capexLow)+' – '+fmt(s.capexHigh),n=card(s.id+' · '+s.title,amount);n.append(el('p',s.note));tags(n,['deck']);return n;}));
 $('hypothesis-list').replaceChildren(...d.hypotheses.map(h=>{let n=card(h.id+' · '+h.claim,h.evidence);for(const [title,v] of [['Vastaselitys',h.counter],['Koettelu',h.test],['Väitettä heikentävä havainto',h.falsifier]]){const p=el('p');p.append(el('strong',title+': '),document.createTextNode(v));n.append(p);}tags(n,h.sources);return n;}));
 $('sources').replaceChildren(...d.sources.map(s=>{let n=el('li');n.append(link(s),document.createTextNode(' — '+s.kind));return n;}));$('limits').replaceChildren(...d.limits.map(x=>el('li',x)));
 try{
 const rr=await fetch('../data/alueuudistuminen99.json');if(!rr.ok)throw Error('Alueaineisto ei latautunut');const rd=await rr.json(),boxes=[];
 for(const r of rd.regions){let label=el('label'),input=el('input');input.type='checkbox';input.value=r.id;input.checked=true;boxes.push(input);label.append(input,el('span',r.name));$('regions').append(label);}
 function regions(){const s=TTT103.regionStats(rd,boxes.filter(x=>x.checked).map(x=>x.value),Number($('year').value));$('region-summary').replaceChildren(card('Valitut maakunnat',num(s.rows.length,0)),card('Väestö 2025',num(s.now,0)),card('Väestömuutos',s.change===null?'—':num(s.change)+' %'),card('Väestöosuus',num(s.share)+' %'));$('region-table').replaceChildren(...s.rows.map(r=>{let n=el('tr');for(const v of [r.name,num(r.base,0),num(r.now,0),num(r.change),num(r.gva),num(r.investment)])n.append(el('td',v));return n;}));}
 boxes.forEach(b=>b.addEventListener('change',regions));$('year').addEventListener('change',regions);$('all').addEventListener('click',()=>{boxes.forEach(b=>b.checked=true);regions();});$('none').addEventListener('click',()=>{boxes.forEach(b=>b.checked=false);regions();});regions();
 }catch(e){$('region-summary').textContent=e.message;}
 const keys=Object.keys(TTT103.defaults);
 function calc(){try{const a=Object.fromEntries(keys.map(k=>[k,$(k).value.trim()===''?NaN:Number($(k).value)])),r=TTT103.simulate(a);$('calc-error').textContent='';$('calc').replaceChildren(card('Toteutuva volyymi',num(r.volume,2)+' Mt/v'),card('Yritysten vuosittainen erotus',fmt(r.firmAnnual)),card('Yhteiskunnan vuotuinen nettovaikutus käyttövuonna',fmt(r.annual)),card('Yhteiskunnan nettonykyarvo 2027–2050',fmt(r.npv)),card('Nollanykyarvon vuotuinen volyymi',r.threshold===null?'Ei määritettävissä':num(r.threshold,2)+' Mt/v'));$('calc-bars').replaceChildren(el('p','Yhteiskunnan nettonykyarvo valituin oletuksin: '+(r.npv<0?'negatiivinen':r.npv>0?'positiivinen':'nolla')+'.'));}catch(e){$('calc-error').textContent=e.message;$('calc').replaceChildren();$('calc-bars').replaceChildren();}}
 keys.forEach(k=>$(k).addEventListener('input',calc));$('reset').addEventListener('click',()=>{keys.forEach(k=>$(k).value=String(TTT103.defaults[k]));calc();});calc();
}catch(e){$('status').textContent='Aineiston lataus epäonnistui: '+e.message;}
})();
