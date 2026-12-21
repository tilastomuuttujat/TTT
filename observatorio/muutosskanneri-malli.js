'use strict';
const ATLAS_SCAN=(()=>{
 const finite=x=>typeof x==='number'&&Number.isFinite(x);
 const at=(s,y)=>Number.isInteger(y)&&y>=s.start&&y<s.start+s.values.length?s.values[y-s.start]:null;
 const ys=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
 const median=x=>{if(!x.length)return null;const a=[...x].sort((a,b)=>a-b),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2;};
 const block=(s,a,b)=>{const v=ys(a,b).map(y=>at(s,y));return v.length&&v.every(finite)?v:null;};
 function slope(v){const c=(v.length-1)/2,m=v.reduce((s,n)=>s+n,0)/v.length;let n=0,d=0;for(let i=0;i<v.length;i++){n+=(i-c)*(v[i]-m);d+=(i-c)**2;}return d?n/d:0;}
 function scaleFor(s,from,to){
  const values=ys(from,to).map(y=>at(s,y)).filter(finite),diffs=[];
  for(let y=from+1;y<=to;y++){const a=at(s,y-1),b=at(s,y);if(finite(a)&&finite(b))diffs.push(Math.abs(b-a));}
  if(diffs.length<7||values.length<8)return {scale:null,changes:diffs.length,available:values.length};
  const range=Math.max(...values)-Math.min(...values), typical=median(diffs);
  return {scale:Math.max(typical,range*.01,Math.max(...values.map(Math.abs),1)*1e-12),changes:diffs.length,available:values.length};
 }
 function suppress(list,radius){
  const keep=[];for(const e of [...list].sort((a,b)=>b.strength-a.strength||(b.consistent||0)-(a.consistent||0)||a.year-b.year))if(!keep.some(x=>Math.abs(x.year-e.year)<=radius))keep.push(e);
  return keep.sort((a,b)=>a.year-b.year);
 }
 function scanSeries(s,from,to,factor=3){
  if(!Number.isInteger(from)||!Number.isInteger(to)||from>to||to-from>1000||!finite(factor)||factor<2||factor>5)throw Error('Virheellinen skannausrajaus');
  const metrics=scaleFor(s,from,to),scale=metrics.scale;
  if(scale===null)return {id:s.id,...metrics,events:[]};
  const turn=[],shock=[],shift=[];
  for(let y=from+3;y<=to-3;y++){
   const pre=block(s,y-3,y),post=block(s,y,y+3);
   if(!pre||!post)continue;
   const before=slope(pre),after=slope(post),strength=Math.abs(after-before)/scale;
   if(strength>=factor){
    const reversal=before*after<0&&Math.abs(before)>=.35*scale&&Math.abs(after)>=.35*scale;
    turn.push({type:'turn',id:s.id,year:y,start:y-3,end:y+3,strength,before,after,reversal});
   }
  }
  for(let y=from+3;y<=to;y++){
   const pre=block(s,y-3,y-1),v=at(s,y);if(!pre||!finite(v))continue;
   const baseline=median(pre),step=v-pre[2],dist=v-baseline,strength=Math.min(Math.abs(step),Math.abs(dist))/scale;
   if(strength<factor||step*dist<=0)continue;
   let returnYear=null,lastFollowed=y,reason='window-end';
   for(let z=y+1;z<=to;z++){const x=at(s,z);if(!finite(x)){reason='gap';break;}lastFollowed=z;
    if((dist>0&&x<=baseline+.5*scale)||(dist<0&&x>=baseline-.5*scale)){returnYear=z;reason='returned';break;}}
   shock.push({type:'shock',id:s.id,year:y,start:y-3,end:lastFollowed,strength,baseline,value:v,step,returnYear,lastFollowed,reason});
  }
  for(let y=from+5;y<=to-4;y++){
   const pre=block(s,y-5,y-1),post=block(s,y,y+4);if(!pre||!post||Math.abs(slope(pre))>.5*scale)continue;
   const baseline=median(pre),after=median(post),diff=after-baseline,strength=Math.abs(diff)/scale;
   if(strength<factor)continue;
   const dir=Math.sign(diff),consistent=post.filter(v=>dir*(v-baseline)>=factor*scale*2/3).length;
   if(consistent>=4)shift.push({type:'shift',id:s.id,year:y,start:y-5,end:y+4,strength,baseline,after,consistent});
  }
  const events=[...suppress(turn,3),...suppress(shock,2),...suppress(shift,4)].sort((a,b)=>a.year-b.year||a.type.localeCompare(b.type));
  return {id:s.id,...metrics,events};
 }
 function divergence(a,b,plan,factor=3){
  if(!['conditional','converted'].includes(plan.mode))return {a:a.id,b:b.id,status:'blocked',reason:'Yhteinen asteikko ei ole hyväksytty. Identtisiä otoksia ei käsitellä erillisinä sarjoina.'};
  const lines=plan.panels[0].lines,l1=lines.find(x=>x.id===a.id),l2=lines.find(x=>x.id===b.id),gap=new Map();
  for(let i=0;i<l1.points.length;i++){const x=l1.points[i],y=l2.points[i];if(finite(x.value)&&finite(y.value))gap.set(x.year,y.value-x.value);}
  const common=[...gap.keys()],windows=common.filter(y=>gap.has(y+1)&&gap.has(y+2));
  if(windows.length<2||windows.at(-1)<windows[0]+3)return {a:a.id,b:b.id,status:'insufficient',reason:'Tarvitaan kaksi erillistä kolmen peräkkäisen yhteisen vuoden ikkunaa.'};
  const first=windows[0],last=windows.at(-1),g0=median([0,1,2].map(n=>gap.get(first+n))),g1=median([0,1,2].map(n=>gap.get(last+n))),delta=Math.abs(g1)-Math.abs(g0);
  const changes=common.filter(y=>gap.has(y-1)).map(y=>Math.abs(gap.get(y)-gap.get(y-1)));
  if(changes.length<7)return {a:a.id,b:b.id,status:'insufficient',reason:'Vähintään seitsemän peräkkäisten vuosien eromuutosta tarvitaan.'};
  const spread=[...gap.values()],scale=Math.max(median(changes),(Math.max(...spread)-Math.min(...spread))*.01,Math.max(...spread.map(Math.abs),1)*1e-12),strength=Math.abs(delta)/scale;
  return {a:a.id,b:b.id,status:strength>=factor?'signal':'no-signal',type:'divergence',year:last+1,start:first,end:last+2,
   first,last,g0,g1,delta,scale,strength,common:common.length,unit:plan.panels[0].unit==='%'?'prosenttiyksikköä':'indeksipistettä',direction:delta>0?'widening':delta<0?'narrowing':'unchanged'};
 }
 function pearson(x,y){const n=x.length;if(n<2||n!==y.length)return null;const mx=x.reduce((s,v)=>s+v,0)/n,my=y.reduce((s,v)=>s+v,0)/n;let xx=0,yy=0,xy=0;for(let i=0;i<n;i++){let a=x[i]-mx,b=y[i]-my;xx+=a*a;yy+=b*b;xy+=a*b;}return xx>0&&yy>0?Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))):null;}
 function lag(a,b,from,to,maxLag=3,allowed=false,mirror=false){
  const out={a:a.id,b:b.id,type:'lag'};
  if(!allowed)return {...out,status:'blocked',reason:'Ajallisen yhteisvaihtelun erillinen tutkimusvalinta ei ole käytössä.'};
  if(a.id===b.id||mirror)return {...out,status:'blocked',reason:'Sama julkaisuotos ei ole riippumaton aikasarja.'};
  if(a.yearBasis!=='calendar'||b.yearBasis!=='calendar')return {...out,status:'blocked',reason:'Molemmilla sarjoilla on oltava lähteessä ilmoitettu kalenterivuosiperuste.'};
  if(!Number.isInteger(maxLag)||maxLag<1||maxLag>5)throw Error('Virheellinen viiveraja');
  const diff=(s,y)=>{const v=at(s,y),w=at(s,y-1);return finite(v)&&finite(w)?v-w:null;};
  const offsets=ys(-maxLag,maxLag),anchors=ys(from+maxLag+1,to-maxLag).filter(y=>finite(diff(a,y))&&offsets.every(k=>finite(diff(b,y+k))));
  if(anchors.length<15)return {...out,status:'insufficient',n:anchors.length,reason:'Tarvitaan vähintään 15 yhteistä ankkurivuotta kaikille viiveille; puuttuvia arvoja ei täytetä.'};
  if(anchors.every(y=>at(a,y)===at(b,y)&&at(a,y-1)===at(b,y-1)))return {...out,status:'blocked',reason:'Yhteisen otoksen arvot ovat samat; niitä ei käytetä viivehavaintoon.'};
  const x=anchors.map(y=>diff(a,y));const profile=offsets.map(k=>({lag:k,r:pearson(x,anchors.map(y=>diff(b,y+k)))}));
  const usable=profile.filter(p=>finite(p.r)).sort((a,b)=>Math.abs(b.r)-Math.abs(a.r)||Math.abs(a.lag)-Math.abs(b.lag)||a.lag-b.lag);
  const zero=profile.find(p=>p.lag===0);if(!finite(zero.r)||usable.length<2)return {...out,status:'insufficient',n:anchors.length,profile,reason:'Vakioarvojen muutoksista ei voida laskea korrelaatiota.'};
  const best=usable[0],runner=usable[1],strength=Math.abs(best.r),improvement=strength-Math.abs(zero.r),separation=strength-Math.abs(runner.r);
  const signal=best.lag!==0&&strength>=.65&&improvement>=.15&&separation>=.05;
  return {...out,status:signal?'signal':'no-signal',n:anchors.length,from:anchors[0],to:anchors.at(-1),anchors,profile,best,zero,improvement,separation,
   reason:signal?'Valitulla otoksella yhden viiveen itseisarvoinen korrelaatio erottuu käyttörajojen mukaan. Ei tilastollinen merkitsevyystesti eikä kausaalinen päätelmä.':'Ei erottuvaa viivevihjettä valituilla käyttörajoilla.'};
 }
 return {at,scaleFor,scanSeries,divergence,lag,pearson,median};
})();
if(typeof module!=='undefined')module.exports=ATLAS_SCAN;
