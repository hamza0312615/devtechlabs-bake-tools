"use strict";
(function(){
 var saved=BakeCalc.load();
 if(saved.flour!==undefined){BakeCalc.setIf("flour",saved.flour);BakeCalc.setIf("water",saved.water);
   BakeCalc.setIf("starter",saved.starter);BakeCalc.setIf("starter-hyd",saved.starterHydration);
   BakeCalc.setIf("t-starter-hyd",saved.starterHydration);}
 if(saved.hydration!==undefined)BakeCalc.setIf("t-hydration",saved.hydration);
 if(saved.doughWeight!==undefined)BakeCalc.setIf("t-dough",saved.doughWeight);
 function mode(){var r=document.querySelector('input[name="hmode"]:checked');return r?r.value:"check";}
 function calc(){
  var m=mode();
  document.getElementById("check-fields").hidden=(m!=="check");
  document.getElementById("target-fields").hidden=(m!=="target");
  var plan=[],hyd=0,totalFlour=0,totalWater=0,starter=0,starterHyd=100,addedFlour=0,addedWater=0,salt=0,dough=0;
  if(m==="check"){
    addedFlour=BakeCalc.num("flour");addedWater=BakeCalc.num("water");starter=BakeCalc.num("starter");
    starterHyd=BakeCalc.num("starter-hyd");salt=BakeCalc.num("salt");
    var sf=starter/(1+starterHyd/100),sw=starter-sf;
    totalFlour=addedFlour+sf;totalWater=addedWater+sw;
    hyd=totalFlour>0?totalWater/totalFlour*100:0;dough=totalFlour+totalWater+salt;
    document.getElementById("big-result").textContent="True hydration: "+BakeCalc.fmt(hyd,1)+"%";
    document.getElementById("r-total-flour").textContent=BakeCalc.g(totalFlour);
    document.getElementById("r-total-water").textContent=BakeCalc.g(totalWater);
    document.getElementById("r-starter-split").textContent=BakeCalc.g(sf)+" flour + "+BakeCalc.g(sw)+" water";
    document.getElementById("r-dough").textContent=BakeCalc.g(dough);
    document.getElementById("r-salt-pct").textContent=totalFlour>0?BakeCalc.fmt(salt/totalFlour*100,2)+"% of flour":"—";
    document.getElementById("r-simple").textContent=addedFlour>0?BakeCalc.fmt(addedWater/addedFlour*100,1)+"% (starter ignored)":"—";
    plan=["SOURDOUGH BAKE PLAN — hydration check","Flour to add: "+BakeCalc.g(addedFlour),"Water to add: "+BakeCalc.g(addedWater),
      "Starter: "+BakeCalc.g(starter)+" at "+BakeCalc.fmt(starterHyd,0)+"% hydration","Salt: "+BakeCalc.g(salt),
      "Total flour: "+BakeCalc.g(totalFlour),"Total water: "+BakeCalc.g(totalWater),
      "True hydration: "+BakeCalc.fmt(hyd,1)+"%","Total dough: "+BakeCalc.g(dough),
      "Timing is an estimate — judge by dough look and feel, not the clock."];
    BakeCalc.save({flour:addedFlour,water:addedWater,starter:starter,starterHydration:starterHyd,hydration:Math.round(hyd*10)/10,doughWeight:Math.round(dough)});
  }else{
    dough=BakeCalc.num("t-dough");hyd=BakeCalc.num("t-hydration");
    var starterPct=BakeCalc.num("t-starter-pct"),saltPct=BakeCalc.num("t-salt-pct");
    starterHyd=BakeCalc.num("t-starter-hyd");
    totalFlour=dough/(1+hyd/100+saltPct/100);totalWater=totalFlour*hyd/100;
    starter=totalFlour*starterPct/100;salt=totalFlour*saltPct/100;
    var sf2=starter/(1+starterHyd/100),sw2=starter-sf2;
    addedFlour=totalFlour-sf2;addedWater=totalWater-sw2;
    document.getElementById("big-result").textContent="Add "+BakeCalc.g(addedFlour)+" flour + "+BakeCalc.g(addedWater)+" water";
    document.getElementById("r-total-flour").textContent=BakeCalc.g(totalFlour);
    document.getElementById("r-total-water").textContent=BakeCalc.g(totalWater);
    document.getElementById("r-starter-split").textContent=BakeCalc.g(starter)+" starter ("+BakeCalc.g(sf2)+" flour + "+BakeCalc.g(sw2)+" water)";
    document.getElementById("r-dough").textContent=BakeCalc.g(dough);
    document.getElementById("r-salt-pct").textContent=BakeCalc.g(salt)+" ("+BakeCalc.fmt(saltPct,1)+"% of flour)";
    document.getElementById("r-simple").textContent=BakeCalc.fmt(hyd,1)+"% target";
    plan=["SOURDOUGH BAKE PLAN — target hydration","Target dough: "+BakeCalc.g(dough)+" at "+BakeCalc.fmt(hyd,1)+"% hydration",
      "Flour to add: "+BakeCalc.g(addedFlour),"Water to add: "+BakeCalc.g(addedWater),
      "Starter: "+BakeCalc.g(starter)+" at "+BakeCalc.fmt(starterHyd,0)+"% hydration ("+BakeCalc.fmt(starterPct,1)+"% of total flour)",
      "Salt: "+BakeCalc.g(salt),"Total flour: "+BakeCalc.g(totalFlour),"Total water: "+BakeCalc.g(totalWater),
      "Timing is an estimate — judge by dough look and feel, not the clock."];
    BakeCalc.save({flour:Math.round(addedFlour),water:Math.round(addedWater),starter:Math.round(starter),starterHydration:starterHyd,hydration:hyd,doughWeight:dough});
  }
  document.getElementById("bake-plan").textContent=plan.join("\n");
 }
 BakeCalc.bind(["flour","water","starter","starter-hyd","salt","t-dough","t-hydration","t-starter-pct","t-salt-pct","t-starter-hyd"],calc);
 BakeCalc.wirePlan();
})();
