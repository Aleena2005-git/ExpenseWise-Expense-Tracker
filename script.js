let showAllTransactions = false;
console.log("ExpenseWise application started!");
let editingTransactionId = null;


let savedTransactions = localStorage.getItem("transactions");

let transactions = savedTransactions
    ? JSON.parse(savedTransactions)
    : [
        { id: 1, title: "Salary", type: "income", amount: 30000 },
        { id: 2, title: "Freelance", type: "income", amount: 5000 },
        { id: 3, title: "Food", type: "expense", amount: 2000 },
        { id: 4, title: "Shopping", type: "expense", amount: 3000 }
    ];
    let incomeExpenseChart = new Chart(
    document.getElementById("incomeExpenseChart"),
    {
        type: "bar",

        data: {
            labels: ["Income", "Expense"],

            datasets: [{
                label: "Amount (₹)",
                data: [0, 0]
            }]
        },

        options: {
            responsive: true
        }
    }
);
function updateChart() {

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        }
        else {
            totalExpense += transaction.amount;
        }

    });

    incomeExpenseChart.data.datasets[0].data = [
        totalIncome,
        totalExpense
    ];

    incomeExpenseChart.update();
}
let categoryChart = new Chart(
    document.getElementById("categoryChart"),
    {
        type: "doughnut",

        data: {
            labels: [],
           datasets: [{
    label: "Expenses",
    data: [],
    backgroundColor: [
        "#6c63ff",
        "#ff6384",
        "#36a2eb",
        "#ffce56",
        "#4bc0c0",
        "#9966ff",
        "#ff9f40",
        "#8bc34a"
    ],
    borderWidth: 2
}]
        },

       options: {
    responsive: true,

    plugins: {
        legend: {
            position: "bottom"
        },

        title: {
            display: true,
            text: "Expenses by Category"
        }
    }
}
    }
);
function updateCategoryChart() {

    let categoryTotals = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense") {

            let category = transaction.category || "Uncategorized";

            if (categoryTotals[category]) {
                categoryTotals[category] += transaction.amount;
            }
            else {
                categoryTotals[category] = transaction.amount;
            }

        }

    });

    categoryChart.data.labels = Object.keys(categoryTotals);

    categoryChart.data.datasets[0].data =
        Object.values(categoryTotals);

    categoryChart.update();
}
// STEP 2: Create function to update dashboard
function updateDashboard() {

    let totalIncome = 0;
    let totalExpense = 0;

    // Calculate income and expenses
    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        }
        else {
            totalExpense += transaction.amount;
        }

    });

    // Calculate balance and savings
    let totalBalance = totalIncome - totalExpense;
    let totalSavings = totalIncome - totalExpense;

    // Display values in dashboard cards
    document.getElementById("totalIncome").textContent =
        "₹" + totalIncome.toLocaleString("en-IN");

    document.getElementById("totalExpense").textContent =
        "₹" + totalExpense.toLocaleString("en-IN");

    document.getElementById("totalBalance").textContent =
        "₹" + totalBalance.toLocaleString("en-IN");

    document.getElementById("totalSavings").textContent =
        "₹" + totalSavings.toLocaleString("en-IN");
}


// STEP 3: Get the form
let transactionForm = document.getElementById("transactionForm");


// STEP 4: Listen for form submission


function displayTransactions(list = transactions) {

    let transactionList = document.getElementById("transactionList");

    transactionList.innerHTML = "";

    // Show only 5 transactions initially
    let visibleTransactions = showAllTransactions
        ? list
        : list.slice(-5);

    visibleTransactions.forEach(function(transaction) {

        let transactionItem = document.createElement("div");

        transactionItem.classList.add("transaction-item");

        transactionItem.innerHTML = `
            <div>
                <h4>${transaction.title}</h4>

                <small>
                    ${transaction.type} |
                    ${transaction.category || "Uncategorized"}
                </small>

                <small><p>${transaction.date || "No date available"}</p></small>
            </div>

            <div>
                <h4>
                    ${transaction.type === "income" ? "+" : "-"}
                    ₹${transaction.amount.toLocaleString("en-IN")}
                </h4>

                <button class="edit-btn" onclick="editTransaction(${transaction.id})">
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;

        transactionList.appendChild(transactionItem);

    });

    // Show More / Show Less button
    let moreButton = document.getElementById("moreButton");

    if (list.length > 5) {
        moreButton.style.display = "block";
        moreButton.textContent = showAllTransactions
            ? "Show Less"
            : "See More";
    } else {
        moreButton.style.display = "none";
    }

    updateChart();
    updateCategoryChart();
}

function deleteTransaction(id) {

    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });
    saveTransactions();
    updateDashboard();
    applyFilters();

}
transactionForm.addEventListener("submit", function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Get values from form
    let title = document.getElementById("title").value;
    let amount = Number(document.getElementById("amount").value);
    let type = document.getElementById("type").value;
    let category = document.getElementById("category").value;
    let date = document.getElementById("transactionDate").value;
    // Create new transaction object
    if (editingTransactionId === null) {

    // Create a new transaction
    let newTransaction = {
        id: Date.now(),
        title: title,
        amount: amount,
        type: type,
        category: category,
         date: date
    };

    transactions.push(newTransaction);

}
else {

    // Find and update existing transaction
    let transaction = transactions.find(function(item) {
        return item.id === editingTransactionId;
    });

    transaction.title = title;
    transaction.amount = amount;
    transaction.type = type;
    transaction.category = category;
    transaction.date = date;

    editingTransactionId = null;

}
    saveTransactions();
    // Update dashboard
    updateDashboard();
    applyFilters();

    // Clear form fields
    transactionForm.reset();
    document.getElementById("submitBtn").textContent = "Add Transaction";

    // Display updated array in Console
    console.log(transactions);

});

function editTransaction(id) {

    let transaction = transactions.find(function(item) {
        return item.id === id;
    });

    document.getElementById("title").value = transaction.title;
    document.getElementById("amount").value = transaction.amount;
    document.getElementById("type").value = transaction.type;
    document.getElementById("transactionDate").value =
    transaction.date || "";
    // Store the ID of the transaction being edited
    editingTransactionId = id;
    document.getElementById("submitBtn").textContent =
    "Update Transaction";
    
}

// STEP 5: Update dashboard when page loads
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}
updateDashboard();

displayTransactions();


let searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", applyFilters );


let currentFilter = "all";
function applyFilters() {

    let searchText = searchInput.value.toLowerCase();

    let filteredTransactions = transactions.filter(function(transaction) {

        let matchesSearch = transaction.title.toLowerCase().includes(searchText);

        let matchesFilter =
            currentFilter === "all" ||
            transaction.type === currentFilter;

        return matchesSearch && matchesFilter;

    });

    displayTransactions(filteredTransactions);
}
let filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.getAttribute("data-filter");

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        applyFilters();

    });

});

let reportMonth = document.getElementById("reportMonth");

reportMonth.addEventListener("change", function() {

    let selectedMonth = reportMonth.value;

    let monthlyTransactions = transactions.filter(function(transaction) {

        return transaction.date &&
            transaction.date.startsWith(selectedMonth);

    });

    console.log("Monthly Transactions:", monthlyTransactions);

});


function getMonthlyReport() {

    let selectedMonth = reportMonth.value;

    if (!selectedMonth) {
        alert("Please select a month!");
        return;
    }

    let monthlyTransactions = transactions.filter(function(transaction) {
        return transaction.date &&
            transaction.date.startsWith(selectedMonth);
    });

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    monthlyTransactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            monthlyIncome += transaction.amount;
        } else if (transaction.type === "expense") {
            monthlyExpense += transaction.amount;
        }
    });

    let monthlyBalance = monthlyIncome - monthlyExpense;

    const { jsPDF } = window.jspdf;
    let doc = new jsPDF();

    // Purple header
    doc.setFillColor(108, 99, 255);
    doc.rect(0, 0, 210, 45, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("ExpenseWise", 15, 19);

    doc.setFontSize(13);
    doc.text("Monthly Financial Report", 15, 30);

    doc.setFontSize(11);
    doc.text("Month: " + selectedMonth, 15, 39);

    // Summary cards
    let cardY = 58;
    let cardWidth = 57;
    let cardHeight = 30;

    // Income card
    doc.setFillColor(220, 252, 231);
    doc.roundedRect(10, cardY, cardWidth, cardHeight, 3, 3, "F");

    doc.setTextColor(22, 101, 52);
    doc.setFontSize(10);
    doc.text("TOTAL INCOME", 15, cardY + 10);

    doc.setFontSize(13);
    doc.text("Rs. " + monthlyIncome.toLocaleString("en-IN"), 15, cardY + 22);

    // Expense card
    doc.setFillColor(254, 226, 226);
    doc.roundedRect(76, cardY, cardWidth, cardHeight, 3, 3, "F");

    doc.setTextColor(153, 27, 27);
    doc.setFontSize(10);
    doc.text("TOTAL EXPENSE", 81, cardY + 10);

    doc.setFontSize(13);
    doc.text("Rs. " + monthlyExpense.toLocaleString("en-IN"), 81, cardY + 22);

    // Balance card
    doc.setFillColor(219, 234, 254);
    doc.roundedRect(142, cardY, cardWidth, cardHeight, 3, 3, "F");

    doc.setTextColor(30, 64, 175);
    doc.setFontSize(10);
    doc.text("BALANCE", 147, cardY + 10);

    doc.setFontSize(13);
    doc.text("Rs. " + monthlyBalance.toLocaleString("en-IN"), 147, cardY + 22);

    // Transaction heading
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(16);
    doc.text("Transaction Details", 15, 105);

    // Table header
    let y = 115;

    doc.setFillColor(108, 99, 255);
    doc.rect(10, y - 7, 190, 12, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);

    doc.text("Date", 13, y);
    doc.text("Title", 45, y);
    doc.text("Category", 105, y);
    doc.text("Type", 145, y);
    doc.text("Amount", 170, y);

    y += 12;

    // Transaction rows
    monthlyTransactions.forEach(function(transaction, index) {

        if (y > 275) {
            doc.addPage();
            y = 25;

            doc.setFillColor(108, 99, 255);
            doc.rect(10, y - 7, 190, 12, "F");

            doc.setTextColor(255, 255, 255);
            doc.text("Date", 13, y);
            doc.text("Title", 45, y);
            doc.text("Category", 105, y);
            doc.text("Type", 145, y);
            doc.text("Amount", 170, y);

            y += 12;
        }

        if (index % 2 === 0) {
            doc.setFillColor(245, 243, 255);
        } else {
            doc.setFillColor(255, 255, 255);
        }

        doc.rect(10, y - 7, 190, 12, "F");

        doc.setTextColor(50, 50, 50);
        doc.setFontSize(8);

        doc.text(transaction.date || "-", 13, y);
        doc.text(transaction.title.substring(0, 25), 45, y);
        doc.text((transaction.category || "Uncategorized").substring(0, 17), 105, y);
        doc.text(transaction.type, 145, y);

        doc.text(
            "Rs. " + transaction.amount.toLocaleString("en-IN"),
            170, y
        );

        y += 12;

    });

    // Footer
    doc.setTextColor(120, 120, 120);
    doc.setFontSize(9);

    doc.text("Generated by ExpenseWise", 15, 287);

    // Download
    doc.save("ExpenseWise-" + selectedMonth + ".pdf");

}

document.getElementById("downloadReport").addEventListener("click", function() {
    getMonthlyReport();
});
function toggleTransactions() {

    showAllTransactions = !showAllTransactions;

    applyFilters();

}