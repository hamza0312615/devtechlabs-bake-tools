"use strict";
(function(){
 var saved=BakeCalc.load();
 if(saved.starter!==undefined)BakeCalc.setIf("reserve",Math.min(saved.starter,100));
 if(saved.starterHydration!==undefined)BakeCalc.setIf("kept-hyd",saved.starterHydration);
 function ratio(){var sel=document.getElementById("ratio").value;
   if(sel==="custom")return[Math.max(BakeCalc.num("custom-flour"),0),Math.max(BakeCalc.num("custom-water"),0)];
   var p=sel.split(":");return[parseFloat(p[1]),parseFloat(p[2])];}
 function mode(){var r=document.querySelector('input[name="fmode"]:checked');return r?r.value:"kept";}
 function timing(fp){if(fp<=1)return"about 4–6 hours to peak (estimate)";if(fp<=2)return"about 6–8 hours to peak (estimate)";return"about 8–12 hours to peak (estimate)";}
 function calc(){
  var m=mode(),r=ratio(),fp=r[0],wp=r[1];
  document.getElementById("custom-fields").hidden=(document.getElementById("ratio").value!=="custom");
  document.getElementById("kept-wrap").hidden=(m!=="kept");
  document.getElementById("target-wrap").hidden=(m!=="target");
  var kept=m==="kept"?BakeCalc.num("kept"):BakeCalc.num("target-total")/(1+fp+wp);
  var addFlour=kept*fp,addWater=kept*wp,total=kept+addFlour+addWater;
  var onHand=BakeCalc.num("on-hand"),reserve=BakeCalc.num("reserve"),keptHyd=BakeCalc.num("kept-hyd");
  var discard=Math.max(onHand-kept,0),usable=Math.max(total-reserve,0);
  var flourIn=kept/(1+keptHyd/100)+addFlour,waterIn=(kept-kept/(1+keptHyd/100))+addWater;
  var finalHyd=flourIn>0?waterIn/flourIn*100:0;
  document.getElementById("big-result").textContent="Add "+BakeCalc.g(addFlour)+" flour + "+BakeCalc.g(addWater)+" water";
  document.getElementById("r-kept").textContent=BakeCalc.g(kept);
  document.getElementById("r-total").textContent=BakeCalc.g(total);
  document.getElementById("r-usable").textContent=BakeCalc.g(usable)+" after reserving "+BakeCalc.g(reserve);
  document.getElementById("r-discard").textContent=onHand>0?BakeCalc.g(discard):"Enter starter on hand";
  document.getElementById("r-final-hyd").textContent=BakeCalc.fmt(finalHyd,0)+"% hydration";
  document.getElementById("r-timing").textContent=timing(fp)+" at 21–24°C / 70–75°F";
  document.getElementById("bake-plan").textContent=["STARTER FEEDING PLAN",
    "Ratio: 1 : "+fp+" : "+wp+" (starter : flour : water)","Keep: "+BakeCalc.g(kept)+" starter",
    "Add flour: "+BakeCalc.g(addFlour),"Add water: "+BakeCalc.g(addWater),"Total after feeding: "+BakeCalc.g(total),
    "Reserve for next bake: "+BakeCalc.g(reserve),"Usable for dough: "+BakeCalc.g(usable),
    "Discard / use elsewhere: "+(onHand>0?BakeCalc.g(discard):"—"),
    "Peak timing: "+timing(fp)+" — an estimate. Use it when it has roughly doubled, smells pleasantly tangy and is just starting to level off.",
    "Discard any starter with mould or pink/orange streaks — do not bake with it."].join("\n");
  BakeCalc.save({starter:Math.round(usable),starterHydration:Math.round(finalHyd),feedingRatio:"1:"+fp+":"+wp});
 }
 BakeCalc.bind(["kept","target-total","ratio","custom-flour","custom-water","on-hand","reserve","kept-hyd"],calc);
 BakeCalc.wirePlan();
})();
