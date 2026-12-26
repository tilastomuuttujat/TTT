(async function(){
'use strict';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a;},fmt=(x,n=1)=>x===null||x===undefined||!Number.isFinite(x)?'–':x.toLocaleString('fi-FI',{maximumFractionDigits:n}),link=(t,u)=>{const a=el('a',t);a.href=u;return a;},opt=(id,t)=>{const a=el('option',t);a.value=id;return a;},M=Regions99;
let d,last=null;
const card=(title,body,cls='box')=>{const a=el('article',undefined,cls);a.append(el('h3',title),...body);return a;};
function table(parent,head,rows){const t=el('table'),h=el('thead'),r=el('tr'),b=el('tbody');head.forEach(v=>r.append(el('th',v)));h.append(r);for(const row of rows){const tr=el('tr');for(const v of row){const td=el('td');if(typeof v==='object'&&v!==null)td.append(v);else td.textContent=v??'–';tr.append(td);}b.append(tr);}t.append(h,b);parent.replaceChildren(t);}
function history(){
 const a=d.national[0],b=d.national.at(-1),f=d.forecast.at(-1),u=d.urban.at(-1);
 $('history-cards').replaceChildren(card('1850',[el('p',fmt(a.value,0)+' asukasta','big')]),card('2025',[el('p',fmt(b.value,0)+' asukasta','big')]),card('2045 · vuoden 2024 ennuste',[el('p',fmt(f.value,0)+' asukasta','big')]),card('2025 · kaupunkialueet',[el('p',fmt(M.pct(u.urban,u.total))+' %','big'),el('p','Osuus koko maan väestöstä')]));
 table($('history-table'),['Vuosi','Toteuma','Vuoden 2024 ennuste'],[1850,1900,1950,1980,1990,2000,2010,2020,2024,2025,2030,2035,2040,2045].map(y=>[y,fmt(d.national.find(x=>x.year===y)?.value,0),fmt(d.forecast.find(x=>x.year===y)?.value,0)]));
 table($('urban-table'),['Vuosi','Kaupunkialue %','Maaseutualue %','josta harvaan asuttu % koko väestöstä','Tuntematon %'],d.urban.filter(x=>x.year%5===0).map(x=>[x.year,...['urban','rural','sparse','unknown'].map(k=>fmt(M.pct(x[k],x.total)))]));
}
function profiles(){
 table($('profile-table'),['Profiili','Kuntia','Väestö 2025','Muutos 2015–25 %','As./maa-km²','Työpaikat / työlliset %'],d.profiles.map(p=>{const s=M.summarize(d,p.id);return [p.name,s.count,fmt(s.pop,0),fmt(s.change),fmt(s.density),fmt(s.selfSuff)];}));
 $('profile-cards').replaceChildren(...d.profiles.map(p=>card(p.name,[el('p',p.rule,'meta'),el('p','Mahdollisuus: '+p.opportunity),el('p','Rajoite: '+p.constraint)])));
}
function detail(r){const m=M.metrics(r);$('detail').replaceChildren(el('h3',r.name),el('p',d.profiles.filter(p=>M.matches(r,p.id)).map(p=>p.name).join(' · '),'meta'),el('p','Väestö: '+d.years.map(y=>y+': '+fmt(r.population[y],0)).join(' · ')),el('p','Muutos 1990–2025 '+fmt(m.change35)+' %; 15–64-vuotiaat '+fmt(m.workingAge)+' %; työpaikat 2024 '+fmt(m.jobs,0)+'; työlliset asukkaat '+fmt(m.employed,0)+'.'),el('p','Työpaikkoja 100 asukasta kohti '+fmt(m.jobsPer100)+'; työpaikkaomavaraisuus '+fmt(m.selfSuff)+' %. Tiedon lähdemerkinnät: '+(Object.entries(r.flags).map(([k,v])=>k+': '+v).join(', ')||'ei erillisiä merkintöjä poiminnassa')+'.'));}
function municipalities(){
 const id=$('filter').value||'all',q=$('search').value.toLocaleLowerCase('fi-FI'),key=$('sort').value||'population';
 const rows=d.municipalities.filter(r=>M.matches(r,id)&&r.name.toLocaleLowerCase('fi-FI').includes(q)).map(M.metrics);
 const value=r=>key==='population'?r.population[2025]:r[key];rows.sort((a,b)=>(value(b)??-Infinity)-(value(a)??-Infinity)||a.name.localeCompare(b.name,'fi'));
 $('municipal-status').textContent=rows.length+' kuntaa';
 table($('municipal-table'),['Kunta','Väestö 2025','Muutos %','As./maa-km²','15–64 v %','Työpaikkaomavaraisuus %'],rows.map(r=>{const b=el('button',r.name);b.type='button';b.addEventListener('click',()=>detail(r));return [b,fmt(r.population[2025],0),fmt(r.change10),fmt(r.density),fmt(r.workingAge),fmt(r.selfSuff)];}));
 detail(rows[0]??d.municipalities[0]);
}
function regions(){table($('region-table'),['Maakunta','Väestö 2025','Muutos 2015–25 %','Arvonlisäys 2024 M€','Investoinnit 2024 M€','Arvonlisäys €/as. 2024','Inv./arvonlisäys %','Arvonlisäys 2025 M€'],d.regions.map(M.metrics).map(r=>[r.name,fmt(r.population[2025],0),fmt(r.change10),fmt(r.gva),fmt(r.investment),fmt(r.gvaPerPerson,0),fmt(r.investShare),fmt(r.gva2025)]));}
function adaptations(){const p=d.pilots.find(x=>x.id===$('pilot').value)||d.pilots[0];$('adaptation-cards').replaceChildren(...d.profiles.map(x=>card(x.name,[el('p',x.adaptation[p.id])])));$('pilot-guard').textContent='Suojaraja: '+p.guard+' Laajentaminen: '+p.scale;}
function scenarioFields(){
 for(const side of ['a','b']){const f=el('fieldset'),l=el('legend',side==='a'?'Vertailu A':'Vertailu B'),sel=el('select');sel.id=side+'-area';sel.append(...[...d.municipalities].sort((a,b)=>a.name.localeCompare(b.name,'fi')).map(x=>opt(x.id,x.name)));const label=el('label','Kunta');label.append(sel);f.append(l,label);const g=el('div',undefined,'fields');for(const [k,t,min,max] of M.fields){const lab=el('label',t),input=el('input');input.type='number';input.id=side+'-'+k;input.min=min;input.max=max;input.step='any';lab.append(input);g.append(lab);}f.append(g);$('scenario-fields').append(f);}
}
function invalidate(){last=null;$('export').disabled=true;$('calc-status').textContent='Oletukset muuttuneet. Laske vertailu uudelleen.';}
function reset(){for(const side of ['a','b']){$(side+'-area').value=side==='a'?'KU091':'KU320';for(const [k] of M.fields)$(side+'-'+k).value=String(M.defaults[k]);}calculate();}
const names={target:'kohdejoukko',staff:'henkilöstö',space:'tilat / muu kapasiteetti',budget:'rahoitus'};
function calculate(){try{
 const sims=['a','b'].map(side=>{const r=d.municipalities.find(x=>x.id===$(side+'-area').value);if(!r)throw Error('Valitse kunta');const x=Object.fromEntries(M.fields.map(([k])=>{const s=$(side+'-'+k).value.trim();return [k,s===''?NaN:Number(s)];}));return {name:r.name,...M.simulate(r,x)};});
 $('result').replaceChildren(...sims.map(s=>{const a=card(s.name,[el('p','2050 · '+fmt(s.final.coverage)+' % kohdejoukosta','big'),el('p',fmt(s.final.served,0)+' / '+fmt(s.final.target,0)+' vuosipaikkaa; kattamatta '+fmt(s.final.unmet,0)),el('p','Rajoittava tekijä: '+s.final.bottlenecks.map(k=>names[k]).join(', ')),el('p','Kustannus / toteutunut paikka 2027: '+fmt(s.first.perPlace,0)+' €; 2050: '+fmt(s.final.perPlace,0)+' €'),el('p','2027–2050 kustannukset: '+fmt(s.totalCost,0)+' €; vuosipaikkojen summa '+fmt(s.placeYears,0)+' (ei henkilömäärä).')]);const bar=el('div',undefined,'bar'),fill=el('span');fill.style.width=(s.final.coverage??0)+'%';bar.append(fill);a.append(bar);return a;}));
 table($('annual'),['Vuosi',...sims.flatMap(s=>[s.name+' kohde',s.name+' toteuma',s.name+' kulut €'])],sims[0].rows.map((r,i)=>[r.year,...sims.flatMap(s=>[fmt(s.rows[i].target,0),fmt(s.rows[i].served,0),fmt(s.rows[i].cost,0)])]));
 $('calc-status').textContent='SYNTEETTINEN VERTAILU – ei kuntien rahoitus- tai vaikutusarvio.';last={schema:1,phase:99,mode:'synthetic',scenarios:sims,limitation:'Ei henkilömäärä, todettu tarve tai vaikutus. Paikallinen arviointi vaaditaan.'};$('export').disabled=false;
 }catch(e){invalidate();$('calc-status').textContent=e.message;$('result').replaceChildren();$('annual').replaceChildren();}}
 try{const res=await fetch('data/alueuudistuminen99.json');if(!res.ok)throw Error('Aineiston haku epäonnistui');d=M.validate(await res.json());$('status').textContent=d.municipalities.length+' kuntaa · '+d.regions.length+' maakuntaa · '+d.pilots.length+' kokeilun sovitukset';history();profiles();$('filter').append(opt('all','Kaikki kunnat'),...d.profiles.map(p=>opt(p.id,p.name)));$('filter').value='all';$('sort').value='population';municipalities();regions();
 for(const id of ['filter','sort'])$(id).addEventListener('change',municipalities);$('search').addEventListener('input',municipalities);
 $('pilot').append(...d.pilots.map(p=>opt(p.id,p.title)));$('pilot').value=d.pilots[0].id;$('pilot').addEventListener('change',adaptations);adaptations();scenarioFields();
 $('form').addEventListener('input',invalidate);$('form').addEventListener('change',invalidate);$('form').addEventListener('submit',e=>{e.preventDefault();calculate();});$('reset').addEventListener('click',reset);$('export').addEventListener('click',()=>{if(!last)return;const u=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=el('a');a.href=u;a.download='alueuudistuminen99-laskelma.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});reset();
 for(const s of Object.values(d.sources)){const li=el('li');li.append(link(s.title,s.url));if(s.updated)li.append(el('span',' · poiminnan lähdepäivä '+s.updated.slice(0,10)));$('sources').append(li);}for(const s of d.limitations)$('limits').append(el('li',s));
 }catch(e){$('status').textContent=e.message;$('export').disabled=true;}
})();
