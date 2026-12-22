'use strict';
// Ei kausaaliverkko, painotettu vaikuttavuusindeksi tai optimointialgoritmi.
const ATLAS_LEVERAGE=(()=>{
 const R=ATLAS_REFORM_CHOICES,B=ATLAS_BOTTLENECKS,C=ATLAS_CONTEXT;
 const reforms=R.choices.filter(x=>x.id!=='baseline'),candidates=B.candidates;
 const short={
 'yhteisokortteli':'Yhteisökortteli','resurssipoolit':'Resurssipoolit','tyon-organisointi':'Työn organisointi','ennaltaehkaisy':'Ennaltaehkäisy','uusi-tuotanto':'Uusi tuotanto','asumisen-kayttoehdot':'Asumisen käyttöehdot','rahoituksen-valitys':'Rahoituksen välitys',
 'tyon-valittyminen':'Työ ja tulopohja','asumisen-toimintavara':'Asumisen toimintavara','hoivan-vastuu':'Hoivan vastuu','palautumisen-este':'Palautumisen este','investointien-valittyminen':'Investointien välitys','vaeston-tyonjako':'Väestö ja työnjako'
 };
 const get=id=>reforms.find(x=>x.id===id),name=id=>short[id]||id;
 // Jokainen pari on erillinen tutkittava yhteys; vahvistava ja haitallinen mekanismi voivat toteutua samanaikaisesti.
 const pairs=[
 ['asumisen-kayttoehdot','yhteisokortteli','Kohtuuhintainen ja esteetön asuminen voi tehdä yhteisökorttelin saavutettavaksi.','Rakentamisen kustannukset voivat siirtyä vuokriin tai asukasvalinta sulkea eniten apua tarvitsevat ulos.','Vertaa vuokraa, liikkumiskustannuksia, asukaskokoonpanoa, avun saatavuutta ja läheisten aikaa.','Ennen korttelin laajennusta varmista asumisen kokonaisrasitus ja esteettömyys.'],
 ['resurssipoolit','yhteisokortteli','Jaetut tilat ja välineet voivat vähentää erillisen kapasiteetin tarvetta ja tukea arkiapua.','Ylläpito ja koordinointi voivat siirtyä asukkaille tai vapaaehtoisille.','Mittaa tilojen nettokäyttö, koordinointitunnit ja toteutunut ammatillinen hoiva.','Ennen yhteiskäytön varaan rakennettua pilotointia varmista tilat, käyttöehdot ja vastuut.'],
 ['ennaltaehkaisy','yhteisokortteli','Lähellä oleva varhainen tuki voi täydentää yhteisöllistä asumista.','Sama hyöty voidaan laskea kahdesti; ammatillisen tuen korvaaminen naapuriavulla voi kasvattaa tarvetta.','Seuraa samaa asiakasryhmää ja erottele avuntarve, palvelun käyttö, vapaaehtoistyö ja ammattilaistyö.'],
 ['yhteisokortteli','tyon-organisointi','Jos läheisten kuormitus pienenee, aikaa voi vapautua palkkatyöhön; korttelissa voi myös syntyä palvelutehtäviä.','Hoivatehtävät voivat kuormittaa uusia työntekijöitä tai korvata olemassa olevaa palkkatyötä.','Mittaa vapautunut ja uusi nettotyöaika, hoivatarpeen täyttyminen ja työehdot.'],
 ['ennaltaehkaisy','tyon-organisointi','Oikea-aikainen tuki ja sopiva työ voivat yhdessä auttaa palaamaan toimintaan.','Työhön ohjaus ennen toimintakyvyn riittävää tukea voi lisätä kuormitusta tai kiireellisen avun tarvetta.','Seuraa työkykyä, todellista työpanosta, sairauspoissaoloja ja avuntarvetta tuen jälkeen.','Jos työhön paluu edellyttää tukea, varmista sen saavutettavuus ennen työn laajennusta.'],
 ['resurssipoolit','tyon-organisointi','Jaetut välineet ja tilat voivat mahdollistaa tehtävien kokoamisen palkallisiksi töiksi.','Pullonkaula voi siirtyä koordinaattoreihin, eikä toiminta välttämättä vastaa todellista kysyntää.','Erota uudet palkalliset nettotyötunnit, vapaaehtoistyö ja koordinointiaika.','Jos tehtävät riippuvat jaetuista välineistä, varmista kapasiteetti ja käyttöehdot ensin.'],
 ['resurssipoolit','uusi-tuotanto','Olemassa olevien resurssien käyttö voi pienentää tuotannon käynnistämisen investointitarvetta.','Uusi käyttö voi syrjäyttää muuta tuotantoa tai kuluttaa yhteistä kapasiteettia.','Seuraa käyttöastetta, uutta arvonlisää, syrjäytynyttä käyttöä ja ylläpitokustannuksia.','Jos hanke nojaa jaettuun kapasiteettiin, varmista sen käyttökelpoisuus ennen investointia.'],
 ['rahoituksen-valitys','uusi-tuotanto','Rahoitus voi mahdollistaa aidosti uuden kapasiteetin, jos kysyntä ja lisäisyys on osoitettu.','Takaus- ja luottoriski voi siirtyä julkiselle toimijalle; hankkeet voivat toteutua muutenkin.','Vertaa rahoitettuja hankkeita verrokkeihin, nettokapasiteettia, työpanosta ja toteutuneita tappioita.','Jos rahoitus on este, tarkista riskinjako ja lisäisyys ennen sitovaa tuotannollista investointia.'],
 ['tyon-organisointi','uusi-tuotanto','Työn muotoilu ja tuotantohankkeiden kysyntä voivat yhdistää osaamista uusiin työpaikkoihin.','Samaa työpaikkaa voidaan laskea kahdesti tai uusi tuotanto voi syrjäyttää vanhaa työtä.','Erota uudet nettotyötunnit ja palkkasumma työsuhteiden pysyvyyden sekä arvonlisän kanssa.'],
 ['asumisen-kayttoehdot','tyon-organisointi','Asumisen ja työmatkojen kohtuullinen rasitus voi tehdä sopivasta työstä vastaanotettavaa.','Työpaikkojen sijainti voi nostaa asumis- ja liikkumiskustannuksia; tukimuutokset voivat heikentää nettotuloa.','Mittaa kokonaisansiot, asumis- ja liikkumiskulut sekä työhön pääsy.'],
 ['rahoituksen-valitys','resurssipoolit','Vajaakäyttöinen kapasiteetti ja rajattu rahoitus voivat yhdessä mahdollistaa uutta toimintaa.','Välineen käyttöä ja vältettyä investointia ei tule laskea molemmiksi rahasäästöiksi; rahallinen vastuu voi kasvaa.','Seuraa toteutunut rahoitustarve, käyttöaste, ylläpito ja riskit erikseen.'],
 ['asumisen-kayttoehdot','uusi-tuotanto','Asuminen ja työpaikkojen sijainti voivat tukea alueellista työvoiman kohtaantoa.','Kasvava kysyntä voi nostaa asuntojen hintoja ja syrjäyttää pienituloisia.','Vertaa työpaikkojen ja asuntojen saavutettavuutta, asumisrasitusta sekä muuttoa eri tuloryhmissä.'],
 ['rahoituksen-valitys','yhteisokortteli','Rahoituksen ehdot voivat auttaa kattamaan yhteisten tilojen ja esteettömyyden alkuinvestoinnin.','Korko-, takaus- tai ylläpitoriski voi siirtyä vuokriin, kunnalle tai hyvinvointialueelle.','Erota investointikustannus, elinkaarikulut, takaukset, vuokrat ja avuntarve.']
 ].map(([a,b,benefit,risk,test,before])=>({id:a+'--'+b,a,b,benefit,risk,test,before:before||null}));
 const orderPairs=pairs.filter(p=>p.before);
 const overlap=(a,b)=>a.targets.filter(t=>b.targets.includes(t));
 function pair(a,b){return pairs.find(p=>p.a===a&&p.b===b||p.a===b&&p.b===a)||null}
 function normalize(raw={}){
  const base=B.normalize(raw.base),fallback=R.linked(base.id).slice(0,2).map(x=>x.id);
  const selected=reforms.filter(r=>(Array.isArray(raw.selected)?raw.selected:fallback).includes(r.id)).map(r=>r.id);
  const disabled=orderPairs.filter(p=>Array.isArray(raw.disabled)&&raw.disabled.includes(p.id)).map(p=>p.id);
  return {base,selected,disabled};
 }
 function read(search){const q=new URLSearchParams(search);let selected;
  if(q.has('uudistukset'))selected=q.get('uudistukset').split(',');
  else if(q.has('uudistus-a')||q.has('uudistus-b'))selected=[q.get('uudistus-a'),q.get('uudistus-b')].filter(id=>get(id));
  return normalize({base:B.read(search),selected,disabled:q.get('ohita')?.split(',')});
 }
 function write(raw){const s=normalize(raw),q=new URLSearchParams(B.write(s.base));q.set('uudistukset',s.selected.join(','));q.set('ohita',s.disabled.join(','));return '?'+q}
 function layers(ids,edges){
  const remaining=new Set(ids),out=[];
  while(remaining.size){const level=ids.filter(id=>remaining.has(id)&&!edges.some(p=>p.b===id&&remaining.has(p.a)));
   if(!level.length)return {layers:out,cycle:[...remaining]};
   out.push(level);for(const id of level)remaining.delete(id)
  }return {layers:out,cycle:[]}
 }
 function build(raw){
  const state=normalize(raw),selected=reforms.filter(r=>state.selected.includes(r.id)),targets=candidates.map(c=>({id:c.id,title:c.title,primary:c.primary,symptoms:c.symptoms,reforms:selected.filter(r=>r.targets.includes(c.id)).map(r=>r.id)}));
  const selectedPairs=[];for(let i=0;i<selected.length;i++)for(let j=i+1;j<selected.length;j++){const a=selected[i],b=selected[j],p=pair(a.id,b.id);selectedPairs.push({a:a.id,b:b.id,shared:overlap(a,b),relation:p})}
  const applicable=orderPairs.filter(p=>state.selected.includes(p.a)&&state.selected.includes(p.b)),active=applicable.filter(p=>!state.disabled.includes(p.id));
  const absent=orderPairs.filter(p=>!state.selected.includes(p.a)&&state.selected.includes(p.b));
  const covered=targets.filter(t=>t.reforms.length),symptoms=B.symptoms.filter(s=>covered.some(t=>t.symptoms.includes(s.id)));
  const focus=B.get(state.base.id),options=R.linked(focus.id),linkedSelected=selected.filter(r=>r.targets.includes(focus.id));
  const a=linkedSelected[0]?.id||options[0].id,b=linkedSelected[1]?.id||options.find(x=>x.id!==a).id;
  return {state,selected,targets,covered,symptoms,focus,selectedPairs,applicable,active,absent,order:layers(state.selected,active),caps:B.capabilities.map(c=>({...c,targets:targets.filter(t=>t.primary===c.id)})),links:{diagnosis:'pullonkaulat.html'+B.write(state.base),choice:'uudistusvaihtoehdot.html'+R.write({base:state.base,a,b})},limits:'Kohdistukset periytyvät vaiheen 39 kuratoiduista hypoteeseista. Yhteydet, parit ja järjestysehdot ovat tutkittavia oletuksia, eivät vaikutusnäyttöä. Lukumäärät kuvaavat kartan kattavuutta, eivät vaikutusta tai prioriteettia. Järjestys on ehdollisten tarkistusten kerrosjako, ei aikataulu, suositus tai toteutuksen pakollinen järjestys. Puuttuva pari ei merkitse neutraalia vaikutusta. Ei yhteisvaikutusten laskentaa, euroarvioita tai ennusteita.'};
 }
 return {reforms,candidates,short,name,get,pairs,orderPairs,pair,normalize,read,write,layers,build};
})();
