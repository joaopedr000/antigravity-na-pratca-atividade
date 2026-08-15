/**
 * ============================================================================
 * FINANCESVIBE - LÓGICA DA APLICAÇÃO COM CHART.JS E ESTILO MINIMALISTA
 * ============================================================================
 */

// 1. ARRAY DE OBJETOS JAVASCRIPT
let transactions = [
    {
        id: 1,
        desc: "Salário Mensal",
        amount: 5000.00,
        type: "income",
        category: "Receita",
        date: "2026-08-01"
    },
    {
        id: 2,
        desc: "Supermercado",
        amount: 450.00,
        type: "expense",
        category: "Alimentação",
        date: "2026-08-10"
    },
    {
        id: 3,
        desc: "Aluguel e Condomínio",
        amount: 1200.00,
        type: "expense",
        category: "Moradia",
        date: "2026-08-05"
    },
    {
        id: 4,
        desc: "Gasolina Uber/Carro",
        amount: 250.00,
        type: "expense",
        category: "Transporte",
        date: "2026-08-12"
    },
    {
        id: 5,
        desc: "Ingressos de Cinema",
        amount: 90.00,
        type: "expense",
        category: "Lazer",
        date: "2026-08-14"
    }
];

// Instância do Gráfico Chart.js
let categoryChart = null;

// 2. REFERÊNCIAS DOS ELEMENTOS DO DOM
const form = document.getElementById("transaction-form");
const descInput = document.getElementById("desc");
const amountInput = document.getElementById("amount");
const typeSelect = document.getElementById("type");
const categorySelect = document.getElementById("category");
const categoryGroup = document.getElementById("category-group");
const dateInput = document.getElementById("date");

const totalBalanceEl = document.getElementById("total-balance");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");

const transactionsListEl = document.getElementById("transactions-list");
const emptyStateEl = document.getElementById("empty-state");
const countBadgeEl = document.getElementById("transaction-count");

const themeToggleBtn = document.getElementById("theme-toggle");
const toastContainer = document.getElementById("toast-container");

// 3. INICIALIZAÇÃO DA APLICAÇÃO
document.addEventListener("DOMContentLoaded", () => {
    // Definir data padrão no input (Data de hoje)
    const today = new Date().toISOString().split("T")[0];
    dateInput.value = today;

    // Inicializar Tema (Claro / Escuro)
    initTheme();

    // Inicializar o Gráfico de Pizza/Donut
    initChart();

    // Atualizar UI Geral e Gráfico
    updateApp();

    // Inicializar Efeitos (3D Tilt e Scroll-telling)
    init3DTilt();
    initScrollTelling();
});

// 4. MUDANÇA DINÂMICA DO TIPO (Esconde/Mostra Categoria)
typeSelect.addEventListener("change", () => {
    if (typeSelect.value === "income") {
        categoryGroup.style.display = "none";
    } else {
        categoryGroup.style.display = "flex";
    }
});

// 5. CÁLCULO DE TOTAIS
function calculateTotals() {
    const totalEntradas = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalSaidas = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const saldoAtual = totalEntradas - totalSaidas;

    return { totalEntradas, totalSaidas, saldoAtual };
}

// 6. CÁLCULO DE GASTOS POR CATEGORIA PARA O GRÁFICO
function calculateExpensesByCategory() {
    const categories = ["Alimentação", "Moradia", "Transporte", "Lazer", "Outros"];
    const totals = categories.map(cat => {
        return transactions
            .filter(item => item.type === "expense" && item.category === cat)
            .reduce((sum, item) => sum + item.amount, 0);
    });

    return { categories, totals };
}

// 7. INICIALIZAÇÃO DO GRÁFICO (CHART.JS)
function initChart() {
    const ctx = document.getElementById("categoryChart").getContext("2d");
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    categoryChart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Alimentação", "Moradia", "Transporte", "Lazer", "Outros"],
            datasets: [{
                data: [0, 0, 0, 0, 0],
                backgroundColor: [
                    "#18181b", // Alimentação - Preto Grafite
                    "#52525b", // Moradia - Cinza Escuro
                    "#71717a", // Transporte - Cinza Médio
                    "#a1a1aa", // Lazer - Cinza Claro
                    "#d4d4d8"  // Outros - Cinza Suave
                ],
                borderWidth: 2,
                borderColor: isDark ? "#18181b" : "#ffffff",
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: isDark ? "#a1a1aa" : "#52525b",
                        font: {
                            family: "Plus Jakarta Sans",
                            size: 11,
                            weight: "600"
                        },
                        padding: 14,
                        usePointStyle: true,
                        pointStyle: "circle"
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw || 0;
                            return ` ${context.label}: R$ ${value.toFixed(2).replace('.', ',')}`;
                        }
                    }
                }
            },
            cutout: "70%"
        }
    });
}

// 8. ATUALIZAÇÃO DO GRÁFICO REATIVO
function updateChart() {
    if (!categoryChart) return;

    const { categories, totals } = calculateExpensesByCategory();
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    // Atualizar dados
    categoryChart.data.labels = categories;
    categoryChart.data.datasets[0].data = totals;
    categoryChart.data.datasets[0].borderColor = isDark ? "#18181b" : "#ffffff";
    
    // Atualizar cores da legenda de acordo com o tema
    categoryChart.options.plugins.legend.labels.color = isDark ? "#a1a1aa" : "#52525b";

    // Atualizar cores das fatias no Dark Mode
    if (isDark) {
        categoryChart.data.datasets[0].backgroundColor = [
            "#f4f4f6",
            "#d4d4d8",
            "#a1a1aa",
            "#71717a",
            "#52525b"
        ];
    } else {
        categoryChart.data.datasets[0].backgroundColor = [
            "#18181b",
            "#52525b",
            "#71717a",
            "#a1a1aa",
            "#d4d4d8"
        ];
    }

    categoryChart.update();
}

// 9. ATUALIZAÇÃO GERAL DA APLICAÇÃO
function updateApp() {
    const { totalEntradas, totalSaidas, saldoAtual } = calculateTotals();

    // Atualizar valores nos Cards
    totalBalanceEl.textContent = formatCurrency(saldoAtual);
    totalIncomeEl.textContent = `+ ${formatCurrency(totalEntradas)}`;
    totalExpenseEl.textContent = `- ${formatCurrency(totalSaidas)}`;

    if (saldoAtual < 0) {
        totalBalanceEl.style.color = "var(--color-expense)";
    } else {
        totalBalanceEl.style.color = "var(--text-primary)";
    }

    // Renderizar Lista
    renderTransactionsList();

    // Atualizar Gráfico de Pizza
    updateChart();
}

// 10. RENDERIZAÇÃO DA LISTA DE LANÇAMENTOS
function renderTransactionsList() {
    transactionsListEl.innerHTML = "";

    if (transactions.length === 0) {
        emptyStateEl.style.display = "flex";
        transactionsListEl.style.display = "none";
        countBadgeEl.textContent = "0 itens";
        return;
    }

    emptyStateEl.style.display = "none";
    transactionsListEl.style.display = "flex";
    countBadgeEl.textContent = `${transactions.length} ${transactions.length === 1 ? 'item' : 'itens'}`;

    transactions.forEach(item => {
        const li = document.createElement("li");
        li.className = "transaction-item";
        li.dataset.id = item.id;

        const isIncome = item.type === "income";
        const formattedDate = formatDate(item.date);
        const formattedAmount = `${isIncome ? '+' : '-'} ${formatCurrency(item.amount)}`;

        li.innerHTML = `
            <div class="item-left">
                <div class="item-icon ${isIncome ? 'income' : 'expense'}">
                    ${isIncome ? '⬆' : '⬇'}
                </div>
                <div class="item-info">
                    <span class="item-desc">${escapeHTML(item.desc)}</span>
                    <div class="item-meta">
                        <span class="category-tag">${item.category}</span>
                        <span>•</span>
                        <span>${formattedDate}</span>
                    </div>
                </div>
            </div>
            <div class="item-right">
                <span class="item-amount ${isIncome ? 'income' : 'expense'}">${formattedAmount}</span>
                <button class="btn-delete" title="Excluir lançamento" onclick="deleteTransaction(${item.id})">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        `;

        transactionsListEl.appendChild(li);
    });
}

// 11. SUBMISSÃO DO FORMULÁRIO
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const desc = descInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const type = typeSelect.value;
    const category = type === "income" ? "Receita" : categorySelect.value;
    const date = dateInput.value;

    if (!desc || isNaN(amount) || amount <= 0 || !date) {
        showToast("Preencha os campos corretamente.", "danger");
        return;
    }

    const newTransaction = {
        id: Date.now(),
        desc,
        amount,
        type,
        category,
        date
    };

    transactions.unshift(newTransaction);
    updateApp();

    descInput.value = "";
    amountInput.value = "";
    descInput.focus();

    showToast("Lançamento adicionado e gráfico atualizado! 📊", "success");
});

// 12. REMOÇÃO DE TRANSAÇÃO
function deleteTransaction(id) {
    const itemEl = document.querySelector(`.transaction-item[data-id="${id}"]`);

    if (itemEl) {
        itemEl.classList.add("slide-out");

        setTimeout(() => {
            transactions = transactions.filter(item => item.id !== id);
            updateApp();
            showToast("Lançamento removido.", "info");
        }, 250);
    }
}

// 13. MODO ESCURO E CLARO
function initTheme() {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = prefersDark ? "dark" : "light";
    
    document.documentElement.setAttribute("data-theme", initialTheme);

    themeToggleBtn.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        
        document.documentElement.setAttribute("data-theme", newTheme);
        updateChart(); // Atualiza gráfico para combinar com o novo tema
        showToast(`Modo ${newTheme === 'dark' ? 'Escuro' : 'Claro'} ativado!`, "info");
    });
}

// 14. EFEITO 3D TILT
function init3DTilt() {
    const tiltCards = document.querySelectorAll("[data-tilt]");

    tiltCards.forEach(card => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -6;
            const rotateY = ((x - centerX) / centerX) * 6;

            card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = `perspective(800px) rotateX(0deg) rotateY(0deg)`;
        });
    });
}

// 15. SCROLL-TELLING
function initScrollTelling() {
    const revealElements = document.querySelectorAll(".scroll-reveal");

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    }, {
        threshold: 0.1
    });

    revealElements.forEach(el => observer.observe(el));
}

// 16. HELPERS
function formatCurrency(value) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(value);
}

function formatDate(dateString) {
    if (!dateString) return "";
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(-10px)";
        toast.style.transition = "all 0.25s ease";
        setTimeout(() => toast.remove(), 250);
    }, 2500);
}
