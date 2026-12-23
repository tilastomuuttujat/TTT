'use strict';
const ATLAS_EARNINGS_TAX=(()=>{
 const D=ATLAS_EARNINGS_TAX_DATA;
 // Luokat [lo, hi); null vain ääripäässä. Ei jakaumaoletusta luokan sisällä.
 function thresholdBounds(bins,total,threshold){
  if(!Array.isArray(bins)||!bins.length||!Number.isSafeInteger(total)||total<=0||!Number.isFinite(threshold))throw Error('Puuttuva tai virheellinen aineisto/kynnys.');
  let min=0,max=0,sum=0;
  for(let i=0;i<bins.length;i++){
   const {lo,hi,count}=bins[i];
   if((lo===null?i!==0:!Number.isFinite(lo))||(hi===null?i!==bins.length-1:!Number.isFinite(hi))||(lo!==null&&hi!==null&&lo>=hi)||(i>0&&lo!==bins[i-1].hi)||!Number.isSafeInteger(count)||count<0)throw Error('Luokkien on oltava jatkuvia, erillisiä ja henkilömäärien tiedossa.');
   sum+=count;
   if(lo!==null&&lo>=threshold){min+=count;max+=count}
   else if(hi===null||hi>threshold)max+=count;
  }
  if(sum!==total)throw Error('Luokkien summa ei vastaa ilmoitettua perusjoukkoa.');
  return {threshold,min,max,minShare:100*min/total,maxShare:100*max/total,exact:min===max};
 }
 function changes(first,last){return {persons:last.persons-first.persons,personsPct:100*(last.persons/first.persons-1),sumPct:100*(last.sum/first.sum-1),medianPct:100*(last.median/first.median-1)}}
 return {D,thresholdBounds,changes};
})();
