// HearthLedger seed data: one household, three months of real-looking
// figures so every page opens with something true to show.
window.HL_DATA = (function () {
  var categories = [
    { id: "housing", name: "Housing", color: "#0b4f4a", kind: "needs" },
    { id: "groceries", name: "Groceries", color: "#2f7d32", kind: "needs" },
    { id: "transport", name: "Transport", color: "#2563eb", kind: "needs" },
    { id: "utilities", name: "Utilities", color: "#d97706", kind: "needs" },
    { id: "health", name: "Health", color: "#be3a4b", kind: "needs" },
    { id: "kids", name: "Kids & School", color: "#7c3aed", kind: "needs" },
    { id: "dining", name: "Dining Out", color: "#c026d3", kind: "wants" },
    { id: "fun", name: "Fun & Days Out", color: "#0891b2", kind: "wants" },
    { id: "shopping", name: "Shopping", color: "#b45309", kind: "wants" },
    { id: "subs", name: "Subscriptions", color: "#4d7c0f", kind: "wants" },
    { id: "savings", name: "Savings", color: "#0f766e", kind: "savings" },
    { id: "other", name: "Other", color: "#6b7280", kind: "wants" }
  ];

  var months = [
    { id: "2026-09", label: "September 2026" },
    { id: "2026-10", label: "October 2026" },
    { id: "2026-11", label: "November 2026" }
  ];

  // Six months of totals behind the trend chart (income, spending).
  var history = [
    { label: "Jun", income: 5120, spent: 4410 },
    { label: "Jul", income: 5120, spent: 4685 },
    { label: "Aug", income: 5340, spent: 4520 },
    { label: "Sep", income: 5120, spent: 4298 },
    { label: "Oct", income: 5450, spent: 4612 },
    { label: "Nov", income: 5450, spent: 0 }
  ];

  var budgets = {
    housing: 1450, groceries: 720, transport: 260, utilities: 310,
    health: 180, kids: 240, dining: 220, fun: 180, shopping: 240,
    subs: 90, savings: 600, other: 120
  };

  // [month, day, name, category, amount] — positive is money in.
  var raw = [
    ["2026-11", 1, "Salary — Alex", "income", 3400],
    ["2026-11", 1, "Rent", "housing", -1450],
    ["2026-11", 2, "Market basket — weekly shop", "groceries", -142.6],
    ["2026-11", 3, "Electricity", "utilities", -86.4],
    ["2026-11", 3, "Metro passes x2", "transport", -96],
    ["2026-11", 4, "Pharmacy", "health", -38.2],
    ["2026-11", 5, "Salary — Sam", "income", 1650],
    ["2026-11", 5, "Internet", "utilities", -49.99],
    ["2026-11", 6, "Bakery & coffee", "dining", -24.5],
    ["2026-11", 7, "Groceries — fresh market", "groceries", -88.3],
    ["2026-11", 8, "School lunches top-up", "kids", -60],
    ["2026-11", 8, "Fuel", "transport", -54.7],
    ["2026-11", 9, "Water bill", "utilities", -41.8],
    ["2026-11", 10, "Weekend groceries", "groceries", -156.9],
    ["2026-11", 11, "Dinner with friends", "dining", -72],
    ["2026-11", 12, "Mobile phones x2", "utilities", -58],
    ["2026-11", 12, "Kids' shoes", "kids", -64.99],
    ["2026-11", 13, "Streaming bundle", "subs", -23.98],
    ["2026-11", 14, "Groceries — top-up shop", "groceries", -73.4],
    ["2026-11", 15, "Freelance invoice paid", "income", 400],
    ["2026-11", 15, "Transfer to emergency fund", "savings", -400],
    ["2026-11", 16, "Dentist check-up", "health", -55],
    ["2026-11", 17, "Groceries — weekly shop", "groceries", -131.2],
    ["2026-11", 18, "Cinema tickets x4", "fun", -48],
    ["2026-11", 19, "Car insurance (monthly)", "transport", -72.5],
    ["2026-11", 20, "Birthday gift — Mum", "shopping", -45],
    ["2026-11", 21, "Groceries — market run", "groceries", -97.8],
    ["2026-11", 22, "Takeaway night", "dining", -39.6],
    ["2026-11", 23, "Heating top-up", "utilities", -64.3],
    ["2026-11", 24, "School trip fee", "kids", -35],
    ["2026-11", 25, "Groceries — weekly shop", "groceries", -118.5],
    ["2026-11", 26, "Music lessons", "kids", -80],
    ["2026-11", 26, "Household supplies", "other", -28.4],
    ["2026-10", 1, "Salary — Alex", "income", 3400],
    ["2026-10", 1, "Rent", "housing", -1450],
    ["2026-10", 3, "Weekly groceries", "groceries", -154.2],
    ["2026-10", 5, "Salary — Sam", "income", 1650],
    ["2026-10", 6, "Electricity", "utilities", -79.1],
    ["2026-10", 9, "Metro passes x2", "transport", -96],
    ["2026-10", 11, "Weekly groceries", "groceries", -141.7],
    ["2026-10", 13, "Winter coats x2", "shopping", -189.98],
    ["2026-10", 15, "Bonus — Sam", "income", 400],
    ["2026-10", 15, "Transfer to emergency fund", "savings", -350],
    ["2026-10", 18, "Weekly groceries", "groceries", -133.9],
    ["2026-10", 20, "Dinner out", "dining", -64],
    ["2026-10", 24, "Weekly groceries", "groceries", -149.3],
    ["2026-10", 27, "Pharmacy", "health", -29.6],
    ["2026-10", 2, "Childcare — October", "kids", -680],
    ["2026-10", 7, "Heating", "utilities", -88],
    ["2026-10", 10, "Groceries — bulk shop", "groceries", -160],
    ["2026-10", 14, "Fuel", "transport", -62],
    ["2026-10", 16, "Kids' activity fees", "kids", -120],
    ["2026-10", 21, "Homeware", "shopping", -210],
    ["2026-10", 23, "Family day out", "fun", -75],
    ["2026-10", 25, "Takeaway night", "dining", -49],
    ["2026-10", 26, "Mobile phones x2", "utilities", -58],
    ["2026-10", 28, "Dentist — Sam", "health", -72],
    ["2026-10", 29, "Household repairs", "other", -200],
    ["2026-09", 1, "Salary — Alex", "income", 3400],
    ["2026-09", 1, "Rent", "housing", -1450],
    ["2026-09", 4, "Weekly groceries", "groceries", -138.4],
    ["2026-09", 5, "Salary — Sam", "income", 1650],
    ["2026-09", 8, "Electricity", "utilities", -74.6],
    ["2026-09", 12, "Weekly groceries", "groceries", -127.8],
    ["2026-09", 15, "Transfer to emergency fund", "savings", -300],
    ["2026-09", 19, "Weekly groceries", "groceries", -144.1],
    ["2026-09", 22, "School supplies", "kids", -86.5],
    ["2026-09", 26, "Weekly groceries", "groceries", -132.6],
    ["2026-09", 2, "Childcare — September", "kids", -680],
    ["2026-09", 9, "Car service", "transport", -420],
    ["2026-09", 14, "Groceries — bulk shop", "groceries", -150],
    ["2026-09", 17, "Gas bill", "utilities", -96],
    ["2026-09", 20, "Dinner out", "dining", -58],
    ["2026-09", 23, "School shoes", "shopping", -75],
    ["2026-09", 25, "Optician", "health", -65],
    ["2026-09", 27, "Family day out", "fun", -90],
    ["2026-09", 29, "Household repairs", "other", -210]
  ];

  var transactions = raw.map(function (r, i) {
    return {
      id: "seed-" + (i + 1),
      date: r[0] + "-" + String(r[1]).padStart(2, "0"),
      name: r[2],
      category: r[3],
      amount: r[4]
    };
  });

  var bills = [
    { id: "b-rent", name: "Rent", category: "housing", amount: 1450, dueDay: 1, paid: true },
    { id: "b-elec", name: "Electricity", category: "utilities", amount: 86.4, dueDay: 3, paid: true },
    { id: "b-net", name: "Internet", category: "utilities", amount: 49.99, dueDay: 5, paid: true },
    { id: "b-water", name: "Water", category: "utilities", amount: 41.8, dueDay: 9, paid: true },
    { id: "b-phone", name: "Mobile phones", category: "utilities", amount: 58, dueDay: 12, paid: true },
    { id: "b-car", name: "Car insurance", category: "transport", amount: 72.5, dueDay: 19, paid: true },
    { id: "b-heat", name: "Heating", category: "utilities", amount: 64.3, dueDay: 23, paid: false },
    { id: "b-music", name: "Music lessons", category: "kids", amount: 80, dueDay: 26, paid: false },
    { id: "b-stream", name: "Streaming bundle", category: "subs", amount: 23.98, dueDay: 13, paid: true },
    { id: "b-gym", name: "Gym — family plan", category: "health", amount: 39, dueDay: 28, paid: false }
  ];

  var goals = [
    { id: "g-emergency", name: "Emergency fund", target: 9000, saved: 5750, monthly: 400, note: "Three months of essentials" },
    { id: "g-trip", name: "Family trip — spring", target: 2400, saved: 1350, monthly: 150, note: "Train + stay for four" },
    { id: "g-fridge", name: "New fridge", target: 850, saved: 620, monthly: 80, note: "Old one is on its last legs" },
    { id: "g-school", name: "School fees buffer", target: 1200, saved: 300, monthly: 100, note: "Next term, paid early" }
  ];

  return {
    categories: categories,
    months: months,
    history: history,
    budgets: budgets,
    transactions: transactions,
    bills: bills,
    goals: goals,
    today: "2026-11-26"
  };
})();
