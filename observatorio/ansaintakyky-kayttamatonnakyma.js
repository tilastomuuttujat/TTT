'use strict';
const ATLAS_EARNINGS_UNUSED_VIEW=(()=>{
 const M=ATLAS_EARNINGS_UNUSED,D=M.D,$=id=>document.getElementById('unused54-'+id),nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const num=x=>Number.isFinite(x)?nf.format(x):'—',pct=x=>num(x)+' %',count=x=>Number.isFinite(x)?int.format(x):'—',signed=x=>Number.isFinite(x)?(x>0?'+':'')+count(x):'—',pp=x=>Number.isFinite(x)?(x>0?'+':'')+num(x)+' pp':'—',bn=x=>num(x/1000)+' mrd. €',age=x=>x.replace('Y','').replace('-','–');
 function el(tag,t,p,cls){const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cls)n.className=cls;if(p)p.append(n);return n}
 function row(p,values){const tr=el('tr',null,p);values.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function card(id,label,value,caption){const a=el('article',null,$(id),'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function options(id,list,def){for(const [v,label] of list){const o=el('option',label,$(id));o.value=v}$(id).value=def}
 options('peer',[['SE','Ruotsi'],['DK','Tanska'],['NO','Norja']],'SE');options('year',D.years.map(y=>[String(y),String(y)]),'2025');options('metric',[['persons','Henkilöero'],['pp','Työllisyysaste-ero (pp)']],'persons');options('disability-year',[['2024','2024'],['2025','2025']],'2025');
 for(const [k,s] of Object.entries(D.sources)){const a=el('a',s.dataset+' · '+s.updated.slice(0,10),el('li',null,$('sources')));a.href=s.url}
 for(const [label,url] of [['Työvoiman vajauksen määritelmä','https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Labour_market_slack_-_employment_supply_and_demand_mismatch'],['Vaiheen 51 tulonmuodostus ja työpanos','#rahoituskyky'],['Vaiheen 53 työkyvyn tutkimusnäyttö','#kalibrointi']]){const a=el('a',label,el('li',null,$('sources')));a.href=url}
 function heat(c){
  const k=$('metric').value==='persons'?'gap':'delta',fmt=k==='gap'?signed:pp,max=Math.max(1,...c.rows.map(r=>Math.abs(r[k]??0)));
  for(const a of D.ages){const tr=row($('heat'),[age(a)]);for(const r of c.rows.filter(r=>r.age===a)){const n=el('td',fmt(r[k]),tr);if(Number.isFinite(r[k])){const alpha=.08+.30*Math.abs(r[k])/max;n.style.background=r[k]>=0?'rgba(40,109,120,'+alpha+')':'rgba(173,107,59,'+alpha+')';n.setAttribute('title',Math.round(r.fiPopulation)+' henkilöä · '+num(r.fiRate)+' % → '+num(r.peerRate)+' %')}}
   el('td',signed(c.age.find(r=>r.id===a).gap),tr)}
  row($('heat'),['Sarakkeiden henkilöero',...c.education.map(r=>signed(r.gap)),signed(c.net)]);
 }
 function render(){
  for(const id of ['summary','heat','cells','decomp','history','regions'])$(id).replaceChildren();
  const p=$('peer').value,y=Number($('year').value),c=M.compare(p,y),d=c.decomposition;
  $('status').textContent=y+' · '+M.names[p]+' − Suomi · '+c.rows.filter(r=>r.covered).length+'/27 solua · '+(c.rows.some(r=>r.flags.length)?'Lähdelippuja (katso solutaulukko). ':'')+'Kattavuus '+pct(c.coverage)+'.';
  card('summary','Nettoero yhteensä',signed(c.net)+' henkilöä','Ikä × koulutus, verrokin ryhmäasteet Suomessa');
  card('summary','Vain positiiviset erot',signed(c.positiveOnly)+' henkilöä','Ei laskettu negatiivisia eroja mukaan');
  card('summary','Kattava LFS-väestö',count(c.coveredPopulation),pct(c.coverage)+' Suomen 20–64-vuotiaiden LFS-väestöstä');
  card('summary','Koulutusvertailu ilman ikävakiointia',signed(c.coarseNet)+' henkilöä','Vaiheen 53 menetelmä valitulle vuodelle; ei lisätä ikävakioituun');
  heat(c);
  for(const r of c.rows)row($('cells'),[age(r.age),M.eduNames[r.edu],count(r.fiPopulation),pct(r.fiRate),pct(r.peerRate),pp(r.delta),signed(r.gap),r.flags.join(', ')||'—']);
  card('decomp','Työllisyysaste-ero',pp(d.gap),'Yhteiset luokitellut solut');
  card('decomp','Ryhmien sisäinen ero',pp(d.within),'Symmetrinen aste-erokomponentti');
  card('decomp','Ryhmärakenteen ero',pp(d.composition),'Symmetrinen väestöosuuskomponentti');
  for(const yr of D.years){const r=M.compare(p,yr);row($('history'),[yr,signed(r.net),signed(r.positiveOnly),pct(r.coverage),pp(r.decomposition.within),pp(r.decomposition.composition)])}
  const a=M.regions(p);for(const r of a.rows)row($('regions'),[r.name,pct(r.rate),count(r.employed),count(r.population),signed(r.gap)]);
  $('region-note').textContent='Vertailu: '+M.names[p]+' '+pct(a.benchmark)+' (2025, 20–64-vuotiaat). Alueiden erillinen nettoero noin '+signed(a.net)+' henkilöä; ei lisättävä ikä × koulutus -eroihin.';
  renderFiscal();
 }
 for(const c of D.countries){const r=M.slack(c);row($('slack'),[M.names[c],...r.parts.map(a=>count(a.persons)),count(r.total.persons),pct(r.total.rate)])}
 function renderDisability(){ $('disability').replaceChildren();const a=M.disability(Number($('disability-year').value));for(const c of D.countries)row($('disability'),[M.names[c],...['SOME','SEV','SM_SEV'].map(k=>{const r=a.find(x=>x.country===c&&x.level===k);return num(r.gap)+(r.flag?' ('+r.flag+')':'')})])}
 const read=id=>$(id).value.trim()===''?NaN:Number($(id).value),inputs=()=>Object.fromEntries(Object.keys(M.defaults).map(k=>[k,read(k)]));
 function renderFiscal(){
  $('fiscal').replaceChildren();
  try{const r=M.fiscal($('peer').value,inputs());$('fiscal-status').textContent='2025 · '+M.names[r.peer]+' · positiivisten solueron summa '+count(r.positiveGap)+' henkilöä. Ehdollinen staattinen laskelma.';
   card('fiscal','Lisätyötä tekevät',count(r.persons),'Ei ennuste; toteutumisaste oletus');
   card('fiscal','Lisätyötunnit',count(r.hours),pct(r.workVolume)+' kaikista 2025 työtunneista');
   card('fiscal','Lisä-BKT',bn(r.output),'Käyvin 2025 euroin');
   card('fiscal','Lisätulot julkiselle taloudelle',bn(r.revenue),'Syötetty vero- ja maksukertymä');
   card('fiscal','Julkisen talouden nettomuutos',bn(r.net),'Lisätulot miinus oletettu nettomeno');
   card('fiscal','Vuoden 2025 alijäämän kattavuus',pct(r.deficitCoverage),'Laskennallinen uusi rahoitusasema '+bn(r.newBalance));
  }catch(err){$('fiscal-status').textContent=err.message}
 }
 for(const [k,v] of Object.entries(M.defaults)){$(k).value=String(v);$(k).onchange=renderFiscal}
 for(const id of ['peer','year','metric'])$(id).onchange=render;$('disability-year').onchange=renderDisability;
 render();renderDisability();
 return {exportData(){try{return M.exportData({peer:$('peer').value,year:Number($('year').value),disabilityYear:Number($('disability-year').value),inputs:inputs()})}catch(err){return {data:D,error:err.message}}}};
})();
