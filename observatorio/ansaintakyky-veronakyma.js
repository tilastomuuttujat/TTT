'use strict';
(()=>{
 const M=ATLAS_EARNINGS_TAX,D=M.D,$=id=>document.getElementById(id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1}),ni=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const n=x=>nf.format(x),i=x=>ni.format(x),pct=x=>n(x)+' %';
 function el(tag,text,parent,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;if(parent)parent.append(node);return node}
 function link(parent,txt,url){const a=el('a',txt,parent);a.href=url;return a}
 function card(parent,label,value,caption){const a=el('article',null,parent,'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function row(parent,values){const tr=el('tr',null,parent);values.forEach((v,j)=>el(j===0?'th':'td',v,tr));return tr}
 const first=D.wages[0],last=D.wages.at(-1),delta=M.changes(first,last),head=$('tax-wage-head');
 card(head,'Palkkatuloa saaneet 2025',i(last.persons),i(Math.abs(delta.persons))+' vähemmän kuin 2023');
 card(head,'Toteutunut palkkatulojen mediaani',i(last.median)+' €','2025 · kaikki palkkatuloa saaneet');
 card(head,'Nimellinen palkkasumma 2025',n(last.sum/1e9)+' mrd. €','2023–2025: +'+pct(delta.sumPct));
 card(head,'Mediaanin nimellismuutos 2023–2025','+'+pct(delta.medianPct),'Ei inflaatiokorjattu muutos');
 for(const w of D.wages){const tr=row($('tax-wages'),[w.year,i(w.persons),n(w.sum/1e9),i(w.mean),i(w.median)]);link(el('td',null,tr),'Taulukko '+w.table,w.source)}
 $('tax-history-note').textContent=D.historyNote;
 for(const s of D.registry){const a=el('article',null,$('tax-registry'),'box');el('p',s.status,a,'chip'+(s.status.startsWith('Poimittu')?'':' missing'));el('h3',s.country,a);link(el('p',null,a),s.name,s.url);el('p',s.coverage,a,'mini');el('p','Puuttuu: '+s.gap,a,'muted')}
 function draw(){
  const d=D.distributions.find(x=>x.year===Number($('tax-year').value))||D.distributions.at(-1);
  const p=$('tax-bound'),b=$('tax-bands'),src=$('tax-source');p.replaceChildren();b.replaceChildren();src.replaceChildren();
  for(const bin of d.bins){
   const label=bin.lo===null?'Alle '+i(bin.hi):bin.hi===null?i(bin.lo)+' tai enemmän':i(bin.lo)+'–'+i(bin.hi-1);
   row(b,[label,i(bin.count),pct(bin.count/d.total*100),n(bin.incomeBillion),n(bin.taxBillion)]);
  }
  link(src,'Verohallinto '+d.year+' · taulukko '+d.table,d.source);if(d.note)el('span',' · '+d.note,src);
  const input=$('tax-threshold'),value=input.value.trim()===''?NaN:Number(input.value);
  try{
   if(!Number.isSafeInteger(value)||value<0||value>10000000)throw Error('Anna kokonaislukukynnys 0–10 000 000 euroa.');
   const r=M.thresholdBounds(d.bins,d.total,value);
   const count=r.exact?i(r.min):i(r.min)+'–'+i(r.max),share=r.exact?pct(r.minShare):n(r.minShare)+'–'+pct(r.maxShare);
   card(p,'Ansiotuloa vähintään '+i(value)+' €',count,'Henkilöä · '+d.year);
   card(p,'Osuus ansiotuloa saaneista',share,'Nimittäjä '+i(d.total));
   $('tax-bound-note').textContent=(r.exact?'Luokkarajan mukainen määrä.':'Kynnys leikkaa tuloluokan: todellinen määrä on näiden rajojen välissä.')+' Ei palkkatulojen tai työikäisten osuus.';
  }catch(e){$('tax-bound-note').textContent=e.message}
 }
 $('tax-year').onchange=draw;$('tax-threshold').oninput=draw;
 $('tax-median').onclick=()=>{const year=Number($('tax-year').value)||2025;$('tax-threshold').value=String(D.wages.find(w=>w.year===year).median);draw()};
 draw();
})();
