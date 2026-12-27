/* Kärkihankkeet · lukukokemus: edistymispalkki, sisällysvalikon korostus, maltillinen esiin liukuminen
   ja kartan sekä korttien yhteiskorostus. Sivu toimii täysin ilman tätä tiedostoa. */
(function(){"use strict";
var d=document,root=d.documentElement,reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
root.classList.add("js");
function ready(fn){d.readyState!=="loading"?fn():d.addEventListener("DOMContentLoaded",fn)}
ready(function(){
  var top=d.querySelector(".top"),bar=d.querySelector(".progress i");
  function onScroll(){var h=root.scrollHeight-root.clientHeight,y=window.scrollY||root.scrollTop;
    if(bar)bar.style.setProperty("--p",h>0?Math.min(1,y/h):0);if(top)top.classList.toggle("scrolled",y>8)}
  onScroll();window.addEventListener("scroll",onScroll,{passive:true});

  /* viivakaavioiden piirtyminen */
  d.querySelectorAll(".chart polyline").forEach(function(p){try{var l=Math.ceil(p.getTotalLength());p.style.setProperty("--len",l)}catch(e){}});

  /* esiin liukuminen */
  var targets=d.querySelectorAll(".rv,.chart,.bars,.quick,.compare,.sector");
  if(!("IntersectionObserver" in window)||reduce){targets.forEach(function(e){e.classList.add("in")})}
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px",threshold:.08});
    targets.forEach(function(e){io.observe(e)});
    setTimeout(function(){targets.forEach(function(e){var r=e.getBoundingClientRect();if(r.top<innerHeight)e.classList.add("in")})},60)}

  /* sisällysvalikon korostus */
  var links=[].slice.call(d.querySelectorAll(".jump:not(.bottom) a[href^='#']"));
  if(links.length&&"IntersectionObserver" in window){
    var map={};links.forEach(function(a){var s=d.getElementById(a.getAttribute("href").slice(1));if(s)map[s.id]=a});
    var vis={};var spy=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting?e.boundingClientRect.top:null});
      var best=null,bt=Infinity;for(var k in vis){if(vis[k]!==null&&Math.abs(vis[k])<bt){bt=Math.abs(vis[k]);best=k}}
      if(best){links.forEach(function(a){a.classList.toggle("on",a===map[best])});var a=map[best],nav=a.parentNode;
        if(nav.scrollWidth>nav.clientWidth)nav.scrollTo({left:a.offsetLeft-nav.clientWidth/3,behavior:reduce?"auto":"smooth"})}},{rootMargin:"-30% 0px -55% 0px"});
    Object.keys(map).forEach(function(id){spy.observe(d.getElementById(id))})}

  /* kartta ja kortit korostavat toisiaan */
  d.querySelectorAll("[data-region]").forEach(function(el){
    var id=el.getAttribute("data-region");
    function set(on){d.querySelectorAll('[data-region="'+id+'"]').forEach(function(x){x.classList.toggle("hl",on)})}
    el.addEventListener("mouseenter",function(){set(true)});el.addEventListener("mouseleave",function(){set(false)});
    el.addEventListener("focusin",function(){set(true)});el.addEventListener("focusout",function(){set(false)})});
});
})();
