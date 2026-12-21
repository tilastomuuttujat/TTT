'use strict';
// Temaattinen haku: ei syy-yhteyden tai tutkimusnäytön automaattista luokittelua.
const ATLAS_EXPLAIN=(()=>{
 const topics=[
 ['tyo','Työ ja työllisyys','työll työttöm työmarkkin työvoim palkkatyö employment unemployment labour labor job workforce'],
 ['tuotanto','Tuotanto ja tuottavuus','tuotant tuottavu teollisu investoin productivity production industry investment'],
 ['talous','Talous ja rahoitus','talou rahoit luot velka pankki bkt gdp debt financ econom bank'],
 ['tulot','Tulot ja eriarvoisuus','tulo palkka köyh eriarvo gini income wage poverty inequality'],
 ['julkinen','Julkinen talous ja palvelut','julkinen julkisen vero valtion sosiaaliturv palvelu public fiscal tax welfare'],
 ['vaesto','Väestö ja sukupolvet','väest ikäänt huoltosuh demograph population ageing aging'],
 ['syntyvyys','Perheet ja syntyvyys','syntyv perhe laps fertility birth family child'],
 ['asuminen','Asuminen','asumi asunto vuokr omistus housing dwelling rent'],
 ['koulutus','Koulutus ja osaaminen','koulut osaami oppimi education skill school'],
 ['terveys','Terveys ja hoiva','tervey sairau hoiva kotihoito mielentervey health care mortality'],
 ['teknologia','Teknologia ja energia','teknolog digital automaa energia sähkö technology digitalization energy automation'],
 ['muutto','Muuttoliike ja alueet','muuttoliik maahanmuut maaltamuut alueellis kaupungist migrat region urban'],
 ['instituutiot','Instituutiot ja luottamus','instituut luottamu järjestö kansalais demokrat hallinto institution trust civic governance']
 ].map(([id,label,words])=>({id,label,words:words.split(' ')}));
 const words=s=>String(s||'').toLocaleLowerCase('fi').split(/[^\p{L}\p{N}]+/u);
 const matches=(text,topic)=>{const t=topics.find(t=>t.id===topic);return t?t.words.filter(w=>words(text).some(v=>v.startsWith(w))):[]};
 const suggest=text=>topics.map(t=>({id:t.id,n:matches(text,t.id).length})).filter(t=>t.n).sort((a,b)=>b.n-a.n).map(t=>t.id);
 const dates=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a<=b?[a,b]:null;
 const url=s=>'https://github.com/tilastomuuttujat/'+s.repo+'/blob/'+s.commit+'/'+s.path;
 function candidates(m,s,n,manifest){
  const sources=Object.fromEntries(manifest.files.map(f=>[f.id,f])),out=[],themes=new Map(s.themes.map(t=>[t.id,t.name||t.raw?.name||t.id])),phen=new Map(n.phenomena.map(p=>[p.id,p]));
  const add=(source,id,type,title,search,period,note,limits,status,refs=[])=>out.push({id:source+':'+id,source,type,title,search:[title,search].join(' '),period,note:note||'',limits:limits||'',status:status||'ei ilmoitettu',refs,url:url(sources[source]),version:sources[source].commit});
  for(const x of m.items){if(['analyyttinen kehys','sukupolviprofiili','tulevaisuusskenaario'].includes(x.type)||x.year_start>2025)continue;
   const law=/laki|asetus|lakimuutos|lakisäätei/i.test(x.title);
   const p=dates(x.year_start,x.year_end);if(!p)continue;
   add('murros',x.id,law?'law':'history',x.title,(x.domains||[]).join(' '),p,'',law?'Otsikon perusteella säädöksiin liittyvä tapahtuma; lain sisältö, voimaantulo ja vaikutukset tarkistettava erikseen.':'Atlasmerkinnän ajoitus voi kuvata laajaa kehityskulkua.',x.confidence,x.sources||[]);
  }
  for(const x of s.mechanisms){const refs=(x.chain||[]).map(c=>themes.get(c.theme_id)||c.theme_id).filter(Boolean);add('selitys',x.id,'mechanism',x.name,refs.join(' '),null,x.summary,'Mekanismikuvaus ei ole ajoitettu näyttö tästä signaalista.',x.evidence,refs);}
  for(const x of s.hypotheses){const refs=[...(x.supports||[]),...(x.exceptions||[])].map(id=>themes.get(id)||id);add('selitys',x.id,'hypothesis',x.title,refs.join(' '),null,x.claim,'Lähteen omat vastanäyttö- tai rajauskohdat: '+((x.counters||[]).join(' · ')||'ei ilmoitettu')+'; poikkeukset: '+((x.exceptions||[]).map(id=>themes.get(id)||id).join(', ')||'ei ilmoitettu'),[x.verdict,x.confidence].filter(Boolean).join(' / '),refs);}
  for(const x of n.phenomena)add('neon',x.id,'phenomenon',x.title,'',dates(x.start,x.end),x.question,x.learning,[x.kind,x.status].filter(Boolean).join(' / '));
  for(const x of n.transitions){const p=phen.get(x.phenomenon);if(!p)continue;add('neon',x.id,'transition',p.title+' · siirtymä','',dates(x.from,x.to),'',x.unresolved||x.remaining,x.claim,[p.id]);}
  return out;
 }
 function research(d,src){
  if(d.schemaVersion!==1||!d.generatedAt||!Array.isArray(d.evidence?.observations)||!Array.isArray(d.evidence?.concepts))throw Error('Tuntematon Neon-julkaisu');
  return d.evidence.observations.filter(x=>x&&x.id&&x.title).map(x=>({id:'research:'+x.id,source:'research',type:'evidence',title:x.title,search:[x.title,x.kind,x.population].join(' '),period:dates(x.start,x.end),note:[x.finding,x.result,x.value!=null?[x.value,x.unit].filter(Boolean).join(' '):''].filter(Boolean).join(' · '),limits:[x.limitations,x.design,x.population,x.temporalPrecision,x.valueKind].filter(Boolean).join(' · '),status:[x.verification,x.kind].filter(Boolean).join(' / ')||'ei ilmoitettu',url:url(src),originalUrl:x.sourceUrl,version:src.commit,refs:[x.sourceVersion].filter(Boolean)}));
 }
 function classify(c,year){if(!c.period)return 'Ajoittamaton';return c.period[1]<year?'Edeltävä':c.period[0]>year?'Myöhempi – ei aiemman muutoksen selitys':'Signaalivuoden kattava';}
 function find(items,topic,year,radius,query='',type=''){
  const q=query.trim().toLocaleLowerCase('fi');
  return items.filter(c=>!type||c.type===type).map(c=>({...c,matched:matches(c.search,topic),time:classify(c,year),distance:c.period?Math.max(0,c.period[0]-year,year-c.period[1]):Infinity})).filter(c=>c.matched.length&&(!c.period||c.period[0]<=year+radius&&c.period[1]>=year-radius)&&(!q||[c.title,c.note,c.limits,c.id].join(' ').toLocaleLowerCase('fi').includes(q))).sort((a,b)=>a.distance-b.distance||b.matched.length-a.matched.length||a.title.localeCompare(b.title,'fi'));
 }
 function reproduce(p,by,review,scan,comparison,approved=false){
  const from=Number(p.get('alku')),to=Number(p.get('loppu')),year=Number(p.get('vuosi')),factor=Number(p.get('herkkyys')),type=p.get('signaali'),a=by.get(p.get('a')),b=by.get(p.get('b'));
  if(!a||![from,to,year].every(Number.isInteger)||from<1850||to>2050||from>=to||year<from||year>to||![2,3,4].includes(factor))return null;
  let e;if(['turn','shock','shift'].includes(type))e=scan.scanSeries(a,from,to,factor).events.find(e=>e.type===type&&e.year===year);
  if(type==='divergence'&&b&&b!==a&&approved){const plan=comparison.buildPlan([a,b],review,from,to,true);const d=scan.divergence(a,b,plan,factor);if(d.status==='signal'&&d.year===year)e=d;}
  return e?{e,a,b:type==='divergence'?b:null,from,to,year,factor,type}:null;
 }
 return {topics,matches,suggest,candidates,research,find,classify,reproduce};
})();
if(typeof module!=='undefined')module.exports=ATLAS_EXPLAIN;
