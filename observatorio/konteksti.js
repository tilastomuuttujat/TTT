'use strict';
// Yhteinen tutkimuskonteksti. Välitä vain kohdekoodissa todetut parametrit.
const ATLAS_CONTEXT = (() => {
const THEMES=[["","Kaikki teemat"],...ATLAS_VOCABULARY.themes.map(t=>[t.slug,t.label])];
const REGIONS=[["","Ei aluerajausta"],...ATLAS_VOCABULARY.regions.map(r=>[r.slug,r.label])];
const PEERS=[["","Kohteen oletus"],["se-dk","Ruotsi + Tanska"],["se-dk-no","Ruotsi + Tanska + Norja"]];
const DEFAULT={theme:"",from:1990,to:2025,region:"",peers:""};
const keys=["theme","from","to","region","peers"];
const fields={theme:"Teema",from:"Alkuvuosi",to:"Loppuvuosi",region:"Maakunta",peers:"Verrokit"};
const map3={vaesto:"Väestö",syntyvyys:"Väestö",tyo:"Työ",tuotanto:"Tuotanto",talous:"Talous",tulot:"Tulonjako",julkinen:"Julkisen talouden tasapaino",verotus:"Verotus",koulutus:"Koulutus",hyvinvointi:"Hyvinvointi",instituutiot:"Instituutiot",energia:"Energia",teknologia:"Teknologia"};
const map6={...map3,vaesto:"Väestönkehitys",muuttoliike:"Muuttoliike",kaupungistuminen:"Kaupungistuminen",asuminen:"Asumiskustannusrasite",kulttuuri:"Kulttuuri"};
const regional={vaesto:"vaesto",tyo:"tyo",tulot:"tulot",talous:"talous",tuotanto:"talous",ennusteet:"ennusteet"};
const lenses={vaesto:"sukupolvet",syntyvyys:"sukupolvet",julkinen:"talous",talous:"talous",tulot:"eriarvoisuus",hyvinvointi:"palvelut",instituutiot:"luottamus"};
const has=(arr,value)=>arr.some(([id])=>id===value);
const label=(arr,value)=>arr.find(([id])=>id===value)?.[1]||value;
const year=v=>typeof v==="number"?v:typeof v==="string"&&/^\d{4}$/.test(v)?Number(v):NaN;
function normalize(raw={}){
 const c={theme:has(THEMES,raw.theme)?raw.theme:"",region:has(REGIONS,raw.region)?raw.region:"",peers:has(PEERS,raw.peers)?raw.peers:"",from:year(raw.from),to:year(raw.to)};
 if(!Number.isInteger(c.from)||!Number.isInteger(c.to)||c.from<1850||c.to>2050||c.from>=c.to){c.from=DEFAULT.from;c.to=DEFAULT.to}
 return c;
}
function read(search){const p=new URLSearchParams(search);return normalize({theme:p.get("teema"),from:p.get("alku"),to:p.get("loppu"),region:p.get("maakunta"),peers:p.get("verrokit")})}
function write(search,raw){const p=new URLSearchParams(search),c=normalize(raw);for(const [k,v] of Object.entries({teema:c.theme,alku:c.from,loppu:c.to,maakunta:c.region,verrokit:c.peers})){if(v==="")p.delete(k);else p.set(k,String(v))}return "?"+p.toString()}
function summary(c){return [label(THEMES,c.theme),c.from+"–"+c.to,label(REGIONS,c.region),label(PEERS,c.peers)].join(" · ")}
function adapt(x,raw){
 const c=normalize(raw),p=new URLSearchParams();const applied=[],notes=[];const used=new Set();let mode="query";
 const put=(key,param,value,desc)=>{p.set(param,String(value));used.add(key);applied.push(desc)};
 const focus=(min,max,param="vuosi")=>{if(c.to>=min&&c.to<=max)put("to",param,c.to,"Kohdevuosi "+c.to);else notes.push("Kohdevuosi "+c.to+" on näkymän "+min+"–"+max+" ulkopuolella")};
 const range=(min,max,param)=>{const a=Math.max(min,c.from),b=Math.min(max,c.to);if(a<b){p.set(param,a+"-"+b);used.add("from");used.add("to");applied.push("Aikajakso "+a+"–"+b);if(a!==c.from||b!==c.to)notes.push("Aikajakso rajattu näkymän kattamaan jaksoon")}else notes.push("Valittu aikajakso ei sovi näkymään")};
 const peili=(version)=>{const min=1850,max=version===6?2025:2024,starts=version===6?[1850,1900,1950,1980,2000]:[1850,1900,1950,1990];
  if(c.from<=max){const a=starts.filter(v=>v<=c.from).at(-1);if(a!==undefined){put("from","alku",a,"Aikajanan alku "+a);if(a!==c.from)notes.push("Pyydetty alku "+c.from+" → lähin aiempi sallittu aloitus "+a)}}
  if(c.from<=max&&c.to>=min){const y=Math.min(c.to,max);put("to","vuosi",y,"Kohdevuosi "+y);if(y!==c.to)notes.push("Pyydetty loppuvuosi "+c.to+" → kohdevuosi "+y+" (näkymän yläraja)")}
  if(c.from>max)notes.push("Valittu aikaväli on historiallisen peilin ulkopuolella");else notes.push("Kohdevuosi ei rajaa käyrän loppupäätä; mittarien havaintovuodet vaihtelevat");
  if(c.peers)put("peers","verrokit",c.peers,label(PEERS,c.peers));
  if(version===6&&c.theme==="syntyvyys"){put("theme","mittari","vae_fertility_historical","Kokonaishedelmällisyys (pitkä vertailusarja)");}
  else {const t=(version===6?map6:map3)[c.theme];if(t){put("theme","valitut",t,"Teemakäyrä: "+t);if(c.theme==="syntyvyys"||c.theme==="asuminen"||c.theme==="julkinen"||c.theme==="instituutiot"||c.theme==="hyvinvointi")notes.push("Teemavalinta on kohteen laajempi tai rajatumpi mittariryhmä")}}
 };
 switch(x.id){
 case "ttt:observatorio/paattelyverkosto.html":if(c.theme)put("theme","teema",c.theme,label(THEMES,c.theme));break;
 case "ttt:observatorio/ansaintakyky.html":{
  const a=Math.max(1990,c.from),b=Math.min(2050,c.to);
  if(a<b){put("from","alku",a,"Alkuvuosi "+a);put("to","loppu",b,"Loppuvuosi "+b);if(a!==c.from)notes.push("Aikajakso sovitettu vuoteen 1990.");}else notes.push("Valittu aikaväli ei sovi moduuliin.");
  if(c.peers)put("peers","verrokit",c.peers,label(PEERS,c.peers));
  if(c.theme==="tyo")put("theme","teema","tyo","Työ ja työllisyys");
  notes.push("Aikaväli rajaa aikasarjat, ei poikkileikkausta. Ei maakuntarajausta.");break;}
 case "ttt:observatorio/asutusperinto.html":
  put("from","alku",c.from,"Alkuvuosi "+c.from);put("to","loppu",c.to,"Loppuvuosi "+c.to);
  notes.push("Suomen historialliset sarjat rajataan aikaväliin; pohjoismainen vertailu kiinteillä lähdevuosilla, ei maakuntarajausta.");break;
 case "ttt:observatorio/uudistamispolku.html":
 case "ttt:observatorio/vipupisteet.html":
 case "ttt:observatorio/uudistusvaihtoehdot.html":
 case "ttt:observatorio/pullonkaulat.html":
 case "ttt:observatorio/kaannekohdat.html":
 case "ttt:observatorio/vaikutushistoria.html":
 case "ttt:observatorio/vaikutusverkosto.html":
 case "ttt:observatorio/todentamismatriisi.html":
 case "ttt:observatorio/ristiinanalyysi.html":{
  put("from","alku",c.from,"Alkuvuosi "+c.from);put("to","loppu",c.to,"Loppuvuosi "+c.to);
  if(["syntyvyys","tyo","julkinen","asuminen","vaesto","hyvinvointi"].includes(c.theme))put("theme","teema",c.theme,label(THEMES,c.theme));
  notes.push("Valtakunnalliset mittarit; maakuntaa ja verrokkimaita ei sovelleta laskentaan.");break;}
 case "ttt:observatorio/ilmioanalyysi.html":
 case "ttt:observatorio/aineistot.html":{
  put("from","alku",c.from,"Alkuvuosi "+c.from);put("to","loppu",c.to,"Loppuvuosi "+c.to);
  for(const [key,param,labels] of [["theme","teema",THEMES],["region","maakunta",REGIONS],["peers","verrokit",PEERS]])if(c[key])put(key,param,c[key],label(labels,c[key]));
  notes.push(x.id==="ttt:observatorio/ilmioanalyysi.html"?"Rajaukset vaikuttavat kuratoituihin lähdeankkureihin, eivät kaikkien kohdevälineiden omiin rajauksiin.":"Tutkimuskonteksti välitetään, ei automaattista lähdehavaintojen suodatusta.");break;}

 case "ttt:pohjoismainen-peili-6-visuaalinen.html":peili(6);break;
 case "muutoksen-kartta:src/routes/pohjoismainen-peili-3.tsx":peili(3);break;
 case "ttt:alueellinen-eriytyminen.html":{
  mode="hash";range(1990,2025,"jakso");if(c.region)put("region","maakunta",c.region,label(REGIONS,c.region));
  if(regional[c.theme]){const t=regional[c.theme];put("theme","teema",t,"Alueteema: "+({vaesto:"Väestö ja ikärakenne",tyo:"Työ ja työllisyys",tulot:"Tulot ja eriarvoisuus",talous:"Aluetalous",ennusteet:"Väestöennusteet"}[t]));if(c.theme==="tuotanto")notes.push("Tuotanto avataan laajemman aluetalouden teeman kautta")}
  if(c.theme==="ennusteet"){p.delete("jakso");used.delete("from");used.delete("to");const idx=applied.findIndex(s=>s.startsWith("Aikajakso"));if(idx>=0)applied.splice(idx,1);notes.push("Ennustesarjan aikaväli valitaan kohdesovelluksessa")}
  else if(p.has("jakso"))notes.push("Kohde sovittaa pyydetyt vuodet valitun sarjan havaintoihin");
  // Kohde ei tunnista pelkkää maakuntaa ilman teemaa tai jaksoa.
  if(p.has("maakunta")&&!p.has("teema")&&!p.has("jakso")){p.set("teema","vaesto");notes.push("Maakunta avataan kohteen oletusteemassa (väestö)")}
  break;}
 case "muutoksen-kartta:src/routes/skanneri.tsx":if(c.theme==="syntyvyys")put("theme","kohde","gapminder.finland.children_per_woman_total_fertility.v20261026","Kokonaishedelmällisyys");break;
 case "muutoksen-kartta:src/routes/selitykset.tsx":if(c.theme==="syntyvyys")put("theme","ilmio","syntyvyys","Syntyvyyden selitykset");break;
 case "muutoksen-kartta:src/routes/mikroskooppi.tsx":focus(1870,2025);break;
 case "ttt:murrosverkosto.html":mode="hash";if(lenses[c.theme]){put("theme","linssi",lenses[c.theme],"Linssi: "+({sukupolvet:"Sukupolvien väliset suhteet",talous:"Julkisen talouden tasapaino",eriarvoisuus:"Eriarvoisuus",palvelut:"Toimintakyky ja palvelut",luottamus:"Yhteiskunnallinen luottamus"}[lenses[c.theme]]));notes.push("Linssi on teemaa laajempi tai rajatumpi tulkintanäkökulma")}break;
 case "ttt:atlas/murros/arviointikartta.html":
 case "ttt:atlas/murroskartta.html":mode="hash";range(1850,2050,"y");break;
 case "ttt:murrosmatriisi-saadossimulaattori-v6.html":mode="hash";focus(2025,2050,"f");if(p.has("f"))notes.push("Simulaation kohdevuosi, ei toteutuneen vaikutuksen havainto");break;
 case "ttt:simuloi.html":{const a=Math.max(2000,c.from),b=Math.min(2050,c.to);if(a<b){put("from","ls",a,"Elämänpolun alku "+a);put("to","le",b,"Elämänpolun loppu "+b);p.set("year",String(b));if(a!==c.from||b!==c.to)notes.push("Elämänpolun jakso sovitettu simulaattorin aikaväliin");notes.push("Simulaation valinta, ei historiallisten havaintojen suodatus")}break;}
 }
 const pending=keys.filter(k=>(k==="from"||k==="to"||c[k])&&!used.has(k)).map(k=>fields[k]);
 const url=p.size?x.href+(mode==="hash"?"#":x.href.includes("?")?"&":"?")+p.toString():x.href;
 return {url,applied,notes,pending,adapted:p.size>0};
}
return {THEMES,REGIONS,PEERS,DEFAULT,normalize,read,write,summary,adapt};
})();

