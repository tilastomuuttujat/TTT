'use strict';
const PALETTE=['#197f79','#b85b30','#6553a2'];
const KEY=(a,b)=>JSON.stringify([a,b].sort());
const valid=v=>typeof v==='number'&&Number.isFinite(v);
function valueAt(s,y){return s&&Number.isInteger(y)&&y>=s.start&&y<s.start+s.values.length?s.values[y-s.start]:null;}
function interval(series){return series.length?[Math.min(...series.map(s=>s.start)),Math.max(...series.map(s=>s.start+s.values.length-1))]:[1850,2025];}
function years(from,to){return Array.from({length:to-from+1},(_,i)=>from+i);}
function reviewPairs(series,review){
 const by=new Map(review.pairs.map(p=>[KEY(p.a,p.b),p])), pairs=[];
 for(let i=0;i<series.length;i++)for(let j=i+1;j<series.length;j++){
  const a=series[i],b=series[j],p=by.get(KEY(a.id,b.id));
  const ok=p&&((p.a===a.id&&p.hashA===a.contentHash&&p.hashB===b.contentHash)||(p.a===b.id&&p.hashA===b.contentHash&&p.hashB===a.contentHash));
  pairs.push({a:a.id,b:b.id,assessment:ok?p:{status:'unreviewed',reason:'Paria ei ole arvioitu tällä lähdeversiolla.',conditions:'Ei yhteistä asteikkoa tai laskennallista eroa.'}});
 }
 return pairs;
}
function buildPlan(series,review,from,to,accepted=false){
 const ids=new Set(series.map(s=>s.id));if(ids.size!==series.length||series.length>3||!Number.isInteger(from)||!Number.isInteger(to)||from>to||to-from>1000)throw Error('Virheellinen vertailun rajaus');
 const pairs=reviewPairs(series,review),common=years(from,to).filter(y=>series.length&&series.every(s=>valid(valueAt(s,y))));
 let mode='separate',message='Ei yhteistä asteikkoa. Rinnakkain näkyvät sarjat ovat erillisiä tutkimuskohteita.';
 if(series.length===1){mode='single';message='Yhden lähdetietueen julkaistut arvot.';}
 else if(series.length===2&&pairs.every(p=>p.assessment.status==='comparable'&&p.assessment.mode==='identical-snapshot')){
  if(common.length&&series[0].start===series[1].start&&series[0].values.length===series[1].values.length&&series[0].values.every((v,i)=>v===series[1].values[i])){
   mode='identical';message='Sama julkaisuotos: yksi viiva, ei kaksi riippumatonta tilastolähdettä.';
  }
 }else if(series.length>=2&&pairs.every(p=>p.assessment.status==='conditional'&&p.assessment.mode==='country')&&series.every(s=>s.unit&&s.unit===series[0].unit&&s.yearBasis==='calendar')){
  if(accepted&&common.length){mode='conditional';message='Ehdollinen yhteinen asteikko: vain kaikkien valittujen sarjojen yhteiset kalenterivuodet.';}
  else message='Yhteinen asteikko edellyttää ehtojen hyväksymistä ja yhteisiä numeerisia vuosiarvoja.';
 }else if(series.length===2&&pairs[0].assessment.status==='convertible'&&pairs[0].assessment.mode==='rebase'){
  const p=pairs[0].assessment,c=p.conversion;
  if(c&&c.direction==='a-to-b'&&valid(c.baseValue)&&c.baseValue>0&&common.some(y=>y>=c.baseYear&&y<=c.lastYear)){
   if(accepted){mode='converted';message='Tasosarja muunnetaan todennettuun 1975=100-indeksiin; alkuperäiset arvot säilyvät taulukossa.';}
   else message='Yhteinen asteikko vaatii todennetun indeksimuunnoksen hyväksymisen.';
  }
 }
 const canAccept=series.length>=2&&(pairs.every(p=>p.assessment.status==='conditional'&&p.assessment.mode==='country')||series.length===2&&pairs[0]?.assessment.status==='convertible'&&pairs[0].assessment.mode==='rebase');
 const make=(s,i,transform=null,restrict=null,unit=s.unit)=>({id:s.id,title:s.title,unit, color:PALETTE[i],points:years(from,to).map(y=>{const v=valueAt(s,y);return {year:y,value:valid(v)&&(!restrict||restrict.has(y))?(transform?transform(v):v):null};})});
 let panels=[];
 if(mode==='identical')panels=[{unit:series[0].unit,lines:[make(series[0],0,null,new Set(common))]}];
 else if(mode==='conditional')panels=[{unit:series[0].unit,lines:series.map((s,i)=>make(s,i,null,new Set(common)))}];
 else if(mode==='converted'){
  const p=pairs[0].assessment,c=p.conversion,keep=new Set(common.filter(y=>y>=c.baseYear&&y<=c.lastYear));
  panels=[{unit:'indeksi (1975=100)',lines:series.map((s,i)=>make(s,i,s.id===p.a?v=>100*v/c.baseValue:null,keep,'indeksi (1975=100)'))}];
 }else panels=series.map((s,i)=>({unit:s.unit,lines:[make(s,i)]}));
 return {mode,message,pairs,common,canAccept,panels,from,to};
}
function csv(series,plan){
 const headers=['series_id','source_commit','year','original_value','original_unit','year_basis','value_class','plotted_value','plotted_unit','comparison_mode'];
 const escape=v=>'"'+String(v??'').replaceAll('"','""')+'"';
 const rows=[headers];
 for(const s of series){const panel=plan.panels.flatMap(p=>p.lines).find(l=>l.id===s.id);
  for(const y of years(plan.from,plan.to)){const v=valueAt(s,y),plotted=panel?.points[y-plan.from]?.value;
   rows.push([s.id,s.commit,y,v,s.unit,s.yearBasis,s.dataClass,plotted,panel?.unit,plan.mode]);}
 }
 return rows.map(r=>r.map(escape).join(',')).join('\n');
}
function segments(points){let out=[],cur=[];for(const p of points){if(valid(p.value))cur.push(p);else if(cur.length){out.push(cur);cur=[];}}if(cur.length)out.push(cur);return out;}
if(typeof module!=='undefined')module.exports={KEY,valid,valueAt,interval,years,reviewPairs,buildPlan,csv,segments,PALETTE};
