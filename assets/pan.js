"use strict";
/* Cake pan size converter.
   Area sets how much batter to make (same batter depth); volume sets
   whether it fits; depth sets bake time. 1 US cup = 14.4375 cubic inches.
   Working fill = 2/3 of rim volume. Large egg = 50 g beaten. */
var PanCalc = (function () {
  var CUP_IN3 = 14.4375, EGG_G = 50;
  function area(shape, a, b) {
    if (!(a > 0)) return 0;
    if (shape === "round") return Math.PI * (a / 2) * (a / 2);
    if (shape === "square") return a * a;
    return b > 0 ? a * b : 0;
  }
  function convert(from, to, batterCups, minutes, eggs) {
    var aFrom = area(from.shape, from.a, from.b) * Math.max(1, from.count || 1);
    var aTo = area(to.shape, to.a, to.b) * Math.max(1, to.count || 1);
    var vFrom = aFrom * from.depth / CUP_IN3;
    var vTo = aTo * to.depth / CUP_IN3;
    var factor = aFrom > 0 ? aTo / aFrom : 0; /* same batter depth */
    var volFactor = vFrom > 0 ? vTo / vFrom : 0;
    var batter = batterCups > 0 ? batterCups : vFrom * 2 / 3;
    var scaled = batter * factor;
    var fillPct = vTo > 0 ? scaled / vTo * 100 : 0;
    var depthFrom = aFrom > 0 ? batter * CUP_IN3 / aFrom : 0;
    var depthUnscaled = aTo > 0 ? batter * CUP_IN3 / aTo : 0;
    var depthDiff = depthUnscaled - depthFrom;
    /* time rule: +10-15 min per extra 0.5in depth, -8-12 per 0.5in shallower */
    var timeLow = minutes, timeHigh = minutes;
    if (minutes > 0) {
      if (depthDiff > 0.05) { timeLow = minutes + depthDiff / 0.5 * 10; timeHigh = minutes + depthDiff / 0.5 * 15; }
      else if (depthDiff < -0.05) { timeLow = minutes + depthDiff / 0.5 * 12; timeHigh = minutes + depthDiff / 0.5 * 8; }
    }
    var excess = batter - vTo * 2 / 3; /* unscaled overflow over working fill */
    return {aFrom: aFrom, aTo: aTo, vFrom: vFrom, vTo: vTo, factor: factor,
      volFactor: volFactor, batter: batter, scaled: scaled, fillPct: fillPct,
      depthFrom: depthFrom, depthUnscaled: depthUnscaled, depthDiff: depthDiff,
      timeLow: timeLow, timeHigh: timeHigh, excess: excess,
      cupcakes: excess > 0 ? excess / (1 / 3) : 0,
      eggsScaled: eggs > 0 ? eggs * factor : 0,
      eggGrams: eggs > 0 ? eggs * factor * EGG_G : 0,
      dontScale: factor >= 0.9 && factor <= 1.1};
  }
  return {area: area, convert: convert, CUP_IN3: CUP_IN3, EGG_G: EGG_G};
})();
if (typeof module !== "undefined" && module.exports) module.exports = PanCalc;

if (typeof document !== "undefined") (function () {
  function fmt(n, d) { return BakeCalc.fmt(n, d); }
  function pan(prefix) {
    return {shape: document.getElementById(prefix + "-shape").value,
      a: BakeCalc.num(prefix + "-a"), b: BakeCalc.num(prefix + "-b"),
      depth: BakeCalc.num(prefix + "-depth") || 2,
      count: Math.max(1, Math.round(BakeCalc.num(prefix + "-count") || 1))};
  }
  function calc() {
    var from = pan("from"), to = pan("to");
    var batterIn = BakeCalc.num("batter-cups");
    var minutes = BakeCalc.num("bake-minutes"), temp = BakeCalc.num("oven-temp");
    var eggs = BakeCalc.num("eggs");
    var r = PanCalc.convert(from, to, batterIn, minutes, eggs);
    var ok = r.factor > 0;
    document.getElementById("big-result").textContent = ok
      ? "Multiply every ingredient by " + fmt(r.factor, 2) + "×" +
        (r.dontScale ? " — close enough to 1× that you can bake the recipe as written" : "")
      : "Enter both pan sizes";
    document.getElementById("r-areas").textContent = ok
      ? fmt(r.aFrom, 1) + " → " + fmt(r.aTo, 1) + " sq in" : "—";
    document.getElementById("r-batter").textContent = ok
      ? fmt(r.batter, 1) + " → " + fmt(r.scaled, 1) + " cups (" + fmt(r.scaled * 237, 0) + " ml)" : "—";
    document.getElementById("r-fill").textContent = ok
      ? fmt(r.fillPct, 0) + "% of your pan (aim 50–67%)" : "—";
    var notes = [];
    if (ok && r.fillPct > 67) notes.push("Warning: scaled batter fills over two-thirds of your pan — it may overflow as it rises. Use a deeper pan, split it, or scale by volume (" + fmt(r.volFactor, 2) + "×) instead of area.");
    if (ok && r.fillPct < 40) notes.push("Your pan will be less than 40% full — expect a thin layer that bakes fast and dries sooner. A smaller pan or a bigger batch suits it better.");
    if (ok && r.excess > 0.1) notes.push("If you do NOT scale and pour all " + fmt(r.batter, 1) + " cups in, about " + fmt(r.excess, 1) + " cups sit above the safe two-thirds line — bake that as roughly " + fmt(r.cupcakes, 0) + " cupcakes (⅓ cup batter each) instead of risking an overflow.");
    if (ok && minutes > 0) {
      if (Math.abs(r.depthDiff) <= 0.05) notes.push("Batter depth stays about " + fmt(r.depthFrom, 2) + " in when scaled, so keep " + (temp > 0 ? fmt(temp, 0) + "°F and " : "") + "about " + fmt(minutes, 0) + " minutes — start checking 5 minutes early; wider pans brown at the edges first.");
      else if (r.depthDiff > 0) notes.push("Unscaled, batter sits " + fmt(r.depthDiff, 2) + " in deeper (" + fmt(r.depthFrom, 2) + " → " + fmt(r.depthUnscaled, 2) + " in): allow about " + fmt(r.timeLow, 0) + "–" + fmt(r.timeHigh, 0) + " minutes instead of " + fmt(minutes, 0) + (r.depthDiff >= 0.4 && temp > 0 ? ", and drop the oven to " + fmt(temp - 25, 0) + "°F so the centre sets before the top over-browns" : "") + ". Scaling by " + fmt(r.factor, 2) + "× keeps the original depth and time instead.");
      else notes.push("Unscaled, batter sits " + fmt(-r.depthDiff, 2) + " in shallower (" + fmt(r.depthFrom, 2) + " → " + fmt(r.depthUnscaled, 2) + " in): check from about " + fmt(Math.max(5, r.timeLow), 0) + "–" + fmt(r.timeHigh, 0) + " minutes instead of " + fmt(minutes, 0) + " so it does not dry out. Scaling by " + fmt(r.factor, 2) + "× keeps the original depth and time instead.");
    }
    if (ok && eggs > 0) {
      var whole = Math.floor(r.eggsScaled), partG = r.eggGrams - whole * PanCalc.EGG_G;
      notes.push("Eggs: " + fmt(eggs, 0) + " × " + fmt(r.factor, 2) + " = " + fmt(r.eggsScaled, 2) + " eggs. Practical: " + (partG < 8 ? fmt(Math.round(r.eggsScaled), 0) + " whole eggs is close enough" : whole + " whole eggs plus " + fmt(partG, 0) + " g of a beaten extra egg (weigh it — one large egg is about 50 g beaten)") + ". Total beaten egg " + fmt(r.eggGrams, 0) + " g if you weigh it all.");
    }
    notes.push("Leavening, salt and spices: scale them by the same factor. For batches over about 2×, many bakers hold baking powder/soda slightly under the full multiple and test — a very large, deep cake can rise then sink.");
    document.getElementById("r-notes").innerHTML = notes.map(function (n) {
      return "<p class=\"small\">" + n + "</p>"; }).join("");
    var lines = ["CAKE PAN PLAN",
      "Recipe pan area: " + fmt(r.aFrom, 1) + " sq in · Your pan area: " + fmt(r.aTo, 1) + " sq in",
      "Multiply every ingredient by " + fmt(r.factor, 2) + "x (same batter depth)",
      "Batter: " + fmt(r.batter, 1) + " cups -> " + fmt(r.scaled, 1) + " cups, fills " + fmt(r.fillPct, 0) + "% of your pan"];
    notes.forEach(function (n) { lines.push("- " + n); });
    document.getElementById("bake-plan").textContent = lines.join("\n");
    BakeCalc.save({pan: {from: from, to: to, batter: batterIn, minutes: minutes, temp: temp, eggs: eggs}});
  }
  var s = BakeCalc.load().pan;
  if (s) {
    ["from", "to"].forEach(function (p) {
      if (!s[p]) return;
      document.getElementById(p + "-shape").value = s[p].shape || "round";
      BakeCalc.setIf(p + "-a", s[p].a); BakeCalc.setIf(p + "-b", s[p].b);
      BakeCalc.setIf(p + "-depth", s[p].depth); BakeCalc.setIf(p + "-count", s[p].count);
    });
    BakeCalc.setIf("batter-cups", s.batter); BakeCalc.setIf("bake-minutes", s.minutes);
    BakeCalc.setIf("oven-temp", s.temp); BakeCalc.setIf("eggs", s.eggs);
  }
  BakeCalc.bind(["from-shape","from-a","from-b","from-depth","from-count",
    "to-shape","to-a","to-b","to-depth","to-count",
    "batter-cups","bake-minutes","oven-temp","eggs"], calc);
  BakeCalc.wirePlan();
})();
