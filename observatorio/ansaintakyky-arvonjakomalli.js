'use strict';
// Stage 63: generation of primary income, separate subsequent transfers and ownership.
const ATLAS_EARNINGS_DISTRIBUTION=(()=>{
 const D=ATLAS_EARNINGS_DISTRIBUTION_DATA,C=ATLAS_EARNINGS_CHAINS,I=ATLAS_EARNINGS_INCOME;
 const valid=Number.isFinite,sum=a=>a.reduce((s,v)=>s+v,0),diff=(a,b)=>valid(a)&&valid(b)?a-b:null,pct=(a,b)=>valid(a)&&valid(b)&&b>0?100*a/b:null;
 const keys=['wage','employer','unsplitComp','depreciation','netSurplus','otherTax','residual'];
 const labels=['Palkat','Työnantajan sosiaalivakuutusmaksut','Erittelemätön palkansaajakorvaus','Kiinteän pääoman kuluminen','Nettotoimintaylijäämä ja sekatulo','Muut tuotantoverot netto','Kohdentamaton / pyöristys'];
 const defaults={wageRate:25,employerPublic:80,corpShare:60,corpTax:20,payout:50,external:30};
 function split(c,y){
  const m=C.model(c,y),extra=D.io[c][y],col=m.d.columns;
  return m.codes.map((code,i)=>{
   if(extra.codes[i]!==code)throw Error('Toimialajärjestys ei täsmää.');
   const v=k=>extra.columns[k][i][0],w=col.D11[i],comp=col.D1[i],gross=v('B2A3G'),dep=v('P51C'),net=v('B2A3N'),tax=v('D29X39');
   const derivedNet=!valid(net)&&valid(gross)&&valid(dep),n=derivedNet?gross-dep:net;
   const values={wage:valid(w)?w:0,employer:valid(w)&&valid(comp)?comp-w:0,unsplitComp:!valid(w)&&valid(comp)?comp:0,depreciation:valid(dep)?dep:0,netSurplus:valid(n)?n:0,otherTax:valid(tax)?tax:0};
   values.residual=col.B1G[i]-sum(Object.values(values));
   return {code,group:m.groups[i],gva:col.B1G[i],output:m.x[i],values,reported:{wage:w,comp,gross,dep,net,tax},derivedNet,missing:[...(!valid(w)?['D11']:[]),...(!valid(comp)?['D1']:[]),...(!valid(net)?['B2A3N']:[]),...(!valid(tax)?['D29X39']:[])],grossCheck:diff(gross,valid(dep)&&valid(n)?dep+n:null)};
  });
 }
 function aggregate(rows){
  const gva=sum(rows.map(r=>r.gva)),values=Object.fromEntries(keys.map(k=>[k,sum(rows.map(r=>r.values[k]))]));
  return {gva,values,shares:Object.fromEntries(keys.map(k=>[k,pct(values[k],gva)])),positiveNet:sum(rows.map(r=>Math.max(0,r.values.netSurplus))),negativeNet:sum(rows.map(r=>Math.min(0,r.values.netSurplus))),derivedNet:rows.filter(r=>r.derivedNet).map(r=>r.code),missing:rows.filter(r=>r.missing.length).map(r=>({code:r.code,fields:r.missing})),balance:gva-sum(Object.values(values))};
 }
 function observed(c,y){const rows=split(c,y);return {country:c,year:y,source:D.io[c][y].source,totals:aggregate(rows),rows};}
 function scenario(result,assumptions=defaults){
  const a={...defaults,...assumptions};for(const k of Object.keys(defaults))if(!valid(a[k])||a[k]<0||a[k]>100)throw Error('Oletusten on oltava välillä 0–100.');
  const raw=split(result.country,result.year),rows=result.sectors.map((sector,i)=>{
   const r=raw[i];if(r.code!==sector.code)throw Error('Toimialojen kohdistusvirhe.');
   const scale=sector.output/r.output,values=Object.fromEntries(keys.map(k=>[k,r.values[k]*scale]));
   return {...r,gva:sector.gva,output:sector.output,values};
  }), t=aggregate(rows),v=t.values;
  const wageReceipts=v.wage*a.wageRate/100,employerReceipts=v.employer*a.employerPublic/100,eligible=t.positiveNet*a.corpShare/100,corporateTax=eligible*a.corpTax/100,afterTax=eligible-corporateTax,distributed=afterTax*a.payout/100,external=distributed*a.external/100,domestic=distributed-external,retained=afterTax-distributed;
  return {country:result.country,year:result.year,source:result.source,assumptions:a,totals:t,rows,groups:C.groups.map(g=>({id:g.id,name:g.name,...aggregate(rows.filter(r=>r.group===g.id))})),fiscal:{wageReceipts,employerReceipts,corporateTax,otherTax:v.otherTax,total:wageReceipts+employerReceipts+corporateTax+v.otherTax,productTaxesSeparate:result.totals.productTaxes},owner:{eligible,corporateTax,afterTax,distributed,external,domestic,retained,balance:afterTax-external-domestic-retained}};
 }
 const countries=['FI','SE','DK','NO'],nationalYears=Array.from({length:31},(_,i)=>1995+i);
 function national(c,y){
  const r=D.macro[c]?.[y],v=k=>r?.[k]?.[0]??null,old=I.row(c,y),s=I.sector(c,y),gva=v('B1G'),gdp=v('B1GQ'), wage=v('D11'),comp=v('D1'),gross=v('B2A3G'),other=diff(diff(gva,comp),gross);
  return {c,y,gva,gdp,wage,employer:diff(comp,wage),gross,otherDerived:other,wageShare:pct(wage,gva),employerShare:pct(diff(comp,wage),gva),grossShare:pct(gross,gva),otherShare:pct(other,gva),gniGap:s.gniGDPGap??null,gniGapPct:pct(s.gniGDPGap,old.gdp),taxShare:old.taxSocialShare,corporateTaxShare:old.corporateTaxShare};
 }
 function crossBorder(c,y){
  const r=D.row[c]?.[y],gdp=national(c,y).gdp;
  return {c,y,gdp,flows:['D4','D42','D43','D1'].map(k=>{const incoming=r?.[k+'_PAID']?.[0]??null,outgoing=r?.[k+'_RECV']?.[0]??null,net=diff(incoming,outgoing);return {key:k,incoming,outgoing,net,netPct:pct(net,gdp),flags:[r?.[k+'_PAID']?.[1]??null,r?.[k+'_RECV']?.[1]??null]}})};
 }
 function ownership(c,y){
  const r=D.fats[c]?.[y];return {c,y,metrics:['AV_MEUR','EMP_NR','NETTUR_MEUR'].map(k=>{const total=r?.[k+'_WORLD']?.[0]??null,domestic=r?.[k+'_DOM']?.[0]??null,foreign=r?.[k+'_WRL_REST']?.[0]??null;return {key:k,total,domestic,foreign,foreignShare:pct(foreign,total),balance:valid(total)&&valid(domestic)&&valid(foreign)?total-domestic-foreign:null,flags:['WORLD','DOM','WRL_REST'].map(q=>r?.[k+'_'+q]?.[1]??null)}})};
 }
 return {D,keys,labels,defaults,countries,nationalYears,observed,scenario,national,crossBorder,ownership};
})();
