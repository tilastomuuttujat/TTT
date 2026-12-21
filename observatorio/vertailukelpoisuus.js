'use strict';
const STATUS={
  comparable:['Vertailukelpoinen','Sama julkaisuotos'],
  convertible:['Muunnettavissa','Rajattu todennettu muunnos'],
  conditional:['Ehdollinen','Vertailu vain ilmoitetuin ehdoin'],
  'not-comparable':['Ei vertailukelpoinen','Ei samaa mittaria tai perusjoukkoa'],
  unreviewed:['Tarkistamatta','Riittämätön näyttö']
};
const pairKey=(a,b)=>JSON.stringify([a,b].sort());
const normalize=s=>String(s??'').toLocaleLowerCase('fi');
function matches(q,r,variant,source){const fields=[r.title,r.key,r.id,r.group,r.unit,r.note,variant?.label,variant?.family,source?.label];return normalize(q).trim().split(/\s+/).every(w=>fields.some(f=>normalize(f).includes(w)));}
function classify(a,b,report,lookup=new Map(report.pairs.map(p=>[pairKey(p.a,p.b),p]))){
 if(a.id===b.id)return {status:'unreviewed',mode:'same-record',reason:'Valitsit saman tietueen kahdesti.',conditions:'Valitse toinen tietue, jos haluat arvioida kahden sarjan vertailukelpoisuutta.'};
 const found=lookup.get(pairKey(a.id,b.id));
 if(found){
  const [x,y]=found.a===a.id?[a,b]:[b,a];
  if(x.contentHash!==found.hashA||y.contentHash!==found.hashB)return {status:'unreviewed',reason:'Tarkistuksen lähdeversio on muuttunut.',conditions:'Uusi tarkistus vaaditaan.'};
  return found;
 }
 return {status:'unreviewed',mode:'not-reviewed',reason:'Tälle tietueparille ei ole kirjattu versiokohtaista arviota.',conditions:'Tarkista määritelmä, yksikkö ja nimittäjä, väestöryhmä, alue, aikaperuste, havaintotyyppi, lähdeversio ja yhteiset todelliset havainnot. Sama nimi, avain tai variantti ei riitä.'};
}
function diagnostics(a,b,variants){
 const v1=variants[a.id],v2=variants[b.id], c1=a.coverage||{},c2=b.coverage||{};
 const overlap=[c1.start,c1.end,c2.start,c2.end].every(Number.isFinite)?[Math.max(c1.start,c2.start),Math.min(c1.end,c2.end)]:null;
 const compare=(x,y)=>x==null||x===''||y==null||y===''?'Tieto puuttuu':x===y?'Sama merkintä':'Eri merkintä';
 return [
 ['Määritelmävariantti',v1?.label,v2?.label,v1&&v2?(v1.id===v2.id?'Sama työmääritys':'Eri työmääritys'):'Kohdistus puuttuu'],
 ['Yksikkö',a.unit,b.unit,compare(a.unit,b.unit)],['Lähderyhmä',a.group,b.group,compare(a.group,b.group)],
 ['Aikaperuste',a.yearBasis,b.yearBasis,compare(a.yearBasis,b.yearBasis)],
 ['Aineistotyyppi',a.kind,b.kind,compare(a.kind,b.kind)],['Arvotyyppi',a.dataClass,b.dataClass,compare(a.dataClass,b.dataClass)],
 ['Ilmoitettu aikarajaus',range(c1),range(c2),overlap?(overlap[0]<=overlap[1]?'Yhteinen rajaus '+overlap.join('–')+'; ei havaintotakuu':'Ei yhteistä ilmoitettua rajausta'):'Rajaus epäselvä'],
 ['Lähteen kuvaus',a.note,b.note,'Tarkista lähdemääritelmä'],
 ['Rajauksen peruste',c1.basis,c2.basis,'Ei havaintojen varmennus']
 ];
}
function range(c){return c.start==null&&c.end==null?'':(c.start??'–')+'–'+(c.end??'–');}
function rebase(value,rule){if(!Number.isFinite(value)||!rule||rule.baseValue<=0||!Number.isFinite(rule.baseValue))throw Error('Virheellinen arvo');return value/rule.baseValue*100;}
if(typeof module!=='undefined')module.exports={STATUS,pairKey,classify,diagnostics,rebase,matches};
