"use strict";
(function(){
 function show(){var s=BakeCalc.load();var el=document.getElementById("saved-plan");if(!el)return;
  if(!s||s.flour===undefined){el.textContent="No saved bake plan yet. Open any calculator, enter your numbers, and they will be remembered here and in the other tools.";return;}
  var lines=["Your saved bake plan (this browser only):"];
  if(s.flour!==undefined)lines.push("Flour: "+BakeCalc.g(s.flour));
  if(s.water!==undefined)lines.push("Water: "+BakeCalc.g(s.water));
  if(s.starter!==undefined)lines.push("Starter: "+BakeCalc.g(s.starter)+(s.starterHydration!==undefined?" at "+s.starterHydration+"% hydration":""));
  if(s.hydration!==undefined)lines.push("Hydration: "+s.hydration+"%");
  if(s.doughWeight!==undefined)lines.push("Dough weight: "+BakeCalc.g(s.doughWeight));
  if(s.feedingRatio)lines.push("Last feeding ratio: "+s.feedingRatio);
  el.textContent=lines.join("\n");}
 show();
 var c=document.getElementById("clear-plan");
 if(c)c.addEventListener("click",function(){BakeCalc.clear();show();});
})();
