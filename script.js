// ===============================
// GET ELEMENTS
// ===============================

const form = document.getElementById("transactionForm");

const textInput = document.getElementById("text");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionList = document.getElementById("transactionList");
const transactionCount = document.getElementById("transactionCount");

const filterButtons = document.querySelectorAll(".filter");


// ===============================
// LOCAL STORAGE
// ===============================

let transactions =
    JSON.parse(localStorage.getItem("transactions")) || [];


// ===============================
// DEFAULT DATE
// ===============================

dateInput.valueAsDate = new Date();


// ===============================
// ADD TRANSACTION
// ===============================

form.addEventListener("submit", function (e) {

    e.preventDefault();

    const text = textInput.value.trim();

    const amount = Number(amountInput.value);

    const type = typeInput.value;

    const category = categoryInput.value;

    const date = dateInput.value;


    if (!text || amount <= 0 || !date) {

        alert("Please fill all fields correctly.");

        return;

    }


    const transaction = {

        id: Date.now(),

        text: text,

        amount: amount,

        type: type,

        category: category,

        date: date

    };


    transactions.push(transaction);


    saveTransactions();

    renderTransactions();

    updateSummary();


    form.reset();

    dateInput.valueAsDate = new Date();

});


// ===============================
// SAVE
// ===============================

function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}


// ===============================
// UPDATE SUMMARY
// ===============================

function updateSummary() {

    let income = 0;

    let expense = 0;


    transactions.forEach(transaction => {

        if (transaction.type === "income") {

            income += transaction.amount;

        } else {

            expense += transaction.amount;

        }

    });


    const balance = income - expense;


    incomeElement.textContent =
        formatCurrency(income);

    expenseElement.textContent =
        formatCurrency(expense);

    balanceElement.textContent =
        formatCurrency(balance);

}


// ===============================
// RENDER TRANSACTIONS
// ===============================

let currentFilter = "all";


function renderTransactions() {

    transactionList.innerHTML = "";


    let filteredTransactions =
        transactions.filter(transaction => {

            if (currentFilter === "all") {

                return true;

            }

            return transaction.type === currentFilter;

        });


    // Newest first

    filteredTransactions.reverse();


    transactionCount.textContent =
        `${filteredTransactions.length} transaction${
            filteredTransactions.length !== 1 ? "s" : ""
        }`;


    if (filteredTransactions.length === 0) {

        transactionList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">📊</div>

                <h3>No transactions found</h3>

                <p>
                    Add a transaction to see it here.
                </p>

            </div>

        `;

        return;

    }


    filteredTransactions.forEach(transaction => {

        const div = document.createElement("div");

        div.classList.add("transaction");


        const icon =
            getCategoryIcon(transaction.category);


        const sign =
            transaction.type === "income" ? "+" : "-";


        div.innerHTML = `

            <div class="transaction-left">

                <div class="category-icon">
                    ${icon}
                </div>


                <div>

                    <div class="transaction-name">
                        ${escapeHTML(transaction.text)}
                    </div>

                    <div class="transaction-category">
                        ${transaction.category}
                        • ${formatDate(transaction.date)}
                    </div>

                </div>

            </div>


            <div class="transaction-right">

                <span class="amount ${transaction.type}">

                    ${sign}${formatCurrency(transaction.amount)}

                </span>


                <button
                    class="delete-btn"
                    onclick="deleteTransaction(${transaction.id})"
                >
                    🗑
                </button>

            </div>

        `;


        transactionList.appendChild(div);

    });

}


// ===============================
// DELETE
// ===============================

function deleteTransaction(id) {

    transactions =
        transactions.filter(
            transaction => transaction.id !== id
        );


    saveTransactions();

    renderTransactions();

    updateSummary();

}


// ===============================
// FILTER
// ===============================

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        filterButtons.forEach(btn => {

            btn.classList.remove("active");

        });


        this.classList.add("active");


        currentFilter =
            this.dataset.filter;


        renderTransactions();

    });

});


// ===============================
// CATEGORY ICON
// ===============================

function getCategoryIcon(category) {

    const icons = {

        Salary: "💼",

        Food: "🍔",

        Shopping: "🛍️",

        Travel: "✈️",

        Bills: "🧾",

        Education: "📚",

        Health: "💊",

        Entertainment: "🎮",

        Other: "📌"

    };


    return icons[category] || "📌";

}


// ===============================
// CURRENCY
// ===============================

function formatCurrency(amount) {

    return new Intl.NumberFormat(
        "en-IN",
        {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }
    ).format(amount);

}


// ===============================
// DATE
// ===============================

function formatDate(date) {

    const d = new Date(date);

    return d.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


// ===============================
// SECURITY
// ===============================

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


// ===============================
// INITIAL LOAD
// ===============================

renderTransactions();

updateSummary();