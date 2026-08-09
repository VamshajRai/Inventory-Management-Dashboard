/**
 * Fetches all invoices.
 */
async function fetchInvoices() {
    return await api.get("/invoices/");
}

/**
 * Creates a new invoice.
 * WHY the API call itself is this simple: all the hard work (looking up
 * real prices, checking stock, deducting inventory, logging the change)
 * happens server-side in billing_service.py — the frontend just sends
 * product IDs and quantities, nothing else.
 */
async function createInvoice(invoiceData) {
    return await api.post("/invoices/", invoiceData);
}

/**
 * Updates an invoice's status (e.g. marking it "paid").
 */
async function updateInvoiceStatus(invoiceId, newStatus) {
    return await api.patch(`/invoices/${invoiceId}/status`, { status: newStatus });
}

/**
 * Renders the invoices table.
 */
function renderInvoicesTable(invoices) {
    const tbody = document.getElementById("invoices-tbody");

    if (invoices.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6">No invoices yet.</td></tr>`;
        return;
    }

    // WHY sort by newest first: most recent sales are usually what the
    // user cares about seeing first when they open this page
    const sorted = [...invoices].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    tbody.innerHTML = sorted.map(invoice => `
        <tr>
            <td>#${invoice.id}</td>
            <td>${invoice.customer_name || "—"}</td>
            <td>${invoice.items.length} item${invoice.items.length !== 1 ? "s" : ""}</td>
            <td>${formatCurrency(invoice.total_amount)}</td>
            <td><span class="status-badge status-${invoice.status}">${invoice.status}</span></td>
            <td>${formatDate(invoice.created_at)}</td>
            <td>
                ${invoice.status === "pending" ? `
                    <button onclick="handleMarkPaid(${invoice.id})" class="btn-small">Mark Paid</button>
                ` : ""}
                <button onclick="viewInvoiceDetails(${invoice.id})" class="btn-small btn-secondary">View</button>
            </td>
        </tr>
    `).join("");
}

async function loadAndRenderInvoices() {
    try {
        const invoices = await fetchInvoices();
        renderInvoicesTable(invoices);
    } catch (error) {
        console.error("Failed to load invoices:", error);
        document.getElementById("invoices-tbody").innerHTML =
            `<tr><td colspan="7">Failed to load invoices.</td></tr>`;
    }
}

async function handleMarkPaid(invoiceId) {
    try {
        await updateInvoiceStatus(invoiceId, "paid");
        await loadAndRenderInvoices();
    } catch (error) {
        alert(error.message);
    }
}

async function viewInvoiceDetails(invoiceId) {
    try {
        // Fetch both the invoice AND the full product list — we need the
        // product list to translate product_id → actual product name
        const [invoice, products] = await Promise.all([
            api.get(`/invoices/${invoiceId}`),
            fetchProducts(),
        ]);

        renderInvoiceDetailModal(invoice, products);
    } catch (error) {
        alert(error.message);
    }
}

function renderInvoiceDetailModal(invoice, products) {
    // WHY build a lookup map: turns an array into instant id → product access,
    // much faster than calling .find() inside the loop below for every item
    const productMap = {};
    products.forEach(p => { productMap[p.id] = p; });

    const itemsHtml = invoice.items.map(item => {
        const product = productMap[item.product_id];
        const productName = product ? product.name : `Product #${item.product_id}`;

        return `
            <tr>
                <td>${productName}</td>
                <td>${item.quantity}</td>
                <td>${formatCurrency(item.unit_price)}</td>
                <td>${formatCurrency(item.unit_price * item.quantity)}</td>
            </tr>
        `;
    }).join("");

    document.getElementById("detail-modal-body").innerHTML = `
        <div class="detail-header">
            <div>
                <strong>Invoice #${invoice.id}</strong>
                <span class="status-badge status-${invoice.status}">${invoice.status}</span>
            </div>
            <div class="detail-meta">
                <div>Customer: ${invoice.customer_name || "—"}</div>
                <div>Date: ${formatDate(invoice.created_at)}</div>
            </div>
        </div>

        <table class="data-table detail-table">
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Subtotal</th>
                </tr>
            </thead>
            <tbody>
                ${itemsHtml}
            </tbody>
        </table>

        <div class="invoice-total-row">
            <span>Total</span>
            <span>${formatCurrency(invoice.total_amount)}</span>
        </div>

        ${invoice.status === "pending" ? `
            <div class="modal-actions">
                <button onclick="handleMarkPaid(${invoice.id}); closeDetailModal();">Mark as Paid</button>
            </div>
        ` : ""}
    `;

    document.getElementById("detail-modal").classList.add("open");
}



function closeDetailModal() {
    document.getElementById("detail-modal").classList.remove("open");
}

// ---- New invoice form logic ----

// WHY a module-level array instead of reading the DOM every time:
// tracking selected line items in JS state is much easier than trying
// to parse them back out of dynamically generated HTML
let invoiceLineItems = [];

/**
 * Opens the "Create Invoice" modal and loads the product dropdown.
 */
async function openInvoiceForm() {
    invoiceLineItems = [];
    document.getElementById("invoice-form").reset();
    renderLineItems();

    try {
        const products = await fetchProducts(); // reuses the function from products.js
        const select = document.getElementById("product-select");
        select.innerHTML = products.map(p =>
            `<option value="${p.id}" data-price="${p.price}" data-stock="${p.quantity}">
                ${p.name} (${p.sku}) — ${formatCurrency(p.price)} — ${p.quantity} in stock
            </option>`
        ).join("");
    } catch (error) {
        console.error("Failed to load products for invoice form:", error);
    }

    document.getElementById("invoice-modal").classList.add("open");
}

function closeInvoiceForm() {
    document.getElementById("invoice-modal").classList.remove("open");
}

/**
 * Adds the currently selected product+quantity to the line items list.
 */
function addLineItem() {
    const select = document.getElementById("product-select");
    const quantityInput = document.getElementById("line-item-quantity");

    const productId = parseInt(select.value);
    const quantity = parseInt(quantityInput.value);
    const selectedOption = select.options[select.selectedIndex];
    const productName = selectedOption.textContent;
    const price = parseFloat(selectedOption.dataset.price);
    const availableStock = parseInt(selectedOption.dataset.stock);

    if (!quantity || quantity <= 0) {
        alert("Enter a valid quantity");
        return;
    }

    // Client-side stock check for a better UX — but the REAL check happens
    // server-side too, so this is just a convenience, not a security measure
    if (quantity > availableStock) {
        alert(`Only ${availableStock} in stock`);
        return;
    }

    invoiceLineItems.push({ productId, productName, quantity, price });
    renderLineItems();
    quantityInput.value = "";
}

function removeLineItem(index) {
    invoiceLineItems.splice(index, 1);
    renderLineItems();
}

/**
 * Renders the current line items list + running total inside the modal.
 */
function renderLineItems() {
    const container = document.getElementById("line-items-list");
    const totalEl = document.getElementById("invoice-total");

    if (invoiceLineItems.length === 0) {
        container.innerHTML = `<p class="empty-hint">No items added yet.</p>`;
        totalEl.textContent = formatCurrency(0);
        return;
    }

    container.innerHTML = invoiceLineItems.map((item, index) => `
        <div class="line-item">
            <span>${item.productName} × ${item.quantity}</span>
            <span>${formatCurrency(item.price * item.quantity)}</span>
            <button type="button" onclick="removeLineItem(${index})" class="btn-remove">×</button>
        </div>
    `).join("");

    const total = invoiceLineItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalEl.textContent = formatCurrency(total);
}

/**
 * Submits the full invoice to the backend.
 */
async function handleInvoiceFormSubmit(event) {
    event.preventDefault();

    const errorEl = document.getElementById("invoice-form-error");
    errorEl.textContent = "";

    if (invoiceLineItems.length === 0) {
        errorEl.textContent = "Add at least one item before submitting";
        return;
    }

    const invoiceData = {
        customer_name: document.getElementById("customer-name").value || null,
        // WHY we only send product_id + quantity: the backend calculates
        // real prices itself — sending our own prices would be ignored anyway,
        // and this matches exactly what InvoiceItemCreate expects
        items: invoiceLineItems.map(item => ({
            product_id: item.productId,
            quantity: item.quantity,
        })),
    };

    try {
        await createInvoice(invoiceData);
        closeInvoiceForm();
        await loadAndRenderInvoices();
    } catch (error) {
        errorEl.textContent = error.message;
    }
}