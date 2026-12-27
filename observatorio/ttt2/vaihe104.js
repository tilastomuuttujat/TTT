(async function(){
'use strict';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;},num=(v,d=1)=>v===null||!Number.isFinite(v)?'—':v.toLocaleString('fi-FI',{maximumFractionDigits:d}),money=v=>v===null?'—':num(v)+' M€';
const card=(title,body)=>{const n=el('article',undefined,'card');n.append(el('h3',title),el('p',body));return n;};
const positions={MK19:[3,1],MK17:[3,2],MK18:[4,3],MK16:[2,3],MK15:[1,4],MK14:[2,4],MK11:[4,4],MK12:[5,4],MK13:[3,5],MK10:[4,5],MK04:[1,5],MK06:[2,5],MK05:[2,6],MK07:[3,6],MK09:[5,6],MK08:[4,7],MK02:[1,7],MK01:[2,7],MK21:[1,8]};
const opt=(value,label)=>{const o=el('option',label);o.value=value;return o;};
try{
 const [a,b]=await Promise.all([fetch('vaihe104.json'),fetch('../data/alueuudistuminen99.json')]);if(!a.ok||!b.ok)throw Error('Aineisto ei latautunut');const r=await b.json(),d=TTT104.validate(await a.json(),r),rs=TTT104.rows(d,r),src=new Map(d.sources.map(x=>[x.id,x]));
 const link=s=>{let n=el('a',s.title);n.href=s.url;return n;},tags=(n,ids)=>{const p=el('p',undefined,'meta');for(const id of ids)p.append(link(src.get(id)),document.createTextNode(' · '));n.append(p);};
 $('status').textContent=rs.length+' maakuntaa · '+d.audit.length+' lähdekoettelua · '+d.hypotheses.length+' hypoteesia · 2024 yhteinen poikkileikkaus';
 $('metric').replaceChildren(...Object.entries(TTT104.metrics).map(([id,t])=>opt(id,t)));$('metric').value='gva';$('region').replaceChildren(...rs.map(x=>opt(x.id,x.name)));$('region').value='MK19';
 const format=(v,key,mode)=>v===null?'—':num(v,mode==='percap'||(key==='population'&&mode==='total')?0:1)+(mode==='share'?' %':mode==='percap'?' €':key==='population'?'':' M€');
 const render=()=>{
  const key=$('metric').value,mode=$('mode').value;if(key==='population'&&mode==='percap'){$('mode').value='share';return render();}
  const rr=TTT104.metricRows(rs,key,mode),max=Math.max(0,...rr.map(x=>Math.abs(x.measure??0))),sel=rs.find(x=>x.id===$('region').value);
  $('legend').textContent=TTT104.metrics[key]+' · '+(mode==='share'?'osuus 19 maakunnan summasta':mode==='total'?'kokonaismäärä':'asukasta kohti')+' · harmaa = puuttuva, ruskea = negatiivinen. Suurin itseisarvo '+format(max,key,mode)+'.';
  $('map').replaceChildren(...rr.map(x=>{const [col,row]=positions[x.id],n=el('button',undefined,'tile'),ratio=max?Math.abs(x.measure??0)/max:0;n.type='button';n.style.gridColumn=col;n.style.gridRow=row;n.style.background=x.measure===null?'#e4e6e5':x.measure<0?'#ead4ad':'hsl(165 34% '+(94-65*ratio)+'%)';n.style.color=ratio>.65&&x.measure>=0?'#fff':'#173d3b';n.setAttribute('aria-pressed',String(x.id===sel.id));n.append(el('span',x.name),el('strong',format(x.measure,key,mode)));n.addEventListener('click',()=>{$('region').value=x.id;render();});return n;}));
  $('comparison').replaceChildren(...['population','gva','turnover','industrial','disposable','property','benefits','investment'].map(k=>{const total=TTT104.share(rs,k),v=sel[k];return card(sel.name+' · '+TTT104.metrics[k],format(v,k,'total')+' · '+format(v===null||total===null?null:v/total*100,k,'share'));}));
  $('table').replaceChildren(...rs.map(x=>{const tr=el('tr');for(const v of [x.name,num(x.population,0),num(x.gva),num(x.turnover),num(x.industrial),num(x.disposable),num(x.investment)])tr.append(el('td',v));return tr;}));
  const pr=r.regions.find(x=>x.id===sel.id);
  $('income-table').replaceChildren(...TTT104.years.map(y=>{const tr=el('tr'),vals=['D11R','D4OMR','D62R','D5K','B6N'].map(k=>TTT104.income(d,sel.id,k,y));for(const v of [y,...vals.map(x=>num(x)),num(vals[4]*1e6/pr.population[y],0)])tr.append(el('td',v));return tr;}));
  $('industries').replaceChildren(...Object.entries({B:'Kaivostoiminta',C:'Valmistava teollisuus',G:'Kauppa',I:'Majoitus ja ravitsemus',J:'Informaatio ja viestintä'}).map(([k,t])=>card(sel.name+' · '+t,money(TTT104.business(d,sel.id,'valueAdded',k)))));
 };
 ['metric','mode','region'].forEach(id=>$(id).addEventListener('change',render));render();
 const l=rs.find(x=>x.id==='MK19'),lr=r.regions.find(x=>x.id==='MK19');
 $('lapland').replaceChildren(card('Yritysten liikevaihto 2025 (ennakkoarvio)','Lähes 17 mrd. €'),card('Toimipaikkojen liikevaihto 2024',money(l.turnover)),card('Toimipaikkojen tuotannon bruttoarvo 2024',money(l.gross)),card('Toimipaikkojen jalostusarvo 2024',money(l.firmVA)),card('Kaikkien sektorien GVA 2024',money(l.gva)),card('Kaikkien sektorien GVA 2025 (ennakollinen)',money(lr.gva2025)));
 $('csv').addEventListener('click',()=>{const fields=['id','name','population','gva','turnover','industrial','disposable','property','benefits','investment'];const data=[fields.join(';'),...rs.map(x=>fields.map(k=>x[k]??'').join(';'))].join('\n');const url=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=url;a.download='ttt104-maakunnat-2024.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 const keys=Object.keys(TTT104.defaults);
 function calc(){try{const v=TTT104.simulate(Object.fromEntries(keys.map(k=>[k,$(k).value.trim()===''?NaN:Number($(k).value)])));$('error').textContent='';$('flowresult').replaceChildren(card('Tuotanto alueella A',money(v.labour+v.surplus)),card('Oletettu paikallinen kohdentuminen',money(v.local)),card('Oletettu muu kohdentuminen',money(v.external)));const local=el('span',undefined,'local'),out=el('span',undefined,'outside'),total=v.local+v.external;local.style.width=total?v.local/total*100+'%':'0%';out.style.width=total?v.external/total*100+'%':'0%';$('flowbar').replaceChildren(local,out);$('flowlabel').textContent='Paikallinen: palkansaajakorvaukset '+money(v.localW)+' + bruttotoimintajäämä '+money(v.localS)+'. Muualle '+money(v.external)+'.';}catch(e){$('error').textContent=e.message;$('flowresult').replaceChildren();$('flowbar').replaceChildren();$('flowlabel').textContent='';}}
 keys.forEach(k=>$(k).addEventListener('input',calc));$('reset').addEventListener('click',()=>{keys.forEach(k=>$(k).value=String(TTT104.defaults[k]));calc();});calc();
 $('audit-status').append(...[...new Set(d.audit.map(x=>x.status))].map(s=>opt(s,s)));$('audit-status').value='all';
 function audit(){const xs=TTT104.filter(d,$('audit-status').value,$('query').value);$('audit-count').textContent=xs.length+' väitettä';$('audit-list').replaceChildren(...xs.map(x=>{const n=card(x.id+' · '+x.claim,x.detail);n.append(el('p',x.status,'meta'),el('p','Tietotarve: '+x.need));tags(n,x.sources);return n;}));}
 $('audit-status').addEventListener('change',audit);$('query').addEventListener('input',audit);audit();
 $('timeline').replaceChildren(...d.timeline.map(x=>{const n=card(x.period+' · '+x.title,x.text);n.className='card era';tags(n,x.sources);return n;}));
 $('hypotheses').replaceChildren(...d.hypotheses.map(x=>{const n=card(x.id+' · '+x.title,x.claim);for(const [t,v] of [['Vastaselitys',x.counter],['Koettelu',x.test],['Väitettä heikentävä havainto',x.falsifier]]){const p=el('p');p.append(el('strong',t+': '),document.createTextNode(v));n.append(p);}tags(n,x.sources);return n;}));
 $('sources').replaceChildren(...d.sources.map(s=>{const n=el('li');n.append(link(s));return n;}));$('limits').replaceChildren(...d.limits.map(x=>el('li',x)));
}catch(e){$('status').textContent='Aineiston lataus epäonnistui: '+e.message;}
})();
