(function () {
  "use strict";
  function calculateCanalScenario(s) {
    const {investmentMillionEur: investment, years, ratePct, maintenanceMillionEurPerYear: maintenance, woodThousandTonnes: wood, otherThousandTonnes: other, netSavingEurPerTonne: saving}=s;
    if (![investment,years,ratePct,maintenance,wood,other,saving].every(Number.isFinite) || years<1 || [investment,ratePct,maintenance,wood,other,saving].some(v=>v<0)) return null;
    const r=ratePct/100;
    const annuity=r===0?investment/years:investment*r/(-Math.expm1(-years*Math.log1p(r)));
    const annual=annuity+maintenance;
    const woodSaving=wood*saving/1000;
    const total=(wood+other)*saving/1000;
    return {annual,wood:woodSaving,total,threshold:annual===0?0:saving===0?null:annual/saving,coverage:annual>0?100*total/annual:null,balance:total-annual};
  }
  if (typeof module!=="undefined" && module.exports) module.exports={calculateCanalScenario};
  if (typeof document==="undefined") return;
  const fields={investmentMillionEur:"cost",years:"years",ratePct:"rate",maintenanceMillionEurPerYear:"maint",woodThousandTonnes:"wood",otherThousandTonnes:"other",netSavingEurPerTonne:"saving"};
  const fmt=(n,d=1)=>new Intl.NumberFormat("fi-FI",{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
  for(const panel of document.querySelectorAll("[data-canal-calculator]")){
    const inputs=Object.fromEntries(Object.entries(fields).map(([k,id])=>[k,panel.querySelector("#canal-"+id)]));
    function update(){
      const scenario=Object.fromEntries(Object.entries(inputs).map(([k,el])=>[k,el && el.validity.valid && el.value!==""?el.valueAsNumber:NaN]));
      const result=calculateCanalScenario(scenario);
      for(const el of panel.querySelectorAll("[data-canal-out]")){
        const k=el.dataset.canalOut;
        const v=result?.[k];
        el.textContent=v==null?(result?"Ei laskettavissa":"–"):k==="threshold"?fmt(v,2)+" milj. t/v":k==="coverage"?fmt(v)+" %":fmt(v)+" M€/v";
      }
    }
    for(const el of Object.values(inputs)) if(el) el.addEventListener("input",update);
    update();
  }
})();
