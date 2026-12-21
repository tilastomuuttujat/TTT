'use strict';
// Kuratoitu tutkimusasetelma, ei automaattista syy- tai vaikutuspäättelyä.
const ATLAS_PHENOMENON=(()=>{
 const E='ttt-turso:eurostat.erkaantuminen.', S='muutos-skanneri:', N='nordic-turso:';
 const profiles={
  syntyvyys:{series:[S+'gapminder.finland.children_per_woman_total_fertility.v20261026',E+'demo_find.e8',S+'safe_corridor.fertility_rate_25_29',S+'safe_corridor.fertility_rate_30_34'],history:['syntyvyyden-rakennemuutos-1969','historiallisen-matala-syntyvyys-2010','aitien-tyomarkkinaeriytyminen-1985'],decisions:['lapsilisa-1948','paivahoitolaki-1973','perheoikeuden-yhdenvertaistuminen-2017'],neon:['vaesto-perhe-perinto-1800','syntyvyys-perheellistymisen-ehdot-2008'],future:['04','32']},
  tyo:{series:[E+'lfsa_ergan.e1',E+'nama_10_lp_ulc.e5',E+'une_ltu_a.e4'],history:['tyomarkkinoiden-sopimusyhteiskunta-1907','1990-luvun-lama','pysyvasti-korkea-tyottomyys-1990'],decisions:['tyovoiman-liikkumisvapaus-1879','tyottomyysturva-1960','elakeuudistukset-2005'],neon:['tyottomyys-rakennemuutosturva-1945','tuottavuusoptimointi-tyopanos-1990','tuottavuuden-hidastuminen-2008'],future:['01','02','03'],regional:'kehakeskus.12ta.sss.over52w.share',nordic:true},
  julkinen:{series:[E+'gov_10dd_edpt1.e24',E+'gov_10a_main.e25','ttt-turso:gmd.2026_09.gen_govdebt_gdp'],history:['rahoitusmarkkinoiden_vapauttaminen','1990-luvun-lama','finanssikriisi-2008'],decisions:['kehysmenettely','valtionyhtioiden_yhtioittaminen','hyvinvointialueet-2023'],neon:['verotus-julkinen-rahoitus-1809','rahoitusmarkkinoiden-vapauttaminen-1980','finanssikriisi-eurokriisi-2008'],future:['06','22']},
  asuminen:{series:[E+'ilc_lvho07a.e16',N+'statfin.tjt12g9.10.2.askras41',N+'statfin.13mz.ksu.01'],history:['asuntopolitiikan-kriisi-1986','asuntomarkkinoiden-alueellinen-jakautuminen','lahioiden-korjausvelka-1990'],decisions:['torpparivapautus-1918','maanhankintalaki-1945','aravalaki-1949'],neon:['asuminen-kaupunki-rahoitus','kotitalouksien-velka-riskinkantokyky-1975'],future:['14','31']},
  vaesto:{series:[S+'owid.finland.population.v20261026',E+'demo_gind.e10',E+'demo_mlexpec.e11'],history:['kaupungistuminen','ruotsiin_muutto','maahanmuutto-murros'],decisions:['maanhankintalaki-1945','valtion-teollisuusyhtiot-ja-aluepolitiikka-1945','pohjoismaiset-tyomarkkinat-1954'],neon:['kaupungistuminen-alueellinen-eriytyminen','maaltamuutto-kaupungistuminen-1950','ikaantyminen-hoivasuhde-2008'],future:['04','13','15']},
  hyvinvointi:{series:[S+'owid.finland.life-expectancy.v20261026',E+'hlth_silc_08.e12',E+'hlth_silc_02.e13',E+'ilc_li02.e14'],history:['hoivan-rakennemuutos-1960','tehostettu-palveluasuminen-1960','vammaisten-itsenainen-asuminen-1990'],decisions:['kansanelakelaki-1937','sairausvakuutus-1963','kansanterveyslaki-1972','hyvinvointialueet-2023'],neon:['kotitalous-tyo-hoiva-toimeentulo-1800','hoivatyo-tyovoimatarve-2010','palkaton-hoiva-asiointi-ajankaytto-2008'],future:['05','24','27'],regional:'thl.sotkanet.4769.share'}
 };
 const fallback={
  historia:'ttt:suomen_rakennemuutosten_atlas.html',peili:'ttt:pohjoismainen-peili-6-visuaalinen.html',
  tilastot:'ttt:observatorio/aikasarjavertailu.html',alueet:'ttt:alueellinen-eriytyminen.html',
  tulevaisuus:'ttt:observatorio/uudistumiskeskus.html',paatokset:'ttt:murrosmatriisi-saadossimulaattori-v6.html',
  mekanismit:'ttt:murrosverkosto.html',havainto:'ttt:observatorio/aineistot.html'
 };
 const directionIds=()=>ATLAS_DIRECTIONS.map(d=>d.id);
 const getProfile=theme=>Object.hasOwn(profiles,theme)?profiles[theme]:null;
 const options=()=>ATLAS_CONTEXT.THEMES.filter(([id])=>id);
 function read(search){
  const q=new URLSearchParams(search),c=ATLAS_CONTEXT.read(search);
  const known=directionIds(),chosen=q.has('suunnat')?q.get('suunnat').split(',').filter(x=>known.includes(x)):known;
  return {context:{...c,theme:c.theme||'syntyvyys'},directions:known.filter(x=>chosen.includes(x)),origin:known.includes(q.get('suunta'))?q.get('suunta'):''};
 }
 function write(s){const c=ATLAS_CONTEXT.normalize(s.context),q=new URLSearchParams(ATLAS_CONTEXT.write('',c));q.set('suunnat',directionIds().filter(id=>s.directions.includes(id)).join(','));if(directionIds().includes(s.origin))q.set('suunta',s.origin);return '?'+q}
 function windowFor(s,c,historical=true){
  if(!s)return null;
  const to=historical?Math.min(c.to,2025):c.to,points=[];
  for(let i=0;i<s.values.length;i++){const year=s.start+i,value=s.values[i];if(year>=c.from&&year<=to&&Number.isFinite(value))points.push({year,value})}
  return {first:points[0]||null,last:points.at(-1)||null,points,available:points.length,slots:Math.max(0,to-c.from+1)};
 }
 function seriesRow(s,c,sourceMap){
  if(!s)return null;const source=sourceMap?.get(s.source);
  return {series:s,window:windowFor(s,c),url:source?'https://github.com/tilastomuuttujat/'+source.repo+'/blob/'+source.commit+'/'+source.path:''};
 }
 function overlap(a,b,c,upper=2050,lower=1850){return Number.isInteger(a)&&Number.isInteger(b)&&Math.max(a,c.from,lower)<=Math.min(b,c.to,upper)}
 function anchors(ids,source,c){return ids.map(id=>source?.map.get(id)).filter(x=>x&&x.type!=='tulevaisuusskenaario'&&overlap(x.year_start,x.year_end,c,2025)).sort((a,b)=>a.year_start-b.year_start)}
 function concepts(ids,source,c,future=false){return ids.map(id=>source?.map.get(id)).filter(x=>x&&overlap(x.start,x.end,c,future?2050:2025,future?2026:1850)).sort((a,b)=>a.start-b.start)}
 function regional(p,c,data){
  if(!p?.regional||!data)return [];
  const label=ATLAS_CONTEXT.REGIONS.find(([id])=>id===c.region)?.[1];
  return [...data.by.values()].filter(s=>s.id.startsWith('ttt-turso:'+p.regional+'.fi-')&&(!c.region||s.title.endsWith(' · '+label))).map(s=>seriesRow(s,c,data.sourceMap));
 }
 // Only two same-definition peer series in locked snapshot, not Finland comparison.
 function peers(p,c,data){
  if(!p?.nordic||!data)return [];
  const ids=['dk','se'].map(country=>'ttt-turso:eurostat.nordics.lfsa_ergan.y25_29.'+country);
  const rows=ids.map(id=>seriesRow(data.by.get(id),c,data.sourceMap)).filter(Boolean);
  if(rows.length!==2)return [];
  const common=rows[0].window.points.filter(a=>rows[1].window.points.some(b=>a.year===b.year)).map(a=>a.year);
  return rows.map(r=>({...r,window:{...r.window,points:r.window.points.filter(x=>common.includes(x.year)),first:r.window.points.find(x=>x.year===common[0])||null,last:r.window.points.find(x=>x.year===common.at(-1))||null,available:common.length}}));
 }
 function links(direction,c){
  const path=ATLAS_PATHS.find(p=>p.theme==='theme:'+c.theme);
  const steps=path?.steps.filter(s=>ATLAS_MODULES.find(m=>m.id===s.module)?.direction===direction)||[];
  const items=steps.map(s=>({id:s.module,question:s.question,task:s.task,context:ATLAS_PATH_STATE.stepContext({context:c},s)}));
  if(!items.some(x=>x.id===fallback[direction]))items.push({id:fallback[direction],context:c});
  return items.map(x=>{const m=ATLAS_MODULES.find(m=>m.id===x.id);return m?{...x,module:m,transfer:ATLAS_CONTEXT.adapt(m,x.context)}:null}).filter(Boolean);
 }
 function build(s,sources={}){
  const c=s.context,p=getProfile(c.theme),data=sources.series;
  const path=ATLAS_PATHS.find(p=>p.theme==='theme:'+c.theme);
  const ds=directionIds().filter(id=>s.directions.includes(id));
  const evidence={historia:anchors(p?.history||[],sources.history,c),paatokset:anchors(p?.decisions||[],sources.history,c),tilastot:(p?.series||[]).map(id=>seriesRow(data?.by.get(id),c,data?.sourceMap)).filter(Boolean),mekanismit:concepts(p?.neon||[],sources.neon,c),tulevaisuus:concepts((p?.future||[]).map(id=>'tulevaisuus-2026-'+id),sources.neon,c,true),peili:peers(p,c,data),alueet:regional(p,c,data),havainto:[]};
  const cards=ATLAS_DIRECTIONS.filter(d=>ds.includes(d.id)).map(d=>({...d,evidence:evidence[d.id],links:links(d.id,c)}));
  return {context:c,profile:!!p,path,question:path?.question||'Mitä valitusta teemasta voidaan päätellä eri tarkastelusuunnissa?',cards};
 }
 function ownRecords(records,c){return records.filter(r=>r.context.theme===c.theme&&overlap(r.context.from,r.context.to,c)&&(!c.region||r.context.region===c.region)&&(!c.peers||r.context.peers===c.peers)).sort((a,b)=>b.updated.localeCompare(a.updated))}
 return {profiles,fallback,options,read,write,windowFor,seriesRow,overlap,build,ownRecords,links};
})();
