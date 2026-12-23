'use strict';
// Havainto, johdettu mittari ja skenaario eivät ole sama asia.
const ATLAS_EARNINGS=(()=>{
 const D=ATLAS_EARNINGS_DATA;
 const bins=['Ei positiivisia työansioita','0–<25 %','25–<50 %','50–<75 %','75–<100 %','100–<150 %','≥150 %'];
 const round=(v,d=1)=>Number(v.toFixed(d));
 const comparison=D.countries.map(c=>({...c,fullTime:round(c.employment*(100-c.partTime)/100),partPopulation:round(c.employment*c.partTime/100),notEmployed:round(100-c.employment),wageIndex:round(c.wages/D.countries[0].wages*100)}));
 const defaults={year:2050,population:3000000,additionalRate:3,annualEarnings:30000,taxShare:25,transferReduction:4000,annualCost:3000};
 const bounds={year:[2026,2050],population:[1,20000000],additionalRate:[0,23.7],annualEarnings:[0,200000],taxShare:[0,100],transferReduction:[0,40000],annualCost:[0,100000]};
 function normalize(raw={}){const out={};for(const [k,[min,max]] of Object.entries(bounds)){const n=typeof raw[k]==='number'||(typeof raw[k]==='string'&&raw[k].trim())?Number(raw[k]):NaN;out[k]=Number.isFinite(n)?Math.min(max,Math.max(min,n)):defaults[k]}out.population=Math.round(out.population);out.year=Math.round(out.year);return out}
 function scenario(raw){const p=normalize(raw),persons=Math.round(p.population*p.additionalRate/100),gross=persons*p.annualEarnings,taxes=gross*p.taxShare/100,transfers=persons*p.transferReduction,cost=persons*p.annualCost;return {p,persons,gross,taxes,transfers,cost,net:taxes+transfers-cost}}
 function distribution(raw){
  const {country,year,population,median,counts}=raw;
  if(!D.countries.some(c=>c.id===country)||!Number.isInteger(year)||year<1990||year>2025||!Number.isSafeInteger(population)||population<1||!Number.isFinite(median)||median<=0||!Array.isArray(counts)||counts.length!==7||counts.some(n=>!Number.isSafeInteger(n)||n<0)||counts.reduce((a,b)=>a+b,0)!==population)throw Error('Tarkista vuosi, positiivinen mediaanipalkka ja seitsemän kokonaislukumäärää. Summan tulee olla sama kuin työikäisten määrä.');
  const share=n=>100*n/population,thresholds=[1,2,3,4,5,6].map(i=>({threshold:[0,25,50,75,100,150][i-1],count:counts.slice(i).reduce((a,b)=>a+b,0),share:share(counts.slice(i).reduce((a,b)=>a+b,0))}));
  return {country,year,population,median,counts:[...counts],shares:counts.map(share),thresholds};
 }
 function points(series,country,from,to){
  const pair=series.countries?series.countries[country]:[series.from,series.values];if(!pair)return [];
  const [start,values]=pair;return values.map((value,i)=>({year:start+i,value})).filter(p=>p.year>=from&&p.year<=Math.min(to,2025)&&Number.isFinite(p.value))
 }
 function read(search){const q=new URLSearchParams(search);const y=(key,fallback)=>/^\d{4}$/.test(q.get(key)||'')?Number(q.get(key)):fallback;let from=Math.max(1990,Math.min(2049,y('alku',1990))),to=Math.max(1991,Math.min(2050,y('loppu',2050)));if(from>=to){from=1990;to=2050}const peers=q.get('verrokit');const selected=peers==='se-dk'?['FIN','SWE','DNK']:D.countries.map(c=>c.id);return {from,to,selected}}
 return {D,bins,comparison,defaults,bounds,normalize,scenario,distribution,points,read};
})();
