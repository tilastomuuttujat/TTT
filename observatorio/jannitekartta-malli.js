'use strict';
// Tutkimusehdot eivät ole automaattisia kykyarvioita tai syy-yhteyksiä.
const ATLAS_TENSIONS=(()=>{
 const C=typeof ATLAS_CAPABILITIES==='undefined'?require('./tilannekuva-malli.js'):ATLAS_CAPABILITIES;
 const T=typeof ATLAS_TIMELINE==='undefined'?require('./tasapainoaikajana-malli.js'):ATLAS_TIMELINE;
 const id=(c,i)=>T.indicators[c][i].id;
 const pairs=[
 ['protect-recover','protect','recover','Työ ja toimeentulo','Välittyykö työn ja kulutuksen kehitys myös turvallisuudeksi?',[
 ['tyo-koyhyys','Työllisyys ja köyhyys',id('recover',1),id('protect',1),1,1,'Työllisyys kasvaa ja köyhyysriski kasvaa.','Tulojen jakauma, työtunnit, kotitalouksien rakenne ja etuuksien taso voivat selittää eroa.'],
 ['kulutus-terveys','Kulutus ja elinajanodote',id('recover',0),id('protect',0),1,-1,'Reaalikulutus kasvaa ja elinajanodote laskee.','Kulutus ei mittaa jakaumaa; epidemiat, väestörakenne ja pitkät vaikutusviiveet on erotettava.']]],
 ['protect-renew','protect','renew','Tehokkuus ja palvelut','Vahvistaako tuotantokyvyn muutos myös ihmisten toimintakykyä?',[
 ['tuottavuus-hoito','Tuottavuus ja hoitoon pääsy',id('renew',3),id('protect',3),1,1,'Työn tuottavuus kasvaa ja jonon vuoksi saamatta jäänyt hoito lisääntyy.','Koko talouden tuottavuus ei mittaa hoivatyön tuottavuutta; palvelutarve, henkilöstö ja hoitoon hakeutuminen voivat muuttua.'],
 ['investointi-terveys','Investoinnit ja elinajanodote',id('renew',0),id('protect',0),1,-1,'Investointien BKT-osuus kasvaa ja elinajanodote laskee.','Investointien kohteet, suhdanne, terveyden kehitys ja vaikutusviiveet on tutkittava erikseen.']]],
 ['protect-fund','protect','fund','Turva ja julkinen rahoitus','Paraneeko talouden tasapaino ilman, että palvelujen saavutettavuus tai ihmisten toimintavara heikkenee?',[
 ['jaama-hoito','Rahoitusjäämä ja hoitojonot',id('fund',1),id('protect',3),1,1,'Julkisen talouden rahoitusjäämä paranee ja jonon vuoksi saamatta jäänyt hoito lisääntyy.','Rahoitusjäämä ei yksin osoita säästötoimia; suhdanne, verot, menot, hoidon tarve ja kustannusten siirtyminen on erotettava.'],
 ['tulot-terveys','Julkiset tulot ja elinajanodote',id('fund',0),id('protect',0),1,-1,'Historiallinen julkisten tulojen BKT-osuus kasvaa ja elinajanodote laskee.','Tulo-osuus muuttuu myös BKT:n muuttuessa. Terveyden laskulla voi olla julkisesta taloudesta riippumattomia syitä.']]],
 ['recover-renew','recover','renew','Tuottavuus ja uuden työn synty','Muuttuuko tuotannon tehostuminen myös työksi ja toimeentuloksi?',[
 ['tuottavuus-tyo','Tuottavuus ja työllisyys',id('renew',3),id('recover',1),1,-1,'Työn tuottavuus kasvaa ja työllisyysaste laskee.','Työtunnit, toimialarakenne, suhdanne ja väestö vaikuttavat. Ei osoita automaation aiheuttamaa työpaikkakatoa.'],
 ['investointi-kulutus','Investoinnit ja reaalikulutus',id('renew',0),id('recover',0),1,-1,'Investointien BKT-osuus kasvaa ja reaalikulutus asukasta kohti laskee.','Investoinneissa ja kulutuksessa voi olla tilapäinen ajoitusero; investointien kohdentuminen ja tulonjako vaativat selvitystä.']]],
 ['recover-fund','recover','fund','Palautuminen ja rahoitustasapaino','Voiko rahoitustasapaino parantua samalla kun työmarkkinoilta syrjäytyminen pitkittyy?',[
 ['jaama-tyottomyys','Rahoitusjäämä ja pitkäaikaistyöttömyys',id('fund',1),id('recover',2),1,1,'Rahoitusjäämä paranee ja pitkäaikaistyöttömyys kasvaa.','Suhdanne, etuuksien ehdot, väestö ja työttömyyden viiveet on arvioitava.'],
 ['tulot-kulutus','Julkiset tulot ja reaalikulutus',id('fund',0),id('recover',0),1,-1,'Historiallinen julkisten tulojen BKT-osuus kasvaa ja reaalikulutus asukasta kohti laskee.','Tulo-osuus ei mittaa verovaikutusta, ja kulutuksen kehitykseen vaikuttavat tulot, hinnat ja säästäminen.']]],
 ['renew-fund','renew','fund','Uudistuminen ja rahoitusvara','Tuottaako uudistuminen myös riittävän taloudellisen perustan?',[
 ['tuottavuus-velka','Tuottavuus ja velkasuhde',id('renew',3),id('fund',3),1,1,'Työn tuottavuus kasvaa ja julkinen velkasuhde kasvaa.','Velkasuhde voi kasvaa esimerkiksi suhdanteen, investointien tai korkojen vuoksi; GMD:n yksikköä ei muunnettu.'],
 ['investointi-tulot','Investoinnit ja julkiset tulot',id('renew',0),id('fund',0),1,-1,'Investointien BKT-osuus kasvaa ja julkisten tulojen BKT-osuus laskee.','Osuuksien muutokset eivät osoita rahoitusvajetta: myös nimittäjä ja yksityinen investointirahoitus vaikuttavat.']]]
 ].map(([id,a,b,title,question,tests])=>({id,a,b,title,question,tests:tests.map(([id,title,x,y,sx,sy,condition,limits])=>({id,title,x,y,sx,sy,condition,limits}))}));
 const labels={match:'Ehto täyttyy',other:'Ehto ei täyty',insufficient:'Liian vähän yhteisiä vuosia',unavailable:'Lähde ei käytettävissä',scenario:'Skenaario – ei mittaritestiä'};
 function test(spec,series,from,to){
  C.range(from,to);
  // Tieto tulevaisuudesta ei ole toteutunut havainto; rajaa myös yli 2025 ulottuva jakso.
  if(from>2025)return {state:'scenario',points:[],available:0,expected:0};
  const end=Math.min(to,2025),expected=end-from+1,x=series?.get(spec.x),y=series?.get(spec.y);
  if(!x||!y)return {state:'unavailable',x:x||null,y:y||null,points:[],available:0,expected};
  const points=[];for(let year=from;year<=end;year++){const a=x.values[year-x.start],b=y.values[year-y.start];if(Number.isFinite(a)&&Number.isFinite(b))points.push({year,x:a,y:b})}
  const first=points[0]||null,last=points.at(-1)||null,available=points.length;
  // Vähintään kolme yhteistä vuosipaikkaa, ei imputointia tai erivuotisia päätepisteitä.
  const dx=available>=3?last.x-first.x:null,dy=available>=3?last.y-first.y:null;
  const state=available<3?'insufficient':Math.sign(dx)===spec.sx&&Math.sign(dy)===spec.sy?'match':'other';
  return {state,points,available,expected,missing:expected-available,first,last,dx,dy,x,y};
 }
 function classify(a,b){if(a==='unknown'||b==='unknown')return 'incomplete';if(a==='mixed'||b==='mixed')return 'conditional';if(a==='strengthen'&&b==='strengthen')return 'joint';if(a==='weaken'&&b==='weaken')return 'bothWeak';return 'tension'}
 const assessmentLabels={tension:'Vastakkaiset arviot',joint:'Molemmat mahdollisesti vahvistuvat',bothWeak:'Molemmat mahdollisesti heikentyvät',conditional:'Ehdollinen / kaksisuuntainen',incomplete:'Toinen tai molemmat arvioimatta'};
 function evaluate(pair,series,records,atlas,from,to){
  const overview=records===null?null:C.overview(records,atlas,from,to);
  const assessments=overview?.assessments.map(v=>({...v,kind:classify(v.a.effects[pair.a].direction,v.a.effects[pair.b].direction)}))||[];
  const counts=overview?Object.fromEntries(Object.keys(assessmentLabels).map(k=>[k,assessments.filter(v=>v.kind===k).length])):null;
  return {pair,tests:pair.tests.map(spec=>({spec,...test(spec,series,from,to)})),counts,assessments,warnings:overview?.warnings||[]};
 }
 function select(id){return pairs.find(p=>p.id===id)||pairs[3]}
 return {pairs,labels,assessmentLabels,test,classify,evaluate,select};
})();
if(typeof module!=='undefined')module.exports=ATLAS_TENSIONS;
