
const themeToggle = document.getElementById("theme-toggle");
const themeSelect = document.getElementById("theme-select");

function applyTheme(theme) {
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    const actualTheme = theme === "auto"
        ? (systemDark ? "dark" : "light")
        : theme;

    document.documentElement.setAttribute("data-theme", actualTheme);

    if (themeSelect) {
        themeSelect.value = theme;
    }

    if (themeToggle) {
        themeToggle.textContent = actualTheme === "dark" ? "☀️" : "🌙";
    }
}

function saveTheme(theme) {
    localStorage.setItem("mybudget-theme", theme);
    applyTheme(theme);
}

const savedTheme = localStorage.getItem("mybudget-theme") || "auto";

applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        saveTheme(currentTheme === "dark" ? "light" : "dark");
    });
}

if (themeSelect) {
    themeSelect.addEventListener("change", () => {
        saveTheme(themeSelect.value);
    });
}

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    const currentPreference = localStorage.getItem("mybudget-theme") || "auto";

    if (currentPreference === "auto") {
        applyTheme("auto");
    }
});
