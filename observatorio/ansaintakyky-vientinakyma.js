'use strict';
(()=>{
 const M=ATLAS_EARNINGS_EXPORT,D=M.D,$=id=>document.getElementById(id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1}),num=v=>Number.isFinite(v)?nf.format(v):'—',pct=v=>num(v)+' %',signed=v=>(v>0?'+':'')+num(v);
 function el(tag,t,p,cls){const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cls)n.className=cls;if(p)p.append(n);return n}
 function row(p,values){const tr=el('tr',null,p);values.forEach((v,i)=>el(i?'td':'th',v,tr));return tr}
 function card(p,label,value,caption){const a=el('article',null,p,'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function options(id,list,defaultValue){const p=$(id);for(const [v,label] of list){const o=el('option',label,p);o.value=v}p.value=defaultValue}
 options('ex-sector',D.snapshot.sectors,'TOTAL');options('ex-country',D.countries.map(c=>[c.id,c.name]),'FIN');options('ex-scenario-sector',D.snapshot.sectors,'TOTAL');
 for(const c of D.countries){
  const a=M.history(c.id,2008),b=M.history(c.id,2020),d=M.change(c.id);
  row($('ex-historical'),[c.name,pct(a.domestic)+' → '+pct(b.domestic)+' ('+signed(d.domestic)+')',pct(a.demand)+' → '+pct(b.demand)+' ('+signed(d.demand)+')',pct(a.employment)+' → '+pct(b.employment)+' ('+signed(d.employment)+')',Math.round(b.persons/1000).toLocaleString('fi-FI')+' 000',num(b.relativeValuePerWorker*100)]);
  for(const sector of Object.keys(D.sectorLevels.labels)){const v=M.levels(c.id,sector);row($('ex-levels'),[c.name+' · '+D.sectorLevels.labels[sector],...(v?v.map(num):['—','—','—'])])}
 }
 for(const g of D.gaps){const a=el('article',null,$('ex-gaps'),'box');el('h3',g.metric,a);el('p','Ei poimittua havaintoa',a,'chip missing');el('p',g.source,a);el('p',g.note,a,'muted')}
 for(const s of D.sources){const a=el('a',s.label,el('li',null,$('ex-sources')));a.href=s.url}
 function renderShares(){
  const sector=$('ex-sector').value,p=$('ex-bars');p.replaceChildren();$('ex-table').replaceChildren();
  for(const c of D.countries){const r=M.snapshot(c.id,sector),line=el('div',null,p,'bar-row');el('strong',c.name,line);const b=el('div',null,line,'stack');
   for(const [v,cls] of [[r.domestic,'full'],[r.foreign,'none']]){const n=el('span',pct(v),b,cls);n.style.width=v+'%'}
   row($('ex-table'),[c.name,pct(r.domestic),pct(r.foreign)]);
  }
 }
 function renderScenario(){
  const p=$('ex-scenario-result');p.replaceChildren();$('ex-scenario-status').textContent='';
  const get=id=>$(id).value.trim()===''?NaN:Number($(id).value);
  try{
   const r=M.scenario({id:$('ex-country').value,sector:$('ex-scenario-sector').value,gross:get('ex-gross'),labourShare:get('ex-labour'),surplusShare:get('ex-surplus'),labourRate:get('ex-labour-rate'),surplusRate:get('ex-surplus-rate')});
   for(const [label,v,caption] of [['Kotimainen arvonlisä',r.domestic,'milj. € · vuoden 2022 osuus'],['Ulkomainen arvonlisä',r.foreign,'milj. € · vuoden 2022 osuus'],['Palkansaajakorvaukset',r.labour,'milj. € · oletus'],['Toimintaylijäämä ja sekatulo',r.surplus,'milj. € · oletus'],['Muu arvonlisä',r.other,'milj. € · jäännöserä'],['Valittujen verojen ja maksujen laskuesimerkki',r.receipts,'milj. € · ei nettotuotto']])card(p,label,num(v),caption);
  }catch(e){$('ex-scenario-status').textContent=e.message}
 }
 $('ex-sector').onchange=renderShares;
 for(const id of ['ex-country','ex-scenario-sector'])$(id).onchange=renderScenario;
 for(const [id,v] of [['ex-gross','1000'],['ex-labour','50'],['ex-surplus','40'],['ex-labour-rate','30'],['ex-surplus-rate','15']]){$(id).value=v;$(id).oninput=renderScenario}
 renderShares();renderScenario();
})();
