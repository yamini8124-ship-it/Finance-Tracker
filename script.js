
const $ = id => document.getElementById(id);

const KEY = "finwise_data_v1";

let data = JSON.parse(localStorage.getItem(KEY) || "null") || {
  transactions: [],
  budgets: [],
  goals: [],
  subscriptions: [],
  dark: false
};

let editingId = null;
let flowChart = null;
let categoryChart = null;

const money = n => "₹" + Number(n).toLocaleString("en-IN", {
  maximumFractionDigits: 2
});

const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 10);
};

function save() {
  localStorage.setItem(KEY, JSON.stringify(data));
}

function monthTransactions() {
  const month = today().slice(0, 7);
  return data.transactions.filter(t => t.date.startsWith(month));
}

function totals() {
  const list = monthTransactions();
  const income = list
    .filter(t => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);

  const expense = list
    .filter(t => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  return { income, expense, balance: income - expense };
}

function openTransactionForm(id = null) {
  editingId = id;
  $("transactionForm").reset();

  const transaction = data.transactions.find(t => t.id === id);

  $("formTitle").textContent = transaction
    ? "Edit Transaction"
    : "Add Transaction";

  $("transactionDate").value = transaction?.date || today();
  $("description").value = transaction?.description || "";
  $("amount").value = transaction?.amount || "";
  $("transactionType").value = transaction?.type || "income";
  $("category").value = transaction?.category || "Salary";

  $("transactionDialog").showModal();
}

function closeDialog() {
  $("transactionDialog").close();
}

$("closeDialog").addEventListener("click", closeDialog);

$("transactionForm").addEventListener("submit", e => {
  e.preventDefault();

  const amount = Number($("amount").value);

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Enter a valid amount.");
    return;
  }

  const transaction = {
    id: editingId || Date.now().toString(),
    description: $("description").value.trim(),
    amount,
    type: $("transactionType").value,
    category: $("category").value,
    date: $("transactionDate").value
  };

  if (!transaction.description || !transaction.date) {
    alert("Please complete all fields.");
    return;
  }

  if (editingId) {
    const index = data.transactions.findIndex(t => t.id === editingId);
    if (index !== -1) data.transactions[index] = transaction;
  } else {
    data.transactions.push(transaction);
  }

  save();
  closeDialog();
  renderAll();
});

function deleteTransaction(id) {
  if (!confirm("Delete this transaction?")) return;

  data.transactions = data.transactions.filter(t => t.id !== id);
  save();
  renderAll();
}

function renderDashboard() {
  const t = totals();

  $("incomeTotal").textContent = money(t.income);
  $("expenseTotal").textContent = money(t.expense);
  $("balanceTotal").textContent = money(t.balance);

  const rate = t.income > 0
    ? Math.max(0, t.balance / t.income * 100)
    : 0;

  $("savingsRate").textContent = rate.toFixed(1) + "%";
}

function renderTransactions() {
  const tbody = $("transactionList");
  tbody.innerHTML = "";

  const search = $("searchInput").value.toLowerCase();
  const filter = $("typeFilter").value;

  const list = [...data.transactions]
    .filter(t => {
      const matchesSearch =
        t.description.toLowerCase().includes(search) ||
        t.category.toLowerCase().includes(search);

      const matchesType = filter === "all" || t.type === filter;

      return matchesSearch && matchesType;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  if (!list.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.textContent = "No transactions found. Add your first transaction!";
    row.append(cell);
    tbody.append(row);
    return;
  }

  list.forEach(t => {
    const row = document.createElement("tr");

    const description = document.createElement("td");
    description.textContent = t.description;

    const category = document.createElement("td");
    category.textContent = t.category;

    const date = document.createElement("td");
    date.textContent = t.date;

    const type = document.createElement("td");
    type.textContent = t.type.toUpperCase();

    const amount = document.createElement("td");
    amount.textContent =
      (t.type === "income" ? "+ " : "- ") + money(t.amount);
    amount.className = t.type === "income" ? "positive" : "negative";

    const action = document.createElement("td");

    const edit = document.createElement("button");
    edit.className = "action-btn";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => openTransactionForm(t.id));

    const remove = document.createElement("button");
    remove.className = "action-btn delete-btn";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteTransaction(t.id));

    action.append(edit, remove);
    row.append(description, category, date, type, amount, action);
    tbody.append(row);
  });
}

function renderCharts() {
  if (typeof Chart === "undefined") return;

  const list = monthTransactions();

  const income = list
    .filter(t => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);

  const expense = list
    .filter(t => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  if (flowChart) flowChart.destroy();

  flowChart = new Chart($("flowChart"), {
    type: "bar",
    data: {
      labels: ["This month"],
      datasets: [
        {
          label: "Income",
          data: [income],
          backgroundColor: "#319c6e",
          borderRadius: 6
        },
        {
          label: "Expenses",
          data: [expense],
          backgroundColor: "#d65b63",
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom" }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: value => "₹" + value
          }
        }
      }
    }
  });

  const categoryTotals = {};

  list.filter(t => t.type === "expense").forEach(t => {
    categoryTotals[t.category] =
      (categoryTotals[t.category] || 0) + t.amount;
  });

  if (categoryChart) categoryChart.destroy();

  categoryChart = new Chart($("categoryChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(categoryTotals).length
        ? Object.keys(categoryTotals)
        : ["No expenses yet"],
      datasets: [{
        data: Object.keys(categoryTotals).length
          ? Object.values(categoryTotals)
          : [1],
        backgroundColor: [
          "#23845b", "#e0a64f", "#6399c8",
          "#ad87c9", "#d66c72", "#72b5a0",
          "#8794a8", "#c5a77d"
        ],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
}

function renderBudgets() {
  const box = $("budgetList");
  box.innerHTML = "";

  if (!data.budgets.length) {
    box.textContent = "No budgets set. Create your first monthly budget.";
    box.className = "muted";
    return;
  }

  data.budgets.forEach((b, index) => {
    const spent = monthTransactions()
      .filter(t => t.type === "expense" && t.category.toLowerCase() === b.category.toLowerCase())
      .reduce((s, t) => s + t.amount, 0);

    const percent = Math.min(100, spent / b.limit * 100);
    const over = spent > b.limit;

    const item = document.createElement("div");
    item.className = "budget-item";

    const heading = document.createElement("div");
    heading.className = "item-heading";

    const name = document.createElement("b");
    name.textContent = b.category;

    const value = document.createElement("span");
    value.textContent = money(spent) + " / " + money(b.limit);

    heading.append(name, value);

    const track = document.createElement("div");
    track.className = "progress" + (over ? " over" : "");

    const fill = document.createElement("div");
    fill.style.width = percent + "%";
    track.append(fill);

    const sub = document.createElement("div");
    sub.className = "item-sub";
    sub.textContent = over
      ? "⚠ Budget exceeded by " + money(spent - b.limit)
      : money(b.limit - spent) + " remaining";

    const remove = document.createElement("button");
    remove.className = "action-btn delete-btn";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      data.budgets.splice(index, 1);
      save();
      renderAll();
    });

    item.append(heading, track, sub, remove);
    box.append(item);
  });
}

$("budgetForm").addEventListener("submit", e => {
  e.preventDefault();

  const category = $("budgetCategory").value.trim();
  const limit = Number($("budgetLimit").value);

  if (!category || limit <= 0) return;

  const existing = data.budgets.find(
    b => b.category.toLowerCase() === category.toLowerCase()
  );

  if (existing) {
    existing.limit = limit;
  } else {
    data.budgets.push({ category, limit });
  }

  e.target.reset();
  save();
  renderAll();
});

function renderGoals() {
  const box = $("goalList");
  box.innerHTML = "";

  if (!data.goals.length) {
    box.textContent = "No savings goals yet. Add a goal to start saving.";
    box.className = "muted";
    return;
  }

  data.goals.forEach((g, index) => {
    const percent = Math.min(100, g.current / g.target * 100);

    const item = document.createElement("div");
    item.className = "goal-item";

    const heading = document.createElement("div");
    heading.className = "item-heading";

    const name = document.createElement("b");
    name.textContent = "🎯 " + g.name;

    const value = document.createElement("span");
    value.textContent = percent.toFixed(0) + "%";

    heading.append(name, value);

    const track = document.createElement("div");
    track.className = "progress";

    const fill = document.createElement("div");
    fill.style.width = percent + "%";
    track.append(fill);

    const sub = document.createElement("div");
    sub.className = "item-sub";
    sub.textContent = money(g.current) + " saved of " + money(g.target);

    const add = document.createElement("button");
    add.className = "action-btn";
    add.textContent = "＋ Add savings";
    add.addEventListener("click", () => {
      const amount = Number(prompt("How much did you save?"));

      if (!Number.isFinite(amount) || amount <= 0) return;

      g.current += amount;
      save();
      renderAll();
    });

    const remove = document.createElement("button");
    remove.className = "action-btn delete-btn";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      data.goals.splice(index, 1);
      save();
      renderAll();
    });

    item.append(heading, track, sub, add, remove);
    box.append(item);
  });
}

$("goalForm").addEventListener("submit", e => {
  e.preventDefault();

  const name = $("goalName").value.trim();
  const target = Number($("goalTarget").value);
  const current = Number($("goalCurrent").value);

  if (!name || target <= 0 || current < 0) return;

  data.goals.push({ name, target, current });

  e.target.reset();
  save();
  renderAll();
});

function renderSubscriptions() {
  const box = $("subscriptionList");
  box.innerHTML = "";

  if (!data.subscriptions.length) {
    box.textContent = "No subscriptions added yet.";
    box.className = "muted";
    return;
  }

  data.subscriptions.forEach((s, index) => {
    const item = document.createElement("div");
    item.className = "subscription-item";

    const heading = document.createElement("div");
    heading.className = "item-heading";

    const name = document.createElement("b");
    name.textContent = "🔔 " + s.name;

    const amount = document.createElement("span");
    amount.textContent = money(s.amount) + " / month";

    heading.append(name, amount);

    const due = document.createElement("div");
    due.className = "item-sub";
    due.textContent = "Next renewal: " + s.date;

    const remove = document.createElement("button");
    remove.className = "action-btn delete-btn";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      data.subscriptions.splice(index, 1);
      save();
      renderAll();
    });

    item.append(heading, due, remove);
    box.append(item);
  });
}

$("subscriptionForm").addEventListener("submit", e => {
  e.preventDefault();

  const name = $("subName").value.trim();
  const amount = Number($("subAmount").value);
  const date = $("subDate").value;

  if (!name || amount <= 0 || !date) return;

  data.subscriptions.push({ name, amount, date });

  e.target.reset();
  save();
  renderAll();
});

function renderInsights() {
  const t = totals();

  const rate = t.income > 0
    ? Math.max(0, t.balance / t.income * 100)
    : 0;

  const budgetValues = data.budgets.map(b => {
    const spent = monthTransactions()
      .filter(x => x.type === "expense" &&
        x.category.toLowerCase() === b.category.toLowerCase())
      .reduce((s, x) => s + x.amount, 0);

    return spent / b.limit;
  });

  const budgetHealth = budgetValues.length
    ? Math.max(0, 100 - Math.max(...budgetValues) * 100)
    : 50;

  const savingsHealth = t.income > 0
    ? Math.min(100, rate * 2)
    : 0;

  const balanceHealth = t.balance >= 0 ? 100 : 0;

  const score = Math.round(
    savingsHealth * 0.4 +
    budgetHealth * 0.3 +
    balanceHealth * 0.3
  );

  $("healthScore").textContent = score + "/100";
  $("scoreBar").style.width = score + "%";

  let message;

  if (score >= 80) {
    message = "Excellent! Your current money habits look healthy.";
  } else if (score >= 60) {
    message = "Good progress! Keep improving your savings habits.";
  } else if (score >= 35) {
    message = "There is room to improve. Review your expenses and budgets.";
  } else {
    message = "Start with a budget and try to save a small amount regularly.";
  }

  $("healthMessage").textContent = message;

  const insights = [];

  if (t.income === 0) {
    insights.push("💡 Add your income to unlock a more useful savings analysis.");
  } else {
    insights.push(
      "💰 Your savings rate this month is " + rate.toFixed(1) + "%."
    );
  }

  const exceeded = data.budgets.filter(b => {
    const spent = monthTransactions()
      .filter(x => x.type === "expense" &&
        x.category.toLowerCase() === b.category.toLowerCase())
      .reduce((s, x) => s + x.amount, 0);

    return spent > b.limit;
  });

  if (exceeded.length) {
    insights.push(
      "⚠ You exceeded these budgets: " +
      exceeded.map(b => b.category).join(", ") + "."
    );
  } else if (data.budgets.length) {
    insights.push("✅ Your spending is within all category budgets.");
  } else {
    insights.push("🎯 Set category budgets to monitor your spending.");
  }

  if (t.balance < 0) {
    insights.push("⚠ Your expenses are higher than your income this month.");
  } else {
    insights.push("🌱 Your income is currently higher than your expenses.");
  }

  const upcoming = data.subscriptions.filter(s => {
    const days = Math.ceil(
      (new Date(s.date + "T00:00:00") - new Date(today() + "T00:00:00")) /
      86400000
    );
    return days >= 0 && days <= 7;
  });

  if (upcoming.length) {
    insights.push(
      "🔔 Upcoming subscription renewals: " +
      upcoming.map(s => s.name).join(", ") + "."
    );
  }

  $("insightList").innerHTML = "";

  insights.forEach(text => {
    const div = document.createElement("div");
    div.className = "insight";
    div.textContent = text;
    $("insightList").append(div);
  });
}

function exportCSV() {
  if (!data.transactions.length) {
    alert("No transactions to export.");
    return;
  }

  const headers = [
    "Description", "Amount", "Type", "Category", "Date"
  ];

  const rows = data.transactions.map(t => [
    t.description, t.amount, t.type, t.category, t.date
  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(value =>
      '"' + String(value).replaceAll('"', '""') + '"'
    ).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "finwise-transactions.csv";
  link.click();

  URL.revokeObjectURL(url);
}

$("exportBtn").addEventListener("click", exportCSV);

$("searchInput").addEventListener("input", renderTransactions);
$("typeFilter").addEventListener("change", renderTransactions);

$("themeBtn").addEventListener("click", () => {
  data.dark = !data.dark;
  document.body.classList.toggle("dark", data.dark);
  save();
});

function renderAll() {
  renderDashboard();
  renderTransactions();
  renderBudgets();
  renderGoals();
  renderSubscriptions();
  renderInsights();
  renderCharts();
}

$("today").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric"
});

$("transactionDate").value = today();
$("subDate").value = today();

document.body.classList.toggle("dark", data.dark);

renderAll();
