
const demoData = {
    accounts: [
        { name: "Monobank", balance: 8450 },
        { name: "Наличные", balance: 1250 }
    ],

    income: 10600,
    expenses: 6240,
    investments: 500,

    budget: [
        { name: "Продукты", spent: 1450, limit: 2000 },
        { name: "Транспорт", spent: 850, limit: 1200 },
        { name: "Кафе и рестораны", spent: 1100, limit: 1500 },
        { name: "Развлечения", spent: 600, limit: 1000 },
        { name: "Подписки", spent: 450, limit: 600 },
        { name: "Покупки", spent: 900, limit: 1200 }
    ],

    transactions: [
        { name: "Зарплата", category: "Доход", account: "Monobank", date: "Сегодня", amount: 8500, type: "income" },
        { name: "Продукты в АТБ", category: "Продукты", account: "Monobank", date: "Сегодня", amount: -650, type: "expense" },
        { name: "Проезд", category: "Транспорт", account: "Наличные", date: "Вчера", amount: -80, type: "expense" },
        { name: "Кофе", category: "Кафе и рестораны", account: "Monobank", date: "Вчера", amount: -120, type: "expense" },
        { name: "Пополнение наличных", category: "Перевод", account: "Наличные", date: "25 ноября", amount: 1000, type: "transfer" },
        { name: "Погашение долга", category: "Долги", account: "Monobank", date: "24 ноября", amount: -500, type: "debt" }
    ],

    debts: [
        { name: "Кредитная карта", total: 7000, remaining: 7000 },
        { name: "Личный долг", total: 3000, remaining: 1800 }
    ]
};

const formatMoney = amount =>
    new Intl.NumberFormat("uk-UA", {
        style: "currency",
        currency: "UAH",
        maximumFractionDigits: 0
    }).format(amount);

function renderAccounts() {
    const container = document.getElementById("accounts-list");
    if (!container) return;

    container.innerHTML = demoData.accounts.map(account => `
        <div class="account-item">
            <span>${account.name}</span>
            <strong>${formatMoney(account.balance)}</strong>
        </div>
    `).join("");
}

function renderBudget(containerId, full = false) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const categories = full
        ? demoData.budget
        : demoData.budget.slice(0, 4);

    container.innerHTML = categories.map(item => {
        const percent = Math.min(
            Math.round(item.spent / item.limit * 100),
            100
        );

        return `
            <div class="budget-item">
                <div class="budget-item-header">
                    <strong>${item.name}</strong>
                    <span>${formatMoney(item.spent)} / ${formatMoney(item.limit)}</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill" style="width: ${percent}%"></div>
                </div>
                <small>${percent}% использовано</small>
            </div>
        `;
    }).join("");
}

function renderTransactions(containerId, limit = Infinity) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = demoData.transactions
        .slice(0, limit)
        .map(transaction => {
            const sign = transaction.amount > 0 ? "+" : "";
            const amountClass = transaction.amount > 0
                ? "positive"
                : "negative";

            return `
                <div class="transaction-item">
                    <div class="transaction-info">
                        <strong>${transaction.name}</strong>
                        <small>${transaction.category} · ${transaction.date}</small>
                    </div>
                    <strong class="${amountClass}">
                        ${sign}${formatMoney(transaction.amount)}
                    </strong>
                </div>
            `;
        }).join("");
}

function renderDebts() {
    const container = document.getElementById("debts-list");
    if (!container) return;

    container.innerHTML = demoData.debts.map(debt => `
        <div class="debt-item">
            <div>
                <strong>${debt.name}</strong>
                <small>Исходная сумма: ${formatMoney(debt.total)}</small>
            </div>
            <strong>${formatMoney(debt.remaining)}</strong>
        </div>
    `).join("");
}

function renderCategories() {
    const container = document.getElementById("categories-list");
    if (!container) return;

    container.innerHTML = demoData.budget.map(item => `
        <div class="category-item">
            <span>${item.name}</span>
            <span>${formatMoney(item.limit)}</span>
        </div>
    `).join("");
}

function renderDashboard() {
    const totalBalance = demoData.accounts.reduce(
        (sum, account) => sum + account.balance,
        0
    );

    const totalDebt = demoData.debts.reduce(
        (sum, debt) => sum + debt.remaining,
        0
    );

    const netCapital = totalBalance - totalDebt;

    const values = {
        "net-capital": formatMoney(netCapital),
        "total-balance": formatMoney(totalBalance),
        "monthly-income": formatMoney(demoData.income),
        "monthly-expenses": formatMoney(demoData.expenses),
        "available-investment": formatMoney(demoData.income - demoData.expenses - demoData.investments)
    };

    Object.entries(values).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });

    renderAccounts();
    renderBudget("dashboard-budget");
    renderTransactions("recent-transactions", 4);
}

function renderAll() {
    renderDashboard();
    renderTransactions("all-transactions");
    renderBudget("full-budget", true);
    renderDebts();
    renderCategories();
}

renderAll();
