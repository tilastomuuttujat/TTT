'use strict';
(async function(){
const M=globalThis.Wealth94,$=id=>document.getElementById(id),el=(tag,value,cls)=>{const a=document.createElement(tag);if(value!==undefined)a.textContent=value;if(cls)a.className=cls;return a;},fmt=(x,n=1)=>Number.isFinite(x)?x.toLocaleString('fi-FI',{maximumFractionDigits:n,minimumFractionDigits:n}):'—',names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'};
const link=(src)=>{const a=el('a',src.title||src.name||src.dataset);a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';return a;};
function card(parent,title,value,desc){const a=el('article');a.append(el('small',title),el('strong',value),el('small',desc));parent.append(a);}
function table(parent,heads,rows){const t=el('table'),h=el('thead'),r=el('tr');heads.forEach(x=>{const th=el('th',x);th.scope='col';r.append(th);});h.append(r);t.append(h);const b=el('tbody');rows.forEach(x=>{const tr=el('tr');x.forEach(v=>tr.append(el('td',String(v))));b.append(tr);});t.append(b);parent.replaceChildren(t);}
function option(select,val,label){const a=el('option',label);a.value=val;select.append(a);}
function bars(parent,title,entries){parent.replaceChildren(el('h3',title));const max=Math.max(1,...entries.map(x=>Math.abs(x[1]??0)));for(const [label,v,price] of entries){const row=el('div',undefined,'chartrow'),track=el('div',undefined,'horizontal'+(price?' price':'')),bar=el('span');bar.style.width=Number.isFinite(v)?(Math.abs(v)/max*100)+'%':'0%';track.append(bar);track.setAttribute('aria-hidden','true');row.append(el('span',label),track,el('strong',fmt(v)));parent.append(row);}}
let data;
try{
 const res=await fetch('data/arvonmuodostus94.json');if(!res.ok)throw Error('HTTP '+res.status);data=M.validate(await res.json());
 $('status').textContent='Aineisto: '+data.rows.length+' maa-vuosiriviä · '+data.historical.length+' historiallista esimerkkiä · '+data.scenarios.length+' skenaariota.';
 const fi=M.observed(data,'FI',2025);
 card($('summary'),'Suomen nettokiinteän pääoman muodostus 2025',fmt(Number.isFinite(fi.netInvestment)?fi.netInvestment/1000:null)+' mrd. €','Investoinnit − kuluminen, käypä hinta');
 card($('summary'),'Nettopääoman määrä 1995–2025',fmt(Number.isFinite(fi.volumeIndex)?fi.volumeIndex-100:null)+' %','Ketjutettu volyymi');
 card($('summary'),'Jälleenhankinta-arvo 1995–2025',fmt(Number.isFinite(fi.nominalIndex)?fi.nominalIndex-100:null)+' %','Nimellinen muutos, ei markkina-arvo');
 for(const c of data.categories){const box=el('article',undefined,'box route');box.append(el('h3',c.title),el('p',c.meaning),el('p','Mittaa: '+c.measure),el('p',c.test,'meta'));$('categories').append(box);option($('hist-filter'),c.id,c.title);}
 const hh=data.household;$('household').append(el('strong','Tilinpidon ulkopuolinen tuotanto 2022: '+fmt(hh.combined/1000)+' mrd. €'),el('p','Kotitaloustuotanto ja vapaaehtoistyö: '+fmt(hh.shareGDP)+' % tavallisesta BKT:sta, '+fmt(hh.shareExtended)+' % laajennetusta BKT:sta. '+hh.limit),link(data.sources.household));
 function history(){const id=$('hist-filter').value;$('historical').replaceChildren();data.historical.filter(x=>id==='all'||x.categories.includes(id)).forEach(x=>{const a=el('article',undefined,'box era');a.append(el('small',String(x.year)),el('h3',x.title),el('p',x.observation));for(const c of x.categories)a.append(el('span',data.categories.find(y=>y.id===c).title,'chip'));a.append(el('p',x.question),el('p',x.limit,'meta'),link(x.source));$('historical').append(a);});}
 $('hist-filter').value='all';$('hist-filter').addEventListener('change',history);history();
 data.countries.forEach(c=>option($('country'),c,names[c]));for(let y=2025;y>=1995;y--)option($('year'),String(y),String(y));$('country').value='FI';$('year').value='2025';
 const scaled=x=>Number.isFinite(x)?fmt(x/1000):'—';
 function compare(){
 const c=$('country').value,y=Number($('year').value),r=M.observed(data,c,y);$('country-summary').replaceChildren();
 card($('country-summary'),'Bruttoinvestoinnit',scaled(r.investment)+' mrd. €','Käypä hinta');card($('country-summary'),'Pääoman kuluminen',scaled(r.depreciation)+' mrd. €','Käypä hinta');card($('country-summary'),'Nettoinvestoinnit',scaled(r.netInvestment)+' mrd. €',fmt(r.netInvestmentPct)+' % BKT:sta');card($('country-summary'),'Nettokansantuote',scaled(r.netDomesticProduct)+' mrd. €','BKT − kiinteän pääoman kuluminen');
 bars($('indices'),names[c]+' '+y+' · indeksit 1995 = 100',[['Pääomakannan arvo',r.nominalIndex,true],['Pääomakannan määrä',r.volumeIndex],['Arvonlisän määrä',r.gvaVolumeIndex]]);
 table($('comparison'),['Maa '+y,'Nettokiinteät investoinnit, mrd. €','% BKT','Kanta arvo, 1995=100','Kanta määrä, 1995=100','Arvonlisä määrä, 1995=100'],data.countries.map(k=>{const z=M.observed(data,k,y);return [names[k],scaled(z.netInvestment),fmt(z.netInvestmentPct),fmt(z.nominalIndex),fmt(z.volumeIndex),fmt(z.gvaVolumeIndex)];}));
 table($('series'),['Vuosi','Investoinnit milj. €','Kuluminen milj. €','Netto milj. €','Kanta, milj. €','Määräindeksi','Lähdemerkinnät'],data.rows.filter(z=>z.country===c).map(z=>{const o=M.observed(data,c,z.year);return [z.year,fmt(z.investment),fmt(z.depreciation),fmt(o.netInvestment),fmt(z.nominalStock),fmt(o.volumeIndex),Object.entries(z.flags).filter(([,v])=>v).map(([k,v])=>k+': '+v).join('; ')||'—'];}));
 }
 $('country').addEventListener('change',compare);$('year').addEventListener('change',compare);compare();
 const labels={investment:'Investoinnit (% alkukannasta/v)',depreciation:'Kuluminen (% alkukannasta/v)',priceGrowth:'Arvostuksen muutos (%/v)',utilization:'Käyttöaste alussa (%)',targetUtilization:'Käyttöaste tavoite (%)',commonInvestment:'Yhteiseen kapasiteettiin (pistettä/v)',commonDecay:'Yhteisen kapasiteetin kuluminen (%/v)',transfer:'Omistuksen siirto B → A (prosenttiyks.)'};
 data.scenarios.forEach(s=>option($('scenario'),s.id,s.title));$('scenario').value=data.scenarios[0].id;
 for(const [k,[min,max]] of Object.entries(M.ranges)){const l=el('label',labels[k]),i=el('input');i.id='p-'+k;i.type='number';i.min=min;i.max=max;i.step='any';i.required=true;l.append(i);$('inputs').append(l);}
 let result=null;
 function invalidate(){result=null;$('export').disabled=true;$('sim-status').textContent='Oletukset muuttuneet. Laske uudelleen.';for(const id of ['results','bridge','annual'])$(id).replaceChildren();}
 function calculate(){
 try{const p=Object.fromEntries(Object.keys(M.ranges).map(k=>[k,$('p-'+k).value===''?NaN:Number($('p-'+k).value)]));result=M.simulate(p);const z=result.final;
 $('results').replaceChildren();for(const [label,v,desc] of [['Tuotettu kanta',z.q,'Määräindeksi'],['Arvostettu kanta',z.value,'Nimellinen indeksi'],['Käytön tuotos',z.service,'Palveluyksikköä/v'],['Yhteinen kapasiteetti',z.common,'Erillinen indeksi'],['A:n osuus',z.share*100,'% omistuksesta']])card($('results'),label,fmt(v),desc);
 bars($('bridge'),'Arvostetun kannan muutos 2026–2050 (absoluuttisten muutosten palkit; merkki luvussa)',[['Määrän muutosten arvo',z.cumQValue],['Hintamuutosten arvo',z.cumReval,true],['Kokonaismuutos',z.value-100]]);
 table($('annual'),['Vuosi','Määrä','Hinta','Arvo','Määrämuutoksen arvo','Arvostusmuutos','Käyttöaste %','Palveluyksiköt','Yhteinen indeksi','A:n arvo','B:n arvo','Täsmäytysero'],result.rows.map(r=>[r.year,...[r.q,r.price,r.value,r.quantityValue,r.revaluation,r.utilization,r.service,r.common,r.ownerA,r.ownerB,r.balance].map(x=>fmt(x,2))]));$('export').disabled=false;$('sim-status').textContent='Laskelma valmis. Indeksit eivät ole euromääriä.';
 }catch(e){invalidate();$('sim-status').textContent=e.message;}
 }
 function reset(){const p=data.scenarios.find(s=>s.id===$('scenario').value).parameters;for(const [k,v] of Object.entries(p))$('p-'+k).value=v;calculate();}
 $('scenario').addEventListener('change',reset);$('reset').addEventListener('click',reset);$('inputs').addEventListener('input',invalidate);$('form').addEventListener('submit',e=>{e.preventDefault();calculate();});
 $('export').addEventListener('click',()=>{if(!result)return;const url=URL.createObjectURL(new Blob([JSON.stringify({schema:1,phase:94,kind:'illustrative',...result},null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='arvonmuodostus94-laskelma.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 table($('paths'),['Skenaario 2050','Määrä','Arvo','Palveluyksikköä/v','Yhteinen indeksi','A:n osuus %'],data.scenarios.map(s=>{const r=M.simulate(s.parameters).final;return [s.title,...[r.q,r.value,r.service,r.common,r.share*100].map(x=>fmt(x))];}));reset();
 for(const [k,s] of Object.entries(data.sources)){const a=el('div',undefined,'source');a.append(link(s));if(s.updated)a.append(el('p','Lähteen päivitys: '+s.updated,'meta'));$('sources').append(a);}
 for(const s of data.limitations)$('limits').append(el('li',s));for(const s of data.sourceFiles)$('hashes').append(el('p',s.file+': '+s.sha256,'hash'));
}catch(e){$('status').textContent='Aineiston tai näkymän lataaminen epäonnistui: '+e.message;}
})();
