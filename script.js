/**
 * ============================================================================
 * FINANCESVIBE - GERENCIADOR FINANCEIRO PESSOAL
 * Lógica de armazenamento em Array de Objetos JavaScript e Cálculo Automático
 * ============================================================================
 */

// 1. ARRAY DE OBJETOS JAVASCRIPT (Armazena todos os lançamentos)
// Cada objeto possui: { id, desc, amount, type, category, date }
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
        desc: "Conta de Luz e Internet",
        amount: 280.50,
        type: "expense",
        category: "Moradia",
        date: "2026-08-12"
    }
];

// 2. REFERÊNCIAS DOS ELEMENTOS DO DOM (HTML)
const form = document.getElementById("transaction-form");
const descInput = document.getElementById("desc");
const amountInput = document.getElementById("amount");
const typeSelect = document.getElementById("type");
const categorySelect = document.getElementById("category");
const categoryGroup = document.getElementById("category-group");
const dateInput = document.getElementById("date");

// Cards de Resumo Financeiro
const totalBalanceEl = document.getElementById("total-balance");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");

// Elementos da Lista de Lançamentos
const transactionsListEl = document.getElementById("transactions-list");
const emptyStateEl = document.getElementById("empty-state");
const countBadgeEl = document.getElementById("transaction-count");

// Botão de Tema e Container de Toasts
const themeToggleBtn = document.getElementById("theme-toggle");
const toastContainer = document.getElementById("toast-container");

// 3. INICIALIZAÇÃO DA APLICAÇÃO
document.addEventListener("DOMContentLoaded", () => {
    // Definir data padrão no input (Hoje)
    const today = new Date().toISOString().split("T")[0];
    dateInput.value = today;

    // Inicializar Tema (Claro / Escuro)
    initTheme();

    // Processar o Array de Objetos e atualizar a interface inicial
    updateApp();

    // Inicializar efeitos visuais (3D Tilt e Scroll-telling)
    init3DTilt();
    initScrollTelling();
});

// 4. MUDANÇA DINÂMICA DO TIPO DE LANÇAMENTO (Esconde Categoria em Receitas)
typeSelect.addEventListener("change", () => {
    if (typeSelect.value === "income") {
        categoryGroup.style.display = "none";
    } else {
        categoryGroup.style.display = "flex";
    }
});

// 5. CÁLCULO AUTOMÁTICO DOS TOTAIS A PARTIR DO ARRAY DE OBJETOS
/**
 * Calcula o total de entradas, total de saídas e o saldo atual
 * percorrendo o array de objetos 'transactions'.
 * @returns {Object} { totalEntradas, totalSaidas, saldoAtual }
 */
function calculateTotals() {
    // Filtrar e somar Entradas (Receitas)
    const totalEntradas = transactions
        .filter(item => item.type === "income")
        .reduce((acumulador, item) => acumulador + item.amount, 0);

    // Filtrar e somar Saídas (Despesas)
    const totalSaidas = transactions
        .filter(item => item.type === "expense")
        .reduce((acumulador, item) => acumulador + item.amount, 0);

    // Calcular Saldo Atual (Entradas - Saídas)
    const saldoAtual = totalEntradas - totalSaidas;

    return { totalEntradas, totalSaidas, saldoAtual };
}

// 6. ATUALIZAÇÃO GERAL DA INTERFACE (UI)
function updateApp() {
    // A) Executar cálculo automático a partir do Array de Objetos
    const { totalEntradas, totalSaidas, saldoAtual } = calculateTotals();

    // B) Atualizar os valores formatados nos Cards de Resumo
    totalBalanceEl.textContent = formatCurrency(saldoAtual);
    totalIncomeEl.textContent = `+ ${formatCurrency(totalEntradas)}`;
    totalExpenseEl.textContent = `- ${formatCurrency(totalSaidas)}`;

    // Destacar o valor em vermelho caso o saldo fique negativo
    if (saldoAtual < 0) {
        totalBalanceEl.style.color = "var(--color-expense)";
    } else {
        totalBalanceEl.style.color = "var(--text-primary)";
    }

    // C) Renderizar a Lista de Lançamentos
    renderTransactionsList();
}

// 7. RENDERIZAÇÃO DA LISTA DE LANÇAMENTOS DO ARRAY DE OBJETOS
function renderTransactionsList() {
    // Limpar elementos anteriores da lista
    transactionsListEl.innerHTML = "";

    // Se o Array de Objetos estiver vazio
    if (transactions.length === 0) {
        emptyStateEl.style.display = "flex";
        transactionsListEl.style.display = "none";
        countBadgeEl.textContent = "0 itens";
        return;
    }

    // Se houver objetos no Array
    emptyStateEl.style.display = "none";
    transactionsListEl.style.display = "flex";
    countBadgeEl.textContent = `${transactions.length} ${transactions.length === 1 ? 'item' : 'itens'}`;

    // Percorrer cada objeto do Array de Objetos e renderizar no DOM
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
                    ${isIncome ? '⬆️' : '⬇️'}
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

// 8. CADASTRO DE NOVO LANÇAMENTO (Insere Objeto no Array)
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const desc = descInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const type = typeSelect.value;
    const category = type === "income" ? "Receita" : categorySelect.value;
    const date = dateInput.value;

    // Validação básica dos dados inseridos
    if (!desc || isNaN(amount) || amount <= 0 || !date) {
        showToast("Por favor, preencha todos os campos corretamente.", "danger");
        return;
    }

    // Criar o novo Objeto JavaScript
    const newTransaction = {
        id: Date.now(), // ID único gerado a partir do timestamp atual
        desc,
        amount,
        type,
        category,
        date
    };

    // Adicionar o Objeto ao início do Array
    transactions.unshift(newTransaction);

    // Atualizar a interface e recalcular totais automaticamente
    updateApp();

    // Limpar inputs do formulário
    descInput.value = "";
    amountInput.value = "";
    descInput.focus();

    // Notificação Toast
    showToast("Lançamento adicionado e valores recalculados! ✨", "success");
});

// 9. EXCLUSÃO DE LANÇAMENTO (Remove Objeto do Array)
function deleteTransaction(id) {
    const itemEl = document.querySelector(`.transaction-item[data-id="${id}"]`);

    if (itemEl) {
        // Animação visual de saída
        itemEl.classList.add("slide-out");

        setTimeout(() => {
            // Filtrar o Array de Objetos removendo o objeto correspondente ao ID
            transactions = transactions.filter(item => item.id !== id);

            // Recalcular totais e atualizar a tela
            updateApp();

            showToast("Lançamento removido com sucesso.", "info");
        }, 300);
    }
}

// 10. MODO ESCURO / CLARO
function initTheme() {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = prefersDark ? "dark" : "light";
    
    document.documentElement.setAttribute("data-theme", initialTheme);

    themeToggleBtn.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        
        document.documentElement.setAttribute("data-theme", newTheme);
        showToast(`Modo ${newTheme === 'dark' ? 'Escuro' : 'Claro'} ativado!`, "info");
    });
}

// 11. EFEITO 3D TILT NOS CARDS DE RESUMO
function init3DTilt() {
    const tiltCards = document.querySelectorAll("[data-tilt]");

    tiltCards.forEach(card => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(8px)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)`;
        });
    });
}

// 12. ANIMAÇÃO SCROLL-TELLING
function initScrollTelling() {
    const revealElements = document.querySelectorAll(".scroll-reveal");

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    }, {
        threshold: 0.15
    });

    revealElements.forEach(el => observer.observe(el));
}

// 13. HELPERS DE FORMATAÇÃO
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
        toast.style.transition = "all 0.3s ease";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
