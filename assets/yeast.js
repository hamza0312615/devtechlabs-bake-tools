"use strict";
/* Yeast converter. Weight ratio instant : active dry : fresh = 1 : 1.25 : 3.
   Some sources use 1.33 for active dry instead of 1.25, so the page also
   shows that as a range. Spoon/packet anchors: 1 tsp dry yeast = 3.1 g,
   1 tbsp = 3 tsp = 9.3 g, one standard packet = 7 g = 2.25 tsp.
   Fresh anchors: small cake 17 g, large cube 42 g. */
var YeastCalc = (function () {
  var FACTOR = {instant: 1, active: 1.25, fresh: 3};
  var ACTIVE_ALT = 1.33;
  var TSP_G = 3.1, TBSP_G = 9.3, PACKET_G = 7, CAKE_G = 17, CUBE_G = 42;

  function gramsOf(type, amount, unit) {
    if (!isFinite(amount) || amount <= 0) return 0;
    switch (unit) {
      case "tsp": return amount * TSP_G;
      case "tbsp": return amount * TBSP_G;
      case "packets": return amount * PACKET_G;
      case "cakes": return amount * CAKE_G;
      case "cubes": return amount * CUBE_G;
      default: return amount; /* grams */
    }
  }
  /* Any input -> grams of instant yeast with the same leavening power. */
  function toInstant(type, amount, unit) {
    var f = FACTOR[type] || 1;
    return gramsOf(type, amount, unit) / f;
  }
  /* Instant-equivalent grams -> all three types, in every useful unit. */
  function fromInstant(instantG) {
    var active = instantG * FACTOR.active;
    var fresh = instantG * FACTOR.fresh;
    return {
      instant: {g: instantG, tsp: instantG / TSP_G, tbsp: instantG / TBSP_G,
        packets: instantG / PACKET_G},
      active: {g: active, tsp: active / TSP_G, tbsp: active / TBSP_G,
        packets: active / PACKET_G,
        rangeLow: instantG * FACTOR.active, rangeHigh: instantG * ACTIVE_ALT},
      fresh: {g: fresh, cakes: fresh / CAKE_G, cubes: fresh / CUBE_G}
    };
  }
  function convert(type, amount, unit) {
    return fromInstant(toInstant(type, amount, unit));
  }
  /* Typical-practice band for instant yeast as % of flour weight.
     Guidance only, not a safety rule. */
  function guidance(pct) {
    if (!isFinite(pct) || pct <= 0) return "";
    if (pct < 0.3) return "Below about 0.3% instant yeast the rise is usually very slow — fine for a long, cold ferment, frustrating for a same-day loaf.";
    if (pct < 0.5) return "Around 0.3–0.5% instant yeast is a slow, flavour-first amount — expect a long rise, especially in a cool kitchen.";
    if (pct <= 2) return "That sits in the typical 0.5–2% instant-yeast range for everyday bread — a normal rise at room temperature.";
    if (pct <= 2.5) return "Above 2% instant yeast the dough usually rises fast — watch it closely so it does not over-proof.";
    return "Above about 2.5% instant yeast is a lot: expect a very fast rise and a yeasty flavour, and a real risk of over-proofing. Typical practice, not a safety rule — but check the recipe meant this much.";
  }
  return {FACTOR: FACTOR, ACTIVE_ALT: ACTIVE_ALT, TSP_G: TSP_G, TBSP_G: TBSP_G,
    PACKET_G: PACKET_G, CAKE_G: CAKE_G, CUBE_G: CUBE_G,
    gramsOf: gramsOf, toInstant: toInstant, fromInstant: fromInstant,
    convert: convert, guidance: guidance};
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = YeastCalc;
}

if (typeof document !== "undefined") (function () {
  var UNITS = {
    dry: [["grams", "Grams"], ["tsp", "Teaspoons"], ["tbsp", "Tablespoons"],
      ["packets", "Packets (7 g)"]],
    fresh: [["grams", "Grams"], ["cakes", "Cakes (17 g)"], ["cubes", "Cubes (42 g)"]]
  };
  var NAMES = {instant: "Instant yeast", active: "Active dry yeast", fresh: "Fresh yeast"};
  var USE = {
    instant: "Instant yeast: mix it straight in with the flour — no proofing step needed. Keep it from sitting directly on salt before mixing.",
    active: "Active dry yeast: proof it first — stir into warm (not hot) water, commonly 105–115°F (41–46°C), with a pinch of sugar if the recipe has some, and wait until foamy, about 5–10 minutes. No foam usually means the yeast is dead. Check your packet if it says otherwise.",
    fresh: "Fresh yeast: crumble it and dissolve in a little lukewarm liquid from the recipe, or rub it into the flour. It is perishable — keep it refrigerated, check the date, and use it promptly."
  };

  function type() {
    var r = document.querySelector('input[name="yeasttype"]:checked');
    return r ? r.value : "active";
  }
  function fmt(n, d) { return BakeCalc.fmt(n, d); }
  function syncUnits(keep) {
    var sel = document.getElementById("yeast-unit");
    var list = type() === "fresh" ? UNITS.fresh : UNITS.dry;
    var valid = list.some(function (u) { return u[0] === keep; });
    sel.innerHTML = list.map(function (u) {
      return '<option value="' + u[0] + '">' + u[1] + "</option>";
    }).join("");
    sel.value = valid ? keep : "grams";
  }
  function restore() {
    var s = BakeCalc.load().yeast;
    if (!s) return;
    if (s.type) {
      var r = document.querySelector('input[name="yeasttype"][value="' + s.type + '"]');
      if (r) r.checked = true;
    }
    syncUnits(s.unit || "grams");
    if (isFinite(s.amount)) document.getElementById("yeast-amount").value = s.amount;
    if (isFinite(s.flour)) document.getElementById("flour-weight").value = s.flour;
  }
  function calc() {
    var t = type();
    var amount = BakeCalc.num("yeast-amount");
    var unit = document.getElementById("yeast-unit").value;
    var flour = BakeCalc.num("flour-weight");
    var r = YeastCalc.convert(t, amount, unit);
    var ok = r.instant.g > 0;

    document.getElementById("big-result").textContent = ok
      ? fmt(r.instant.g, 1) + " g instant  ·  " + fmt(r.active.g, 1) +
        " g active dry  ·  " + fmt(r.fresh.g, 1) + " g fresh"
      : "Enter an amount to convert";
    document.getElementById("r-instant").textContent = ok
      ? fmt(r.instant.g, 1) + " g · " + fmt(r.instant.tsp, 2) + " tsp · " +
        fmt(r.instant.packets, 2) + " packet" : "—";
    document.getElementById("r-active").textContent = ok
      ? fmt(r.active.g, 1) + " g · " + fmt(r.active.tsp, 2) + " tsp · " +
        fmt(r.active.packets, 2) + " packet" : "—";
    document.getElementById("r-fresh").textContent = ok
      ? fmt(r.fresh.g, 1) + " g · " + fmt(r.fresh.cakes, 2) + " × 17 g cake · " +
        fmt(r.fresh.cubes, 2) + " × 42 g cube" : "—";
    document.getElementById("r-range").textContent = ok
      ? "Active dry range: sources differ — at 1 : 1.25 it is " + fmt(r.active.rangeLow, 1) +
        " g, at the 1 : 1.33 some sources use it is " + fmt(r.active.rangeHigh, 1) +
        " g. Either end bakes fine; the difference is smaller than spoon-measuring error."
      : "";

    var pct = ok && flour > 0 ? r.instant.g / flour * 100 : 0;
    document.getElementById("r-flour").textContent = pct > 0
      ? fmt(pct, 2) + "% instant-equivalent of " + fmt(flour, 0) + " g flour (" +
        fmt(r.active.g / flour * 100, 2) + "% as active dry, " +
        fmt(r.fresh.g / flour * 100, 2) + "% as fresh). " + YeastCalc.guidance(pct)
      : "Add your flour weight to see the yeast as a percentage of flour.";
    document.getElementById("r-use").textContent = USE[t];

    var lines = ["YEAST CONVERTER PLAN",
      "You have: " + amount + " " + unit + " of " + NAMES[t].toLowerCase(),
      "- Instant yeast: " + fmt(r.instant.g, 1) + " g (" + fmt(r.instant.tsp, 2) +
        " tsp, " + fmt(r.instant.tbsp, 2) + " tbsp, " + fmt(r.instant.packets, 2) + " packet)",
      "- Active dry yeast: " + fmt(r.active.g, 1) + " g (" + fmt(r.active.tsp, 2) +
        " tsp, " + fmt(r.active.tbsp, 2) + " tbsp, " + fmt(r.active.packets, 2) +
        " packet; range to " + fmt(r.active.rangeHigh, 1) + " g at the 1:1.33 ratio)",
      "- Fresh yeast: " + fmt(r.fresh.g, 1) + " g (" + fmt(r.fresh.cakes, 2) +
        " x 17 g cake, " + fmt(r.fresh.cubes, 2) + " x 42 g cube)"];
    if (pct > 0) lines.push("Yeast is " + fmt(pct, 2) + "% instant-equivalent of " +
      fmt(flour, 0) + " g flour.");
    lines.push(USE[t]);
    document.getElementById("bake-plan").textContent = lines.join("\n");
    BakeCalc.save({yeast: {type: t, amount: amount, unit: unit, flour: flour}});
  }

  restore();
  document.querySelectorAll('input[name="yeasttype"]').forEach(function (r) {
    r.addEventListener("change", function () {
      syncUnits(document.getElementById("yeast-unit").value);
      calc();
    });
  });
  ["yeast-amount", "yeast-unit", "flour-weight"].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener("input", calc);
    el.addEventListener("change", calc);
  });
  calc();
  BakeCalc.wirePlan();
})();
