'use strict';
// Vaihe 62: kotimainen Leontief-malli, ei kapasiteetti- tai verotuloennuste.
const ATLAS_EARNINGS_CHAINS=(()=>{
 const datasets={FI:ATLAS_EARNINGS_CHAINS_FI,DK:ATLAS_EARNINGS_CHAINS_DK},G=ATLAS_EARNINGS_DRIVERS.groups,A=ATLAS_EARNINGS_A64,T=ATLAS_EARNINGS_PRODUCTIVITY;
 const years=[2020,2022,2023],countries=['FI','DK'],names={FI:'Suomi',DK:'Tanska'},sum=a=>a.reduce((s,v)=>s+v,0),valid=Number.isFinite;
 const groupByA64=new Map(G.flatMap(g=>g.codes.map(c=>[c,g.id]))),cache=new Map(),unitCache=new Map();
 function model(country,year){
  const key=country+'|'+year;if(cache.has(key))return cache.get(key);
  const dataset=datasets[country],d=dataset?.years[year];if(!d)throw Error('Yhtenäinen panos–tuotostaulukko puuttuu.');
  const codes=dataset.sectors.map(s=>s.code),groups=dataset.sectors.map(s=>groupByA64.get(s.a64)),n=codes.length,x=d.columns.P1;
  if(groups.some(g=>!g))throw Error('Toimialaryhmä puuttuu');
  const matrix=d.z.map(r=>r.map((v,j)=>v/x[j]));
  const aMax=Math.max(...x.map((_,j)=>sum(matrix.map(r=>Math.abs(r[j])))));
  // Sufficient convergence check for matrix in absolute 1-norm.
  if(!(aMax<1&&matrix.every(r=>r.every(v=>valid(v)))))throw Error('Panoskerroinmatriisi ei läpäise suppenemistarkistusta.');
  const byGroup=G.map(g=>{
   const indices=groups.flatMap((id,i)=>id===g.id?[i]:[]),outputs=sum(indices.map(i=>x[i]));
   const h=g.a10?[T.get(country,year,g.a10).hours]:g.codes.map(c=>A.get(country,year,c).hours),hours=h.every(valid)?sum(h)/1000:null; // million hours
   return {id:g.id,name:g.name,codes:indices.map(i=>codes[i]),indices,output:outputs,observedHours:hours,hourRate:valid(hours)&&outputs>0?hours/outputs:null};
  });
  const result={country,year,d,codes,groups,n,x,matrix,aMax,byGroup};cache.set(key,result);return result;
 }
 function solve(m,f){
  let x=f.slice(),term=f.slice(),iter=0;const scale=Math.max(1,sum(f));
  for(let k=0;k<2000;k++){
   const next=m.matrix.map(row=>sum(row.map((a,j)=>a*term[j])));iter++;
   for(let i=0;i<x.length;i++)x[i]+=next[i];
   term=next;if(sum(next.map(Math.abs))<=scale*1e-12*(1-m.aMax))break;
  }
  const fixed=m.matrix.map((row,i)=>f[i]+sum(row.map((a,j)=>a*x[j])));
  const error=Math.max(...x.map((v,i)=>Math.abs(v-fixed[i])));
  if(error>scale*1e-8||iter>=2000)throw Error('Kerrannaislaskenta ei suppene.');
  return {x,iter,error};
 }
 function calculate(country,year,weights,amount=1,mode='demand',annualHours=1600,receiptRate=35){
  if(!valid(amount)||amount<0||amount>1000||!['demand','gva'].includes(mode)||!valid(annualHours)||annualHours<500||annualHours>3000||!valid(receiptRate)||receiptRate<0||receiptRate>100)throw Error('Virheelliset syötteet.');
  const m=model(country,year),w=G.map(g=>weights[g.id]);
  if(w.some(v=>!valid(v)||v<0||v>100)||sum(w)<=0)throw Error('Painot 0–100; ainakin yhden oltava positiivinen.');
  const shares=w.map(v=>v/sum(w));
  // Within groups distribute domestically produced final demand by observed output shares.
  const f=m.x.map((v,i)=>{const j=m.byGroup.findIndex(g=>g.id===m.groups[i]);return shares[j]*v/m.byGroup[j].output});
  const solved=solve(m,f),c=m.d.columns,vaUnit=sum(solved.x.map((v,i)=>v*c.B1G[i]/m.x[i]));
  if(!(vaUnit>0))throw Error('Painotetulla loppukysynnällä ei ole positiivista arvonlisäkerrointa.');
  const demand=1000*amount/(mode==='gva'?vaUnit:1),v=solved.x.map(z=>z*demand),direct=f.map(z=>z*demand);
  const sectors=m.codes.map((code,i)=>{
   const output=v[i],directOutput=direct[i],indirectOutput=output-directOutput,k=output/m.x[i],dk=directOutput/m.x[i];
   return {code,group:m.groups[i],output,directOutput,indirectOutput,gva:k*c.B1G[i],directGva:dk*c.B1G[i],indirectGva:(k-dk)*c.B1G[i],imports:k*c.IMP[i],productTaxes:k*c.D21X31[i],rounding:k*m.d.residual[i],wage:valid(c.D11[i])?k*c.D11[i]:null,compensation:valid(c.D1[i])?k*c.D1[i]:null,observedOutput:m.x[i],observedGva:c.B1G[i],observedWage:c.D11[i]};
  });
  const rows=m.byGroup.map((g,j)=>{
   const rr=g.indices.map(i=>sectors[i]),s=k=>sum(rr.map(r=>r[k])),output=s('output'),hours=valid(g.hourRate)?output*g.hourRate:null,knownWage=sum(rr.filter(r=>valid(r.wage)).map(r=>r.wage)),knownComp=sum(rr.filter(r=>valid(r.compensation)).map(r=>r.compensation));
   return {id:g.id,name:g.name,codes:g.codes,weight:shares[j],observedOutput:g.output,observedHours:g.observedHours,output,directOutput:s('directOutput'),indirectOutput:s('indirectOutput'),gva:s('gva'),directGva:s('directGva'),indirectGva:s('indirectGva'),imports:s('imports'),productTaxes:s('productTaxes'),rounding:s('rounding'),knownWage,knownComp,wageCoverage:sum(rr.filter(r=>valid(r.wage)).map(r=>r.output)),compCoverage:sum(rr.filter(r=>valid(r.compensation)).map(r=>r.output)),hours,fte:valid(hours)?hours*1e6/annualHours:null};
  });
  const s=k=>sum(rows.map(r=>r[k])),output=s('output'),gva=s('gva'),imports=s('imports'),productTaxes=s('productTaxes'),rounding=s('rounding'),knownHours=sum(rows.filter(r=>valid(r.hours)).map(r=>r.hours)),knownHourOutput=sum(rows.filter(r=>valid(r.hours)).map(r=>r.output));
  const totals={demand,output,directOutput:s('directOutput'),indirectOutput:s('indirectOutput'),gva,directGva:s('directGva'),indirectGva:s('indirectGva'),imports,productTaxes,rounding,balance:demand-gva-imports-productTaxes-rounding,knownWage:s('knownWage'),knownComp:s('knownComp'),wageCoverage:output>0?s('wageCoverage')/output*100:null,compCoverage:output>0?s('compCoverage')/output*100:null,knownHours,hourCoverage:output>0?knownHourOutput/output*100:null,fte:knownHours*1e6/annualHours,receiptEstimate:gva*receiptRate/100,
   outputMultiplier:demand>0?output/demand:sum(solved.x),gvaMultiplier:vaUnit,importMultiplier:demand>0?imports/demand:sum(solved.x.map((v,i)=>v*c.IMP[i]/m.x[i]))};
  // Domestic intermediate flows generated by the shock, supplier row -> buyer column.
  const links=[];for(const buyer of m.byGroup)for(const supplier of m.byGroup){
   const value=sum(supplier.indices.flatMap(i=>buyer.indices.map(j=>m.matrix[i][j]*v[j])));if(Math.abs(value)>1e-9)links.push({supplier:supplier.id,buyer:buyer.id,value});
  }
  links.sort((a,b)=>b.value-a.value);
  return {country,year,mode,amount,annualHours,receiptRate,weights,source:m.d.source,totals,rows,sectors,links,solver:{iterations:solved.iter,error:solved.error,aMax:m.aMax}};
 }
 const single=id=>Object.fromEntries(G.map(g=>[g.id,g.id===id?100:0]));
 function unitResults(country,year,annualHours=1600){
  const key=[country,year,annualHours].join('|');if(unitCache.has(key))return unitCache.get(key);
  const r=G.map(g=>{const t=calculate(country,year,single(g.id),1,'demand',annualHours,35).totals;return {id:g.id,name:g.name,outputMultiplier:t.outputMultiplier,gvaRate:t.gva/10,directRate:t.directGva/10,indirectRate:t.indirectGva/10,importRate:t.imports/10,productTaxRate:t.productTaxes/10,roundingRate:t.rounding/10,fte:t.fte,knownWage:t.knownWage,wageCoverage:t.wageCoverage,hourCoverage:t.hourCoverage}});
  unitCache.set(key,r);return r;
 }
 function audit(country,year){
  const m=model(country,year),d=m.d;return {country,year,sectors:m.n,source:d.source,outputSum:sum(m.x),reportedOutput:d.totals.P1,gvaSum:sum(d.columns.B1G),reportedGva:d.totals.B1G,maxColumnResidual:Math.max(...d.residual.map(Math.abs)),missingWages:m.codes.filter((_,i)=>!valid(d.columns.D11[i])),missingComp:m.codes.filter((_,i)=>!valid(d.columns.D1[i])),negativeGva:m.codes.filter((_,i)=>d.columns.B1G[i]<0),negativeFlows:d.z.flatMap((r,i)=>r.flatMap((v,j)=>v<0?[{supplier:m.codes[i],buyer:m.codes[j],value:v}]:[])),flags:d.flags};
 }
 function targetAtYear(target,year){if(!valid(target)||target<0||!years.includes(year))throw Error('Virheellinen hintavuosi');const a=A.get('FI',year,'TOTAL'),b=A.get('FI',2025,'TOTAL'),factor=(a.eur/b.eur)*(b.volume/a.volume);return {target2025:target,year,factor,converted:target*factor};}
 return {countries,years,names,groups:G,calculate,unitResults,audit,single,model,targetAtYear};
})();
