// ===============================
// QuaggaJS Barcode Scanner Setup
// ===============================

function startScanner() {
    Quagga.init({
        inputStream: {
            name: "Live",
            type: "LiveStream",
            target: document.querySelector("#video"), 
            constraints: {
                facingMode: "environment" // back camera
            }
        },
        decoder: {
            readers: [
                "ean_reader",
                "ean_8_reader",
                "upc_reader",
                "upc_e_reader",
                "code_128_reader",
                "code_39_reader"
            ]
        },
        locate: true
    }, function(err) {
        if (err) {
            console.error("Quagga init error:", err);
            document.getElementById("scan-status").textContent = "Camera error. Check permissions.";
            return;
        }
        Quagga.start();
        document.getElementById("scan-status").textContent = "Scanner ready. Point at a barcode.";
    });

    // When a barcode is detected
    Quagga.onDetected(function(result) {
        const code = result.codeResult.code;
        console.log("Detected:", code);

        // Update UI
        document.getElementById("barcode-value").textContent = code;

        // Later: send to database.js
        handleScannedBarcode(code);
    });
}

// ===============================
// Helper Functions
// ===============================
function showStock(count) {
    document.getElementById("stock-count").textContent = count;
}

// ===============================
// Button Event Listeners
// ===============================
document.getElementById("stock-in-btn").addEventListener("click", () => {
    const barcode = document.getElementById("barcode-value").textContent;
    updateStock(barcode, "IN", showStock);
});

document.getElementById("stock-out-btn").addEventListener("click", () => {
    const barcode = document.getElementById("barcode-value").textContent;
    updateStock(barcode, "OUT", showStock);
});

// ===============================
// Placeholder function (database.js will override this)
// ===============================
function handleScannedBarcode(code) {
    getProduct(code, (product) => {
        document.getElementById("barcode-value").textContent = code;

        if (product) {
            document.getElementById("product-name").value = product.name;
            document.getElementById("product-cost").value = product.cost;
            document.getElementById("product-price").value = product.price;
            showStock(product.stock);
        } else {
            document.getElementById("product-name").value = "";
            document.getElementById("product-cost").value = "";
            document.getElementById("product-price").value = "";
            showStock(0);
        }
    });
}


// Start scanner when page loads
window.addEventListener("load", startScanner);
