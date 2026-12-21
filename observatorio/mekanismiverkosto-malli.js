'use strict';
// Verkosto näyttää kirjauksien suhteita; ei tee kausaalista päättelyä eikä näyttöpisteytystä.
const ATLAS_MECHANISMS=(()=>{
 const roles={case:'Vertailu',mechanism:'Selitys / mekanismi',evidence:'Havainto / lähde',other:'Muu kirjaus',missing:'Puuttuva kirjaus'};
 const kinds={alternative:'Vertailun vaihtoehto',anchor:'Tutkimuskohde',support:'Mahdollisesti tukee',challenge:'Mahdollisesti haastaa',context:'Taustatieto',legacy:'Vanhan koosteen viittaus',tukee:'Tutkimuspöytä: tukee',haastaa:'Tutkimuspöytä: haastaa','mahdollinen-vaikutus':'Ehdotettu vaikutussuhde',ajallinen:'Ajallinen yhteys',tarkentaa:'Tarkentaa',liittyy:'Liittyy'};
 const rec=id=>'r:'+id,alt=(caseId,hId)=>'a:'+caseId+':'+hId;
 const legacy=r=>r.id.startsWith('hvp-')&&r.source.startsWith('Käyttäjän hypoteesivertailu');
 function build(records,H,D){
  const map=new Map(records.map(r=>[r.id,r])),nodes=new Map(),edges=[],cases=[],gaps=[],warnings=[];
  const ensure=(id,role,record=null,title='')=>{
   let n=nodes.get(id);if(!n){n={id,recordId:record?.id|| (id.startsWith('r:')?id.slice(2):''),title:title||record?.title||'Puuttuva kirjaus · '+id.slice(2),roles:new Set(),cases:new Set(),status:record?.status||'',missing:id.startsWith('r:')&&!record,source:record?.source||'',record};nodes.set(id,n)}
   n.roles.add(role);return n;
  };
  const nrec=(id,role)=>ensure(rec(id),role,map.get(id));
  const edge=(from,to,kind,reason='',extra={})=>{if(from===to)return;edges.push({from,to,kind,reason,...extra})};
  const use=(n,id)=>n.cases.add(id);
  for(const r of records){
   if(r.comparison!==undefined){
    const cn=nrec(r.id,'case');let d;
    try{d=H.parse(r.comparison);if(!d.question||d.hypotheses.length<2||d.hypotheses.some(h=>!h.title))throw Error('Vertailuotos keskeneräinen');}
    catch(e){warnings.push({id:r.id,title:r.title,message:e.message});cases.push({id:r.id,title:r.title,structured:false,invalid:true,from:r.context.from,to:r.context.to,theme:r.context.theme});continue}
    const view=H.inspect(d,records);cases.push({id:r.id,title:d.question,structured:true,from:d.from,to:d.to,theme:d.theme});
    if(d.anchor){const a=nrec(d.anchor,'other');use(a,r.id);edge(cn.id,a.id,'anchor','Vertailuun tallennettu kohdekirjaus',{caseId:r.id,status:'viite'})}
    for(const row of view.rows){const h=row.h,n=h.record?nrec(h.record,'mechanism'):ensure(alt(r.id,h.id),'mechanism',null,h.title);use(n,r.id);
     edge(cn.id,n.id,'alternative',h.claim||'Selitysväitettä ei täsmennetty',{caseId:r.id,status:'vaihtoehto',title:h.title,claim:h.claim});
     const missing=[];if(row.unresolved)missing.push('Lähtökirjaus puuttuu');if(!h.claim)missing.push('Väitettä ei täsmennetty');if(!h.expected)missing.push('Odotettua havaintoa ei kirjattu');if(!h.falsifier)missing.push('Haastavaa havaintoa ei määritelty');if(h.missing)missing.push(h.missing);
     if(!row.evidence.some(e=>e.direction==='support'&&e.present))missing.push('Ei kirjattua mahdollista tukea');
     if(!row.evidence.some(e=>e.direction==='challenge'&&e.present))missing.push('Ei kirjattua mahdollista haastetta');
     for(const e of row.evidence){const en=nrec(e.record,'evidence');use(en,r.id);const status=!e.present?'puuttuu':e.stale?'muuttunut':e.checked?'lähde merkitty tarkistetuksi':'tarkistettava';
      edge(en.id,n.id,e.direction,e.reason,{caseId:r.id,status,revision:e.revision||'',missing:!e.present,stale:e.stale});
      if(!e.present||e.stale)missing.push((e.present?'Lähdekirjaus muuttunut: ':'Lähdekirjaus puuttuu: ')+en.title);
     }
     if(missing.length)gaps.push({caseId:r.id,nodeId:n.id,title:h.title,items:missing});
    }
   }else if(legacy(r)){
    const cn=nrec(r.id,'case');cases.push({id:r.id,title:r.title,structured:false,invalid:false,from:r.context.from,to:r.context.to,theme:r.context.theme});
    for(const id of r.refs){const rr=map.get(id),n=nrec(id,rr&&['mekanismi','hypoteesi'].includes(rr.type)?'mechanism':'other');use(n,r.id);edge(cn.id,n.id,'legacy','Vanha tekstikooste: viittauksen roolia ei päätelty.',{caseId:r.id,status:'luokittelematon'})}
   }
   if(['mekanismi','hypoteesi'].includes(r.type))nrec(r.id,'mechanism');
  }
  // Sisällytä vain verkoston lähtösolmuihin liittyvät eksplisiittiset suhteet. Ei rekursiivista kaikkien kirjausten avaamista.
  const relevant=new Set(nodes.keys());
  for(const e of D.edges(records)){if(e.legacy||(!relevant.has(rec(e.from))&&!relevant.has(rec(e.target))))continue;
   const a=nrec(e.from,'other'),b=nrec(e.target,'other');
   edge(a.id,b.id,e.type,e.reason,{status:e.status,relationId:e.id,source:e.source,url:e.url,missing:a.missing||b.missing});
  }
  const normalized=[...nodes.values()].map(n=>({...n,roles:[...n.roles],cases:[...n.cases],role:n.missing?'missing':n.roles.has('case')?'case':n.roles.has('mechanism')?'mechanism':n.roles.has('evidence')?'evidence':'other'}));
  const caseMap=new Map(cases.map(c=>[c.id,c]));
  // Uudelleenkäyttö ei ole riippumatonta tutkimusnäyttöä. Tarkka tunniste, ei nimen samankaltaisuuteen perustuva yhdistäminen.
  const recurring=normalized.filter(n=>n.role==='mechanism'&&n.cases.filter(id=>caseMap.get(id)?.structured).length>1).sort((a,b)=>b.cases.length-a.cases.length||a.title.localeCompare(b.title,'fi'));
  const shared=normalized.filter(n=>!n.missing&&n.roles.includes('evidence')&&n.cases.filter(id=>caseMap.get(id)?.structured).length>1);
  return {nodes:normalized,edges,cases,gaps,warnings,recurring,shared};
 }
 function view(g,{caseId='',nodeId='',kind=''}={}){
  let edges=g.edges.filter(e=>!caseId||e.caseId===caseId);
  let ids=new Set(caseId?[rec(caseId)]:g.nodes.map(n=>n.id));
  if(caseId)for(const e of edges){ids.add(e.from);ids.add(e.to)}
  // Kohdevertailun eksplisiittiset suhteet vain sen jäsenien välillä (ei muiden vertailujen näyttöarvioita).
  if(caseId)edges.push(...g.edges.filter(e=>!e.caseId&&ids.has(e.from)&&ids.has(e.to)));
  if(kind)edges=edges.filter(e=>e.kind===kind);
  if(nodeId){edges=edges.filter(e=>e.from===nodeId||e.to===nodeId);ids=new Set([nodeId]);for(const e of edges){ids.add(e.from);ids.add(e.to)}}
  if(kind&&!nodeId){ids=new Set();for(const e of edges){ids.add(e.from);ids.add(e.to)}}
  return {nodes:g.nodes.filter(n=>ids.has(n.id)),edges,gaps:g.gaps.filter(x=>(!caseId||x.caseId===caseId)&&(!nodeId||x.nodeId===nodeId))};
 }
 function temporal(a,b){if(!a||!b)return null;const x=a.context,y=b.context;if(!x||!y)return null;return x.to<y.from?{kind:'ennen',gap:y.from-x.to}:y.to<x.from?{kind:'jälkeen',gap:x.from-y.to}:{kind:'limittäin',gap:0}}
 function lagDraft({from,to,min,max,reason,source,url,id,now},records,D){
  if(from===to||!records.some(r=>r.id===from)||!records.some(r=>r.id===to))throw Error('Valitse kaksi eri olemassa olevaa kirjausta.');
  if(!Number.isInteger(min)||!Number.isInteger(max)||min<0||max<min||max>200)throw Error('Arvioitu viive: kokonaisluvut 0–200, min ≤ max.');
  if(typeof reason!=='string'||!reason.trim()||reason.length>3000)throw Error('Kirjaa viiveoletuksen perustelu (enintään 3000 merkkiä).');
  return D.upsertRelation(records,from,{id,target:to,type:'mahdollinen-vaikutus',status:'ehdotettu',reason:'Käyttäjän viiveoletus '+min+'–'+max+' vuotta (ei mitattu vaikutusviive). '+reason.trim(),source:source||'',url:url||'',created:now,updated:now});
 }
 return {roles,kinds,build,view,temporal,lagDraft,rec};
})();
if(typeof module!=='undefined')module.exports=ATLAS_MECHANISMS;
