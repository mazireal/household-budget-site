// HearthLedger charts: small hand-rolled SVG, no library needed.
window.HLCharts = (function () {
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function donut(rows, size) {
    var total = rows.reduce(function (s, r) { return s + r.spent; }, 0);
    if (total <= 0) return '<p class="empty">No spending yet this month.</p>';
    var r = 70, cx = 90, cy = 90, sw = 26;
    var circumference = 2 * Math.PI * r;
    var offset = 0;
    var parts = ['<svg width="' + size + '" height="' + size + '" viewBox="0 0 180 180" role="img" aria-label="Spending by category">'];
    rows.filter(function (x) { return x.spent > 0; }).forEach(function (row) {
      var frac = row.spent / total;
      var len = Math.max(0, frac * circumference - 2);
      parts.push(
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + row.color +
        '" stroke-width="' + sw + '" stroke-dasharray="' + len.toFixed(1) + " " + circumference.toFixed(1) +
        '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 ' + cx + " " + cy + ')">' +
        "<title>" + esc(row.name) + "</title></circle>"
      );
      offset += frac * circumference;
    });
    parts.push('<text x="90" y="86" text-anchor="middle" font-size="13" fill="#3c5a52">Spent</text>');
    parts.push('<text x="90" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#17352e">' +
      esc(window.HL.money0(total)) + "</text>");
    parts.push("</svg>");
    return parts.join("");
  }

  function legend(rows) {
    var total = rows.reduce(function (s, r) { return s + r.spent; }, 0) || 1;
    return '<div class="legend">' + rows.filter(function (r) { return r.spent > 0; }).map(function (r) {
      return '<span><i class="dot" style="background:' + r.color + '"></i>' + esc(r.name) +
        " " + Math.round((r.spent / total) * 100) + "%</span>";
    }).join("") + "</div>";
  }

  function budgetBars(rows) {
    return rows.map(function (r) {
      return '<div class="bar-row"><span class="cat"><i class="dot" style="background:' + r.color + '"></i>' +
        esc(r.name) + '</span><span class="track"><span class="fill' + (r.over ? " over" : "") +
        '" style="display:block;width:' + r.pct.toFixed(1) + "%;background:" + r.color + '"></span></span>' +
        '<span class="amt"><b>' + window.HL.money0(r.spent) + "</b> / " + window.HL.money0(r.budget) + "</span></div>";
    }).join("");
  }

  function trendChart(rows) {
    var w = 560, h = 210, base = 178, top = 14;
    var max = Math.max.apply(null, rows.map(function (r) { return Math.max(r.income, r.spent); })) * 1.08;
    var step = w / rows.length;
    var parts = ['<svg viewBox="0 0 ' + w + " " + h + '" width="100%" role="img" aria-label="Income versus spending, last six months">'];
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var y = base - (base - top) * f;
      parts.push('<line x1="0" y1="' + y + '" x2="' + w + '" y2="' + y + '" stroke="#e3dac7" stroke-width="1"/>');
    });
    rows.forEach(function (r, i) {
      var x = i * step + step * 0.18;
      var bw = step * 0.26;
      var hi = ((base - top) * r.income) / max;
      var hs = ((base - top) * r.spent) / max;
      parts.push('<rect x="' + x + '" y="' + (base - hi) + '" width="' + bw + '" height="' + hi + '" rx="3" fill="#0f766e"><title>' +
        esc(r.label) + " income " + esc(window.HL.money0(r.income)) + "</title></rect>");
      parts.push('<rect x="' + (x + bw + 3) + '" y="' + (base - hs) + '" width="' + bw + '" height="' + hs + '" rx="3" fill="#d97706"><title>' +
        esc(r.label) + " spent " + esc(window.HL.money0(r.spent)) + "</title></rect>");
      parts.push('<text x="' + (x + bw) + '" y="' + (base + 18) + '" text-anchor="middle" font-size="12" fill="#3c5a52">' + esc(r.label) + "</text>");
    });
    parts.push('<line x1="0" y1="' + base + '" x2="' + w + '" y2="' + base + '" stroke="#cbbfa3" stroke-width="1.5"/>');
    parts.push("</svg>");
    parts.push('<div class="legend"><span><i class="dot" style="background:#0f766e"></i>Income</span>' +
      '<span><i class="dot" style="background:#d97706"></i>Spending</span></div>');
    return parts.join("");
  }

  function weeklyChart(weeks) {
    var labels = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
    var max = Math.max.apply(null, weeks.concat([1]));
    return weeks.map(function (v, i) {
      return '<div class="bar-row"><span class="cat">' + labels[i] + '</span>' +
        '<span class="track"><span class="fill" style="display:block;width:' + ((v / max) * 100).toFixed(1) +
        '%;background:#2563eb"></span></span><span class="amt"><b>' + window.HL.money0(v) + "</b></span></div>";
    }).join("");
  }

  function progressBar(pct, color) {
    return '<div class="track"><div class="fill" style="width:' + Math.min(100, pct).toFixed(1) +
      "%;background:" + color + '"></div></div>';
  }

  return { donut: donut, legend: legend, budgetBars: budgetBars, trendChart: trendChart, weeklyChart: weeklyChart, progressBar: progressBar, esc: esc };
})();
