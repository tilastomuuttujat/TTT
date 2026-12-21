'use strict';
const ATLAS_REFORM_EVIDENCE=(()=>{
 const M=typeof ATLAS_REFORMS==='undefined'?require('./uudistussimulaattori-malli.js'):ATLAS_REFORMS;
 const metrics=[
 {id:'need',title:'Ratkaisemattomat avuntarpeet',unit:'kpl',sign:-1,cap:'Suojaava',measure:'Samalla tarpeen määritelmällä kirjatut ratkaisemattomat tapaukset, myös palvelujen ulkopuolelle jääneet.'},
 {id:'recovery',title:'Toimintaan käytettävät palautuvat tunnit',unit:'h',sign:1,cap:'Palauttava',measure:'Sama toimintakykyä kuvaava tuntimääritelmä kummassakin ryhmässä, ei palvelukäyntien määrä.'},
 {id:'renewal',title:'Uuteen toimintaan käytettävät tunnit',unit:'h',sign:1,cap:'Uudistava',measure:'Uuden työn, oppimisen tai muun ennalta määritellyn toiminnan tunnit; ei kaksinkertaista laskentaa.'},
 {id:'net',title:'Julkiset toteutuneet kokonaismenot',unit:'€',sign:-1,cap:'Rahoittava',measure:'Kaikki pilotin kannalta relevantit toteutuneet julkiset menot, myös käynnistys ja ylläpito, yhdenmukainen hintataso ja sektorirajaus.'},
 {id:'staff',title:'Ammattilaisten tekemät tunnit',unit:'h',sign:-1,cap:'Työnjako',measure:'Sama palvelu- ja henkilöstörajaus; vapautunut työaika ei ole kassasäästö.'},
 {id:'shift',title:'Läheisten tai muiden tekemät lisätyötunnit',unit:'h',sign:1,cap:'Työnjako (kasvu = lisäkuorma)',measure:'Kaikkien muiden ryhmien työ, myös palkaton työ; määritelmä ennen ja jälkeen sama.'}
 ];
 const designs=[['context','Konteksti / lähdehavainto'],['before','Ennen–jälkeen ilman vertailuryhmää'],['comparison','Ennen–jälkeen ja vertailuryhmä']];
 const plans={
 'yhteisokortteli':{pilot:'Vertaile yhteisökorttelin asukkaita samankaltaisiin muualla asuviin asukkaisiin.',risk:'Asukasvalikoituminen, palvelutarve, esteettömyys, läheisten kuormitus.',dependencies:['ennaltaehkaisy','resurssipoolit']},
 'resurssipoolit':{pilot:'Vertaile poolin osallistujia vastaaviin osallistujakelpoisiin henkilöihin ilman poolia.',risk:'Käyttöaste, koordinointityö, syrjäytynyt vaihtoehtoinen käyttö.',dependencies:['tyon-organisointi','uusi-tuotanto']},
 'tyon-organisointi':{pilot:'Vertaile osallistujia samankaltaiseen ryhmään ilman uutta työn organisointia.',risk:'Valikoituminen, työn laatu, työpaikkojen korvautuminen ja työpanoksen pysyvyys.',dependencies:['resurssipoolit','uusi-tuotanto'],references:[['Työkykyohjelma 2019–2023: loppuraportti (TEM)','https://urn.fi/URN:ISBN:978-952-327-637-6'],['Työkyvyn tuen tarpeen selvittäminen (TTL)','https://www.ttl.fi/oppimateriaalit/tyokyvyn-tuen-palvelupolku/tyokyvyn-tuen-tarpeen-selvittaminen']]},
 'ennaltaehkaisy':{pilot:'Vertaile varhaista tukea saavien osallistujien tarpeita samankaltaisiin osallistujakelpoisiin henkilöihin ilman uutta tukea.',risk:'Avun tarpeen ja käytön ero, vaikutusviive, hoitoon pääsy.',dependencies:['yhteisokortteli','tyon-organisointi'],references:[['Työkyvyn arviointi osana työkyvyn tukea (TTL)','https://www.ttl.fi/teemat/tyoterveyshuolto/tyokyvyn-tuki/tyokyvyn-arviointi-osana-tyokyvyn-tukea']]},
 'uusi-tuotanto':{pilot:'Vertaile uuden tuotannon piirissä olevia osallistujia vastaavaan ryhmään ilman hanketta.',risk:'Kysyntä, korvautuvat työpaikat, investointimenot ja hyötyjen jakautuminen.',dependencies:['tyon-organisointi','resurssipoolit']}
 };
 const text=(x,max,required=false)=>{if(typeof x!=='string'||x.length>max||required&&!x.trim())throw Error('Täydennä vaaditut lähde- ja rajauskentät.');return x.trim()};
 const num=(x,min,max)=>{if(typeof x!=='number'||!Number.isFinite(x)||x<min||x>max)throw Error('Tarkista luku ja yksikkö.');return x};
 const periods=['t0','t1','c0','c1'];
 function validate(raw){
  if(!raw||!plans[raw.profile]||!metrics.some(m=>m.id===raw.metric)||!designs.some(d=>d[0]===raw.design))throw Error('Valitse uudistus, mittari ja tutkimusasetelma.');
  const source=text(raw.source,1000,true),url=text(raw.url,2000,true),u=new URL(url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('Lähdeosoitteen tulee olla http(s)-osoite ilman tunnuksia.');
  const scope=text(raw.scope,1000,true),limits=text(raw.limits,2000,true);
  const from=num(raw.from,2026,2049),to=num(raw.to,2027,2050);M.years(from,to);
  const rows={};for(const key of raw.design==='comparison'?periods:raw.design==='before'?periods.slice(0,2):[]){const r=raw.rows?.[key];rows[key]={value:num(r?.value,0,1e15),exposure:num(r?.exposure,0.000001,1e9)}}
  const matching=raw.matching===true,review=raw.review===true;
  return {profile:raw.profile,metric:raw.metric,design:raw.design,source,url:u.href,scope,limits,from,to,rows,matching,review};
 }
 function compare(raw,scenario){
  const r=validate(raw),m=metrics.find(m=>m.id===r.metric),s=M.validate(scenario);if(s.profile!==r.profile)throw Error('Skenaarion ja pilotin uudistukset eroavat.');
  const model=M.calculate(s,r.from,r.to),rates=Object.fromEntries(Object.entries(r.rows).map(([k,v])=>[k,v.value/v.exposure]));
  const before=r.design==='context'?null:m.sign*(rates.t1-rates.t0);
  const observed=r.design==='comparison'?before-m.sign*(rates.c1-rates.c0):null;
  const predicted=model.totals.reached>0?model.totals[m.id]/model.totals.reached:null;
  const eligible=r.design==='comparison'&&r.matching&&r.review&&predicted!==null;
  const residual=eligible?observed-predicted:null;
  // Ehdollinen kerroin vain samalle simulaatioparametrille; ei automaattista estimoimista.
  let candidate=null;
  if(eligible&&['need','recovery','renewal','staff','shift'].includes(m.id)){
   const share=m.id==='shift'?1:model.totals.benefiting/model.totals.reached;
   if(share>0){const value=observed/share,f=M.fields.find(f=>f.id===m.id);if(value>=f.min&&value<=f.max)candidate={parameter:m.id,value,benefitingShare:share}}
  }
  return {record:r,scenario:s,metric:m,rates,before,observed,predicted,residual,candidate,eligible,classification:r.design==='context'?'Kontekstinäyttö':r.design==='before'?'Kuvaileva ennen–jälkeen-havainto':eligible?'Vertailuasetelma, käyttäjän tarkistama – ei riippumaton varmennus':'Vertailuasetelma, rajaukset tarkistamatta'};
 }
 function scenarioFromQuery(q,id){const base=M.scenario(id);if(q.get('profile')!==id)return base;const keys=M.fields.map(f=>f.id);if(!keys.some(k=>q.has(k)))return base;if(!keys.every(k=>q.has(k)&&q.get(k).trim()))throw Error('Linkin oletuksista puuttuu kenttiä.');return M.validate({profile:id,basis:'edited',assumptions:Object.fromEntries(keys.map(k=>[k,Number(q.get(k))]))})}
 function simulatorLink(s,from,to){M.years(from,to);const q=new URLSearchParams({a:'baseline',b:s.profile,alku:from,loppu:to,'b.basis':'edited','a.basis':'illustrative'});for(const [k,v] of Object.entries(s.assumptions))q.set('b.'+k,String(v));for(const [k,v] of Object.entries(M.scenario('baseline').assumptions))q.set('a.'+k,String(v));return 'uudistussimulaattori.html?'+q}
 function exportData(result,sourceInfo){return {format:'TTT-uudistusten-todentaminen',version:1,warning:'Käyttäjän ilmoittamat aggregaatit, ei riippumattomasti varmennettu vaikutus tai kausaalinen arvio. Ei luottamusväliä. Ehdollista kerrointa ei oteta automaattisesti käyttöön.',sourceInfo,result}}
 return {metrics,designs,plans,periods,validate,compare,scenarioFromQuery,simulatorLink,exportData};
})();
if(typeof module!=='undefined')module.exports=ATLAS_REFORM_EVIDENCE;
