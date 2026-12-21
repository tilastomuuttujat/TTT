'use strict';
// Vertailu on käyttäjän tutkimussuunnitelma. Ei automaattista pisteytystä eikä näyttösuhteita.
const ATLAS_HYPOTHESES=(()=>{
 const KEY='ttt.observatorio.hypoteesivertailu.v1',MAX_H=4,MAX_E=6;
 const directions={support:'Mahdollisesti tukee',challenge:'Mahdollisesti haastaa',context:'Taustatieto / ei näyttösuhdetta'};
 const states={open:'Avoin',review:'Tarkasteltavana',revise:'Tarkennettava',reject:'Hylkäysehdotus'};
 const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
 const str=(v,n)=>{if(typeof v!=='string'||v.length>n)throw Error('Virheellinen tai liian pitkä tekstikenttä (max '+n+').');return v.trim()};
 const ref=v=>{if(v!==''&&!id(v))throw Error('Virheellinen tutkimuspöydän tunniste.');return v};
 const unique=(list)=>new Set(list).size===list.length;
 function blank(){return {version:1,question:'',anchor:'',theme:'',from:1990,to:2025,hypotheses:[],conclusion:''}}
 function alternative(key,title='',record=''){return {id:key,record,title,claim:'',expected:'',falsifier:'',missing:'',state:'open',evidence:[]}}
 function validate(d){
  if(!d||d.version!==1||!Array.isArray(d.hypotheses)||d.hypotheses.length>MAX_H)throw Error('Tuntematon vertailuversio tai liian monta vaihtoehtoa.');
  if(!Number.isInteger(d.from)||!Number.isInteger(d.to)||d.from<1850||d.to>2050||d.from>=d.to)throw Error('Valitse aikaväli 1850–2050; alku ennen loppua.');
  const hypotheses=d.hypotheses.map(h=>{
   if(!h||!id(h.id)||!Object.hasOwn(states,h.state)||!Array.isArray(h.evidence)||h.evidence.length>MAX_E)throw Error('Virheellinen selitysvaihtoehto.');
   const record=ref(h.record),evidence=h.evidence.map(e=>{
    if(!e||!id(e.record)||!Object.hasOwn(directions,e.direction)||e.record===record)throw Error('Virheellinen tai itseensä viittaava näyttökirjaus.');
    const reason=str(e.reason,600);if(!reason)throw Error('Kirjaa näytön suhteen perustelu.');
    const revision=e.revision==null?'':str(e.revision,40);if(revision&&!Number.isFinite(Date.parse(revision)))throw Error('Virheellinen lähdekirjauksen versio.');return {record:e.record,direction:e.direction,reason,revision};
   });
   if(!unique(evidence.map(e=>e.record)))throw Error('Sama kirjaus voi kuulua vaihtoehtoon vain kerran; muokkaa aiempaa arviota.');
   return {id:h.id,record,title:str(h.title,160),claim:str(h.claim,700),expected:str(h.expected,500),falsifier:str(h.falsifier,500),missing:str(h.missing,500),state:h.state,evidence};
  });
  if(!unique(hypotheses.map(h=>h.id))||!unique(hypotheses.filter(h=>h.record).map(h=>h.record)))throw Error('Sama selitysvaihtoehto on mukana kahdesti.');
  return {version:1,question:str(d.question,500),anchor:ref(d.anchor),theme:str(d.theme,80),from:d.from,to:d.to,hypotheses,conclusion:str(d.conclusion,1000)};
 }
 function parse(raw){return validate(JSON.parse(raw))}
 function pack(d){return JSON.stringify(validate(d),null,2)}
 const eligible=r=>r&&['hypoteesi','mekanismi'].includes(r.type);
 function add(d,r,key){if(!eligible(r))throw Error('Valitse hypoteesi tai mahdollinen mekanismi.');if(d.hypotheses.some(h=>h.record===r.id))throw Error('Selitys on jo vertailussa.');return validate({...d,hypotheses:[...d.hypotheses,alternative(key,r.title.slice(0,160),r.id)]})}
 function inspect(d,records){
  const map=new Map(records.map(r=>[r.id,r])),usage=new Map();
  for(const h of d.hypotheses)for(const e of h.evidence)usage.set(e.record,(usage.get(e.record)||0)+1);
  const rows=d.hypotheses.map(h=>{
   const linked=map.get(h.record),evidence=h.evidence.map(e=>{const r=map.get(e.record),present=!!r,hasSource=!!(r?.source||r?.url),stale=present&&!!e.revision&&r.updated!==e.revision,checked=present&&hasSource&&!stale&&r.status==='lahde-tarkistettu';
    return {...e,entry:r||null,present,checked,hasSource,stale,shared:usage.get(e.record)>1};
   });
   const counts={support:0,challenge:0,context:0,missing:0,unchecked:0,checked:0,shared:0};
   for(const e of evidence){if(!e.present){counts.missing++;continue;}counts[e.direction]++;if(e.checked)counts.checked++;else counts.unchecked++;if(e.shared)counts.shared++}
   return {h,linked:linked||null,unresolved:!!h.record&&!linked,counts,evidence};
  });
  return {rows,anchor:map.get(d.anchor)||null,anchorMissing:!!d.anchor&&!map.has(d.anchor)};
 }
 function report(d,records){
  d=validate(d);if(!d.question||d.hypotheses.length<2||d.hypotheses.some(h=>!h.title))throw Error('Kirjaa tutkimuskysymys ja vähintään kaksi nimettyä selitystä.');
  const view=inspect(d,records);
  const refs=[...new Set([d.anchor,...d.hypotheses.flatMap(h=>[h.record,...h.evidence.map(e=>e.record)])].filter(Boolean))];
  const lines=['Tutkimuskysymys: '+d.question,'Rajaus: '+d.from+'–'+d.to+(d.theme?' · '+d.theme:''),'Kohdekirjaus: '+(view.anchor?view.anchor.title+' ['+d.anchor+']':d.anchor?'Puuttuu ['+d.anchor+']':'Ei valittu'),'Käyttäjän alustava arvio; ei automaattista näyttöarviota.'];
  for(const row of view.rows){const h=row.h;lines.push('','VAIHTOEHTO: '+h.title,'Tila: '+states[h.state],h.record?'Lähtökirjaus: '+h.record+(row.linked?' · '+row.linked.title+' · '+row.linked.status:' · PUUTTUU'):'Oma hypoteesi','Väite: '+(h.claim||'Ei täsmennetty'),'Odotettava havainto: '+(h.expected||'Ei kirjattu'),'Mikä haastaisi: '+(h.falsifier||'Ei kirjattu'),'Avoin tieto: '+(h.missing||'Ei kirjattu'));
   for(const e of row.evidence){const r=e.entry;lines.push(directions[e.direction]+' · '+(r?r.title:'PUUTTUVA KIRJAUS')+' ['+e.record+']', 'Perustelu: '+e.reason, r?'Lähteen tila: '+r.status+' · päivitetty '+r.updated+' · '+(r.source||r.url||'Lähde puuttuu'):'Lähde ei ole käytettävissä.', e.stale?'Kirjaus muuttunut liittämisen jälkeen ('+e.revision+'); arvio tarkistettava.':'',e.shared?'Sama kirjaus myös toisessa vaihtoehdossa; ei riippumatonta lisänäyttöä.':'');}
   if(!row.evidence.length)lines.push('Näyttöä ei ole kirjattu.');
  }
  lines.push('','Käyttäjän yhteenveto: '+(d.conclusion||'Ei kirjattu.'),'Selitykset voivat olla samanaikaisesti vaikuttavia. Lukumäärät eivät mittaa näytön laatua eikä puuttuva näyttö kumoa hypoteesia.');
  return {text:lines.join('\n'),refs};
 }
 return {KEY,MAX_H,MAX_E,directions,states,blank,alternative,validate,parse,pack,eligible,add,inspect,report};
})();
if(typeof module!=='undefined')module.exports=ATLAS_HYPOTHESES;
