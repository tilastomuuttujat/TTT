'use strict';
// Sama hypoteesiverkko eri tutkimusikkunoissa; kattavuus ei ole vaikutuksen voimakkuus.
const ATLAS_IMPACT_HISTORY=(()=>{
 const G=ATLAS_IMPACT,X=ATLAS_CROSS,P=ATLAS_PHENOMENON,V=ATLAS_VERIFICATION,C=ATLAS_CONTEXT;
 const periods=ATLAS_VOCABULARY.periods.map(p=>({...p,future:p.status==='scenario-window'}));
 const getPeriod=id=>periods.find(p=>p.id===id);
 const getEdge=id=>G.edges.find(e=>e.id===id);
 const periodFor=y=>periods.find(p=>p.start<=y&&p.end>=y)||periods[5];
 function normalize(raw){
  const g=raw.g,edge=getEdge(raw.edge)||getEdge(g.edge)||G.edges[0],b=getPeriod(raw.b)||periodFor(g.cross.context.to),a=getPeriod(raw.a)||periods[Math.max(0,periods.indexOf(b)-1)];
  const metricsA=P.profiles[edge.from].series,metricsB=P.profiles[edge.to].series;
  const lag=Number(raw.lag),l=Number.isInteger(lag)&&Math.abs(lag)<=X.maxLag?lag:0;
  return {g:{...g,edge:edge.id},a:a.id,b:b.id,edge:edge.id,ma:metricsA.includes(raw.ma)?raw.ma:metricsA[0],mb:metricsB.includes(raw.mb)?raw.mb:metricsB[0],lag:l};
 }
 function read(search){const g=G.read(search),q=new URLSearchParams(search);return normalize({g,a:q.get('aikakausi-a'),b:q.get('aikakausi-b'),edge:q.get('yhteys'),ma:q.get('mittari-a'),mb:q.get('mittari-b'),lag:q.get('historiaviive')})}
 function write(raw){const s=normalize(raw),q=new URLSearchParams(G.write(s.g));q.set('aikakausi-a',s.a);q.set('aikakausi-b',s.b);q.set('yhteys',s.edge);q.set('mittari-a',s.ma);q.set('mittari-b',s.mb);q.set('historiaviive',s.lag);return '?'+q}
 function context(s,p){return C.normalize({...s.g.cross.context,from:p.start,to:p.end,region:'',peers:''})}
 function windowState(s,p){return {...s.g,cross:X.normalize({...s.g.cross,context:context(s,p)}),edge:s.edge,focus:getEdge(s.edge).from,filter:'kaikki'}}
 function seriesFor(theme,c,sources){
  return P.profiles[theme].series.map(id=>{
   const r=sources.series?.by.get(id),w=r?P.windowFor(r,c):null;
   return {id,title:r?.title||id,unit:r?.unit||'',basis:r?.yearBasis||'',group:r?.group||'',available:w?.available??null,slots:w?.slots??Math.max(0,Math.min(c.to,2025)-c.from+1),first:w?.first||null,last:w?.last||null,url:r?P.seriesRow(r,c,sources.series.sourceMap).url:'',version:r?.commit||''};
  });
 }
 function summarize(rows){return {total:rows.length,available:rows.filter(r=>r.available>0).length,unknown:rows.filter(r=>r.available===null).length,rows}}
 function collect(e,c,sources){
  const ps=[P.profiles[e.from],P.profiles[e.to]],historyIds=[...new Set(ps.flatMap(p=>[...p.history,...p.decisions]))];
  const neonIds=e.kind==='matriisi'?e.anchors:[...new Set(ps.flatMap(p=>p.neon))];
  const items=[];
  for(const id of historyIds){const r=sources.history?.map.get(id);if(!r||r.type==='tulevaisuusskenaario'||!P.overlap(r.year_start,r.year_end,c,2025))continue;items.push({id:'history:'+id,key:id,title:r.title,kind:'Murrosatlas',start:r.year_start,end:r.year_end,from:Math.max(c.from,r.year_start),to:Math.min(c.to,r.year_end,2025),phase:r.year_start<c.from?'jatkuu':'alkaa',url:sources.history.url,version:sources.history.commit})}
  for(const id of neonIds){const r=sources.neon?.map.get(id);if(!r||!P.overlap(r.start,r.end,c,2025))continue;items.push({id:'neon:'+id,key:id,title:r.title,kind:'Neon',start:r.start,end:r.end,from:Math.max(c.from,r.start),to:Math.min(c.to,r.end,2025),phase:r.start<c.from?'jatkuu':'alkaa',status:r.status,url:sources.neon.url,version:sources.neon.commit})}
  const futureIds=[...new Set(ps.flatMap(p=>p.future.map(v=>'tulevaisuus-2026-'+v)))],future=futureIds.map(id=>sources.neon?.map.get(id)).filter(r=>r&&P.overlap(r.start,r.end,c,2050,2026)).map(r=>({id:r.id,title:r.title,start:Math.max(c.from,r.start,2026),end:Math.min(c.to,r.end,2050),status:r.status,url:sources.neon.url,version:sources.neon.commit}));
  return {items:items.sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id)),future}
 }
 function snapshot(s,p,sources,records){
  const c=context(s,p),rs=G.reviews(records,c),themes=Object.fromEntries(G.nodes.map(n=>[n.id,summarize(seriesFor(n.id,c,sources))]));
  const edges=G.edges.map(e=>{
   const f=themes[e.from],t=themes[e.to],a=collect(e,c,sources),assessment=p.future?[]:rs.get(e.id)||[];
   const coverage=p.future?'scenario':!sources.series?'unknown':f.available&&t.available?'both':f.available||t.available?'one':'none';
   return {...e,coverage,fromSeries:{available:f.available,total:f.total},toSeries:{available:t.available,total:t.total},anchors:a.items,future:a.future,assessment,status:G.reviewState(assessment)};
  });
  const a=sources.series?.by.get(s.ma),b=sources.series?.by.get(s.mb),r=!p.future&&a&&b?X.lagged(a,b,c,s.lag):null;
  const lag=r?{r:r.r,n:r.n,lag:r.lag,reason:r.reason,first:r.first,last:r.last}:null;
  return {period:p,context:c,edges,themes,lag};
 }
 function build(raw,sources={},records=[]){
  const s=normalize(raw),snapshots=periods.map(p=>snapshot(s,p,sources,records)),a=snapshots.find(x=>x.period.id===s.a),b=snapshots.find(x=>x.period.id===s.b);
  const rows=G.edges.map(e=>{const left=a.edges.find(x=>x.id===e.id),right=b.edges.find(x=>x.id===e.id);return {id:e.id,from:e.from,to:e.to,left,right,change:a.period.future||b.period.future?'Ei historiallista vertailua':left.status==='none'||right.status==='none'?'Arvio puuttuu':left.status===right.status?'Sama arviointitila':'Arviointitila eroaa'}});
  return {state:s,snapshots,a,b,rows};
 }
 const labels={both:'Sarjoja molemmilta',one:'Sarjoja yhdeltä',none:'Ei sarjahavaintoja',unknown:'Aineisto ei saatavilla',scenario:'Skenaariojakso'};
 return {periods,getPeriod,getEdge,read,write,normalize,context,windowState,seriesFor,collect,build,labels};
})();
