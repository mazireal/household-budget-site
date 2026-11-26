// HearthLedger boot: routing, month picker and page wiring.
(function () {
  var HL = window.HL, V = window.HLViews;
  var app = document.getElementById("app");
  var monthSelect = document.getElementById("monthSelect");
  var filters = { category: "all", kind: "all", q: "" };

  HL.seed.months.forEach(function (m) {
    var opt = document.createElement("option");
    opt.value = m.id;
    opt.textContent = m.label;
    if (m.id === HL.state.month) opt.selected = true;
    monthSelect.appendChild(opt);
  });

  function route() {
    var hash = window.location.hash || "#/";
    if (hash.indexOf("#/budget") === 0) return "budget";
    if (hash.indexOf("#/bills") === 0) return "bills";
    if (hash.indexOf("#/transactions") === 0) return "transactions";
    if (hash.indexOf("#/insights") === 0) return "insights";
    return "overview";
  }

  function toast(text) {
    var old = document.querySelector(".toast");
    if (old) old.remove();
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = text;
    document.body.appendChild(el);
    window.setTimeout(function () { el.remove(); }, 2600);
  }

  function render() {
    var page = route();
    var month = HL.state.month;
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === page);
    });
    if (page === "budget") app.innerHTML = V.budget(month);
    else if (page === "bills") app.innerHTML = V.billsGoals();
    else if (page === "transactions") app.innerHTML = V.transactions(month, filters);
    else if (page === "insights") app.innerHTML = V.insights(month);
    else app.innerHTML = V.overview(month);
    wire(page);
    window.scrollTo(0, 0);
  }

  function wire(page) {
    app.querySelectorAll("[data-del]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        HL.deleteTxn(btn.getAttribute("data-del"));
        toast("Transaction deleted.");
        render();
      });
    });

    app.querySelectorAll("[data-budget]").forEach(function (input) {
      input.addEventListener("change", function () {
        HL.setBudget(input.getAttribute("data-budget"), parseFloat(input.value) || 0);
        toast("Budget updated.");
        render();
      });
    });

    app.querySelectorAll("[data-bill]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        HL.toggleBill(btn.getAttribute("data-bill"));
        toast("Bill status updated.");
        render();
      });
    });

    app.querySelectorAll("[data-goal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-goal");
        var input = app.querySelector('[data-goal-amt="' + id + '"]');
        var amount = parseFloat(input && input.value) || 0;
        if (amount > 0) {
          HL.addToGoal(id, amount);
          toast("Added " + HL.money0(amount) + " to the goal.");
          render();
        }
      });
    });

    if (page === "transactions") {
      var q = document.getElementById("f-q");
      var cat = document.getElementById("f-cat");
      var kind = document.getElementById("f-kind");
      if (q) q.addEventListener("input", function () { filters.q = q.value; render(); var nq = document.getElementById("f-q"); if (nq) { nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); } });
      if (cat) cat.addEventListener("change", function () { filters.category = cat.value; render(); });
      if (kind) kind.addEventListener("change", function () { filters.kind = kind.value; render(); });

      var form = document.getElementById("addForm");
      if (form) form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var name = document.getElementById("a-name").value.trim();
        var amount = parseFloat(document.getElementById("a-amount").value) || 0;
        var type = document.getElementById("a-type").value;
        var category = document.getElementById("a-cat").value;
        var date = document.getElementById("a-date").value || HL.seed.today;
        if (!name || amount <= 0) return;
        if (type === "in") category = "income";
        HL.addTxn({ date: date, name: name, category: category, amount: type === "in" ? amount : -amount });
        HL.state.month = date.slice(0, 7);
        if (!HL.seed.months.some(function (m) { return m.id === HL.state.month; })) HL.state.month = "2026-11";
        monthSelect.value = HL.state.month;
        HL.save();
        toast("Transaction added.");
        render();
      });
    }
  }

  monthSelect.addEventListener("change", function () {
    HL.state.month = monthSelect.value;
    HL.save();
    render();
  });

  document.getElementById("resetDemo").addEventListener("click", function () {
    HL.reset();
    monthSelect.value = HL.state.month;
    filters = { category: "all", kind: "all", q: "" };
    toast("Demo data reset.");
    render();
  });

  window.addEventListener("hashchange", render);
  render();
})();
