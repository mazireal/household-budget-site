// HearthLedger store: state, persistence and every money calculation.
window.HL = (function () {
  var KEY = "hearthledger-v1";
  var seed = window.HL_DATA;

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function freshState() {
    return {
      transactions: clone(seed.transactions),
      budgets: clone(seed.budgets),
      bills: clone(seed.bills),
      goals: clone(seed.goals),
      month: "2026-11"
    };
  }

  var state;
  try {
    var saved = window.localStorage.getItem(KEY);
    state = saved ? JSON.parse(saved) : freshState();
    if (!state.transactions || !state.budgets) state = freshState();
  } catch (e) {
    state = freshState();
  }

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  function reset() {
    state = freshState();
    save();
  }

  function money(n) {
    var sign = n < 0 ? "-" : "";
    var abs = Math.abs(Math.round(n * 100) / 100);
    var parts = abs.toFixed(2).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return sign + "$" + parts.join(".");
  }

  function money0(n) {
    return (n < 0 ? "-" : "") + "$" + Math.abs(Math.round(n)).toLocaleString("en-US");
  }

  function catById(id) {
    for (var i = 0; i < seed.categories.length; i++) {
      if (seed.categories[i].id === id) return seed.categories[i];
    }
    return { id: id, name: id === "income" ? "Income" : "Other", color: "#6b7280", kind: "wants" };
  }

  function monthTxns(month) {
    return state.transactions.filter(function (t) { return t.date.slice(0, 7) === month; });
  }

  function totals(month) {
    var income = 0, spent = 0;
    monthTxns(month).forEach(function (t) {
      if (t.amount > 0) income += t.amount; else spent += -t.amount;
    });
    return { income: income, spent: spent, left: income - spent };
  }

  function byCategory(month) {
    var sums = {};
    monthTxns(month).forEach(function (t) {
      if (t.amount < 0) sums[t.category] = (sums[t.category] || 0) + (-t.amount);
    });
    return seed.categories.map(function (c) {
      var spent = sums[c.id] || 0;
      var budget = state.budgets[c.id] || 0;
      return {
        id: c.id, name: c.name, color: c.color, kind: c.kind,
        spent: spent, budget: budget,
        left: budget - spent,
        pct: budget > 0 ? Math.min(100, (spent / budget) * 100) : 0,
        over: spent > budget
      };
    });
  }

  function kindSplit(month) {
    var out = { needs: 0, wants: 0, savings: 0 };
    byCategory(month).forEach(function (c) { out[c.kind] += c.spent; });
    return out;
  }

  function trend() {
    var rows = seed.history.map(function (h) { return { label: h.label, income: h.income, spent: h.spent }; });
    var map = { "2026-09": 3, "2026-10": 4, "2026-11": 5 };
    Object.keys(map).forEach(function (m) {
      var t = totals(m);
      rows[map[m]].income = t.income;
      rows[map[m]].spent = t.spent;
    });
    return rows;
  }

  function weeklySpend(month) {
    var weeks = [0, 0, 0, 0, 0];
    monthTxns(month).forEach(function (t) {
      if (t.amount < 0 && t.category !== "housing" && t.category !== "savings") {
        var day = parseInt(t.date.slice(8, 10), 10);
        weeks[Math.min(4, Math.floor((day - 1) / 7))] += -t.amount;
      }
    });
    return weeks;
  }

  function topMerchants(month) {
    var sums = {};
    monthTxns(month).forEach(function (t) {
      if (t.amount < 0) sums[t.name] = (sums[t.name] || 0) + (-t.amount);
    });
    return Object.keys(sums).map(function (k) { return { name: k, total: sums[k] }; })
      .sort(function (a, b) { return b.total - a.total; }).slice(0, 6);
  }

  function upcomingBills() {
    var todayDay = parseInt(seed.today.slice(8, 10), 10);
    return state.bills.filter(function (b) { return !b.paid; })
      .map(function (b) {
        var dueIn = b.dueDay - todayDay;
        return { bill: b, dueIn: dueIn, overdue: dueIn < 0 };
      })
      .sort(function (a, b) { return a.dueIn - b.dueIn; });
  }

  function fixedMonthly() {
    return state.bills.reduce(function (s, b) { return s + b.amount; }, 0);
  }

  function forecast(month) {
    var t = totals(month);
    var unpaid = upcomingBills().reduce(function (s, u) { return s + u.bill.amount; }, 0);
    var day = parseInt(seed.today.slice(8, 10), 10);
    var daily = t.spent / Math.max(1, day);
    var restDays = 30 - day;
    var projected = t.spent + unpaid + daily * 0.35 * restDays;
    return { projected: projected, endLeft: t.income - projected, unpaid: unpaid };
  }

  function addTxn(t) {
    t.id = "t-" + Date.now() + "-" + Math.floor(Math.random() * 100000);
    state.transactions.push(t);
    save();
  }

  function deleteTxn(id) {
    state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
    save();
  }

  function setBudget(id, value) {
    state.budgets[id] = Math.max(0, value);
    save();
  }

  function toggleBill(id) {
    state.bills.forEach(function (b) { if (b.id === id) b.paid = !b.paid; });
    save();
  }

  function addToGoal(id, amount) {
    state.goals.forEach(function (g) {
      if (g.id === id) g.saved = Math.min(g.target, g.saved + amount);
    });
    save();
  }

  return {
    get state() { return state; },
    seed: seed, save: save, reset: reset,
    money: money, money0: money0, catById: catById,
    monthTxns: monthTxns, totals: totals, byCategory: byCategory,
    kindSplit: kindSplit, trend: trend, weeklySpend: weeklySpend,
    topMerchants: topMerchants, upcomingBills: upcomingBills,
    fixedMonthly: fixedMonthly, forecast: forecast,
    addTxn: addTxn, deleteTxn: deleteTxn, setBudget: setBudget,
    toggleBill: toggleBill, addToGoal: addToGoal
  };
})();
