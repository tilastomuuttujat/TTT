'use strict';
// Ankkurit ovat tutkimuskohteita, eivät automaattista näyttöluokitusta.
const ATLAS_VERIFICATION=(()=>{
 const X=ATLAS_CROSS,P=ATLAS_PHENOMENON,C=ATLAS_CONTEXT;
 const id=h=>h.from+'-'+h.to;
 const tests=[
 ['asumismenojen rasituksen kasvu edeltää perheellistymisen lykkääntymistä samoissa ikäryhmissä','Syntyvyyden muutos jatkuu samanlaisena myös ryhmissä, joissa asumisrasitus vähenee.','Ikä- ja asuntomuotokohtaiset kustannukset, esikoisten syntymät, parisuhdetilanne ja tulot.'],
 ['Työsuhteiden epävarmuus edeltää esikoisten syntymisen vähentymistä vertailukelpoisissa ryhmissä.','Perheellistyminen muuttuu yhtä paljon vakaissa kuin epävarmoissa työsuhteissa.','Työsuhteen kesto, ikä, sukupuoli, tulot, esikoisten syntymä ja seuranta.'],
 ['Työpanoksen kasvu näkyy veropohjassa muiden tekijöiden vakioinnin jälkeen.','Veropohjan kehitys irtautuu työpanoksesta myös verokantojen ja suhdanteen huomioimisen jälkeen.','Työtunnit, palkkasumma, verotulot, menot, verokannat ja BKT.'],
 ['Ikärakenteen muutos edeltää rahoitus- tai menotarpeen muutosta, kun työllisyys huomioidaan.','Eri ikärakenteiden alueilla tai ajanjaksoilla ei näy ennakoitua eroa.','Ikäryhmittäinen väestö, työllisyys, veropohja ja ikäkohtaiset menot.'],
 ['Toimintakyvyn tai hoivavastuun muutos edeltää työpanoksen muutosta samoissa ryhmissä.','Työpanoksen muutos selittyy työvoiman kysynnällä eikä toimintakyvyllä tai hoivalla.','Työkyky, hoivavastuu, työaika, työolot ja palvelujen saatavuus.'],
 ['Asumisrasituksen tai työmatkan muutos edeltää muuttoa tai työn vastaanottamisen muutosta.','Työvoiman liikkuvuus ei muutu, vaikka asumisen saavutettavuus muuttuu.','Alueittaiset työpaikat, työmatka, asumismenot ja muuttotiedot.'],
 ['Rahoitusehtojen muutos edeltää palvelujen saavutettavuuden ja myöhempien kustannusten muutosta.','Samanlaiset palvelutulokset saavutetaan eri rahoitusehdoilla, kun tarve ja työnjako huomioidaan.','Palvelujen rahoitus, tarve, jonot, asiakastulokset, kustannussiirtymät.'],
 ['Ikäkohtaisten toimintakyky- ja asumismuutosten jälkeen palvelu- ja läheishoivan tarve muuttuu.','Hoivatarve ei kasva ennakoidusti, kun ikäkohtainen toimintakyky paranee.','Ikäryhmittäinen toimintakyky, asumismuoto, käynnit, omaishoito ja ajankäyttö.']
 ];
 const hypotheses=X.hypotheses.map((h,i)=>({...h,id:id(h),prediction:tests[i][0],challenge:tests[i][1],gap:tests[i][2]}));
 const labels={open:'Ei arvioitu',support:'Tukee alustavasti',challenge:'Haastaa',mixed:'Ristiriitainen',unclear:'Ei ratkaise kysymystä'};
 const dimensions=[['time','Ajallinen järjestys','Edeltääkö ehdotettu syy seurausta? Onko viive uskottava?'],['mechanism','Välittävä mekanismi','Onko välivaiheista näyttöä, ei vain samanaikaisesta muutoksesta?'],['alternatives','Vaihtoehtoiset selitykset','Onko käänteinen vaikutussuunta ja yhteiset taustatekijät tutkittu?'],['quality','Tutkimusnäytön laatu','Mittarin osuvuus, ryhmät, vertailukelpoisuus, lähteen menetelmä ja riippumattomuus.']];
 const verdicts={open:'Avoin',support:'Alustavasti tuettu',challenge:'Haastettu',mixed:'Ristiriitainen'};
 function read(search){const x=X.read(search),q=new URLSearchParams(search),h=hypotheses.find(h=>h.id===q.get('hypoteesi'))||hypotheses.find(h=>(h.from===x.context.theme||h.to===x.context.theme)&&x.themes.includes(h.from)&&x.themes.includes(h.to))||hypotheses.find(h=>h.from===x.context.theme||h.to===x.context.theme)||hypotheses.find(h=>x.themes.includes(h.from)&&x.themes.includes(h.to))||hypotheses[0];return {cross:x,hypothesis:h.id}}
 function write(s){const q=new URLSearchParams(X.write(s.cross));q.set('hypoteesi',s.hypothesis);return '?'+q}
 function choose(s,hid){if(!hypotheses.some(h=>h.id===hid))return s;return {...s,hypothesis:hid}}
 function link(cross,h){return 'todentamismatriisi.html'+write({cross,hypothesis:id(h)})}
 function build(s,sources={}){
  const h=hypotheses.find(h=>h.id===s.hypothesis)||hypotheses[0],c=s.cross.context;
  // Molempien teemojen kuratoidut sarjat, ei ainoastaan vaiheessa 33 valittuja.
  const metrics=[h.from,h.to].flatMap(t=>P.profiles[t].series.map(id=>{
   const r=sources.series?.by.get(id),w=r?P.windowFor(r,c):null;
   return {id:'series:'+id,theme:t,title:r?.title||id,kind:'Tilastosarja',key:id,url:r?P.seriesRow(r,c,sources.series.sourceMap).url:'',unit:r?.unit||'',basis:r?.yearBasis||'',group:r?.group||'',dataClass:r?.dataClass||'',version:r?.commit||'',window:w?{first:w.first,last:w.last,available:w.available,slots:w.slots}:null,available:!!w?.available};
  }));
  const ev=X.events(X.normalize({...s.cross,themes:[h.from,h.to]}),sources);
  const history=ev.historical.map(x=>({id:'history:'+x.id,kind:'Historiallinen ankkuri',key:x.id,title:x.title,start:Math.max(c.from,x.start),end:Math.min(c.to,x.end,2025),sourceStart:x.start,sourceEnd:x.end,url:sources.history.url,version:sources.history.commit,available:true}));
  const neon=h.anchors.map(key=>sources.neon?.map.get(key)).filter(x=>x&&P.overlap(x.start,x.end,c,2025)).map(x=>({id:'neon:'+x.id,kind:'Neon-ilmiö',key:x.id,title:x.title,start:Math.max(c.from,x.start),end:Math.min(c.to,x.end,2025),sourceStart:x.start,sourceEnd:x.end,status:x.status,detail:x.change,url:sources.neon.url,version:sources.neon.commit,available:true}));
  const a=s.cross.a,b=s.cross.b,cat=X.catalogue,am=cat.find(x=>x.id===a),bm=cat.find(x=>x.id===b);
  const related=am&&bm&&((am.theme===h.from&&bm.theme===h.to)||(am.theme===h.to&&bm.theme===h.from));
  let lag=null;if(related&&sources.series?.by.has(a)&&sources.series.by.has(b)){const r=X.lagged(sources.series.by.get(a),sources.series.by.get(b),c,s.cross.lag);lag={a,b,lag:r.lag,r:r.r,n:r.n,first:r.first,last:r.last,reason:r.reason}}
  return {hypothesis:h,context:c,rows:[...metrics,...history,...neon],future:ev.future,lag,related:!!related};
 }
 const empty=()=>({rows:{},dimensions:{},external:'',externalSource:'',limits:'',conclusion:'open',reason:''});
 const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 function evaluate(view,draft){
  const rows=view.rows.filter(r=>r.available).map(r=>{const x=draft.rows[r.id]||{};return {...r,assessment:Object.hasOwn(labels,x.state)?x.state:'open',note:clean(x.note,400)}});
  const dims=dimensions.map(([key,title])=>{const x=draft.dimensions[key]||{};return {key,title,assessment:Object.hasOwn(labels,x.state)?x.state:'open',note:clean(x.note,400)}});
  const assessment=Object.hasOwn(verdicts,draft.conclusion)?draft.conclusion:'open',reason=clean(draft.reason,1200),limits=clean(draft.limits,1200),external=clean(draft.external,1200),externalSource=clean(draft.externalSource,600);
  const items=[...rows,...dims],errors=[];
  if(items.some(x=>x.assessment!=='open'&&!x.note))errors.push('Perustele jokainen merkitty arvio.');
  if(external&&!externalSource||externalSource&&!external)errors.push('Kirjaa ulkoiselle näytölle sekä lähde että sisältö.');
  if(!reason)errors.push('Kirjaa päätelmän perustelu.');
  if(assessment!=='open'&&(!limits||dims.some(x=>x.assessment==='open')))errors.push('Arvioi kaikki neljä kriteeriä ja kirjaa tietopuutteet ennen muuta kuin avointa päätelmää.');
  if(assessment!=='open'&&!rows.some(x=>x.assessment!=='open')&&!external)errors.push('Arvioi vähintään yksi lähde tai lisää ulkoista näyttöä.');
  if(assessment==='support'&&!rows.some(x=>['support','mixed'].includes(x.assessment))&&!external)errors.push('Alustava tuki edellyttää perusteltua tukevaa näyttöä.');
  if(assessment==='challenge'&&!rows.some(x=>['challenge','mixed'].includes(x.assessment))&&!external)errors.push('Haastettu päätelmä edellyttää perusteltua vastanäyttöä.');
  return {rows,dims,assessment,reason,limits,external,externalSource,errors,counts:Object.fromEntries(Object.keys(labels).map(k=>[k,rows.filter(r=>r.assessment===k).length]))};
 }
 return {hypotheses,labels,dimensions,verdicts,read,write,choose,link,build,empty,evaluate};
})();
