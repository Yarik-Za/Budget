
const STORAGE_KEY = "mybudget-data";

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
        { name: "Покупки", spent: 900, limit: 1200 },
        { name: "Подписки", spent: 450, limit: 600 },
        { name: "Здоровье", spent: 0, limit: 1000 },
        { name: "Жильё и коммунальные услуги", spent: 0, limit: 1000 },
        { name: "Работа", spent: 0, limit: 1000 },
        { name: "Прочее", spent: 0, limit: 1000 }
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

// Загружаем сохранённые данные
function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : structuredClone(demoData);
    } catch {
        return structuredClone(demoData);
    }
}

let data = loadData();

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const formatMoney = amount =>
    new Intl.NumberFormat("uk-UA", {
        style: "currency",
        currency: "UAH",
        maximumFractionDigits: 0
    }).format(amount);

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Счета
function renderAccounts() {
    const container = document.getElementById("accounts-list");
    if (!container) return;

    container.innerHTML = data.accounts.map(account => `
        <div class="account-item">
            <span>${escapeHTML(account.name)}</span>
            <strong>${formatMoney(account.balance)}</strong>
        </div>
    `).join("");
}

// Бюджет
function renderBudget(containerId, full = false) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const categories = full ? data.budget : data.budget.slice(0, 4);

    container.innerHTML = categories.map(item => {
        const percent = item.limit > 0
            ? Math.round(item.spent / item.limit * 100)
            : 0;

        const color = percent >= 100
            ? "#e05252"
            : percent >= 80
                ? "#e5a23b"
                : "#36a779";

        return `
            <div class="budget-item">
                <div class="budget-item-header">
                    <strong>${escapeHTML(item.name)}</strong>
                    <span>${formatMoney(item.spent)} / ${formatMoney(item.limit)}</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill"
                         style="width:${Math.min(percent, 100)}%; background:${color}">
                    </div>
                </div>
                <small>${percent}% использовано</small>
            </div>
        `;
    }).join("");
}

// Операции
function renderTransactions(containerId, limit = Infinity) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = data.transactions
        .slice()
        .reverse()
        .slice(0, limit)
        .map(transaction => {
            const sign = transaction.amount > 0 ? "+" : "";
            const amountClass = transaction.amount > 0
                ? "positive"
                : "negative";

            return `
                <div class="transaction-item">
                    <div class="transaction-info">
                        <strong>${escapeHTML(transaction.name)}</strong>
                        <small>${escapeHTML(transaction.category)} · ${escapeHTML(transaction.date)}</small>
                    </div>
                    <strong class="${amountClass}">
                        ${sign}${formatMoney(transaction.amount)}
                    </strong>
                </div>
            `;
        }).join("");
}

// Долги
function renderDebts() {
    const container = document.getElementById("debts-list");
    if (!container) return;

    container.innerHTML = data.debts.map(debt => `
        <div class="debt-item">
            <div>
                <strong>${escapeHTML(debt.name)}</strong>
                <small>Исходная сумма: ${formatMoney(debt.total)}</small>
            </div>
            <strong>${formatMoney(debt.remaining)}</strong>
        </div>
    `).join("");
}

// Категории
function renderCategories() {
    const container = document.getElementById("categories-list");
    if (!container) return;

    container.innerHTML = data.budget.map(item => `
        <div class="category-item">
            <span>${escapeHTML(item.name)}</span>
            <span>${formatMoney(item.limit)}</span>
        </div>
    `).join("");
}

// Главная
function renderDashboard() {
    const totalBalance = data.accounts.reduce(
        (sum, account) => sum + account.balance, 0
    );

    const totalDebt = data.debts.reduce(
        (sum, debt) => sum + debt.remaining, 0
    );

    const values = {
        "net-capital": formatMoney(totalBalance - totalDebt),
        "total-balance": formatMoney(totalBalance),
        "monthly-income": formatMoney(data.income),
        "monthly-expenses": formatMoney(data.expenses),
        "available-investment": formatMoney(
            Math.max(0, data.income - data.expenses - data.investments)
        )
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

// Окно добавления операции
function createOperationWindow() {
    const style = document.createElement("style");

    style.textContent = `
        
#operation-dialog {
    width: min(440px, calc(100% - 32px));
    max-height: 90vh;
    overflow-y: auto;
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 24px;
    color: var(--text);
    background: var(--surface);
    box-shadow: var(--shadow);
}

#operation-dialog::backdrop {
    background: rgba(0, 0, 0, .55);
    backdrop-filter: blur(4px);
}

.operation-form {
    display: grid;
    gap: 14px;
}

.operation-form label {
    display: grid;
    gap: 6px;
    color: var(--text);
    font-size: 14px;
}

.operation-form input,
.operation-form select,
.operation-form textarea {
    width: 100%;
    max-width: none;
    box-sizing: border-box;
    padding: 12px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--bg);
    color: var(--text);
    font: inherit;
}

.operation-form textarea {
    resize: vertical;
    min-height: 65px;
}

.operation-form .form-actions {
    display: flex;
    gap: 10px;
    margin-top: 8px;
}

.operation-form .form-actions button {
    flex: 1;
}

.operation-form h2 {
    margin: 0 0 4px;
    color: var(--text);
}

.operation-hidden {
    display: none !important;
}
 
    `;

    document.head.appendChild(style);

    const dialog = document.createElement("dialog");
    dialog.id = "operation-dialog";

    dialog.innerHTML = `
        <form class="operation-form" id="operation-form">
            <h2>Новая операция</h2>

            <label>
                Тип операции
                <select name="type" id="operation-type">
                    <option value="expense">Расход</option>
                    <option value="income">Доход</option>
                    <option value="transfer">Перевод между счетами</option>
                    <option value="debt">Погашение долга</option>
                </select>
            </label>

            <label>
                Сумма, ₴
                <input name="amount" type="number" min="0.01"
                       step="0.01" placeholder="Например, 250" required>
            </label>

            <label id="operation-name-field">
                Название
                <input name="name" type="text"
                       placeholder="Например, Покупка продуктов" required>
            </label>

            <label id="operation-category-field">
                Категория
                <select name="category"></select>
            </label>

            <label>
                Счёт
                <select name="account"></select>
            </label>

            <label id="transfer-account-field" class="operation-hidden">
                На какой счёт
                <select name="targetAccount"></select>
            </label>

            <label id="debt-field" class="operation-hidden">
                Какой долг погашаем
                <select name="debt"></select>
            </label>

            <label>
                Дата
                <input name="date" type="date" required>
            </label>

            <label>
                Комментарий
                <textarea name="comment" placeholder="Необязательно"></textarea>
            </label>

            <div class="form-actions">
                <button type="button" class="secondary-button"
                        id="cancel-operation">Отмена</button>
                <button type="submit" class="primary-button">
                    Сохранить
                </button>
            </div>
        </form>
    `;

    document.body.appendChild(dialog);

    const form = dialog.querySelector("#operation-form");
    const typeSelect = form.elements.type;

    function fillSelect(select, items, getName = item => item.name) {
        select.innerHTML = items.map(item => `
            <option value="${escapeHTML(getName(item))}">
                ${escapeHTML(getName(item))}
            </option>
        `).join("");
    }

    fillSelect(form.elements.account, data.accounts);
    fillSelect(form.elements.targetAccount, data.accounts);
    fillSelect(form.elements.category, data.budget);

    function updateForm() {
        const type = typeSelect.value;

        form.querySelector("#operation-category-field")
            .classList.toggle("operation-hidden", type !== "expense");

        form.querySelector("#transfer-account-field")
            .classList.toggle("operation-hidden", type !== "transfer");

        form.querySelector("#debt-field")
            .classList.toggle("operation-hidden", type !== "debt");

        form.elements.name.required = type !== "debt";

        if (type === "debt") {
            fillSelect(form.elements.debt, data.debts, debt => debt.name);
        }
    }

    typeSelect.addEventListener("change", updateForm);
    updateForm();

    form.elements.date.value = new Date().toLocaleDateString("en-CA");

    dialog.querySelector("#cancel-operation").addEventListener("click", () => {
        dialog.close();
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        const type = form.elements.type.value;
        const amount = Number(form.elements.amount.value);
        const accountName = form.elements.account.value;
        const account = data.accounts.find(item => item.name === accountName);

        if (!Number.isFinite(amount) || amount <= 0 || !account) {
            alert("Проверь сумму и выбранный счёт.");
            return;
        }

        const date = form.elements.date.value;
        const comment = form.elements.comment.value.trim();

        if (type === "transfer") {
            const targetName = form.elements.targetAccount.value;
            const target = data.accounts.find(item => item.name === targetName);

            if (!target || target === account) {
                alert("Выбери другой счёт для перевода.");
                return;
            }

            if (account.balance < amount) {
                alert("На выбранном счёте недостаточно денег.");
                return;
            }

            account.balance -= amount;
            target.balance += amount;

            data.transactions.push({
                name: comment || "Перевод между счетами",
                category: "Перевод",
                account: account.name,
                date,
                amount: 0,
                type
            });
        } else if (type === "debt") {
            const debt = data.debts.find(
                item => item.name === form.elements.debt.value
            );

            if (!debt || debt.remaining < amount || account.balance < amount) {
                alert("Проверь сумму погашения, долг и баланс счёта.");
                return;
            }

            debt.remaining -= amount;
            account.balance -= amount;

            data.transactions.push({
                name: comment || `Погашение: ${debt.name}`,
                category: "Долги",
                account: account.name,
                date,
                amount: -amount,
                type
            });
        } else {
            const name = form.elements.name.value.trim();

            if (!name) {
                alert("Укажи название операции.");
                return;
            }

            if (type === "expense" && account.balance < amount) {
                alert("На выбранном счёте недостаточно денег.");
                return;
            }

            if (type === "income") {
                account.balance += amount;
                data.income += amount;
            } else {
                account.balance -= amount;
                data.expenses += amount;

                const category = data.budget.find(
                    item => item.name === form.elements.category.value
                );

                if (category) category.spent += amount;
            }

            data.transactions.push({
                name,
                category: type === "income"
                    ? "Доход"
                    : form.elements.category.value,
                account: account.name,
                date,
                amount: type === "income" ? amount : -amount,
                type
            });
        }

        saveData();
        renderAll();
        form.reset();
        form.elements.date.value = new Date().toLocaleDateString("en-CA");
        dialog.close();
    });

    return dialog;
}

const operationDialog = createOperationWindow();

document.getElementById("add-operation")?.addEventListener("click", () => {
    operationDialog.showModal();
});

renderAll();
