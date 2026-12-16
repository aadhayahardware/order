/* pastel.js – Blinkit-style soft pastel tile behind each product, per category.
   Alternates every Monday (IST): week of Mon 14 Dec 2026 = pastel, next week = normal white, and so on.
   Remove the <script src="pastel.js"> line in index.html to switch off. */
(function(){
  var start=Date.UTC(2026,11,13,18,30); // Mon 14 Dec 2026 00:00 IST
  var wk=Math.floor((Date.now()-start)/(7*864e5));
  if(((wk%2)+2)%2!==0) return; // white week
  var MAP=[[/concealed/i,'#ECF4EC'],[/zinc mortise|mortise/i,'#F1EEF8'],[/kadi/i,'#EAF2FA'],
           [/cabinet|zinc handle/i,'#FAEFE6'],[/main door/i,'#F3F0E6'],[/sofa/i,'#F5EEF1'],
           [/knob/i,'#EEF3F5'],[/bath|access/i,'#EAF4F3'],[/alumin|profile/i,'#F2F2EC']];
  var FALL=['#ECF4EC','#FAEFE6','#F1EEF8','#EAF2FA','#F5EEF1','#EAF4F3'];
  var cache={},n=0;
  function col(cat){cat=cat||'';if(cache[cat])return cache[cat];
    for(var i=0;i<MAP.length;i++)if(MAP[i][0].test(cat))return cache[cat]=MAP[i][1];
    return cache[cat]=FALL[(n++)%FALL.length];}
  var st=document.createElement('style');
  st.textContent='.pc.pst .imw{background:var(--pst)!important;border-bottom:0!important}'+
    '.pc.pst .imw img{mix-blend-mode:multiply}'+
    '.u-cat.pst .u-ci,.lcard.pst .lcimg{background:var(--pst)!important;border-color:transparent!important}'+
    '.u-cat.pst .u-ci img,.lcard.pst .lcimg img{mix-blend-mode:multiply}';
  document.head.appendChild(st);
  function prod(code){try{return (typeof P!=='undefined'?P:[]).find(function(p){return p.code===code})}catch(e){}}
  function paint(){
    var cs=document.querySelectorAll('.pc:not(.pst)');
    for(var i=0;i<cs.length;i++){var c=cs[i],m=(c.getAttribute('onclick')||'').match(/openSheet\('([^']+)'/);
      if(!m)continue;var p=prod(m[1]);if(!p)continue;
      c.style.setProperty('--pst',col(p.category));c.classList.add('pst');}
    /* category tiles: home "Shop by category", Categories tab, landing cards */
    var ts=document.querySelectorAll('.u-cat[data-cat]:not(.pst),.lcard:not(.pst)');
    for(var j=0;j<ts.length;j++){var t2=ts[j],nm=t2.getAttribute('data-cat')||t2.getAttribute('data-dbcat');
      if(!nm){var e=t2.querySelector('.lcn');nm=e&&e.textContent;}
      if(!nm)continue;t2.style.setProperty('--pst',col(nm));t2.classList.add('pst');}
  }
  var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(paint,60)}).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState!=='loading')paint();else document.addEventListener('DOMContentLoaded',paint);
})();
