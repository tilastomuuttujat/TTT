'use strict';
const ATLAS_EARNINGS_CALIBRATION_VIEW=(()=>{
 const M=ATLAS_EARNINGS_CALIBRATION,S=ATLAS_EARNINGS_SIMULATION,$=id=>document.getElementById('cal53-'+id);
 const nf=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:1,minimumFractionDigits:1}),int=new Intl.NumberFormat('fi-FI',{maximumFractionDigits:0});
 const num=x=>Number.isFinite(x)?nf.format(x):'—',pct=x=>num(x)+' %',count=x=>Number.isFinite(x)?int.format(x):'—',signed=x=>(x>0?'+':'')+count(x),bn=x=>num(x/1000);
 function el(tag,t,p,cls){const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cls)n.className=cls;if(p)p.append(n);return n}
 function row(p,values){const tr=el('tr',null,p);values.forEach((v,i)=>el(i?'td':'th',v,tr))}
 function card(p,label,value,caption){const a=el('article',null,p,'box');el('p',label,a,'muted');el('strong',value,a,'big');el('p',caption,a,'muted')}
 function options(id,list,def){for(const [v,label] of list){const o=el('option',label,$(id));o.value=v}$(id).value=def}
 function svg(tag,a,p,t){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,String(v)));if(t!=null)n.textContent=t;p.append(n);return n}
 options('projection',Object.entries(M.labels),'BSL');options('preset',Object.entries(S.labels),'reform');options('peer',[['SE','Ruotsi'],['DK','Tanska'],['NO','Norja']],'SE');
 for(const e of M.evidence){const a=el('article',null,$('evidence'),'box');el('p',e.kind+(e.year?' · '+e.year:''),a,'muted');el('h4',e.label,a);el('strong',e.value===null?e.unit:num(e.value)+' '+e.unit,a,'big');el('p',e.limit,a,'muted');const l=el('a',e.source,a);l.href=e.url}
 for(const [k,s] of Object.entries(M.D.sources)){const a=el('a',s.dataset+' · '+s.updated.slice(0,10),el('li',null,$('sources')));a.href=s.url}
 const a=el('a','Eurostat · EUROPOP2025 menetelmä',el('li',null,$('sources')));a.href='https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Population_projections_in_the_EU_-_methodology';
 function read(id){const t=$(id).value.trim();return t===''?NaN:Number(t)}
 const workInput=()=>({eligible:read('eligible'),success:read('success'),annualHours:read('hours')});
 const projectInput=()=>({investment:read('investment'),benefit:read('benefit'),cost:read('cost'),delay:read('delay'),discount:read('discount')});
 const state=()=>({projectionId:$('projection').value,preset:$('preset').value,peer:$('peer').value,workInput:workInput(),applyWork:Boolean($('apply').checked),projectInput:projectInput()});
 function chart(s,compare){
  const root=$('chart'),lines=[{label:'Valittu EUROPOP-polku',a:s.simulation.rows,color:'#286d78'},{label:'Vaiheen 52 oletusväestö',a:compare.rows,color:'#a77c40'}],vals=lines.flatMap(l=>l.a.map(r=>r.balancePct)),lo=Math.floor(Math.min(0,...vals)/5)*5,hi=Math.max(lo+5,Math.ceil(Math.max(0,...vals)/5)*5),x=y=>68+(y-2025)*24.6,y=v=>235-(v-lo)*205/(hi-lo);
  el('h3','Rahoitusasema, % BKT',root);const v=svg('svg',{viewBox:'0 0 720 280',class:'chart',role:'img','aria-label':'Väestöprojektion ja oletusväestön rahoitusaseman vertailu'},root);
  for(let i=0;i<5;i++){const a=lo+(hi-lo)*i/4;svg('line',{x1:68,x2:683,y1:y(a),y2:y(a),stroke:'#d6dcd5'},v);svg('text',{x:61,y:y(a)+4,'text-anchor':'end'},v,num(a))}
  for(const yy of [2025,2030,2035,2040,2045,2050])svg('text',{x:x(yy),y:257,'text-anchor':'middle'},v,yy);
  const legend=el('div',null,root,'legend');for(const l of lines){svg('path',{d:l.a.map((r,i)=>(i?'L':'M')+x(r.year)+' '+y(r.balancePct)).join(' '),fill:'none',stroke:l.color,'stroke-width':3},v);const span=el('span',null,legend),k=el('i',null,span,'key');k.style.background=l.color;el('span',l.label,span)}
 }
 function renderProjection(){
  for(const k of ['summary','chart','projections','annual','work'])$(k).replaceChildren();
  const st=state();let w=null;
  try{w=M.work(st.workInput,st.projectionId);$('work-status').textContent='Oletuksiin perustuva nettolisätyö vuonna 2050.';
   card($('work'),'Lisätyötä saavien henkilöiden määrä',count(w.persons),'Ei tilasto tai vaikutusarvio');
   card($('work'),'Lisätunnit vuodessa',count(w.extraHours),'Oletettu nettolisätyö');
   card($('work'),'Työtunnit / työikäinen',pct(w.workVolume),'2050 työpanosoletuksen korvaava lisäys');
  }catch(err){$('work-status').textContent=err.message}
  try{
   if(st.applyWork&&!w)throw Error('Korvaava työpanosoletus vaatii kelvolliset syötteet.');
   const s=M.scenario(st.projectionId,st.preset,st.applyWork?w.workVolume:null),r=s.simulation.rows.at(-1),comp=S.simulate({...S.presets[st.preset],workVolume:s.workVolume}),b=comp.rows.at(-1);
   $('status').textContent='2050 · '+M.labels[st.projectionId]+' · '+S.labels[st.preset]+(st.applyWork?' · oma työpanoslaskelma korvaa presetin':'');
   card($('summary'),'Väestö 2050',count(M.projection(st.projectionId).at(-1).population),'Eurostatin projektio');
   card($('summary'),'Rahoitusasema 2050',pct(r.balancePct),bn(r.balance)+' mrd. € (2025-hintataso)');
   card($('summary'),'Ero oletusväestöön',num(r.balancePct-b.balancePct)+' pp','Samat muut talousoletukset');
   card($('summary'),'Tasapainoon vaadittava tuottavuuskasvu',s.breakEven?pct(s.breakEven.requiredProductivity)+'/v':'—','Muut oletukset ennallaan');
   chart(s,comp);
   for(const [id,label] of Object.entries(M.labels)){const z=M.projection(id).at(-1),t=M.scenario(id,st.preset,s.workVolume).simulation.rows.at(-1);row($('projections'),[label,count(z.population),count(z.working),count(z.old),count(z.old80),pct(t.balancePct)])}
   for(const [i,z] of M.projection(st.projectionId).entries())row($('annual'),[z.year,count(z.population),count(z.working),count(z.old),count(z.old80),pct(s.simulation.rows[i].balancePct)]);
  }catch(err){$('status').textContent=err.message}
 }
 function renderEducation(){
  $('education').replaceChildren();$('education-summary').replaceChildren();
  const e=M.education($('peer').value);for(const [i,r] of e.rows.entries())row($('education'),[M.levels[r.id],count(r.n),...['FI','SE','DK','NO'].map(c=>pct(M.D.education[c][i].rate)),signed(r.persons)]);
  card($('education-summary'),'Kaikkien ryhmien nettoero',signed(e.net)+' henkilöä','Verrokin työllisyysasteet Suomen ryhmissä');
  card($('education-summary'),'Vain positiiviset erot',signed(e.positiveOnly)+' henkilöä','Erillinen ehdollinen ylävertailu; ei ennuste tai koulutuksen vaikutus');
 }
 function renderProject(){
  $('project').replaceChildren();$('project-annual').replaceChildren();
  try{const p=M.project(projectInput());$('project-status').textContent='Reaaliset rahavirrat, milj. € · 2027–2050.';
   card($('project'),'Nykyarvo 2027',num(p.npv)+' milj. €','Diskontattu nettokertymä');
   card($('project'),'Nettorahavirta vuodessa',num(p.net)+' milj. €','Hyödyt − lisämenot');
   card($('project'),'Diskontattu takaisinmaksuvuosi',p.discountedPayback===null?'Ei vuoteen 2050':String(p.discountedPayback),'Diskonttaamaton: '+(p.undiscountedPayback??'ei vuoteen 2050'));
   card($('project'),'Vuotuinen rahahyöty nollanykyarvoon',num(p.requiredAnnualBenefit)+' milj. €','Samat muut oletukset');
   for(const r of p.rows)row($('project-annual'),[r.year,num(r.flow),num(r.cum),num(r.npv)]);
  }catch(err){$('project-status').textContent=err.message}
 }
 for(const id of ['projection','preset','eligible','success','hours','apply'])$(id).onchange=renderProjection;
 $('peer').onchange=renderEducation;for(const id of ['investment','benefit','cost','delay','discount'])$(id).onchange=renderProject;
 for(const [id,v] of Object.entries({eligible:20000,success:25,hours:1000,investment:500,benefit:100,cost:30,delay:1,discount:3}))$(id).value=String(v);
 renderProjection();renderEducation();renderProject();
 return {exportData(){try{return M.exportData(state())}catch(err){return {data:M.D,evidence:M.evidence,error:err.message}}}};
})();
