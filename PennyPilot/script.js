// PennyPilot: vanilla JavaScript income and expense tracker.
const STORAGE_KEY = "pennypilot_transactions";
const THEME_KEY = "pennypilot_theme";

const form = document.querySelector("#transactionForm");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const formError = document.querySelector("#formError");
const listElement = document.querySelector("#transactionList");
const searchInput = document.querySelector("#searchInput");
const filterType = document.querySelector("#filterType");

let transactions = loadTransactions();

const currency = amount => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2
}).format(amount);

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.warn("Saved transactions could not be read.", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function getTotals(items = transactions) {
  return items.reduce((totals, { amount, type }) => {
    if (type === "income") totals.income += amount;
    else totals.expenses += amount;
    return totals;
  }, { income: 0, expenses: 0 });
}

function updateSummary() {
  const { income, expenses } = getTotals();
  const balance = income - expenses;
  document.querySelector("#totalIncome").textContent = currency(income);
  document.querySelector("#totalExpenses").textContent = currency(expenses);
  document.querySelector("#balance").textContent = currency(balance);
  document.querySelector("#balanceNote").textContent =
    balance < 0 ? "Your expenses are above income" : "Your financial snapshot";
}

function renderTransactions() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedType = filterType.value;

  const visibleTransactions = transactions
    .filter(item => selectedType === "all" || item.type === selectedType)
    .filter(item => `${item.description} ${item.category}`.toLowerCase().includes(searchTerm))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  if (visibleTransactions.length === 0) {
    const hasTransactions = transactions.length > 0;
    listElement.innerHTML = `<div class="empty-state">
      <div class="empty-icon">${hasTransactions ? "⌕" : "✧"}</div>
      <h3>${hasTransactions ? "No matching transactions" : "Your story starts here"}</h3>
      <p>${hasTransactions ? "Try another search or filter." : "Add your first income or expense to see it show up here."}</p>
    </div>`;
  } else {
    listElement.innerHTML = visibleTransactions.map(item => `
      <article class="transaction-item">
        <div class="transaction-icon">${categoryEmoji(item.category)}</div>
        <div class="transaction-info">
          <strong>${escapeHTML(item.description)}</strong>
          <small>${escapeHTML(item.category)} · ${formatDate(item.date)}</small>
        </div>
        <span class="transaction-amount ${item.type}">${item.type === "income" ? "+" : "−"}${currency(item.amount)}</span>
        <button class="delete-button" type="button" data-delete="${item.id}"
          aria-label="Delete ${escapeHTML(item.description)}" title="Delete transaction">×</button>
      </article>`).join("");
  }

  document.querySelector("#transactionCount").textContent =
    `${transactions.length} ${transactions.length === 1 ? "transaction" : "transactions"}`;
}

function categoryEmoji(category) {
  const icons = { Food: "🍜", Travel: "🚌", Education: "📚", Shopping: "🛍️",
    Bills: "🧾", Salary: "💼", Allowance: "🎁", Other: "✦" };
  return icons[category] || "✦";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function renderChart() {
  const expenses = transactions.filter(item => item.type === "expense");
  const grouped = expenses.reduce((result, item) => {
    result[item.category] = (result[item.category] || 0) + item.amount;
    return result;
  }, {});
  const sortedCategories = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  document.querySelector("#chartTotal").textContent = currency(total);
  const chart = document.querySelector("#categoryChart");

  if (sortedCategories.length === 0) {
    chart.innerHTML = `<div class="chart-empty"><span>◌</span><p>Your spending story will appear here.</p></div>`;
    return;
  }

  chart.innerHTML = sortedCategories.map(([category, amount]) => {
    const percentage = total ? (amount / total) * 100 : 0;
    return `<div class="category-row">
      <div class="category-meta"><span>${categoryEmoji(category)} ${escapeHTML(category)}</span>
      <span>${currency(amount)} · ${percentage.toFixed(0)}%</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${percentage}%"></div></div>
    </div>`;
  }).join("");
}

function renderApp() {
  updateSummary();
  renderTransactions();
  renderChart();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!description || !date || !categoryInput.value || !typeInput.value) {
    formError.textContent = "Please complete every field before adding a transaction.";
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    formError.textContent = "Enter an amount greater than ₹0.";
    amountInput.focus();
    return;
  }

  const transaction = {
    id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
    description, amount, type: typeInput.value,
    category: categoryInput.value, date, createdAt: Date.now()
  };

  transactions.push(transaction);
  saveTransactions();
  form.reset();
  dateInput.value = getTodayISO();
  formError.textContent = "";
  renderApp();
  descriptionInput.focus();
});

listElement.addEventListener("click", event => {
  const deleteButton = event.target.closest("[data-delete]");
  if (!deleteButton) return;
  const transactionId = deleteButton.dataset.delete;
  transactions = transactions.filter(item => item.id !== transactionId);
  saveTransactions();
  renderApp();
});

searchInput.addEventListener("input", renderTransactions);
filterType.addEventListener("change", renderTransactions);

function exportCSV() {
  if (transactions.length === 0) {
    alert("Add at least one transaction before exporting.");
    return;
  }
  const headings = ["Description", "Amount", "Type", "Category", "Date"];
  const rows = transactions.map(({ description, amount, type, category, date }) =>
    [description, amount, type, category, date]);
  const csv = [headings, ...rows]
    .map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pennypilot-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
}
document.querySelector("#exportButton").addEventListener("click", exportCSV);

function getTodayISO() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function setTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  document.querySelector("#themeToggle").textContent = theme === "dark" ? "☀" : "☾";
  localStorage.setItem(THEME_KEY, theme);
}
document.querySelector("#themeToggle").addEventListener("click", () => {
  setTheme(document.body.classList.contains("dark") ? "light" : "dark");
});

// Initial setup
dateInput.value = getTodayISO();
document.querySelector("#todayLabel").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
});
setTheme(localStorage.getItem(THEME_KEY) || "light");
renderApp();
