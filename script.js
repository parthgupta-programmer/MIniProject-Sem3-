// Initialize Lucide icons
lucide.createIcons();

// State Management
const state = {
  transactions: JSON.parse(localStorage.getItem('transactions')) || [
    { id: 1, description: 'Salary', amount: 50000, type: 'income', category: 'Salary', date: new Date().toISOString() },
    { id: 2, description: 'Rent', amount: 12000, type: 'expense', category: 'Housing', date: new Date().toISOString() },
  ],
};

// Elements
const form = document.getElementById('transaction-form');
const transactionList = document.getElementById('transaction-list');
const totalBalanceEl = document.getElementById('total-balance');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const currentDateEl = document.getElementById('current-date');
const menuToggle = document.getElementById('menu-toggle');
const sidebar = document.getElementById('sidebar');
const chartCanvas = document.getElementById('expenseChart');

// Initialize Date
const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);

// Chart Instance
let expenseChart;

// Format Currency - Indian Rupees
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(amount);
}

// Save to Local Storage
function saveToLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(state.transactions));
}

// Update Summary Section
function updateSummary() {
  const income = state.transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const expense = state.transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = income - expense;

  totalBalanceEl.textContent = formatCurrency(balance);
  totalIncomeEl.textContent = formatCurrency(income);
  totalExpenseEl.textContent = formatCurrency(expense);
}

// Render Transaction List
function renderList() {
  transactionList.innerHTML = '';

  if (state.transactions.length === 0) {
    transactionList.innerHTML = 
      '<p style="text-align: center; color: var(--text-muted); padding: 1rem;">No transactions yet.</p>';
    return;
  }

  state.transactions.slice().reverse().forEach(t => {
    const item = document.createElement('div');
    item.className = 'transaction-item';
    
    const iconName = t.type === 'income' ? 'arrow-up-right' : 'arrow-down-left';
    const amountSign = t.type === 'income' ? '+' : '-';
    const amountClass = t.type === 'income' ? 'income' : 'expense';
    const date = new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    item.innerHTML = `
      <div class="t-info">
        <div class="t-icon ${t.type}">
          <i data-lucide="${iconName}"></i>
        </div>
        <div class="t-details">
          <h4>${t.description}</h4>
          <p>${t.category} • ${date}</p>
        </div>
      </div>
      <div class="t-info">
        <span class="t-amount ${amountClass}">
          ${amountSign}${formatCurrency(t.amount)}
        </span>
        <button class="delete-btn" onclick="deleteTransaction(${t.id})">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    `;
    transactionList.appendChild(item);
  });

  lucide.createIcons();
}

// Render Chart
function renderChart() {
  const ctx = chartCanvas.getContext('2d');

  const labels = [];
  const incomeData = [];
  const expenseData = [];

  // For Last 7 Days
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    labels.push(dateStr);

    const dayStart = new Date(date.setHours(0,0,0,0));
    const dayEnd = new Date(date.setHours(23,59,59,999));

    const dayTransactions = state.transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate >= dayStart && tDate <= dayEnd;
    });

    incomeData.push(dayTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0));
    expenseData.push(dayTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0));
  }

  if (expenseChart) expenseChart.destroy();

  expenseChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Income',
          data: incomeData,
          borderColor: '#22c55e',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          fill: true,
          tension: 0.4
        },
        {
          label: 'Expense',
          data: expenseData,
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          fill: true,
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' }
      },
      scales: {
        y: { beginAtZero: true, grid: { color: '#e2e8f0' }},
        x: { grid: { display: false }}
      }
    }
  });
}

// Delete Transaction
window.deleteTransaction = function(id) {
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveToLocalStorage();
  init();
};

// Form Submit Handler
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const amount = parseFloat(document.getElementById('amount').value);
  const description = document.getElementById('description').value;
  const category = document.getElementById('category').value;
  const type = document.querySelector('input[name="type"]:checked').value;

  if (amount <= 0) return;

  const newTransaction = {
    id: Date.now(),
    description,
    amount,
    category,
    type,
    date: new Date().toISOString()
  };

  state.transactions.push(newTransaction);
  saveToLocalStorage();
  
  form.reset();
  init();
});

// Sidebar Toggle
menuToggle.addEventListener('click', () => {
  sidebar.classList.toggle('open');
});

// Initialization
function init() {
  updateSummary();
  renderList();
  renderChart();
}

init();
