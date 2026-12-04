// Shared JavaScript for the Inventory Management System.
// Existing record keys are retained for JSON backup compatibility.
const PRODUCT_STORAGE_KEY = "imsProducts";


const LOCATION_KEY = "imsLocations";
const SUPPLIER_KEY = "imsSuppliers";
const INVOICE_KEY = "imsInvoices";
const COUNT_KEY = "imsCycleCounts";
const CATEGORY_KEY = "imsCategories";


// Small storage helpers keep each page's code easy to read.
// Load one shared snapshot; optimistic revision checks prevent lost updates.
function request(method, path, body) {
    const xhr = new XMLHttpRequest(); xhr.open(method, path, false);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(body === undefined ? null : JSON.stringify(body));
    const result = JSON.parse(xhr.responseText || "{}");
    if (xhr.status >= 400) { if (xhr.status === 401) location.href = "/index.html"; throw new Error(result.error || "Server error"); }
    return result;
}
let snapshot = request("GET", "/api/state");
const LOW_STOCK_LIMIT = snapshot.data.imsSettings.lowStock;
const GST_RATE = snapshot.data.imsSettings.gst / 100;
function readList(key) { return structuredClone(snapshot.data[key] || []); }
function commit(changes) {
    try { snapshot = request("PUT", "/api/state", {revision:snapshot.revision, changes}); return true; }
    catch(e) { alert(e.message + " Refresh the page before retrying."); return false; }
}
function writeList(key, value) { return commit({[key]:value}); }
function getProducts() { return readList(PRODUCT_STORAGE_KEY); }
function saveProducts(products) { return writeList(PRODUCT_STORAGE_KEY, products); }
function getCategories() {
    const saved = readList(CATEGORY_KEY).filter(x => typeof x === "string" && x.trim());
    const fromProducts = getProducts().map(p => String(p.category || "").trim()).filter(Boolean);
    const merged = [...new Set([...saved, ...fromProducts])];
    
    return merged;
}
function saveCategories(categories) { return writeList(CATEGORY_KEY, [...new Set(categories.map(x => String(x).trim()).filter(Boolean))]); }
function makeProductId() { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2); }
function formatPrice(price) { return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(price) || 0); }
function stockLabel(quantity) { return Number(quantity) <= LOW_STOCK_LIMIT ? "Low stock" : "In stock"; }
function addTextCell(row, value) { const cell = document.createElement("td"); cell.textContent = value == null || value === "" ? "—" : value; row.appendChild(cell); return cell; }
function addStockCell(row, quantity) { const cell = document.createElement("td"); const tag = document.createElement("span"); tag.className = Number(quantity) <= LOW_STOCK_LIMIT ? "stock-tag low" : "stock-tag"; tag.textContent = stockLabel(quantity); cell.appendChild(tag); row.appendChild(cell); }
function showMessage(element, message, isError) { if (!element) return; element.textContent = message; element.classList.toggle("error", Boolean(isError)); }
function daysUntil(dateText) { if (!dateText) return null; const today = new Date(); today.setHours(0,0,0,0); const date = new Date(dateText + "T00:00:00"); return Math.ceil((date - today) / 86400000); }


// Demo data is added only when a storage section is empty. Existing user data is never overwritten.


// Dashboard numbers are calculated from the products saved in this browser.
function updateDashboard() {
    const totalItems = document.getElementById("totalItems"); if (!totalItems) return;
    const products = getProducts();
    totalItems.textContent = products.length;
    document.getElementById("lowStockItems").textContent = products.filter(p => Number(p.quantity) <= LOW_STOCK_LIMIT).length;
    const locations = readList(LOCATION_KEY); document.getElementById("totalLocations").textContent = Math.max(1, locations.length);
    try { const user = snapshot.user; if (user && user.name) document.getElementById("welcomeName").textContent = ", " + user.name; } catch (error) {}
}

// Existing inventory page: original form IDs and add/edit/delete workflow are preserved.
const productForm = document.getElementById("productForm");
const inventoryBody = document.getElementById("inventoryBody");
function renderInventory() {
    if (!inventoryBody) return;
    const products = getProducts(); const empty = document.getElementById("inventoryEmpty"); const wrap = document.getElementById("inventoryTableWrap");
    inventoryBody.textContent = ""; document.getElementById("inventoryCount").textContent = products.length + (products.length === 1 ? " item" : " items");
    empty.hidden = products.length > 0; wrap.hidden = products.length === 0;
    products.forEach(function (product) {
        const row = document.createElement("tr"); addTextCell(row, product.name); addTextCell(row, product.category); addTextCell(row, product.quantity);
        addTextCell(row, (product.batchId || "—") + " / " + (product.aisle || "—"));
        const expiry = product.expiryDate ? product.expiryDate : "—"; addTextCell(row, expiry); addTextCell(row, formatPrice(product.price)); addStockCell(row, product.quantity);
        const actionCell = document.createElement("td"); const actions = document.createElement("div"); actions.className = "table-actions";
        ["edit", "delete"].forEach(function (action) { const button = document.createElement("button"); button.type = "button"; button.className = "small-button" + (action === "delete" ? " delete" : ""); button.textContent = action === "edit" ? "Edit" : "Delete"; button.dataset.action = action; button.dataset.id = product.id; actions.appendChild(button); });
        actionCell.appendChild(actions); row.appendChild(actionCell); inventoryBody.appendChild(row);
    });
}
if (productForm) {
    const idInput = document.getElementById("productId"), nameInput = document.getElementById("productName"), categoryInput = document.getElementById("category"), quantityInput = document.getElementById("quantity"), priceInput = document.getElementById("price");
    const categoryList = document.getElementById("productCategoryOptions");
    if (categoryList) {
        function refreshProductCategoryOptions() {
            categoryList.textContent = "";
            getCategories().forEach(name => { const option = document.createElement("option"); option.value = name; categoryList.appendChild(option); });
        }
        refreshProductCategoryOptions();
    }
    const batchInput = document.getElementById("batchId"), aisleInput = document.getElementById("aisle"), locationInput = document.getElementById("locationName"), expiryInput = document.getElementById("expiryDate");
    const saveButton = document.getElementById("saveProductButton"), cancelButton = document.getElementById("cancelEditButton"), heading = document.getElementById("formHeading"), message = document.getElementById("formMessage");
    function resetProductForm() { productForm.reset(); idInput.value = ""; if (locationInput) locationInput.value = "Main warehouse"; saveButton.textContent = "Add product"; cancelButton.hidden = true; heading.textContent = "Add a product"; }
    productForm.addEventListener("submit", function (event) {
        event.preventDefault(); const name = nameInput.value.trim(), category = categoryInput.value.trim(), qText = quantityInput.value, pText = priceInput.value;
        const quantity = Number(qText), price = Number(pText);
        if (!name || !category || qText === "" || pText === "" || !Number.isInteger(quantity) || quantity < 0 || !Number.isFinite(price) || price < 0) { showMessage(message, "Enter a name, category, whole quantity and valid non-negative price.", true); return; }
        let products = getProducts(); const editingId = idInput.value;
        const details = { name, category, quantity, price, batchId: batchInput ? batchInput.value.trim() : "", aisle: aisleInput ? aisleInput.value.trim() : "", location: locationInput ? locationInput.value.trim() : "Main warehouse", expiryDate: expiryInput ? expiryInput.value : "" };
        if (editingId) products = products.map(p => p.id === editingId ? Object.assign({}, p, details) : p);
        else products.push(Object.assign({ id: makeProductId() }, details));
        if (!commit({[PRODUCT_STORAGE_KEY]:products,[CATEGORY_KEY]:[...new Set([...getCategories(),category])]})) { showMessage(message, "Could not save data. Check server database settings.", true); return; }
        resetProductForm(); showMessage(message, editingId ? "Product updated." : "Product added.", false); renderInventory(); updateDashboard();
    });
    inventoryBody.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]"); if (!button) return;
        const id = button.dataset.id; let products = getProducts(); const selected = products.find(p => p.id === id); if (!selected) return;
        if (button.dataset.action === "edit") {
            idInput.value = selected.id; nameInput.value = selected.name; categoryInput.value = selected.category; quantityInput.value = selected.quantity; priceInput.value = selected.price;
            if (batchInput) batchInput.value = selected.batchId || ""; if (aisleInput) aisleInput.value = selected.aisle || ""; if (locationInput) locationInput.value = selected.location || "Main warehouse"; if (expiryInput) expiryInput.value = selected.expiryDate || "";
            saveButton.textContent = "Save changes"; cancelButton.hidden = false; heading.textContent = "Edit product"; showMessage(message, "Update the details and choose Save changes.", false); nameInput.focus();
        } else if (button.dataset.action === "delete" && window.confirm("Delete " + selected.name + " from inventory?")) {
            products = products.filter(p => p.id !== id); if (saveProducts(products)) { if (idInput.value === id) resetProductForm(); showMessage(message, "Product deleted.", false); renderInventory(); updateDashboard(); } else showMessage(message, "Could not delete this product.", true);
        }
    });
    cancelButton.addEventListener("click", function () { resetProductForm(); showMessage(message, "Edit cancelled.", false); }); renderInventory();
}

// Search by product name or category. The second search field is optional.
const searchForm = document.getElementById("searchForm");
if (searchForm) {
    const searchInput = document.getElementById("productSearch"), categoryFilter = document.getElementById("categoryFilter");
    function renderSearchResults() {
        const products = getProducts(), query = searchInput.value.trim().toLowerCase(), categoryQuery = categoryFilter ? categoryFilter.value.trim().toLowerCase() : "";
        const matches = products.filter(p => p.name.toLowerCase().includes(query) && String(p.category).toLowerCase().includes(categoryQuery));
        const body = document.getElementById("searchResultsBody"), empty = document.getElementById("searchEmpty"), wrap = document.getElementById("searchTableWrap");
        body.textContent = ""; document.getElementById("resultCount").textContent = matches.length + " found"; wrap.hidden = matches.length === 0; empty.hidden = matches.length > 0;
        empty.textContent = products.length === 0 ? "No products yet. Add products to your inventory first." : "No matching products found. Try another search.";
        matches.forEach(p => { const row = document.createElement("tr"); addTextCell(row,p.name); addTextCell(row,p.category); addTextCell(row,p.quantity); addTextCell(row,p.aisle); addTextCell(row,formatPrice(p.price)); addStockCell(row,p.quantity); body.appendChild(row); });
    }
    searchForm.addEventListener("submit", e => { e.preventDefault(); renderSearchResults(); }); searchInput.addEventListener("input", renderSearchResults); if (categoryFilter) categoryFilter.addEventListener("input", renderSearchResults); renderSearchResults();
}

// Categories: persist category names and keep them connected to product records.
const categoryForm = document.getElementById("categoryForm");
if (categoryForm) {
    const input = document.getElementById("categoryName");
    const list = document.getElementById("categoryList");
    const count = document.getElementById("categoryCountPage");
    function renderCategories() {
        const categories = getCategories();
        list.textContent = "";
        count.textContent = categories.length + (categories.length === 1 ? " category" : " categories");
        if (!categories.length) {
            list.textContent = "No categories yet. Add your first category above.";
            return;
        }
        categories.forEach(category => {
            const row = document.createElement("div");
            row.className = "simple-list-item";
            const label = document.createElement("span");
            const used = getProducts().filter(p => String(p.category || "").toLowerCase() === category.toLowerCase()).length;
            label.textContent = category + " (" + used + " product" + (used === 1 ? "" : "s") + ")";
            const actions = document.createElement("div");
            actions.className = "table-actions";
            const rename = document.createElement("button");
            rename.type = "button"; rename.className = "small-button"; rename.textContent = "Rename";
            rename.addEventListener("click", () => {
                const next = window.prompt("Enter the new category name:", category);
                if (next === null) return;
                const clean = next.trim();
                if (!clean) { showMessage(document.getElementById("categoryMessage"), "Category name cannot be empty.", true); return; }
                if (getCategories().some(x => x.toLowerCase() === clean.toLowerCase() && x !== category)) {
                    showMessage(document.getElementById("categoryMessage"), "That category already exists.", true); return;
                }
                const updated = getCategories().map(x => x === category ? clean : x);
                const products = getProducts().map(p => p.category === category ? Object.assign({}, p, { category: clean }) : p);
                if (!commit({[CATEGORY_KEY]:updated,[PRODUCT_STORAGE_KEY]:products})) {
                    showMessage(document.getElementById("categoryMessage"), "Could not rename the category. Check server database.", true); return;
                }
                renderCategories(); updateDashboard();
                showMessage(document.getElementById("categoryMessage"), "Category renamed and linked products updated.", false);
            });
            const remove = document.createElement("button");
            remove.type = "button"; remove.className = "small-button delete"; remove.textContent = "Delete";
            remove.addEventListener("click", () => {
                const currentProducts = getProducts();
                if (currentProducts.some(p => String(p.category || "").toLowerCase() === category.toLowerCase())) {
                    showMessage(document.getElementById("categoryMessage"), "This category is assigned to products. Rename those products' category first.", true); return;
                }
                if (!window.confirm("Delete category '" + category + "'?")) return;
                if (!saveCategories(getCategories().filter(x => x !== category))) return;
                renderCategories();
                showMessage(document.getElementById("categoryMessage"), "Category deleted.", false);
            });
            actions.append(rename, remove);
            row.append(label, actions);
            list.appendChild(row);
        });
    }
    categoryForm.addEventListener("submit", event => {
        event.preventDefault();
        const name = input.value.trim();
        if (!name) { showMessage(document.getElementById("categoryMessage"), "Enter a category name.", true); return; }
        const categories = getCategories();
        if (categories.some(x => x.toLowerCase() === name.toLowerCase())) {
            showMessage(document.getElementById("categoryMessage"), "This category already exists.", true); return;
        }
        if (!saveCategories([...categories, name])) {
            showMessage(document.getElementById("categoryMessage"), "Could not save category. Check server database.", true); return;
        }
        categoryForm.reset();
        renderCategories();
        showMessage(document.getElementById("categoryMessage"), "Category added successfully.", false);
    });
    renderCategories();
}

// Locations: a simple saved list, used by the dashboard location counter.
const locationForm = document.getElementById("locationForm");
if (locationForm) {
    const name = document.getElementById("locationInput"), note = document.getElementById("locationNote"), list = document.getElementById("locationList");
    function renderLocations() { const items = readList(LOCATION_KEY); list.textContent = ""; document.getElementById("locationCount").textContent = items.length + " locations"; items.forEach(item => { const card = document.createElement("div"); card.className = "simple-list-item"; const text = document.createElement("span"); text.textContent = item.name + (item.note ? " — " + item.note : ""); const del = document.createElement("button"); del.className = "small-button delete"; del.textContent = "Delete"; del.addEventListener("click", () => { writeList(LOCATION_KEY, readList(LOCATION_KEY).filter(x => x.id !== item.id)); renderLocations(); updateDashboard(); }); card.append(text,del); list.appendChild(card); }); }
    locationForm.addEventListener("submit", e => { e.preventDefault(); const items = readList(LOCATION_KEY); if (items.some(x => x.name.toLowerCase() === name.value.trim().toLowerCase())) { showMessage(document.getElementById("locationMessage"), "That location already exists.", true); return; } items.push({ id: makeProductId(), name: name.value.trim(), note: note.value.trim() }); if (!writeList(LOCATION_KEY,items)) return; locationForm.reset(); renderLocations(); updateDashboard(); showMessage(document.getElementById("locationMessage"),"Location saved.",false); }); renderLocations();
}

// Suppliers: contact details are stored locally and displayed as simple cards.
const supplierForm = document.getElementById("supplierForm");
if (supplierForm) {
    const list = document.getElementById("supplierList");
    function renderSuppliers() { const items = readList(SUPPLIER_KEY); list.textContent = ""; document.getElementById("supplierCount").textContent = items.length + " suppliers"; items.forEach(item => { const card = document.createElement("div"); card.className = "simple-list-item"; const text = document.createElement("span"); text.textContent = item.name + " | " + (item.phone || "No phone") + " | " + (item.email || "No email"); const del = document.createElement("button"); del.className = "small-button delete"; del.textContent = "Delete"; del.addEventListener("click", () => { writeList(SUPPLIER_KEY,readList(SUPPLIER_KEY).filter(x => x.id !== item.id)); renderSuppliers(); }); card.append(text,del); list.appendChild(card); }); }
    supplierForm.addEventListener("submit", e => { e.preventDefault(); const items = readList(SUPPLIER_KEY); items.push({ id: makeProductId(), name: document.getElementById("supplierName").value.trim(), phone: document.getElementById("supplierPhone").value.trim(), email: document.getElementById("supplierEmail").value.trim() }); if (!writeList(SUPPLIER_KEY,items)) return; supplierForm.reset(); renderSuppliers(); showMessage(document.getElementById("supplierMessage"),"Supplier saved.",false); }); renderSuppliers();
}

// Billing/POS: add items to a temporary bill, calculate GST, then deduct stock only on completion.
const billForm = document.getElementById("billForm");
if (billForm) {
    let cart = []; const productSelect = document.getElementById("billProduct"), quantityInput = document.getElementById("billQuantity");
    function loadBillProducts() { const products = getProducts(); productSelect.innerHTML = '<option value="">Choose a product</option>'; products.forEach(p => { const option = document.createElement("option"); option.value = p.id; option.textContent = p.name + " (" + p.quantity + " available)"; productSelect.appendChild(option); }); }
    function renderBill() { const body = document.getElementById("billBody"); body.textContent = ""; let subtotal = 0; cart.forEach(item => { const line = item.price * item.quantity; subtotal += line; const row = document.createElement("tr"); addTextCell(row,item.name); addTextCell(row,item.quantity); addTextCell(row,formatPrice(item.price)); addTextCell(row,formatPrice(line)); const cell = document.createElement("td"); const remove = document.createElement("button"); remove.className = "small-button delete"; remove.textContent = "Remove"; remove.addEventListener("click", () => { cart = cart.filter(x => x.productId !== item.productId); renderBill(); }); cell.appendChild(remove); row.appendChild(cell); body.appendChild(row); }); const tax = subtotal * GST_RATE; document.getElementById("billItemCount").textContent = cart.length + " items"; document.getElementById("billSubtotal").textContent = formatPrice(subtotal); document.getElementById("billTax").textContent = formatPrice(tax); document.getElementById("billTotal").textContent = formatPrice(subtotal + tax); }
    function renderInvoices() { const list = document.getElementById("invoiceList"); list.textContent = ""; readList(INVOICE_KEY).slice().reverse().slice(0,8).forEach(invoice => { const row = document.createElement("div"); row.className = "simple-list-item"; const text = document.createElement("span"); text.textContent = invoice.number + " — " + (invoice.actor || "demo") + " — " + new Date(invoice.date).toLocaleString() + " — " + formatPrice(invoice.total); row.appendChild(text); list.appendChild(row); }); if (!list.children.length) list.textContent = "No completed invoices yet."; }
    billForm.addEventListener("submit", e => { e.preventDefault(); const product = getProducts().find(p => p.id === productSelect.value), quantity = Number(quantityInput.value); if (!product) { showMessage(document.getElementById("billMessage"),"Choose a product first.",true); return; } const alreadyInCart = cart.find(x => x.productId === product.id); const requested = quantity + (alreadyInCart ? alreadyInCart.quantity : 0); if (!Number.isInteger(quantity) || quantity < 1 || requested > Number(product.quantity)) { showMessage(document.getElementById("billMessage"),"Quantity is greater than available stock.",true); return; } if (alreadyInCart) alreadyInCart.quantity += quantity; else cart.push({ productId: product.id, name: product.name, category: product.category, price: Number(product.price), quantity }); renderBill(); showMessage(document.getElementById("billMessage"),"Item added to bill.",false); });
    document.getElementById("completeBill").addEventListener("click", function () { if (!cart.length) { showMessage(document.getElementById("invoiceMessage"),"Add at least one item before completing the sale.",true); return; } let products = getProducts(); for (const item of cart) { const product = products.find(p => p.id === item.productId); if (!product || Number(product.quantity) < item.quantity) { showMessage(document.getElementById("invoiceMessage"),"Stock changed. Please review the bill and try again.",true); loadBillProducts(); return; } } const subtotal = cart.reduce((sum,item) => sum + item.price * item.quantity,0), tax = subtotal * GST_RATE; products = products.map(p => { const sold = cart.find(item => item.productId === p.id); return sold ? Object.assign({},p,{quantity:Number(p.quantity)-sold.quantity}) : p; });  const invoices = readList(INVOICE_KEY); invoices.push({ number:"INV-" + Date.now(), date:new Date().toISOString(), items:cart, subtotal, tax, total:subtotal+tax }); if (!commit({[PRODUCT_STORAGE_KEY]:products,[INVOICE_KEY]:invoices})) return; cart=[]; renderBill(); renderInvoices(); loadBillProducts(); updateDashboard(); showMessage(document.getElementById("invoiceMessage"),"Sale completed. Stock has been deducted.",false); });
    loadBillProducts(); renderBill(); renderInvoices();
}

// Alerts: stock threshold and expiry date status are calculated from product records.
if (document.getElementById("lowStockList")) {
    const products = getProducts(), low = products.filter(p => Number(p.quantity) <= LOW_STOCK_LIMIT), expiring = products.filter(p => { const days = daysUntil(p.expiryDate); return days !== null && days <= 14; }).sort((a,b) => daysUntil(a.expiryDate)-daysUntil(b.expiryDate));
    document.getElementById("alertLowCount").textContent = low.length; document.getElementById("alertExpiryCount").textContent = expiring.length;
    const lowList = document.getElementById("lowStockList"); lowList.textContent = ""; low.forEach(p => { const row = document.createElement("div"); row.className = "simple-list-item"; row.textContent = p.name + " — " + p.quantity + " units left. Reorder recommended."; lowList.appendChild(row); }); if (!low.length) lowList.textContent = "No low-stock products.";
    const body = document.getElementById("expiryBody"); body.textContent = ""; document.getElementById("expiryEmpty").hidden = expiring.length > 0;
    expiring.forEach(p => { const days = daysUntil(p.expiryDate), row = document.createElement("tr"); addTextCell(row,p.name); addTextCell(row,p.batchId); addTextCell(row,p.quantity); addTextCell(row,days + " days"); const cell = document.createElement("td"), tag = document.createElement("span"); tag.className = "stock-tag " + (days <= 2 ? "critical" : days <= 7 ? "low" : ""); tag.textContent = days < 0 ? "Expired — remove" : days <= 2 ? "Critical — clear first" : days <= 7 ? "Warning — review" : "Watchlist — FEFO"; cell.appendChild(tag); row.appendChild(cell); body.appendChild(row); });
}

// Analytics: category bars are based on current stock value (quantity x unit price).
if (document.getElementById("categoryChart")) {
    const products = getProducts(), invoices = readList(INVOICE_KEY), categories = {};
    // Count units sold in completed bills. Older invoices without category use the current product category.
    invoices.forEach(invoice => (invoice.items || []).forEach(item => {
        const currentProduct = products.find(p => p.id === item.productId);
        const category = item.category || (currentProduct ? currentProduct.category : "Uncategorised");
        categories[category] = (categories[category] || 0) + Number(item.quantity);
    }));
    const entries = Object.entries(categories).sort((a,b) => b[1]-a[1]), max = Math.max(1,...entries.map(x => x[1])), chart = document.getElementById("categoryChart"); chart.textContent = "";
    entries.forEach(([name,value]) => { const item = document.createElement("div"); item.className = "bar-item"; const label = document.createElement("div"); label.className = "bar-label"; label.textContent = name; const track = document.createElement("div"); track.className = "bar-track"; const fill = document.createElement("div"); fill.className = "bar-fill"; fill.style.width = (value/max*100) + "%"; track.appendChild(fill); const amount = document.createElement("strong"); amount.textContent = value + " units"; item.append(label,track,amount); chart.appendChild(item); });
    document.getElementById("analyticsEmpty").hidden = entries.length > 0; document.getElementById("stockValue").textContent = formatPrice(products.reduce((sum,p) => sum + Number(p.quantity)*Number(p.price),0)); document.getElementById("salesValue").textContent = formatPrice(invoices.reduce((sum,i) => sum + Number(i.total),0)); document.getElementById("salesCount").textContent = invoices.length + " completed invoice(s). Category demand is calculated from units sold in completed bills.";
}

// Cycle counts: validate the physical count, update stock, and keep an auditable history.
const countForm = document.getElementById("countForm");
if (countForm) {
    const select = document.getElementById("countProduct");
    const list = document.getElementById("countHistory");
    const quantityInput = document.getElementById("countQuantity");
    const message = document.getElementById("countMessage");

    function loadCountProducts() {
        const products = getProducts();
        select.textContent = "";
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = products.length ? "Choose a product" : "No products available";
        select.appendChild(placeholder);
        products.forEach(product => {
            const option = document.createElement("option");
            option.value = product.id;
            option.textContent = product.name + " (system: " + Number(product.quantity) + ")";
            select.appendChild(option);
        });
        select.disabled = products.length === 0;
        countForm.querySelector('button[type="submit"]').disabled = products.length === 0;
    }

    function renderCountHistory() {
        const history = readList(COUNT_KEY).slice().reverse();
        list.textContent = "";
        if (!history.length) {
            list.textContent = "No stock counts recorded yet.";
            return;
        }
        history.slice(0, 20).forEach(record => {
            const row = document.createElement("div");
            row.className = "simple-list-item";
            const difference = Number(record.newQuantity) - Number(record.oldQuantity);
            const change = difference === 0 ? "No difference" : (difference > 0 ? "+" : "") + difference + " units";
            const date = record.date && !Number.isNaN(new Date(record.date).getTime()) ? new Date(record.date).toLocaleString() : "Date unavailable";
            row.textContent = record.productName + " — system: " + record.oldQuantity +
                ", counted: " + record.newQuantity + " (" + change + ") — " + date;
            list.appendChild(row);
        });
    }

    countForm.addEventListener("submit", event => {
        event.preventDefault();
        const id = select.value;
        const raw = quantityInput.value;
        const actual = Number(raw);
        const products = getProducts();
        const product = products.find(item => item.id === id);

        if (!product) {
            showMessage(message, "Choose a valid product.", true);
            return;
        }
        if (raw === "" || !Number.isSafeInteger(actual) || actual < 0) {
            showMessage(message, "Enter a whole number of units (zero or more).", true);
            quantityInput.focus();
            return;
        }

        const old = Number(product.quantity);
        if (!Number.isFinite(old) || old < 0) {
            showMessage(message, "The saved stock quantity is invalid. Correct the product record first.", true);
            return;
        }

        const history = readList(COUNT_KEY);
        const record = {
            id: makeProductId(),
            productId: product.id,
            productName: product.name,
            oldQuantity: old,
            newQuantity: actual,
            difference: actual - old,
            date: new Date().toISOString()
        };
        const updatedProducts = products.map(item => item.id === id ? {...item, quantity:actual} : item);
        if (!commit({[COUNT_KEY]:[...history,record],[PRODUCT_STORAGE_KEY]:updatedProducts})) return;

        countForm.reset();
        loadCountProducts();
        renderCountHistory();
        updateDashboard();
        showMessage(message, "Count saved. System stock is now " + actual + " units.", false);
    });

    loadCountProducts();
    renderCountHistory();
}

// Run dashboard updates on any page where the dashboard counters exist.
updateDashboard();

// Complete dashboard charts and shared preferences.
const account = document.createElement('div'); account.className='content-card'; account.style.margin='12px';
for(const id of ["sideUserName"]){const el=document.getElementById(id);if(el)el.textContent=snapshot.user.name;} for(const id of ["sideAvatar","avatarInitial"]){const el=document.getElementById(id);if(el)el.textContent=snapshot.user.name[0];}
const identity=document.createElement('span'); identity.textContent=`${snapshot.user.name} · ${snapshot.user.role} · Shared LAN database `;
const refresh=document.createElement('button'); refresh.className='small-button'; refresh.textContent='Refresh shared data'; refresh.onclick=()=>location.reload();
const logout=document.createElement('button'); logout.className='small-button'; logout.textContent='Sign out'; logout.onclick=()=>{request('POST','/api/logout',{});location.href='/index.html';}; account.append(identity,refresh,logout); document.body.insertBefore(account,document.body.firstChild);
if(document.getElementById('dashboardCategoryChart')){
 const products=getProducts(); document.getElementById('categoryCount').textContent=getCategories().length; document.getElementById('supplierTotal').textContent=readList(SUPPLIER_KEY).length; document.getElementById('inventoryValue').textContent=formatPrice(products.reduce((s,p)=>s+p.price*p.quantity,0));
 const counts=[0,0,0]; products.forEach(p=>{const d=daysUntil(p.expiryDate);counts[d===null||d>14?2:d<0?0:1]++;}); const total=products.length||1; const a=counts[0]/total*100,b=(counts[0]+counts[1])/total*100; document.getElementById('stockDonut').style.background=`conic-gradient(#dc2626 0% ${a}%, #f59e0b ${a}% ${b}%, #16a34a ${b}% 100%)`;document.getElementById('stockPercent').textContent=Math.round(counts[2]/total*100)+'% safe'; const legend=document.getElementById('stockLegend'); ['Expired','Near expiry','Safe'].forEach((name,i)=>{const el=document.createElement('p');el.textContent=`${name}: ${counts[i]} (${Math.round(counts[i]/total*100)}%)`;legend.append(el);});
 function chart(mode){const sums={};readList(INVOICE_KEY).forEach(inv=>inv.items.forEach(i=>{const k=i.category||'Other';sums[k]=(sums[k]||0)+(mode==='value'?i.price*i.quantity:i.quantity);}));const box=document.getElementById('dashboardCategoryChart');box.textContent='';const max=Math.max(1,...Object.values(sums));Object.entries(sums).sort((a,b)=>b[1]-a[1]).forEach(([name,v])=>{const row=document.createElement('div');row.className='bar-item';const label=document.createElement('div');label.textContent=name;const track=document.createElement('div');track.className='bar-track';const fill=document.createElement('div');fill.className='bar-fill';fill.style.width=v/max*100+'%';track.append(fill);const value=document.createElement('strong');value.textContent=mode==='value'?formatPrice(v):v+' units';row.append(label,track,value);box.append(row);});if(!box.children.length)box.textContent='No sales yet.';}
 document.querySelectorAll('[data-chart]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-chart]').forEach(x=>x.classList.toggle('active',x===b));chart(b.dataset.chart);});chart('quantity');
 const audit=document.createElement('section');audit.className='content-card';const h=document.createElement('h2');h.textContent='Recent shared activity';audit.append(h);request('GET','/api/audit').slice(0,8).forEach(r=>{const p=document.createElement('p');p.textContent=r.actor+' — '+r.action+' — '+new Date(r.date).toLocaleString();audit.append(p);});document.querySelector('main').append(audit);
}
if(document.getElementById('settingsForm')){
 const form=document.getElementById('settingsForm'), low=document.getElementById('lowStockThreshold'), gst=document.getElementById('gstRate');low.value=LOW_STOCK_LIMIT;gst.value=GST_RATE*100;
 form.onsubmit=e=>{e.preventDefault();if(commit({imsSettings:{lowStock:Number(low.value),gst:Number(gst.value)}}))location.reload();};
 document.getElementById('exportData').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot.data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ims-backup.json';a.click();URL.revokeObjectURL(url);};
 document.getElementById('importData').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(confirm('Replace shared inventory with this backup?')&&commit(data))location.reload();}catch(err){alert('Invalid backup');}};
 document.getElementById('resetData').onclick=()=>{if(confirm('Clear shared records for ALL devices?')){const changes={};Object.keys(snapshot.data).forEach(k=>changes[k]=k==='imsSettings'?{lowStock:5,gst:5}:[]);if(commit(changes))location.reload();}};
 if(snapshot.user.role!=='admin'){form.querySelectorAll('input,button').forEach(x=>x.disabled=true);document.getElementById('importData').disabled=true;document.getElementById('resetData').disabled=true;}
}
if(snapshot.user.role==='viewer'){document.querySelectorAll('form:not(#searchForm) input, form:not(#searchForm) select, form:not(#searchForm) button, button[data-action], .simple-list-item button, #completeBill').forEach(x=>x.disabled=true);}
// Dashboard auto-refreshes only when shared data changes; other pages preserve unsaved forms.
if(document.getElementById('dashboardCategoryChart'))setInterval(async()=>{try{const r=await fetch('/api/state');if(r.ok&&(await r.json()).revision!==snapshot.revision)location.reload();}catch(e){}},4000);
