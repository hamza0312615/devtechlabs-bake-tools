"use strict";
(function(){
 var saved=BakeCalc.load();
 if(saved.flour!==undefined)BakeCalc.setIf("w0",saved.flour);
 if(saved.water!==undefined)BakeCalc.setIf("w1",saved.water);
 if(saved.starter!==undefined)BakeCalc.setIf("w3",saved.starter);
 var extra=0;
 document.getElementById("add-row").addEventListener("click",function(){
   if(extra>=4)return;extra++;
   var div=document.createElement("div");div.className="rowline";
   var nid="n"+(5+extra),wid="w"+(5+extra);
   div.innerHTML='<div class="field"><label for="'+nid+'">Ingredient name</label><input type="text" class="iname" id="'+nid+'" value="Ingredient '+(6+extra)+'"></div>'+
     '<div class="field"><label for="'+wid+'">Weight (g)</label><input type="number" class="iweight" id="'+wid+'" min="0" step="any" value="0"></div><div class="pct">—</div>';
   document.getElementById("rows").appendChild(div);wire();calc();});
 function rows(){return Array.prototype.slice.call(document.querySelectorAll("#rows .rowline"));}
 function wire(){rows().forEach(function(r){r.querySelectorAll("input").forEach(function(i){i.removeEventListener("input",calc);i.addEventListener("input",calc);});});
   document.querySelectorAll('input[name="smode"]').forEach(function(r){r.removeEventListener("change",calc);r.addEventListener("change",calc);});
   ["scale-value"].forEach(function(id){var el=document.getElementById(id);el.removeEventListener("input",calc);el.addEventListener("input",calc);});}
 function calc(){
  var flour=BakeCalc.num("w0"),total=0,items=[];
  rows().forEach(function(r){var name=r.querySelector(".iname").value||"Ingredient";
    var wEl=r.querySelector(".iweight");var wt=parseFloat(wEl.value);wt=isFinite(wt)?wt:0;
    var pct=flour>0?wt/flour*100:0;total+=wt;
    r.querySelector(".pct").textContent=BakeCalc.fmt(pct,1)+"%";
    items.push({name:name,wt:wt,pct:pct});});
  var modeEl=document.querySelector('input[name="smode"]:checked');var mode=modeEl?modeEl.value:"flour";
  var target=BakeCalc.num("scale-value");
  var factor=mode==="flour"?(flour>0?target/flour:0):(total>0?target/total:0);
  document.getElementById("big-result").textContent="Total dough: "+BakeCalc.g(total)+" · scale ×"+BakeCalc.fmt(factor,2);
  document.getElementById("r-flour-pct").textContent="100% ("+BakeCalc.g(flour)+")";
  var waterItem=items[1];
  document.getElementById("r-hyd").textContent=waterItem?BakeCalc.fmt(waterItem.pct,1)+"% added water (starter not split)":"—";
  document.getElementById("r-scaled-flour").textContent=BakeCalc.g(flour*factor);
  document.getElementById("r-scaled-total").textContent=BakeCalc.g(total*factor);
  var lines=["BAKER'S PERCENTAGE BAKE PLAN","Original recipe (flour = 100%):"];
  items.forEach(function(it){lines.push("- "+it.name+": "+BakeCalc.g(it.wt)+" = "+BakeCalc.fmt(it.pct,1)+"%");});
  lines.push("Total dough: "+BakeCalc.g(total),"","Scaled ×"+BakeCalc.fmt(factor,2)+
    (mode==="flour"?" to "+BakeCalc.g(target)+" flour:":" to "+BakeCalc.g(target)+" total dough:"));
  items.forEach(function(it){lines.push("- "+it.name+": "+BakeCalc.g(it.wt*factor));});
  lines.push("Scaled total: "+BakeCalc.g(total*factor));
  document.getElementById("bake-plan").textContent=lines.join("\n");
  var patch={flour:flour};if(items[1])patch.water=items[1].wt;if(items[3])patch.starter=items[3].wt;
  BakeCalc.save(patch);
 }
 wire();calc();BakeCalc.wirePlan();
})();
