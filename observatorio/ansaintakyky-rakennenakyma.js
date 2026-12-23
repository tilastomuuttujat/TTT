'use strict';
(()=>{
 const M=ATLAS_EARNINGS_STRUCTURE,D=M.D,$=id=>document.getElementById(id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1}),ni=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const n=x=>nf.format(x),i=x=>ni.format(x),eur=x=>i(x)+' €',signed=(x,unit)=> (x>0?'+':x<0?'−':'')+n(Math.abs(x))+' '+unit,signedEur=x=>(x>0?'+':x<0?'−':'')+eur(Math.abs(x));
 function el(tag,text,parent,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function card(parent,label,value,caption){const a=el('article',null,parent,'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function row(parent,values){const tr=el('tr',null,parent);values.forEach((v,j)=>el(j===0?'th':'td',v,tr));return tr}
 const name=id=>D.nations.find(c=>c.id===id).name;
 for(const s of Object.values(D.sources)){const li=el('li',null,$('structure-sources'));const a=el('a',s.title,li);a.href=s.url;el('span',' · '+s.definition+' Päivitetty '+s.updated+'.',li)}
 function render(){
  const year=Number($('structure-year').value)||2025,peer=$('structure-peer').value||'SE',rows=M.compare(year),fi=rows.find(x=>x.country==='FI');
  const h=$('structure-cards'),t=$('structure-table'),bars=$('structure-bars'),d=$('structure-decomposition');
  for(const node of [h,t,bars,d])node.replaceChildren();
  card(h,'Suomi · työllisyysaste',n(fi.employment)+' %','20–64-vuotiaat · '+year);
  card(h,'Suomi · mediaanikynnyksen saavuttaneet','—','Yhtenäinen henkilöjakauma puuttuu');
  card(h,'Suomi · palkkasumma / työikäinen',eur(fi.wagesPerWorkingAge),'D11 · käyvin hinnoin');
  card(h,'Suomi · arvonlisä / työikäinen',eur(fi.gvaPerWorkingAge),'B1G · käyvin hinnoin');
  const max=Math.max(...rows.flatMap(r=>[r.wagesIndex,r.gvaIndex]),100);
  for(const r of rows){
   row(t,[name(r.country),i(r.population),n(r.employment)+' %',r.medianThresholdShare===null?'— (ei tietoa)':n(r.medianThresholdShare)+' %',i(r.wagesPerWorkingAge),i(r.gvaPerWorkingAge),n(100*r.wageShare)+' %']);
   const group=el('div',null,bars,'bar-row');el('strong',name(r.country),group,'mini');const area=el('div',null,group);
   for(const [key,cls,label] of [['wagesIndex','full','Palkkasumma'],['gvaIndex','part','Arvonlisä']]){
    const line=el('div',null,area,'stack');line.style.marginBottom='4px';line.setAttribute('aria-label',name(r.country)+' '+label+': '+n(r[key]));const bar=el('span',n(r[key]),line,cls);bar.style.width=(100*r[key]/max)+'%';
   }
  }
  const x=M.decompose(year,peer);
  card(d,name(peer)+' − Suomi: työllisyysaste',signed(x.employmentGap,'%-yks.'),'Erillinen havainto; ei osa kirjanpidollista hajotelmaa');
  card(d,'Palkkasummaero / työikäinen',signedEur(x.wageGap),'Vertailumaa − Suomi');
  card(d,'Arvonlisän tasoero',signedEur(x.outputComponent),'Arvonlisätekijän laskennallinen osuus');
  card(d,'Palkkasumman osuus arvonlisästä',signedEur(x.shareComponent),'Palkkaosuustekijän laskennallinen osuus');
  $('structure-equation').textContent='Hajotelma: '+signedEur(x.outputComponent)+' + ('+signedEur(x.shareComponent)+') = '+signedEur(x.wageGap)+' / työikäinen (pyöristys voi aiheuttaa 1 € eron).';
 }
 $('structure-year').onchange=render;$('structure-peer').onchange=render;render();
})();
