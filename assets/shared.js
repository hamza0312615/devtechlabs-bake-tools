"use strict";
window.BakeCalc={
  KEY:"bake-planner-v1",
  num:function(id){var el=document.getElementById(id);var v=el?parseFloat(el.value):NaN;return isFinite(v)?v:0;},
  fmt:function(n,d){if(!isFinite(n))return"—";return n.toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});},
  g:function(n){return BakeCalc.fmt(n,Math.abs(n)>=100?0:1)+" g ("+BakeCalc.fmt(n/28.349523125,2)+" oz)";},
  load:function(){try{return JSON.parse(localStorage.getItem(BakeCalc.KEY)||"{}");}catch(e){return{};}},
  save:function(patch){try{var cur=BakeCalc.load();Object.keys(patch).forEach(function(k){cur[k]=patch[k];});cur.savedAt=new Date().toISOString();localStorage.setItem(BakeCalc.KEY,JSON.stringify(cur));}catch(e){}},
  clear:function(){try{localStorage.removeItem(BakeCalc.KEY);}catch(e){}},
  setIf:function(id,val){var el=document.getElementById(id);if(el&&val!==undefined&&val!==null&&isFinite(val))el.value=Math.round(val*10)/10;},
  bind:function(ids,fn){ids.forEach(function(id){var el=document.getElementById(id);if(el){el.addEventListener("input",fn);el.addEventListener("change",fn);}});
    document.querySelectorAll('input[type="radio"]').forEach(function(r){r.addEventListener("change",fn);});fn();},
  wirePlan:function(){var copy=document.getElementById("copy-plan");
    if(copy)copy.addEventListener("click",function(){var text=document.getElementById("bake-plan").textContent;
      function done(){copy.textContent="Copied ✓";setTimeout(function(){copy.textContent="Copy bake plan";},2000);}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){fallback();});}else fallback();
      function fallback(){var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();
        try{document.execCommand("copy");done();}catch(e){copy.textContent="Select the plan and copy manually";}document.body.removeChild(ta);}});
    var print=document.getElementById("print-plan");if(print)print.addEventListener("click",function(){window.print();});}
};
