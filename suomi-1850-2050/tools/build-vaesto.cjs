'use strict';
// Rakentaa suomi-1850-2050/data/vaesto.json Tilastokeskuksen StatFin-rajapinnasta.
// Käyttö: node suomi-1850-2050/tools/build-vaesto.cjs        (hakee ja kirjoittaa)
//         node suomi-1850-2050/tools/build-vaesto.cjs --check (tarkistaa tiedoston ilman verkkoa)
const fs=require('node:fs'),path=require('node:path'),m=require('../suomi-malli.js');
const file=path.join(__dirname,'..','data','vaesto.json');
const API='https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/';
const SEX={code:'sukupuoli_9_20180101',selection:{filter:'item',values:['SSS']}};
const ALL_AGES={code:'ikaryhma_10_20180101',selection:{filter:'all',values:['*']}};
async function px(table,query){const r=await fetch(API+table,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,response:{format:'json-stat2'}})});if(!r.ok)throw Error(table+' HTTP '+r.status);return r.json();}
const cats=(d,dim)=>Object.keys(d.dimension[dim].category.index).sort((a,b)=>d.dimension[dim].category.index[a]-d.dimension[dim].category.index[b]);
const lower=k=>parseInt(k,10);
function shares(d){const years=cats(d,'timeperiod_y'),ages=cats(d,'ikaryhma_10_20180101'),n=ages.length,out={};
 years.forEach((y,i)=>{const row=d.value.slice(i*n,i*n+n),total=row[ages.indexOf('SSS')];if(!Number.isFinite(total)||total<=0)return;let old=0,work=0,child=0;ages.forEach((a,j)=>{if(a==='SSS')return;const lo=lower(a);if(lo>=65)old+=row[j];else if(lo>=15)work+=row[j];else child+=row[j];});out[y]={total,age0_14:+(100*child/total).toFixed(2),age15_64:+(100*work/total).toFixed(2),age65plus:+(100*old/total).toFixed(2)};});return out;}
async function build(){
 const hist=await px('vaerak/11rb.px',[SEX,{code:'contentscode',selection:{filter:'item',values:['vaerak-vaesto']}}]);
 const ageH=await px('vaerak/11rc.px',[SEX,ALL_AGES]);
 const proj=await px('vaenn/128t.px',[SEX,{code:'contentscode',selection:{filter:'item',values:['vaesto_e24']}},ALL_AGES]);
 const hy=cats(hist,'timeperiod_y'),hs=shares(ageH),ps=shares(proj),observed=[],projected=[];
 hy.forEach((y,i)=>{const yr=+y;if(yr<1850)return;const v=hist.value[i];if(!Number.isFinite(v))return;const s=hs[y];observed.push({year:yr,population:v,...(s?{age0_14:s.age0_14,age15_64:s.age15_64,age65plus:s.age65plus}:{})});});
 const last=observed[observed.length-1].year;
 for(const [y,s] of Object.entries(ps)){const yr=+y;if(yr<=last)continue;projected.push({year:yr,population:s.total,age0_14:s.age0_14,age15_64:s.age15_64,age65plus:s.age65plus});}
 projected.sort((a,b)=>a.year-b.year);
 return {schema:'ttt-suomi-1850-2050-vaesto/1',generated:new Date().toISOString().slice(0,10),
  sources:[
   {id:'11rb',title:'Väkiluku ja väestömäärän muutos sukupuolen mukaan, 1750–2025',publisher:'Tilastokeskus',url:'https://pxdata.stat.fi/PXWeb/pxweb/fi/StatFin/StatFin__vaerak/statfin_vaerak_pxt_11rb.px',use:'Väkiluku 31.12. vuosina 1850–'+last},
   {id:'11rc',title:'Väestö iän (5-v.) ja sukupuolen mukaan, 1865–2025',publisher:'Tilastokeskus',url:'https://pxdata.stat.fi/PXWeb/pxweb/fi/StatFin/StatFin__vaerak/statfin_vaerak_pxt_11rc.px',use:'Ikäryhmien osuudet vuodesta 1865'},
   {id:'128t',title:'Väestö iän ja sukupuolen mukaan eri vuosien väestöennusteissa, koko maa (ennuste 2024)',publisher:'Tilastokeskus',url:'https://pxdata.stat.fi/PXWeb/pxweb/fi/StatFin/StatFin__vaenn/statfin_vaenn_pxt_128t.px',use:'Väestöennuste 2024, vuodet '+(last+1)+'–'+projected[projected.length-1].year}],
  notes:[
   'Ennen vuotta 1865 ikärakennetta ei ole tässä aineistossa; osuudet puuttuvat eikä niitä ole arvioitu.',
   'Väestöennuste 2024 on laskelma, joka olettaa viime vuosien syntyvyyden, kuolevuuden ja muuttoliikkeen jatkuvan. Se ei ole tavoite eikä ennustus politiikan vaikutuksista. Tilastokeskuksen mukaan väkiluvun kasvu ennusteessa perustuu nykyisen tasoiseen nettomaahanmuuttoon.',
   'Ennusteen lähtövuosi poikkeaa toteutuneesta: ennuste 2024 arvioi vuoden 2025 väkiluvuksi '+ps['2025']?.total.toLocaleString('fi-FI')+', toteutunut oli '+observed.find(r=>r.year===2025)?.population.toLocaleString('fi-FI')+'.'],
  observed,projected};
}
(async()=>{
 if(process.argv.includes('--check')){const d=JSON.parse(fs.readFileSync(file,'utf8')),e=m.validatePopulation(d);if(e.length){console.error(e.join('\n'));process.exit(1);}console.log('OK vaesto.json',d.observed.length,'toteutunutta,',d.projected.length,'ennustevuotta');return;}
 const d=await build(),e=m.validatePopulation(d);if(e.length){console.error(e.join('\n'));process.exit(1);}
 fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(d,null,1)+'\n');console.log('Kirjoitettu',file);
})().catch(e=>{console.error(e);process.exit(1);});
