"use strict";
(function () {
  var prevUnit = null;
  function unit() {
    var r = document.querySelector('input[name="units"]:checked');
    return r ? r.value : "c";
  }
  function dtype() {
    var r = document.querySelector('input[name="dtype"]:checked');
    return r ? r.value : "starter";
  }
  function toC(v) { return unit() === "f" ? (v - 32) * 5 / 9 : v; }
  function fromC(v) { return unit() === "f" ? v * 9 / 5 + 32 : v; }
  function show(c) {
    return BakeCalc.fmt(fromC(c), 0) + "°" + (unit() === "f" ? "F" : "C") +
      " (" + BakeCalc.fmt(unit() === "f" ? c : c * 9 / 5 + 32, 0) + "°" + (unit() === "f" ? "C" : "F") + ")";
  }
  function calc() {
    var u = unit();
    if (prevUnit && prevUnit !== u) {
      ["target", "room", "flour", "starter"].forEach(function (id) {
        var el = document.getElementById(id);
        var v = parseFloat(el.value);
        if (isFinite(v)) el.value = Math.round((u === "f" ? v * 9 / 5 + 32 : (v - 32) * 5 / 9) * 10) / 10;
      });
      var fr = document.getElementById("friction");
      var fv = parseFloat(fr.value);
      if (isFinite(fv)) fr.value = Math.round((u === "f" ? fv * 9 / 5 : fv * 5 / 9) * 10) / 10;
    }
    prevUnit = u;
    document.querySelectorAll("[data-unit]").forEach(function (s) {
      s.textContent = u === "f" ? "°F" : "°C";
    });
    var withStarter = dtype() === "starter";
    document.getElementById("starter-wrap").hidden = !withStarter;
    var mixing = document.getElementById("mixing").value;
    document.getElementById("friction-wrap").hidden = mixing !== "custom";
    var frictionC = mixing === "hand" ? 3 : mixing === "mixer" ? 12 :
      (u === "f" ? BakeCalc.num("friction") * 5 / 9 : BakeCalc.num("friction"));
    var target = toC(BakeCalc.num("target"));
    var room = toC(BakeCalc.num("room"));
    var flour = toC(BakeCalc.num("flour"));
    var starter = toC(BakeCalc.num("starter"));
    var water = withStarter
      ? 4 * target - (room + flour + starter + frictionC)
      : 3 * target - (room + flour + frictionC);
    var note;
    if (water < 0) note = "Below freezing — use ice as part of the water, chill the flour, mix by hand, or raise the target";
    else if (water < 5) note = "Ice water territory — chill water in the fridge or use part ice, weighed as water";
    else if (water > 43) note = "Too hot to meet starter/yeast directly — mix flour + water first, rest, then add starter; or lower the target";
    else if (water > 40) note = "Very warm — add starter after flour and water combine, never onto it directly";
    else note = "Probe the dough after mixing and note the result to tune your friction factor";
    document.getElementById("big-result").textContent = "Use water at " + show(water);
    document.getElementById("r-water").textContent = show(water);
    document.getElementById("r-formula").textContent = withStarter
      ? "4 × target − (room + flour + starter + friction)"
      : "3 × target − (room + flour + friction)";
    document.getElementById("r-note").textContent = note;
    document.getElementById("bake-plan").textContent = [
      "DOUGH TEMPERATURE PLAN",
      "Target dough temperature: " + show(target),
      "Room: " + show(room) + " · Flour: " + show(flour) +
        (withStarter ? " · Starter: " + show(starter) : " · No starter"),
      "Mixing: " + (mixing === "hand" ? "by hand" : mixing === "mixer" ? "stand mixer" : "custom") +
        " (friction about " + BakeCalc.fmt(u === "f" ? frictionC * 9 / 5 : frictionC, 0) +
        "°" + (u === "f" ? "F" : "C") + " of warming)",
      "Mixing water: " + show(water),
      note + ".",
      "Probe the dough after mixing; if it is off by a degree, adjust the friction factor next bake."
    ].join("\n");
    BakeCalc.save({ doughTempC: Math.round(target * 10) / 10 });
  }
  BakeCalc.bind(["target", "room", "flour", "starter", "mixing", "friction"], calc);
  BakeCalc.wirePlan();
})();
