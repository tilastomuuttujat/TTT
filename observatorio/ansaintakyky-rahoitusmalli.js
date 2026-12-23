'use strict';
// Vaihe 51: vain aiemmin varmennettuja aineistoja ja kirjanpidollisia identiteettejä.
const ATLAS_EARNINGS_FISCAL=(()=>{
 const I=ATLAS_EARNINGS_INCOME,C=ATLAS_EARNINGS_COST,V=ATLAS_EARNINGS_DIVERGENCE,countries=I.D.countries,names=I.names,from=1995,to=2025;
 const valid=Number.isFinite,add=(...a)=>a.every(valid)?a.reduce((x,y)=>x+y,0):null,sub=(a,b)=>valid(a)&&valid(b)?a-b:null,mul=(a,b)=>valid(a)&&valid(b)?a*b:null,div=(a,b)=>valid(a)&&valid(b)&&b!==0?a/b:null;
 function row(c,y,base=2008){
  const i=I.row(c,y),cost=C.row(c,y),per=v=>mul(div(v,i.population),1e6),share=v=>mul(div(v,i.gdp),100);
  const revenue=share(i.revenue),expense=share(i.expenditure),balance=share(i.balance),tax=i.taxSocialShare,other=sub(revenue,tax),residual=sub(balance,sub(revenue,expense));
  return {c,y,base,population:i.population,gdpPerWorking:i.gdpPerWorkingAge,gdpNominal:i.gdp,revenue,expense,balance,tax,other,residual,
   revenueDerived:i.revenueDerived,balanceSource:i.balanceSource,officialBalance:i.balancePct,officialExpense:i.expenditurePct,officialRevenue:i.revenuePct,officialInterest:i.interestPct,
   taxPerWorking:i.taxSocialPerWorkingAge,otherPerWorking:per(sub(i.revenue,i.taxSocial)),revenuePerWorking:per(i.revenue),expensePerWorking:per(i.expenditure),balancePerWorking:per(i.balance),
   interest:share(I.cell('gov_D41PAY',c,y)),primaryExpense:share(sub(i.expenditure,I.cell('gov_D41PAY',c,y))),
   realWage:V.index(c,y,base,'wage'),realOutput:V.index(c,y,base,'output'),hours:V.index(c,y,base,'work'),productivity:V.index(c,y,base,'productivity'),
   ageing:cost.old,oldCost:cost.oldCost,health:cost.val.GF07,education:cost.val.GF09,social:cost.val.GF10,cofogTotal:cost.total};
 }
 // balance = tax + (revenue-tax) - primary expense - interest + residual.
 function bridge(a,b){ // b minus a
  const gap=sub(b.balance,a.balance),tax=sub(b.tax,a.tax),other=sub(b.other,a.other),expense=sub(a.primaryExpense,b.primaryExpense),interest=sub(a.interest,b.interest),residual=sub(b.residual,a.residual);
  return {gap,tax,other,expense,interest,residual,revenueChange:sub(b.revenue,a.revenue),expenseChange:sub(b.expense,a.expense),check:sub(gap,add(tax,other,expense,interest,residual))};
 }
 function change(c,a,b){if(a>=b)throw Error('Valitse kasvava aikaväli.');return bridge(row(c,a,a),row(c,b,a))}
 function peerGap(peer,y){if(peer==='FI')throw Error('Valitse vertailumaa.');return bridge(row(peer,y),row('FI',y))}
 function divergence(peer,a,b){
  if(peer==='FI'||a>=b)throw Error('Virheellinen vertailu.');
  const fi=change('FI',a,b),p=change(peer,a,b);
  return Object.fromEntries(Object.keys(fi).map(k=>[k,sub(fi[k],p[k])]));
 }
 // Symmetrinen tarkka tulon/menon tason hajotelma: X/työikäinen = BKT/työikäinen × X/BKT.
 function capacity(peer,y){
  if(peer==='FI')throw Error('Valitse vertailumaa.');
  const a=row(peer,y),b=row('FI',y),pa=a.gdpPerWorking,pb=b.gdpPerWorking;
  const items=[['tax','taxPerWorking'],['other','otherPerWorking'],['expense','expensePerWorking']];
  const parts=items.map(([id,level])=>{
   const sa=div(a[id],100),sb=div(b[id],100),sign=id==='expense'?-1:1;
   return {id,gap:mul(sign,sub(b[level],a[level])),base:mul(sign,mul(sub(pb,pa),div(add(sa,sb),2))),ratio:mul(sign,mul(sub(sb,sa),div(add(pa,pb),2)))};
  });
  const gap=sub(b.balancePerWorking,a.balancePerWorking);
  return {gap,parts,residual:sub(gap,add(...parts.map(p=>p.gap)))};
 }
 // Mekaaninen vertailu, valitun maan BKT, vain yksi tai molemmat suhteet vaihtuvat.
 function benchmark(peer,y){
  if(peer==='FI')throw Error('Valitse vertailumaa.');
  const a=row('FI',y),b=row(peer,y),base=mul(a.gdpNominal,1/100);
  const rows=[['actual',a.revenue,a.expense],['revenue',b.revenue,a.expense],['expense',a.revenue,b.expense],['both',b.revenue,b.expense]];
  return rows.map(([id,r,e])=>({id,revenue:r,expense:e,balance:sub(r,e),eurMillions:mul(sub(r,e),base),change:mul(sub(sub(r,e),sub(a.revenue,a.expense)),base)}));
 }
 const metrics=[
 ['balance','Rahoitusasema, % BKT'],['revenue','Julkiset tulot, % BKT'],['expense','Julkiset menot, % BKT'],['tax','Verot ja nettososiaalimaksut, % BKT'],['other','Tulot miinus verot ja nettososiaalimaksut, % BKT'],['primaryExpense','Menot ilman korkoja, % BKT'],['interest','Korkomenot, % BKT'],
 ['realWage','Reaalinen palkkasumma / työikäinen, indeksi'],['realOutput','Reaalinen arvonlisä / työikäinen, indeksi'],['hours','Työtunnit / työikäinen, indeksi'],['productivity','Reaalinen arvonlisä / tunti, indeksi'],
 ['ageing','65 vuotta täyttäneet, % väestöstä'],['oldCost','Vanhuusmenot, % BKT (COFOG)'],['health','Terveydenhuolto, % BKT (COFOG)'],['education','Koulutus, % BKT (COFOG)']];
 function series(metric,base){if(!metrics.some(m=>m[0]===metric))throw Error('Tuntematon mittari.');return countries.map(c=>({c,points:Array.from({length:31},(_,i)=>{const y=from+i;return {y,value:row(c,y,base)[metric],flags:metric==='realWage'&&c==='FI'&&y===2010?['b']:[]}})}))}
 function exportData(){return {method:'ESA nominal expenditure, revenue, B9 divided by same GDP; signed bridges, no causal estimate',sources:['divergence','incomeFormation','costStructure'],rows:countries.flatMap(c=>Array.from({length:31},(_,i)=>row(c,from+i))),comparisons:[2024,2025].map(y=>({year:y,changes:countries.map(c=>({country:c,...change(c,2008,y)})),peers:countries.filter(c=>c!=='FI').map(c=>({country:c,gap:peerGap(c,y),divergence:divergence(c,2008,y),capacity:capacity(c,y),benchmark:benchmark(c,y)}))}))}}
 return {countries,names,from,to,metrics,row,change,peerGap,divergence,capacity,benchmark,series,exportData};
})();
