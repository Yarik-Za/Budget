
const pages = {
    home: {
        title: "Главная",
        subtitle: "Общая картина твоих финансов"
    },
    operations: {
        title: "Операции",
        subtitle: "Все доходы, расходы и переводы"
    },
    budget: {
        title: "Бюджет",
        subtitle: "Планирование и контроль расходов"
    },
    debts: {
        title: "Долги",
        subtitle: "Контроль задолженностей и погашений"
    },
    more: {
        title: "Ещё",
        subtitle: "Дополнительные настройки"
    }
};

function showPage(pageName) {
    const page = pages[pageName];

    if (!page) return;

    document.querySelectorAll(".page").forEach(element => {
        element.classList.toggle(
            "active",
            element.id === `page-${pageName}`
        );
    });

    document.querySelectorAll("[data-page]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    document.getElementById("page-title").textContent = page.title;
    document.getElementById("page-subtitle").textContent = page.subtitle;
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

showPage("home");
