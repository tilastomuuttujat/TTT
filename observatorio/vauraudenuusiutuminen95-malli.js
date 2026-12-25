(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Renewal95=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const ids=['produced','human','natural','social','institutional'],ranges={renewal:[0,20],loss:[0,20],shock:[0,100],floor:[0,200]},finite=Number.isFinite;
const diff=(a,b)=>finite(a)&&finite(b)?a-b:null,pct=(a,b)=>finite(a)&&finite(b)&&b>0?100*a/b:null;
function validate(d){
 if(d?.schema!==1||d.phase!==95||d.rows.length!==124||d.dimensions.map(x=>x.id).join()!==ids.join()||d.nordic.length!==4||d.pisa.length!==8||d.scenarios.length!==6)throw Error('Virheellinen tutkimusaineisto');
 const seen=new Set();for(const r of d.rows){const key=r.country+':'+r.year;if(seen.has(key)||!['FI','SE','DK','NO'].includes(r.country)||!Number.isInteger(r.year)||r.year<1995||r.year>2025||['gdp','investment','depreciation','volumeStock'].some(k=>r[k]!==null&&!finite(r[k])||!(k in r.flags)))throw Error('Virheellinen havainto: '+key);seen.add(key);}
 for(const o of d.observations)if(!ids.includes(o.dimension)||!finite(o.value)||!d.sources[o.source]||!o.limit)throw Error('Virheellinen mittari');
 for(const h of d.historical)if(!h.source.url||!h.limit||!h.dimensions.every(x=>ids.includes(x)))throw Error('Virheellinen historia');
 return d;
}
function observed(d,c,y){const r=d.rows.find(x=>x.country===c&&x.year===y);if(!r)return null;const base=d.rows.find(x=>x.country===c&&x.year===1995);return {...r,net:diff(r.investment,r.depreciation),netPct:pct(diff(r.investment,r.depreciation),r.gdp),replacement:pct(r.investment,r.depreciation),volumeIndex:pct(r.volumeStock,base.volumeStock)};}
function simulate(params){
 if(!params||Object.keys(params).length!==ids.length)throw Error('Viisi pääomalajia tarvitaan');
 const series=ids.map(id=>{
 const p=params[id];if(!p)throw Error('Puuttuva pääomalaji: '+id);
 for(const [k,[a,b]] of Object.entries(ranges))if(!finite(p[k])||p[k]<a||p[k]>b)throw Error('Virheellinen oletus: '+id+' / '+k);
 let stock=100,reference=100,preShock=null,recoveryYear=null,cumRenewal=0,cumLoss=0,cumShock=0,below=0,firstBelow=null;
 const rows=[];
 for(let year=2027;year<=2050;year++){
 const opening=stock,regularLoss=opening*p.loss/100,renewal=p.renewal,beforeShock=opening-regularLoss+renewal,shock=year===2030?beforeShock*p.shock/100:0;
 if(year===2030)preShock=opening;stock=beforeShock-shock;reference=reference*(1-p.loss/100)+renewal;
 cumRenewal+=renewal;cumLoss+=regularLoss;cumShock+=shock;
 if(stock<p.floor-1e-9){below++;if(firstBelow===null)firstBelow=year;}
 if(year>=2030&&p.shock>0&&recoveryYear===null&&stock>=preShock-1e-9)recoveryYear=year;
 rows.push({year,opening,regularLoss,renewal,shock,stock,reference,gap:reference-stock,balance:stock-opening+regularLoss-renewal+shock,below:stock<p.floor-1e-9});
 }
 return {id,parameters:{...p},rows,final:rows.at(-1),minimum:Math.min(100,...rows.map(r=>r.stock)),below,firstBelow,preShock,recoveryYear,cumRenewal,cumLoss,cumShock};
 });
 return {baseYear:2026,base:100,shockYear:2030,series,unit:'Erilliset havainnollistavat indeksit; ei yhteisindeksiä'};
}
return {ids,ranges,validate,observed,simulate};
});
