(async function(){
'use strict';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;},append=(parent,...children)=>parent.append(...children),fmt=v=>v===null?'ei tietoa':Number(v.toFixed(3)).toLocaleString('fi-FI'),link=(title,url)=>{const n=el('a',title);n.href=url;return n;};
const M=Pilots98,field=(parent,id,label,min,max,step='any')=>{const l=el('label',label),n=el('input');n.id=id;n.type='number';n.step=step;if(min!==undefined)n.min=min;if(max!==undefined)n.max=max;l.append(n);parent.append(l);};
let d,p,last=null;
const invalidate=()=>{last=null;$('export').disabled=true;$('result').textContent='Syötteet muuttuneet. Laske arvio uudelleen.';};
function itemList(parent,items){parent.replaceChildren(...items.map(x=>el('li',x)));}
function protocol(){
 const node=$('protocol'),dl=el('dl');
 const row=(k,v)=>{dl.append(el('dt',k),el('dd',v));};
 row('Toteuttajavastuu',p.owner);row('Kumppanit',p.partners);row('Kohdejoukko',p.target);row('Kokeiltava ratkaisu',p.intervention);row('Vaikutusketju',p.chain);row('Vasta­selitys',p.alternative);row('Vertailuasetelma',p.design);row('Havainto- tai satunnaistamisyksikkö',p.unit);row('Lähtötaso',p.baseline);row('Seuranta',p.duration);row('Päämittari',p.measure.label+' · '+p.measure.denominator);row('Muut mittarit',p.secondary.join(' · '));row('Yhdenvertaisuus',p.equity);row('Suojaraja',p.guard);row('Keskeyttäminen',p.stop);row('Laajentamisen ehdot',p.scale);
 const refs=el('p');for(const k of p.sources){refs.append(link(d.sources[k].title,d.sources[k].url),el('span',' · '));}
 node.replaceChildren(el('h3',p.title),el('p',p.ability.join(' · '),'meta'),dl,el('p','Vaiheiden 87 ja 89 aiemmat pilotit: '+p.priorLinks.map(x=>x.id+' '+x.title).join('; ')),el('p','Vaiheen 97 portfoliokytkennät: '+p.portfolioLinks.map(x=>x.title).join('; ')),refs);
 $('metric').textContent=p.measure.label+' | hyötysuunta: '+(p.measure.direction===1?'kasvu':'väheneminen')+' | ehdotettu vähimmäishyöty: '+fmt(p.measure.target)+' '+p.measure.unit+'.';
 $('measure-fields').replaceChildren();['Kokeilu ennen','Kokeilu jälkeen','Vertailu ennen','Vertailu jälkeen'].forEach((label,i)=>field($('measure-fields'),'v'+i,label,p.measure.min,p.measure.max));
 $('uncertainty').replaceChildren();field($('uncertainty'),'drift','Oletettu vaihtoehtoisen kehityksen poikkeama, '+p.measure.unit,0,2*(p.measure.max-p.measure.min));field($('uncertainty'),'lower','95 % väli: alaraja (hyötysuunta)');field($('uncertainty'),'upper','95 % väli: yläraja (hyötysuunta)');
}
function select(id){p=d.pilots.find(x=>x.id===id);for(const q of d.pilots)$('pick-'+q.id).setAttribute('aria-pressed',String(q.id===id));protocol();reset();}
function reset(){const x=$('mode').value==='user'?M.empty():M.example(p);const put=(id,v)=>{$(id).value=v===null?'':String(v);};x.values.forEach((v,i)=>put('v'+i,v));for(const k of ['drift','lower','upper'])put(k,x[k]);for(const [k] of M.costFields)put(k,x.costs[k]);for(const [k] of M.checks)$('check-'+k).checked=x.checks[k];$('harm').value=x.harm;calculate();}
function get(id){const v=$(id).value;return v.trim()===''?null:Number(v);}
function calculate(){try{const x={mode:$('mode').value,values:[0,1,2,3].map(i=>get('v'+i)),drift:get('drift'),lower:get('lower'),upper:get('upper'),harm:$('harm').value,checks:Object.fromEntries(M.checks.map(([k])=>[k,$('check-'+k).checked])),costs:Object.fromEntries(M.costFields.map(([k])=>[k,get(k)]))},r=M.assess(p,x),node=$('result');node.setAttribute('data-status',r.status);
 const labels={stop:'Keskeytys / selvitys',hold:'Näyttö avoin',revise:'Muuta tai arvioi lisää',continue:'Rajattu jatkoarviointi',candidate:'Ehdollinen laajentamisarvio'};
 const g=el('div',undefined,'summary');for(const [label,value] of [['Hyötysuuntainen erotusten erotus',fmt(r.effect)+' '+r.unit],['Julkinen nettomenon muutos',fmt(r.publicCash)+' t€'],['Yhteiskunnan resurssikustannuksen muutos',fmt(r.resource)+' t€']]){const card=el('article');card.append(el('span',label),el('strong',value));g.append(card);}
 node.replaceChildren(el('p',x.mode==='synthetic'?'SYNTEETTINEN ESIMERKKI – ei tutkimustulos':'OMAT KOONTILUVUT – ei varmennettu','meta'),el('h3',labels[r.status]),el('p',r.reason),g,el('p','Kokeiluryhmän muutos: '+fmt(r.change)+'; vertailuryhmän muutos: '+fmt(r.comparison)+'.'),el('p','Herkkyysväli (ei luottamusväli): '+(r.sensitivity?r.sensitivity.map(fmt).join(' … '):'ei tietoa')+'; ulkoinen 95 % väli: '+(r.interval?r.interval.map(fmt).join(' … '):'ei tietoa')+'; konservatiivinen alaraja: '+fmt(r.conservative)+'.'),el('p','Palkattoman työn laskennallinen kustannus: '+fmt(r.unpaid)+' t€. Muut resurssit eritelty yllä. Positiivinen kustannus = lisää resurssitarvetta.'),el('p','Avoimet edellytykset: '+(r.missing.join('; ')||'ei merkittyjä avoimia ehtoja')+'.'));
 last={schema:1,phase:98,pilot:p.id,measure:p.measure,inputs:x,result:r,disclaimer:'Ei varmennettu tutkimustulos tai päätös.'};$('export').disabled=false;
 }catch(e){invalidate();$('result').textContent=e.message;}}
 try{
 const res=await fetch('data/kokeilut98.json');if(!res.ok)throw Error('Aineiston haku epäonnistui');d=M.validate(await res.json());
 $('status').textContent=d.pilots.length+' ehdotettua kokeilua · '+d.facts.length+' lähdehavaintoa · ei toteutuneita pilottituloksia';
 for(const q of d.pilots){const a=el('article',undefined,'box'),b=el('button',q.title,'nodebutton');b.id='pick-'+q.id;b.type='button';b.addEventListener('click',()=>select(q.id));a.append(b,el('p',q.chain),el('p',q.duration,'meta'));$('cards').append(a);}
 for(const [k,label] of M.costFields)field($('cost-fields'),k,label+(k==='publicCash'||k==='hours'||k==='hourValue'||k==='budget'?'':' (1 000 €)'),k==='hourValue'?0:undefined);
 for(const [k,label] of M.checks){const l=el('label',undefined,'check'),n=el('input');n.type='checkbox';n.id='check-'+k;l.append(n,el('span',label));$('checks').append(l);}
 itemList($('gate-list'),d.gates);itemList($('limits'),d.limitations);
 for(const f of d.facts){const a=el('article',undefined,'box');a.append(el('h3',f.title),el('p',f.qualifier||fmt(f.value)+' '+f.unit,'big'),el('p',f.scope),link(d.sources[f.source].title,d.sources[f.source].url));$('facts').append(a);}
 for(const s of Object.values(d.sources)){const li=el('li');li.append(link(s.title,s.url));$('sources').append(li);}
 $('form').addEventListener('input',invalidate);$('form').addEventListener('submit',e=>{e.preventDefault();calculate();});$('mode').addEventListener('change',reset);$('reset').addEventListener('click',reset);
 $('export').addEventListener('click',()=>{if(!last)return;const url=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download='kokeilu98-'+p.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 $('mode').value='synthetic';select(d.pilots[0].id);
 }catch(e){$('status').textContent=e.message;$('export').disabled=true;}
})();
