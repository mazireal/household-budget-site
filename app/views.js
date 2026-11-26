// HearthLedger views: one render function per page.
window.HLViews = (function () {
  var HL = window.HL, C = window.HLCharts, esc = C.esc;

  function monthLabel(id) {
    var m = HL.seed.months.filter(function (x) { return x.id === id; })[0];
    return m ? m.label : id;
  }

  function txnRows(list, withDelete) {
    if (!list.length) return '<p class="empty">Nothing here yet. Add a transaction and it will show up.</p>';
    var rows = list.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (t) {
      var cat = HL.catById(t.category);
      var amt = t.amount > 0
        ? '<span class="pos">+' + HL.money(t.amount) + "</span>"
        : '<span class="neg">-' + HL.money(-t.amount) + "</span>";
      var del = withDelete ? ' <button class="icon-btn" data-del="' + t.id + '" type="button" aria-label="Delete ' + esc(t.name) + '">Delete</button>' : "";
      return "<tr><td>" + esc(t.date.slice(5)) + '</td><td><i class="dot" style="background:' + cat.color +
        '"></i> ' + esc(t.name) + '</td><td class="hide-phone">' + esc(cat.name) + '</td><td class="num">' + amt + del + "</td></tr>";
    }).join("");
    return "<table><thead><tr><th>Date</th><th>What</th><th class=\"hide-phone\">Category</th><th class=\"num\">Amount</th></tr></thead><tbody>" + rows + "</tbody></table>";
  }

  function alerts(month) {
    var out = [];
    HL.byCategory(month).forEach(function (c) {
      if (c.over) out.push('<div class="alert bad"><span><b>' + esc(c.name) + " is over budget</b> by " +
        HL.money0(c.spent - c.budget) + ". One lighter week brings it back.</span></div>");
      else if (c.budget > 0 && c.pct >= 85 && c.pct < 100) out.push('<div class="alert warn"><span><b>' + esc(c.name) +
        "</b> has used " + Math.round(c.pct) + "% of its budget with days still to go.</span></div>");
    });
    var f = HL.forecast(month);
    if (f.endLeft > 0) out.push('<div class="alert good"><span>On today\'s pace you finish the month about <b>' +
      HL.money0(f.endLeft) + "</b> ahead — enough to top up a savings goal.</span></div>");
    else out.push('<div class="alert warn"><span>On today\'s pace the month ends <b>' +
      HL.money0(-f.endLeft) + "</b> short. Trimming wants this week closes the gap.</span></div>");
    return out.join("");
  }

  function overview(month) {
    var t = HL.totals(month);
    var cats = HL.byCategory(month);
    var savingsRate = t.income > 0 ? Math.round(((cats.filter(function (c) { return c.id === "savings"; })[0].spent + Math.max(0, t.left)) / t.income) * 100) : 0;
    var upcoming = HL.upcomingBills();
    var recent = HL.monthTxns(month).slice(-7);
    var html = "";
    html += '<section class="hero"><div><h1>' + esc(monthLabel(month)) + " at a glance</h1>" +
      '<p class="sub">Two incomes, four people, one calm view of where the money went and what is still to come.</p></div>' +
      '<a class="btn" href="#/transactions">Add a transaction</a></section>';
    html += '<section class="kpis">' +
      '<div class="kpi"><div class="label">Money in</div><div class="value">' + HL.money0(t.income) + '</div><div class="note">Salaries + freelance</div></div>' +
      '<div class="kpi"><div class="label">Money out</div><div class="value">' + HL.money0(t.spent) + '</div><div class="note">' + HL.monthTxns(month).filter(function (x) { return x.amount < 0; }).length + " payments</div></div>" +
      '<div class="kpi ' + (t.left >= 0 ? "good" : "bad") + '"><div class="label">Left to allocate</div><div class="value">' + HL.money0(t.left) + '</div><div class="note">Before month-end bills</div></div>' +
      '<div class="kpi good"><div class="label">Saving rate</div><div class="value">' + savingsRate + '%</div><div class="note">Saved + unspent share</div></div></section>';
    html += '<section class="grid grid-2"><div class="card"><div class="card-head"><h2>Where it went</h2><a href="#/insights">Insights</a></div>' +
      '<div class="donut-wrap">' + C.donut(cats, 180) + "<div>" + C.legend(cats) + "</div></div></div>" +
      '<div class="card"><div class="card-head"><h2>Six-month trend</h2><a href="#/insights">All insights</a></div>' + C.trendChart(HL.trend()) + "</div></section>";
    html += '<section class="grid grid-2" style="margin-top:12px"><div class="card"><div class="card-head"><h2>Budget progress</h2><a href="#/budget">Edit budgets</a></div>' +
      C.budgetBars(cats.filter(function (c) { return c.budget > 0; }).slice(0, 8)) + "</div>" +
      '<div><div class="card" style="margin-bottom:12px"><div class="card-head"><h2>Still to pay</h2><a href="#/bills">Bills &amp; goals</a></div>' +
      (upcoming.length ? upcoming.map(function (u) {
        return '<div class="merchant-row"><span>' + esc(u.bill.name) + ' <span class="pill ' + (u.overdue ? "over" : "due") + '">' +
          (u.overdue ? "overdue" : (u.dueIn === 0 ? "due today" : "due in " + u.dueIn + "d")) + '</span></span><b>' + HL.money(u.bill.amount) + "</b></div>";
      }).join("") : '<p class="empty">Every bill is paid. Nice.</p>') + "</div>" + alerts(month) + "</div></section>";
    html += '<section class="card" style="margin-top:12px"><div class="card-head"><h2>Latest activity</h2><a href="#/transactions">All transactions</a></div>' +
      txnRows(recent, false) + "</section>";
    return html;
  }

  function budget(month) {
    var t = HL.totals(month);
    var cats = HL.byCategory(month);
    var split = HL.kindSplit(month);
    var planned = cats.reduce(function (s, c) { return s + c.budget; }, 0);
    function part(name, value, targetPct, color, blurb) {
      var pct = t.income > 0 ? Math.round((value / t.income) * 100) : 0;
      return '<div class="part" style="background:#fff"><div class="label mini" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700">' +
        name + '</div><div class="pct" style="color:' + color + '">' + pct + '%</div>' +
        '<div class="mini">' + HL.money0(value) + " of income · guide " + targetPct + "%</div><p class=\"mini\">" + blurb + "</p></div>";
    }
    var html = '<section class="hero"><div><h1>Monthly budget</h1><p class="sub">Set a plan per category, then watch the month follow it. Changes save on this device instantly.</p></div>' +
      '<div class="totals-strip"><span>Income <b>' + HL.money0(t.income) + '</b></span><span>Planned <b>' + HL.money0(planned) +
      '</b></span><span>Unplanned <b>' + HL.money0(t.income - planned) + "</b></span></div></section>";
    html += '<section class="split5050" style="margin-bottom:12px">' +
      part("Needs", split.needs, 50, "#0b4f4a", "Rent, food, bills, transport, health and school.") +
      part("Wants", split.wants, 30, "#d97706", "Eating out, days out, shopping and subscriptions.") +
      part("Savings", split.savings + Math.max(0, t.left), 20, "#2f7d32", "Goal transfers plus whatever is left unspent.") +
      "</section>";
    html += '<section class="grid grid-2"><div class="card"><div class="card-head"><h2>Category budgets</h2><span class="mini">' + esc(monthLabel(month)) + "</span></div>" +
      cats.map(function (c) {
        return '<div class="budget-edit"><span><i class="dot" style="background:' + c.color + '"></i> <b>' + esc(c.name) + '</b></span>' +
          '<span class="track"><span class="fill' + (c.over ? " over" : "") + '" style="display:block;width:' + c.pct.toFixed(1) + "%;background:" + c.color + '"></span></span>' +
          '<input type="number" min="0" step="10" value="' + c.budget + '" data-budget="' + c.id + '" aria-label="Budget for ' + esc(c.name) + '">' +
          '<span class="left-note mini">' + (c.over ? '<span class="pill over">' + HL.money0(c.spent - c.budget) + " over</span>" : HL.money0(c.left) + " left") + "</span></div>";
      }).join("") +
      '<p class="mini" style="margin-top:10px">Type a new amount and press Enter — progress, alerts and the forecast update everywhere.</p></div>';
    var f = HL.forecast(month);
    html += '<div><div class="card" style="margin-bottom:12px"><div class="card-head"><h2>Month-end forecast</h2></div>' +
      '<p class="mini">Spent so far</p><div class="big-num">' + HL.money0(t.spent) + '</div>' +
      '<p class="mini" style="margin-top:8px">Bills still to pay</p><div class="big-num">' + HL.money0(f.unpaid) + '</div>' +
      '<p class="mini" style="margin-top:8px">Projected month-end balance</p><div class="big-num" style="color:' + (f.endLeft >= 0 ? "#0b4f4a" : "#be3a4b") + '">' + HL.money0(f.endLeft) + "</div>" +
      '<p class="mini">Projection blends bills still due with a gentler version of your daily pace for the remaining days.</p></div>' +
      '<div class="card"><div class="card-head"><h2>Plan check</h2></div>' + alerts(month) + "</div></div></section>";
    return html;
  }

  function billsGoals() {
    var todayDay = parseInt(HL.seed.today.slice(8, 10), 10);
    var rows = HL.state.bills.slice().sort(function (a, b) { return a.dueDay - b.dueDay; }).map(function (b) {
      var cat = HL.catById(b.category);
      var status = b.paid ? '<span class="pill paid">Paid</span>'
        : (b.dueDay < todayDay ? '<span class="pill over">Overdue</span>' : '<span class="pill due">' + (b.dueDay === todayDay ? "Due today" : "Due in " + (b.dueDay - todayDay) + "d") + "</span>");
      return "<tr><td><b>" + esc(b.name) + '</b><br><small>' + esc(cat.name) + " · day " + b.dueDay + '</small></td>' +
        '<td class="num">' + HL.money(b.amount) + "</td><td>" + status + '</td>' +
        '<td class="num"><button class="btn small ' + (b.paid ? "light" : "") + '" data-bill="' + b.id + '" type="button">' +
        (b.paid ? "Mark unpaid" : "Mark paid") + "</button></td></tr>";
    }).join("");
    var goals = HL.state.goals.map(function (g) {
      var pct = Math.min(100, (g.saved / g.target) * 100);
      var monthsLeft = g.saved >= g.target ? 0 : Math.ceil((g.target - g.saved) / Math.max(1, g.monthly));
      return '<div class="goal"><div class="goal-top"><span class="goal-name">' + esc(g.name) + '</span>' +
        '<span class="goal-amt"><b>' + HL.money0(g.saved) + "</b> of " + HL.money0(g.target) + "</span></div>" +
        C.progressBar(pct, "#0f766e") +
        '<div class="goal-foot"><span>' + Math.round(pct) + "% · " + esc(g.note) + "<br>" +
        (monthsLeft === 0 ? "Fully funded — well done." : "At " + HL.money0(g.monthly) + "/month: done in ~" + monthsLeft + " months") + "</span>" +
        '<span class="add-row"><input type="number" min="1" step="10" value="50" data-goal-amt="' + g.id + '" aria-label="Add to ' + esc(g.name) + '">' +
        '<button class="btn small" data-goal="' + g.id + '" type="button">Add</button></span></div></div>';
    }).join("");
    var totalSaved = HL.state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = HL.state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    var html = '<section class="hero"><div><h1>Bills &amp; savings goals</h1><p class="sub">Fixed costs on one side, the future you are funding on the other.</p></div>' +
      '<div class="totals-strip"><span>Fixed monthly <b>' + HL.money0(HL.fixedMonthly()) + '</b></span><span>Saved toward goals <b>' +
      HL.money0(totalSaved) + "</b> of " + HL.money0(totalTarget) + "</span></div></section>";
    html += '<section class="grid grid-2"><div class="card"><div class="card-head"><h2>Recurring bills — November</h2><span class="mini">Today: Nov ' + todayDay + "</span></div>" +
      "<table><thead><tr><th>Bill</th><th class=\"num\">Amount</th><th>Status</th><th></th></tr></thead><tbody>" + rows + "</tbody></table>" +
      '<p class="mini" style="margin-top:10px">Marking a bill paid updates the overview, the forecast and every alert at once.</p></div>' +
      '<div class="card"><div class="card-head"><h2>Savings goals</h2><a href="#/budget">Budget</a></div>' + goals + "</div></section>";
    return html;
  }

  function transactions(month, filters) {
    var list = HL.monthTxns(month);
    if (filters.category !== "all") list = list.filter(function (t) { return t.category === filters.category; });
    if (filters.kind === "in") list = list.filter(function (t) { return t.amount > 0; });
    if (filters.kind === "out") list = list.filter(function (t) { return t.amount < 0; });
    if (filters.q) {
      var q = filters.q.toLowerCase();
      list = list.filter(function (t) { return t.name.toLowerCase().indexOf(q) !== -1; });
    }
    var t = HL.totals(month);
    var catOptions = '<option value="all">All categories</option><option value="income">Income</option>' +
      HL.seed.categories.map(function (c) {
        return '<option value="' + c.id + '"' + (filters.category === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
      }).join("");
    var formCats = '<option value="income">Income</option>' + HL.seed.categories.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.name) + "</option>";
    }).join("");
    var html = '<section class="hero"><div><h1>Transactions</h1><p class="sub">Every payment in ' + esc(monthLabel(month)) + ", searchable and editable. New entries update the whole site.</p></div></section>";
    html += '<div class="totals-strip"><span>Showing <b>' + list.length + '</b> of ' + HL.monthTxns(month).length +
      '</span><span>Money in <b>' + HL.money0(t.income) + '</b></span><span>Money out <b>' + HL.money0(t.spent) +
      '</b></span><span>Balance <b>' + HL.money0(t.left) + "</b></span></div>";
    html += '<section class="grid grid-2"><div class="card"><div class="filters">' +
      '<input type="search" id="f-q" placeholder="Search name…" value="' + esc(filters.q || "") + '" aria-label="Search transactions">' +
      '<select id="f-cat" aria-label="Filter by category">' + catOptions + "</select>" +
      '<select id="f-kind" aria-label="Filter by direction"><option value="all">In &amp; out</option>' +
      '<option value="in"' + (filters.kind === "in" ? " selected" : "") + '>Money in</option>' +
      '<option value="out"' + (filters.kind === "out" ? " selected" : "") + ">Money out</option></select></div>" +
      txnRows(list, true) + "</div>";
    html += '<div class="card"><div class="card-head"><h2>Add a transaction</h2></div>' +
      '<form id="addForm" class="form-grid">' +
      '<label class="field full">What<input type="text" id="a-name" required placeholder="e.g. Weekly groceries"></label>' +
      '<label class="field">Amount $<input type="number" id="a-amount" min="0.01" step="0.01" required placeholder="0.00"></label>' +
      '<label class="field">Type<select id="a-type"><option value="out">Money out</option><option value="in">Money in</option></select></label>' +
      '<label class="field">Category<select id="a-cat">' + formCats + "</select></label>" +
      '<label class="field">Date<input type="date" id="a-date" value="' + HL.seed.today + '"></label>' +
      '<div class="field full"><button class="btn" type="submit">Add transaction</button>' +
      '<span class="mini">Saved on this device; budgets and charts update immediately.</span></div></form></div></section>';
    return html;
  }

  function insights(month) {
    var cats = HL.byCategory(month).filter(function (c) { return c.spent > 0; })
      .sort(function (a, b) { return b.spent - a.spent; });
    var prevId = month === "2026-11" ? "2026-10" : "2026-09";
    var prev = {};
    HL.byCategory(prevId).forEach(function (c) { prev[c.id] = c.spent; });
    var compare = cats.slice(0, 7).map(function (c) {
      var before = prev[c.id] || 0;
      var diff = c.spent - before;
      var pct = before > 0 ? Math.round((diff / before) * 100) : 100;
      var pill = diff > 0 ? '<span class="pill over">+' + pct + "%</span>" : '<span class="pill paid">' + pct + "%</span>";
      return '<div class="merchant-row"><span><i class="dot" style="background:' + c.color + '"></i> ' + esc(c.name) +
        '</span><span>' + HL.money0(c.spent) + " " + pill + "</span></div>";
    }).join("");
    var merchants = HL.topMerchants(month).map(function (m) {
      return '<div class="merchant-row"><span>' + esc(m.name) + "</span><b>" + HL.money0(m.total) + "</b></div>";
    }).join("");
    var t = HL.totals(month);
    var grocery = HL.byCategory(month).filter(function (c) { return c.id === "groceries"; })[0];
    var html = '<section class="hero"><div><h1>Insights</h1><p class="sub">Patterns worth knowing before next month\'s plan — all computed from your own entries.</p></div></section>';
    html += '<section class="grid grid-2"><div class="card"><div class="card-head"><h2>Income vs spending</h2><span class="mini">Last six months</span></div>' +
      C.trendChart(HL.trend()) +
      '<p class="mini">Spending has stayed below income every month; the gap is what funds your goals.</p></div>' +
      '<div class="card"><div class="card-head"><h2>Weekly rhythm</h2><span class="mini">Excl. rent &amp; savings</span></div>' +
      C.weeklyChart(HL.weeklySpend(month)) +
      '<p class="mini">Weekend-heavy weeks are where small trims hide: one market list instead of two top-ups.</p></div></section>';
    html += '<section class="grid grid-3" style="margin-top:12px"><div class="card"><div class="card-head"><h2>Vs last month</h2></div>' + compare + "</div>" +
      '<div class="card"><div class="card-head"><h2>Biggest payments</h2></div>' + merchants + "</div>" +
      '<div class="card"><div class="card-head"><h2>What to do next</h2></div>' +
      '<div class="alert warn"><span><b>Groceries</b> ran ' + HL.money0(Math.max(0, grocery.spent - grocery.budget)) +
      " over plan. A midweek list usually saves one top-up shop (~$70).</span></div>" +
      '<div class="alert good"><span>You still have <b>' + HL.money0(t.left) + "</b> unallocated. Moving $150 to the family-trip goal brings it home a month early.</span></div>" +
      '<div class="alert good"><span>Fixed bills are <b>' + HL.money0(HL.fixedMonthly()) + "</b> a month — " +
      Math.round((HL.fixedMonthly() / Math.max(1, t.income)) * 100) + "% of income, a healthy share for a household this size.</span></div>" +
      '<p class="mini">Insights refresh the moment you add, delete or re-budget anything.</p></div></section>';
    return html;
  }

  return { overview: overview, budget: budget, billsGoals: billsGoals, transactions: transactions, insights: insights };
})();
