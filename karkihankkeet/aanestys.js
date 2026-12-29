/* Kärkihankkeet · lukijaäänestys
   Hyväksytkö, että valtio rahoittaa …? Äänet tallentuvat Google Sheets -taulukkoon Apps Scriptin kautta.
   Yksi ääni selainta kohden kysymystä kohden, ääntä voi vaihtaa. Henkilötietoja ei lähetetä:
   selain lähettää vain satunnaisen tunnisteen, joka tallennetaan tiivisteenä. */
(function(root){"use strict";
var ENDPOINT="https://script.google.com/macros/s/AKfycbxScgFoofnn6Z_Xo_97IMwaVV9yjDYWzpv1cZ2clqBaLG5ZtQXQ2KDxcgTUTXEzz2sw/exec";
var QUESTIONS={
  "ks-pienreaktori":{project:"etela-kymenlaakso",label:"Pienreaktoritutkimus Lappeenrannassa"},
  "ks-datakeskuslaitteet":{project:"etela-kymenlaakso",label:"Datakeskuslaitteiden valmistus"},
  "ks-elamanaloitus":{project:"etela-kymenlaakso",label:"Kotiseutuvähennys"},
  "js-kanava":{project:"etela-savo",label:"Mäntyharjun ja Kymijoen kanavapari"},
  "js-tehdasalueet":{project:"etela-savo",label:"Tehdasalueet puurakentamiseen"},
  "js-yhteisokorttelit":{project:"etela-savo",label:"Yhteisökorttelit Etelä-Savoon"},
  "ps-veitsiluoto":{project:"oulu-kemi",label:"Veitsiluodon tehdasalue"},
  "ps-vesiteknologia":{project:"oulu-kemi",label:"Vesiteknologian vienti"},
  "ps-pk-toimittajat":{project:"oulu-kemi",label:"Pk-yritykset toimittajiksi"}
};
var nf=function(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0")};
function share(c){var t=(c.yes||0)+(c.no||0);return{total:t,yes:t?Math.round(c.yes/t*100):0,no:t?100-Math.round(c.yes/t*100):0}}
function votesText(t){return t===1?"1 ääni":nf(t)+" ääntä"}
function summary(results,project){
  var ids=Object.keys(QUESTIONS).filter(function(id){return QUESTIONS[id].project===project});
  var total=0,best=null;
  ids.forEach(function(id){var c=results[id]||{yes:0,no:0},s=share(c);total+=s.total;
    if(s.total&&(!best||s.yes>best.yes||(s.yes===best.yes&&s.total>best.total)))best={id:id,label:QUESTIONS[id].label,yes:s.yes,total:s.total}});
  return{questions:ids.length,total:total,best:best};
}
function teaserText(results,project){
  var s=summary(results,project);
  if(!s.total)return"Hyväksytkö, että valtio rahoittaa hankkeen keskeisiä toimia? Ota kantaa "+s.questions+" kysymykseen";
  return votesText(s.total)+" · eniten hyväksyntää: "+s.best.label+" "+s.best.yes+"\u00a0% · Ota kantaa";
}
function countText(c){var s=share(c);if(!s.total)return"Ei vielä ääniä. Ole ensimmäinen.";
  return"Hyväksyn "+s.yes+"\u00a0% · En hyväksy "+s.no+"\u00a0% · "+votesText(s.total)}
function applyVote(results,id,prev,next){var c=results[id]=results[id]||{yes:0,no:0};c={yes:c.yes||0,no:c.no||0};
  if(prev==="yes")c.yes=Math.max(0,c.yes-1);if(prev==="no")c.no=Math.max(0,c.no-1);if(next==="yes")c.yes++;if(next==="no")c.no++;results[id]=c;return results}

function stance(own,project){var ids=Object.keys(QUESTIONS).filter(function(id){return QUESTIONS[id].project===project}),y=0,n=0;
  ids.forEach(function(id){if(own[id]==="yes")y++;else if(own[id]==="no")n++});return y+n?y+"/"+(y+n):""}
function stanceText(k){var m=/^(\d)\/(\d)$/.exec(k||"");if(!m)return"";var y=+m[1],t=+m[2];
  if(y===t)return t===1?"Hyväksyi kysytyn toimen":"Hyväksyi kaikki toimet";if(y===0)return t===1?"Ei hyväksynyt kysyttyä tointa":"Ei hyväksynyt toimia";
  return"Hyväksyi "+y+"/"+t+" toimista"}
function ago(iso,now){var t=Date.parse(iso);if(!isFinite(t))return"";var s=Math.max(0,((now||Date.now())-t)/1000);
  if(s<60)return"juuri nyt";if(s<3600)return Math.floor(s/60)+" min sitten";if(s<86400)return Math.floor(s/3600)+" t sitten";if(s<172800)return"eilen";
  var dt=new Date(t);return dt.getDate()+"."+(dt.getMonth()+1)+"."+dt.getFullYear()}
function msgsText(n){return n===1?"1 viesti":nf(n)+" viestiä"}
var api={ENDPOINT:ENDPOINT,QUESTIONS:QUESTIONS,share:share,summary:summary,teaserText:teaserText,countText:countText,applyVote:applyVote,stance:stance,stanceText:stanceText,ago:ago,msgsText:msgsText};
if(typeof module!=="undefined"&&module.exports){module.exports=api;return}
root.TTTAanestys=api;

var d=document;
function ready(fn){d.readyState!=="loading"?fn():d.addEventListener("DOMContentLoaded",fn)}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function token(){var t=store("ttt-aanestys-tunniste");if(t&&/^[A-Za-z0-9-]{16,64}$/.test(t))return t;
  t=(root.crypto&&crypto.randomUUID)?crypto.randomUUID():Array.from({length:32},function(){return(Math.random()*16|0).toString(16)}).join("");store("ttt-aanestys-tunniste",t);return t}
function mine(){try{return JSON.parse(store("ttt-aanestys-omat")||"{}")||{}}catch(e){return{}}}
function setMine(id,v){var m=mine();m[id]=v;store("ttt-aanestys-omat",JSON.stringify(m))}

ready(function(){
  var items=[].slice.call(d.querySelectorAll("[data-vote]")),teasers=[].slice.call(d.querySelectorAll("[data-vote-summary]")),minis=[].slice.call(d.querySelectorAll("[data-vote-mini]"));
  var threads=[].slice.call(d.querySelectorAll("[data-thread]"));
  if(!items.length&&!teasers.length&&!minis.length&&!threads.length)return;
  d.documentElement.classList.add("vote-ready");
  var results={},msgs=null,loaded=false,status=d.querySelector("[data-vote-status]");
  function say(msg){if(status)status.textContent=msg||""}
  function render(){
    var own=mine();
    items.forEach(function(li){var id=li.getAttribute("data-vote"),c=results[id]||{yes:0,no:0},s=share(c);
      li.querySelectorAll("button[data-v]").forEach(function(b){b.setAttribute("aria-pressed",String(own[id]===b.getAttribute("data-v")))});
      li.classList.toggle("voted",!!own[id]);li.classList.toggle("empty",!s.total);
      var y=li.querySelector(".vote-bar .y"),n=li.querySelector(".vote-bar .n");if(y)y.style.width=s.yes+"%";if(n)n.style.width=s.no+"%";
      var out=li.querySelector(".vote-count");if(out)out.textContent=loaded?countText(c):"Haetaan ääniä…"});
    teasers.forEach(function(a){var t=a.querySelector(".vote-teaser-text");if(t&&loaded)t.textContent=teaserText(results,a.getAttribute("data-vote-summary"))});
    minis.forEach(function(li){var id=li.getAttribute("data-vote-mini"),s=share(results[id]||{});
      var bar=li.querySelector(".vote-mini-bar i");if(bar)bar.style.width=s.yes+"%";
      var o=li.querySelector("output");if(o)o.textContent=!loaded?"–":s.total?s.yes+"\u00a0% hyväksyy":"ei ääniä"});
  }
  function load(){return fetch(ENDPOINT,{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){results=j.tulokset||{};if(j.viestit&&typeof j.viestit==="object")msgs=j.viestit;loaded=true;say("");render();renderThreads()}else throw 0})
    .catch(function(){loaded=true;render();say("Äänimääriä ei juuri nyt saatu haettua. Voit silti äänestää.")})}
  function send(id,v,tries){return fetch(ENDPOINT,{method:"POST",body:JSON.stringify({q:id,v:v,t:token()})}).then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw new Error(j&&j.virhe||"virhe");return j})
    .catch(function(e){if(tries>0)return new Promise(function(res){setTimeout(res,1500)}).then(function(){return send(id,v,tries-1)});throw e})}
  items.forEach(function(li){var id=li.getAttribute("data-vote");
    li.querySelectorAll("button[data-v]").forEach(function(b){b.addEventListener("click",function(){
      var v=b.getAttribute("data-v"),prev=mine()[id]||"";if(prev===v||li.classList.contains("busy"))return;
      var before=JSON.parse(JSON.stringify(results));applyVote(results,id,prev,v);setMine(id,v);li.classList.add("busy");render();say("");
      send(id,v,1).then(function(j){results=j.tulokset||results;li.classList.remove("busy");render()})
        .catch(function(){results=before;setMine(id,prev);li.classList.remove("busy");render();say("Ääntä ei saatu tallennettua. Yritä hetken päästä uudelleen.")});
    })})});
  /* ---------- Keskustelu ---------- */
  var SHOW=5;
  function el(tag,cls,text){var e=d.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
  function renderThreads(){
    if(!msgs)return;
    threads.forEach(function(box){var p=box.getAttribute("data-thread"),list=msgs[p]||[],ol=box.querySelector("[data-thread-list]"),more=box.querySelector("[data-thread-more]"),cnt=box.querySelector("[data-thread-count]");
      box.hidden=false;if(cnt)cnt.textContent=list.length?msgsText(list.length):"";
      var all=box.classList.contains("all"),shown=all?list:list.slice(0,SHOW);ol.textContent="";
      if(!list.length){ol.appendChild(el("li","vote-msg-empty","Ei vielä viestejä. Aloita keskustelu."))}
      shown.forEach(function(m){var li=el("li","vote-msg");var head=el("p","vote-msg-head");head.appendChild(el("b",null,m.nimi));
        var tm=el("time",null,ago(m.aika));tm.setAttribute("datetime",m.aika);head.appendChild(tm);li.appendChild(head);
        var st=stanceText(m.kanta);if(st)li.appendChild(el("span","vote-msg-stance",st));
        li.appendChild(el("p","vote-msg-text",m.teksti));ol.appendChild(li)});
      if(more){more.hidden=all||list.length<=SHOW;more.textContent="Näytä kaikki "+msgsText(list.length)}});
  }
  threads.forEach(function(box){
    var p=box.getAttribute("data-thread"),form=box.querySelector("[data-thread-form]"),more=box.querySelector("[data-thread-more]");
    if(more)more.addEventListener("click",function(){box.classList.add("all");renderThreads()});
    if(!form)return;
    var nimi=form.elements.nimi,teksti=form.elements.teksti,left=form.querySelector("[data-thread-left]"),msg=form.querySelector("[data-thread-msg]"),btn=form.querySelector("button[type=submit]");
    var saved=store("ttt-nimimerkki");if(saved&&nimi&&!nimi.value)nimi.value=saved;
    function upd(){if(left)left.textContent=(600-teksti.value.length)+" merkkiä jäljellä"}
    teksti.addEventListener("input",upd);upd();
    form.addEventListener("submit",function(ev){ev.preventDefault();
      var n=nimi.value.trim(),t=teksti.value.trim();
      if(n.length<2){msg.textContent="Kirjoita nimimerkki (vähintään 2 merkkiä).";nimi.focus();return}
      if(t.length<3){msg.textContent="Kirjoita viesti.";teksti.focus();return}
      btn.disabled=true;msg.textContent="Lähetetään…";
      fetch(ENDPOINT,{method:"POST",body:JSON.stringify({tyyppi:"viesti",hanke:p,nimi:n,teksti:t,kanta:stance(mine(),p),www:form.elements.www?form.elements.www.value:"",t:token()})})
        .then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw new Error(j&&j.virhe||"");
          store("ttt-nimimerkki",n);teksti.value="";upd();msg.textContent="Kiitos! Viestisi näkyy nyt keskustelussa.";if(j.viestit)msgs=j.viestit;renderThreads()})
        .catch(function(e){msg.textContent=(e&&e.message&&e.message.length>3?e.message:"Viestiä ei saatu lähetettyä.")+" Tekstisi on tallessa, voit yrittää uudelleen."})
        .then(function(){btn.disabled=false});
    });
  });
  render();load();
});
})(typeof window!=="undefined"?window:this);
