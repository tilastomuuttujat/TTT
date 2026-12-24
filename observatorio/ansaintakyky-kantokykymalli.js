'use strict';
const ATLAS_EARNINGS_JOB=(()=>{
 const D=ATLAS_EARNINGS_JOB_DATA,names={FI:'Suomi',SE:'Ruotsi',DK:'Tanska',NO:'Norja'};
 const rows=D.rows.map(r=>Object.fromEntries(D.columns.map((k,i)=>[k,r[i]])));
 const lookup=new Map(rows.map(r=>[[r.country,r.sector,r.year].join('|'),r]));
 const ratio=(a,b,f=1)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a/b*f:null;
 const difference=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?a-b:null;
 function observation(country,sector,year){
  const r=lookup.get([country,sector,year].join('|'));if(!r)throw Error('Tuntematon maa, toimiala tai vuosi');
  const total=lookup.get([country,'TOTAL',year].join('|')),base=lookup.get([country,sector,2008].join('|'));
  const hourShare=ratio(r.hours,total.hours,100),gvaShare=ratio(r.gva,total.gva,100);
  const real=ratio(r.volume,base.volume),work=ratio(r.hours,base.hours);
  return {...r,annualWage:ratio(r.wages,r.employees,1000),hourlyWage:ratio(r.wages,r.employeeHours,1000),annualEmployeeHours:ratio(r.employeeHours,r.employees),gvaHour:ratio(r.gva,r.hours,1000),gvaPerson:ratio(r.gva,r.persons,1000),compShare:ratio(r.comp,r.gva,100),hourShare,gvaShare,shareGap:difference(gvaShare,hourShare),partShare:ratio(r.part,r.lfsTotal,100),fullShare:ratio(r.full,r.lfsTotal,100),realProductivityIndex:ratio(real,work,100)};
 }
 const compare=(sector,year)=>D.countries.map(c=>observation(c,sector,year));
 const industry=(country,year)=>Object.keys(D.sectors).map(s=>observation(country,s,year));
 const defaults={persons:10000,hours:1400,wage:25,productivity:100,employeeRate:25,employerRate:20,publicShare:0,transferReduction:4000,otherCost:3000};
 const ranges={persons:[0,1000000],hours:[0,3000],wage:[0,500],productivity:[0,300],employeeRate:[0,100],employerRate:[0,100],publicShare:[0,100],transferReduction:[-50000,50000],otherCost:[0,100000]};
 function scenario(p,gvaHour){
  for(const [k,[lo,hi]] of Object.entries(ranges))if(typeof p[k]!=='number'||!Number.isFinite(p[k])||p[k]<lo||p[k]>hi)throw Error(k+': anna luku väliltä '+lo+'–'+hi);
  if(!Number.isInteger(p.persons))throw Error('Henkilömäärän on oltava kokonaisluku');
  const gross=p.persons*p.hours*p.wage,employeeReceipts=gross*p.employeeRate/100,employerReceipts=gross*p.employerRate/100,receipts=employeeReceipts+employerReceipts,publicPayroll=(gross+employerReceipts)*p.publicShare/100,transfers=p.persons*p.transferReduction,other=p.persons*p.otherCost,net=receipts+transfers-publicPayroll-other;
  const output=Number.isFinite(gvaHour)?p.persons*p.hours*gvaHour*p.productivity/100:null;
  const slope=(p.employeeRate+p.employerRate)/100-p.publicShare/100*(1+p.employerRate/100),fixed=p.transferReduction-p.otherCost;
  const boundary=p.hours>0&&Math.abs(slope)>1e-10?-fixed/(p.hours*slope):null;
  const breakEven={hourlyWage:boundary!==null&&boundary>=0?boundary:null,direction:p.hours===0||Math.abs(slope)<1e-10?(fixed>=0?'all':'none'):slope>0?(fixed>=0?'all':'minimum'):(fixed<0?'none':'maximum')};
  return {assumptions:{...p},gross,employeeReceipts,employerReceipts,receipts,publicPayroll,transfers,other,net,output,netPerPerson:p.persons?net/p.persons:null,breakEven};
 }
 return {D,names,observation,compare,industry,defaults,ranges,scenario};
})();
