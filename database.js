// ===============================
// IndexedDB Setup
// ===============================

let db;

const request = indexedDB.open("InventoryDB", 1);

request.onupgradeneeded = function (event) {
    db = event.target.result;

    // Products store
    if (!db.objectStoreNames.contains("products")) {
        const productsStore = db.createObjectStore("products", { keyPath: "barcode" });
        productsStore.createIndex("name", "name", { unique: false });
    }

    // Logs store
    if (!db.objectStoreNames.contains("logs")) {
        const logsStore = db.createObjectStore("logs", { keyPath: "id", autoIncrement: true });
        logsStore.createIndex("barcode", "barcode", { unique: false });
    }
};

request.onsuccess = function (event) {
    db = event.target.result;
    console.log("IndexedDB ready");
};

request.onerror = function (event) {
    console.error("IndexedDB error:", event.target.errorCode);
};

// ===============================
// PRODUCT FUNCTIONS
// ===============================

function getProduct(barcode, callback) {
    const tx = db.transaction("products", "readonly");
    const store = tx.objectStore("products");
    const request = store.get(barcode);

    request.onsuccess = () => callback(request.result || null);
    updateDashboard();
}

function saveProduct(product) {
    const tx = db.transaction("products", "readwrite");
    const store = tx.objectStore("products");
    store.put(product);
}

// ===============================
// Update Stock and Logging
// ===============================
function updateStock(barcode, action, callback) {
    getProduct(barcode, (product) => {
        if (!product) {
            product = {
                barcode,
                name: document.getElementById("product-name").value || "Unnamed",
                cost: parseFloat(document.getElementById("product-cost").value) || 0,
                price: parseFloat(document.getElementById("product-price").value) || 0,
                stock: 0
            };
        }

        if (action === "IN") product.stock++;
        if (action === "OUT" && product.stock > 0) product.stock--;

        saveProduct(product);
        addLog(barcode, action, product.stock);
        updateDashboard();

        callback(product);
    });
}

// ===============================
// Add Log Saving
// ===============================
function addLog(barcode, action, stockAfter) {
    const tx = db.transaction("logs", "readwrite");
    const store = tx.objectStore("logs");

    const log = {
        barcode,
        action,
        stockAfter,
        timestamp: new Date().toLocaleString()
    };

    store.add(log);
    appendLogToUI(log);
}

// ===============================
// Append Log to UI
// ===============================
function appendLogToUI(log) {
    const list = document.getElementById("logs-list");

    const li = document.createElement("li");
    li.innerHTML = `
        <div class="log-main">
            <span class="log-action ${log.action === "IN" ? "in" : "out"}">[${log.action}]</span>
            <span class="log-barcode">${log.barcode}</span>
            <span class="log-stock">Stock: ${log.stockAfter}</span>
        </div>
        <span class="log-timestamp">${log.timestamp}</span>
    `;

    list.prepend(li);
}

// ===============================
// Update Dashboard Summary
// ===============================
function updateDashboard() {
    const tx = db.transaction("products", "readonly");
    const store = tx.objectStore("products");

    const request = store.getAll();

    request.onsuccess = () => {
        const products = request.result;

        let totalProducts = products.length;
        let totalStock = 0;
        let totalCostValue = 0;
        let totalPriceValue = 0;

        products.forEach(p => {
            totalStock += p.stock;
            totalCostValue += p.stock * p.cost;
            totalPriceValue += p.stock * p.price;
        });

        let totalProfit = totalPriceValue - totalCostValue;

        // Update UI
        document.getElementById("dash-total-products").textContent = totalProducts;
        document.getElementById("dash-total-stock").textContent = totalStock;
        document.getElementById("dash-total-cost").textContent = "₱" + totalCostValue.toFixed(2);
        document.getElementById("dash-total-price").textContent = "₱" + totalPriceValue.toFixed(2);
        document.getElementById("dash-total-profit").textContent = "₱" + totalProfit.toFixed(2);
    };
}
