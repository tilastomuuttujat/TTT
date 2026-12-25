'use strict';
(async function(){
const M=globalThis.Dependency96,$=id=>document.getElementById(id),el=(tag,value,cls)=>{const a=document.createElement(tag);if(value!==undefined)a.textContent=value;if(cls)a.className=cls;return a;},fmt=(x,n=1)=>Number.isFinite(x)?x.toLocaleString('fi-FI',{maximumFractionDigits:n,minimumFractionDigits:n}):'—';
const labels={arithmetic:'Täysi lineaarinen korvaus',geometric:'Geometrinen',harmonic:'Harmoninen',minimum:'Jäykkä täydentävyys (minimi)'};
const link=s=>{const a=el('a',s.title||s.name||s.dataset);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';return a;};
function card(parent,title,value,desc){const a=el('article');a.append(el('small',title),el('strong',value),el('small',desc));parent.append(a);}
function table(parent,heads,rows){const t=el('table'),h=el('thead'),r=el('tr');heads.forEach(x=>{const th=el('th',x);th.scope='col';r.append(th);});h.append(r);t.append(h);const b=el('tbody');rows.forEach(x=>{const tr=el('tr');x.forEach(v=>tr.append(el('td',String(v))));b.append(tr);});t.append(b);parent.replaceChildren(t);}
function option(select,val,label){const a=el('option',label);a.value=val;select.append(a);}
function bars(parent,title,entries){parent.replaceChildren(el('h3',title));const max=Math.max(100,...entries.map(x=>Math.abs(x[1]??0)));for(const [label,v] of entries){const row=el('div',undefined,'chartrow'),track=el('div',undefined,'horizontal'),bar=el('span');bar.style.width=Number.isFinite(v)?(Math.abs(v)/max*100)+'%':'0%';track.append(bar);track.setAttribute('aria-hidden','true');row.append(el('span',label),track,el('strong',fmt(v)));parent.append(row);}}
try{
 const res=await fetch('data/korvattavuus96.json');if(!res.ok)throw Error('HTTP '+res.status);const d=M.validate(await res.json()),dim=id=>d.dimensions.find(x=>x.id===id).title,short={produced:'Tuotannollinen',human:'Inhimillinen',natural:'Luonto',social:'Sosiaalinen',institutional:'Institutionaalinen'},list=ids=>ids.map(dim).join(', ')||'—';
 $('status').textContent=d.relations.length+' suunnattua yhteyttä · '+d.facts.length+' tutkimushavaintoa · '+d.histories.length+' historiallista esimerkkiä';
 for(const [id,t] of Object.entries(d.types)){const a=el('article',undefined,'box '+id);a.append(el('h3',t.title),el('p',t.description));$('types').append(a);option($('relation-filter'),id,t.title);}
 $('relation-filter').value='all';
 const buttons={};
 function content(r){const a=el('div');a.append(el('span',d.types[r.type].title,'chip '+r.type),el('h3',dim(r.from)+' → '+dim(r.to)),el('p',r.mechanism),el('p','Todentaminen: '+r.test),el('p',r.evidence+' · '+r.limit,'meta'),link(d.sources[r.source]));return a;}
 function select(r){for(const [k,b] of Object.entries(buttons))b.setAttribute('aria-pressed',String(k===r.id));$('relation').replaceChildren(content(r));}
 const t=el('table',undefined,'matrix'),thead=el('thead'),row=el('tr');row.append(el('th','Vaikuttava → kohde'));for(const id of M.ids){const th=el('th',short[id]);th.scope='col';row.append(th);}thead.append(row);t.append(thead);const body=el('tbody');
 for(const from of M.ids){const tr=el('tr'),th=el('th',short[from]);th.scope='row';tr.append(th);for(const to of M.ids){const td=el('td');if(from===to)td.textContent='—';else{const r=d.relations.find(x=>x.from===from&&x.to===to),b=el('button',d.types[r.type].title,r.type);b.type='button';b.setAttribute('aria-label',dim(from)+' → '+dim(to)+': '+d.types[r.type].title);b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>select(r));buttons[r.id]=b;td.append(b);}tr.append(td);}body.append(tr);}t.append(body);$('matrix').append(t);select(d.relations[0]);
 function relationList(){const k=$('relation-filter').value;$('relations').replaceChildren();for(const r of d.relations.filter(x=>k==='all'||x.type===k)){const a=el('article',undefined,'box');a.append(content(r));$('relations').append(a);}}
 $('relation-filter').addEventListener('change',relationList);relationList();
 for(const x of d.facts){const a=el('article',undefined,'box');a.append(el('h3',x.title),el('strong',(x.qualifier?x.qualifier+' ':'')+fmt(x.value,Number.isInteger(x.value)?0:1)+' '+x.unit),el('p',x.scope,'meta'),link(d.sources[x.source]));$('facts').append(a);}
 for(const x of d.dimensions)option($('hist-filter'),x.id,x.title);$('hist-filter').value='all';
 function history(){const id=$('hist-filter').value;$('historical').replaceChildren();for(const x of d.histories.filter(x=>id==='all'||x.dimensions.includes(id))){const a=el('article',undefined,'box era');a.append(el('small',String(x.year)),el('h3',x.title),el('p',x.observation));for(const k of x.dimensions)a.append(el('span',dim(k),'chip'));a.append(el('p',x.limit,'meta'),link(x.source));$('historical').append(a);}}
 $('hist-filter').addEventListener('change',history);history();
 for(const s of d.scenarios)option($('scenario'),s.id,s.title);$('scenario').value='production';for(const p of d.profiles)option($('profile'),p.id,p.title);$('profile').value='balanced';
 for(const id of M.ids){const a=el('fieldset');a.append(el('legend',dim(id)));for(const [k,label,min,max] of [['weight','Suhteellinen paino',0.01,10],['floor','Havainnollistava alaraja',0,200]]){const l=el('label',label),i=el('input');i.id='p-'+id+'-'+k;i.type='number';i.min=min;i.max=max;i.step='any';i.required=true;l.append(i);a.append(l);}$('inputs').append(a);}
 let result=null;
 function invalidate(){result=null;$('export').disabled=true;$('sim-status').textContent='Oletukset muuttuneet. Laske uudelleen.';for(const id of ['results','chart','panokset','paths','stress','annual'])$(id).replaceChildren();}
 function calculate(){
 try{const weights=M.ids.map(id=>{const x=$('p-'+id+'-weight').value;return x===''?NaN:Number(x);}),floors=M.ids.map(id=>{const x=$('p-'+id+'-floor').value;return x===''?NaN:Number(x);}),drop=$('drop').value===''?NaN:Number($('drop').value),scenario=d.scenarios.find(s=>s.id===$('scenario').value);const path=M.trajectory(scenario.params,weights,floors),stress=M.stress(weights,floors,drop),z=path.final;result={scenario:scenario.id,profile:$('profile').value,drop,path,stress};$('results').replaceChildren();
 for(const k of M.keys)card($('results'),labels[k],fmt(z[k]),'Toimintokykyindeksi 2050');card($('results'),'Alarajan alitusvuosia',String(path.breachYears),'2027–2050; ensimmäinen: '+(path.firstBreach??'—'));card($('results'),'Niukin panos',z.bottlenecks.map(id=>short[id]).join(', '),'Indeksin minimi (ei arvostusjärjestys)');
 bars($('chart'),'Korvattavuusoletuksen vaikutus 2050',M.keys.map(k=>[labels[k],z[k]]));
 table($('panokset'),['Panos','Indeksi 2050','Paino %','Alaraja','Alitus'],M.ids.map((id,i)=>[dim(id),fmt(z.values[i]),fmt(z.weights[i]*100),fmt(z.floors[i]),z.below.includes(id)?'Kyllä':'Ei']));
 table($('paths'),['Vaiheen 95 ura 2050',...M.keys.map(k=>labels[k]),'Alarajan alitusvuosia'],d.scenarios.map(s=>{const r=M.trajectory(s.params,weights,floors);return [s.title,...M.keys.map(k=>fmt(r.final[k])),r.breachYears];}));
 table($('stress'),['Panos, menetys '+fmt(drop)+' %',...M.keys.map(k=>labels[k]),'Alarajan alittavat'],stress.map(s=>[dim(s.id),...M.keys.map(k=>fmt(s[k])),list(s.below)]));
 table($('annual'),['Vuosi',...M.ids.map(id=>short[id]),...M.keys.map(k=>labels[k]),'Alarajan alittavat'],path.rows.map(r=>[r.year,...r.values.map(x=>fmt(x)),...M.keys.map(k=>fmt(r[k])),list(r.below)]));
 $('export').disabled=false;$('sim-status').textContent='Laskelma valmis. Oletukset eivät ole empiirisiä kertoimia.';
 }catch(e){invalidate();$('sim-status').textContent=e.message;}}
 function reset(){const p=d.profiles.find(p=>p.id===$('profile').value);M.ids.forEach((id,i)=>{$('p-'+id+'-weight').value=p.weights[i];$('p-'+id+'-floor').value=p.floors[i];});$('drop').value=40;calculate();}
 $('profile').addEventListener('change',reset);$('scenario').addEventListener('change',calculate);$('reset').addEventListener('click',reset);$('inputs').addEventListener('input',invalidate);$('drop').addEventListener('input',invalidate);$('form').addEventListener('submit',e=>{e.preventDefault();calculate();});
 $('export').addEventListener('click',()=>{if(!result)return;const url=URL.createObjectURL(new Blob([JSON.stringify({schema:1,phase:96,kind:'illustrative',...result},null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='korvattavuus96-laskelma.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});reset();
 for(const s of Object.values(d.sources)){const a=el('div',undefined,'source');a.append(link(s));$('sources').append(a);}for(const s of d.limitations)$('limits').append(el('li',s));for(const s of d.sourceFiles)$('hashes').append(el('p',s.file+': '+s.sha256,'hash'));
}catch(e){$('status').textContent='Aineiston tai näkymän lataaminen epäonnistui: '+e.message;}
})();
