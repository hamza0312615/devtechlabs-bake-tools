"use strict";
(function () {
  var extra = 0;
  function rows() { return Array.prototype.slice.call(document.querySelectorAll("#rows .rowline")); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); }
  function practical(g) {
    if (g >= 10) return Math.round(g * 2) / 2;
    if (g > 0) return Math.round(g * 10) / 10;
    return 0;
  }
  function mode() {
    var r = document.querySelector('input[name="scalemode"]:checked');
    return r ? r.value : "loaves";
  }
  function restore() {
    var s = BakeCalc.load().scaler;
    if (!s) return;
    (s.rows || []).forEach(function (row, i) {
      if (i >= 4) { addRow(row.name, row.wt); return; }
      var n = document.getElementById("n" + i), w = document.getElementById("w" + i);
      if (n && row.name) n.value = row.name;
      if (w && isFinite(row.wt)) w.value = row.wt;
    });
    ["loaves", "loaf-weight", "target-total", "multiplier", "starter-hyd"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && s[id] !== undefined && isFinite(s[id])) el.value = s[id];
    });
    if (s.mode) {
      var r = document.querySelector('input[name="scalemode"][value="' + s.mode + '"]');
      if (r) r.checked = true;
    }
  }
  function addRow(name, wt) {
    if (extra >= 4) return;
    extra++;
    var nid = "n" + (3 + extra), wid = "w" + (3 + extra);
    var div = document.createElement("div");
    div.className = "rowline";
    div.innerHTML = '<div class="field"><label for="' + nid + '">Ingredient name</label>' +
      '<input type="text" class="iname" id="' + nid + '" value="' + esc(name || ("Ingredient " + (4 + extra))) + '"></div>' +
      '<div class="field"><label for="' + wid + '">Weight (g)</label>' +
      '<input type="number" class="iweight" id="' + wid + '" min="0" step="any" value="' + (isFinite(wt) ? wt : 0) + '"></div>' +
      '<div class="pct">—</div>';
    document.getElementById("rows").appendChild(div);
    wire();
  }
  function wire() {
    rows().forEach(function (r) {
      r.querySelectorAll("input").forEach(function (i) {
        i.removeEventListener("input", calc); i.addEventListener("input", calc);
      });
    });
    document.querySelectorAll('input[name="scalemode"]').forEach(function (r) {
      r.removeEventListener("change", calc); r.addEventListener("change", calc);
    });
    ["loaves", "loaf-weight", "target-total", "multiplier", "starter-hyd"].forEach(function (id) {
      var el = document.getElementById(id);
      el.removeEventListener("input", calc); el.addEventListener("input", calc);
    });
  }
  function calc() {
    var m = mode();
    document.getElementById("loaves-wrap").hidden = m !== "loaves";
    document.getElementById("loaf-weight-wrap").hidden = m !== "loaves";
    document.getElementById("total-wrap").hidden = m !== "total";
    document.getElementById("mult-wrap").hidden = m !== "multiplier";
    var items = [], total = 0;
    rows().forEach(function (r) {
      var name = r.querySelector(".iname").value || "Ingredient";
      var wt = parseFloat(r.querySelector(".iweight").value);
      wt = isFinite(wt) && wt > 0 ? wt : 0;
      total += wt;
      items.push({name: name, wt: wt, role: r.getAttribute("data-role") || ""});
    });
    var flour = items[0] ? items[0].wt : 0;
    rows().forEach(function (r, i) {
      r.querySelector(".pct").textContent = flour > 0
        ? BakeCalc.fmt(items[i].wt / flour * 100, 1) + "%" : "—";
    });
    var target = m === "loaves" ? BakeCalc.num("loaves") * BakeCalc.num("loaf-weight")
      : m === "total" ? BakeCalc.num("target-total") : total * BakeCalc.num("multiplier");
    var factor = total > 0 && target > 0 ? target / total : 0;
    var starterHyd = BakeCalc.num("starter-hyd");
    var starterWt = items[2] ? items[2].wt : 0;
    var starterFlour = starterHyd >= 0 ? starterWt / (1 + starterHyd / 100) : starterWt / 2;
    var starterWater = starterWt - starterFlour;
    var totalFlour = flour + starterFlour;
    var totalWater = (items[1] ? items[1].wt : 0) + starterWater;
    var hydration = totalFlour > 0 ? totalWater / totalFlour * 100 : 0;
    var saltWt = items[3] ? items[3].wt : 0;
    var saltPct = totalFlour > 0 ? saltWt / totalFlour * 100 : 0;
    var scaledTotal = total * factor;
    var roundedTotal = 0;
    var body = items.map(function (it) {
      var scaled = it.wt * factor, round = practical(scaled);
      roundedTotal += round;
      return "<tr><td>" + esc(it.name) + '</td><td class="num">' + BakeCalc.fmt(it.wt, 1) +
        '</td><td class="num"><strong>' + BakeCalc.fmt(scaled, 1) + '</strong></td><td class="num">' +
        BakeCalc.fmt(scaled / 28.349523125, 2) + '</td><td class="num">' + BakeCalc.fmt(round, 1) +
        '</td><td class="num">' + (flour > 0 ? BakeCalc.fmt(it.wt / flour * 100, 1) + "%" : "—") + "</td></tr>";
    }).join("");
    document.getElementById("scaled-body").innerHTML = body;
    document.getElementById("big-result").textContent = factor > 0
      ? "Scale ×" + BakeCalc.fmt(factor, 3) + " → " + BakeCalc.g(scaledTotal) + " of dough"
      : "Enter your recipe and a target";
    document.getElementById("r-factor").textContent = factor > 0 ? "×" + BakeCalc.fmt(factor, 3) : "—";
    document.getElementById("r-total").textContent = BakeCalc.g(scaledTotal);
    document.getElementById("r-hydration").textContent = BakeCalc.fmt(hydration, 1) + "% before and after";
    document.getElementById("r-salt").textContent = BakeCalc.fmt(saltPct, 2) + "% of total flour";
    var warns = [];
    if (saltWt <= 0) warns.push("No salt entered — most bread wants salt at 1.8–2.2% of total flour weight.");
    else if (saltPct < 1.8) warns.push("Salt is low at " + BakeCalc.fmt(saltPct, 2) + "% of total flour (usual range 1.8–2.2%): expect faster, blander fermentation unless that is deliberate.");
    else if (saltPct > 2.2) warns.push("Salt is high at " + BakeCalc.fmt(saltPct, 2) + "% of total flour (usual range 1.8–2.2%): expect slower fermentation and a salty crumb unless that is deliberate.");
    if (hydration > 0 && hydration < 55) warns.push("Hydration under 55% is a stiff dough — fine for bagels, hard work for a lean loaf.");
    if (hydration > 85) warns.push("Hydration over 85% is very wet — it needs strong flour and confident handling, at any batch size.");
    if (factor >= 4) warns.push("Scaling up ×4 or more: check bowl and oven capacity, and expect bulk fermentation to run faster in a big, warm mass of dough — watch the dough, not the clock.");
    if (factor > 0 && factor <= 0.25) warns.push("Scaling down to a quarter or less: tiny yeast/salt weights need a 0.1 g scale, and a small dough loses heat and dries faster — cover it well.");
    if (factor > 0 && Math.abs(roundedTotal - scaledTotal) >= 1)
      warns.push("Rounded weigh-out amounts total " + BakeCalc.fmt(roundedTotal, 1) + " g vs " +
        BakeCalc.fmt(scaledTotal, 1) + " g exact — the difference is under a mouthful of dough and will not change the loaf.");
    document.getElementById("r-warn").textContent = warns.length
      ? warns.join(" ")
      : "Checks pass: hydration and salt percentage are unchanged by scaling, and salt sits in the usual 1.8–2.2% range.";
    var lines = ["BREAD RECIPE SCALER PLAN",
      "Original recipe: " + BakeCalc.g(total) + " total dough",
      "Scale factor: ×" + BakeCalc.fmt(factor, 3) + " → " + BakeCalc.g(scaledTotal),
      "True hydration: " + BakeCalc.fmt(hydration, 1) + "% (unchanged) · Salt: " +
        BakeCalc.fmt(saltPct, 2) + "% of total flour (unchanged)", "", "Scaled ingredients:"];
    items.forEach(function (it) {
      lines.push("- " + it.name + ": " + BakeCalc.g(it.wt * factor) +
        " (weigh " + BakeCalc.fmt(practical(it.wt * factor), 1) + " g)");
    });
    lines.push("Scaled total: " + BakeCalc.g(scaledTotal));
    if (m === "loaves") lines.push("Divide into " + BakeCalc.num("loaves") + " loaf/loaves of about " +
      BakeCalc.g(BakeCalc.num("loaf-weight")) + " each.");
    lines.push("Percentages are preserved; timings are not — judge fermentation by the dough.");
    document.getElementById("bake-plan").textContent = lines.join("\n");
    var patch = {scaler: {rows: items.map(function (it) { return {name: it.name, wt: it.wt}; }),
      mode: m, "starter-hyd": starterHyd}};
    ["loaves", "loaf-weight", "target-total", "multiplier"].forEach(function (id) {
      patch.scaler[id] = BakeCalc.num(id);
    });
    BakeCalc.save(patch);
  }
  document.getElementById("add-row").addEventListener("click", function () { addRow(); calc(); });
  restore();
  wire();
  calc();
  BakeCalc.wirePlan();
})();
