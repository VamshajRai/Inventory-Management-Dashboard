/**
 * Fetches all products from the API.
 */
async function fetchProducts() {
    return await api.get("/products/");
}

/**
 * Fetches only products that are low on stock.
 */
async function fetchLowStockAlerts() {
    return await api.get("/alerts/low-stock");
}

/**
 * Creates a new product.
 * WHY separate from the form-handling function below: keeps the "talk to
 * the API" logic separate from "read values off the page" logic — makes
 * this function reusable and easy to test independently later.
 */
async function createProduct(productData) {
    return await api.post("/products/", productData);
}

/**
 * Updates an existing product by ID.
 */
async function updateProduct(productId, productData) {
    return await api.put(`/products/${productId}`, productData);
}

/**
 * Deletes a product by ID.
 * NOTE: your backend restricts this to admin role only — a staff user
 * will get a 403 error here, which we handle in the UI below.
 */
async function deleteProduct(productId) {
    return await api.delete(`/products/${productId}`);
}

/**
 * Renders the products table into the page.
 * WHY a separate render function: called both on initial page load AND
 * after every create/update/delete, so the table always reflects the
 * latest data without a full page reload.
 */
function renderProductsTable(products) {
    const tbody = document.getElementById("products-tbody");
    const isAdmin = window.currentUserRole === "admin";

    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6">No products yet.</td></tr>`;
        return;
    }

    tbody.innerHTML = products.map(product => `
        <tr>
            <td>${product.name}</td>
            <td>${product.sku}</td>
            <td>${product.quantity}</td>
            <td>${formatCurrency(product.price)}</td>
            <td>${product.category || "—"}</td>
            <td>
                ${isAdmin ? `
                    <button onclick="openEditForm(${product.id})" class="btn-small">Edit</button>
                    <button onclick="handleDeleteProduct(${product.id})" class="btn-small btn-danger">Delete</button>
                ` : `<span style="color:#9ca3af; font-size:0.8125rem;">View only</span>`}
            </td>
        </tr>
    `).join("");
}

/**
 * Loads products from the API and renders them.
 * WHY this wraps fetch + render together: this is the function we call
 * every time data needs refreshing, so we don't repeat "fetch then render"
 * logic in five different places.
 */
let allProducts = [];

async function loadAndRenderProducts() {
    try {
        allProducts = await fetchProducts();
        populateCategoryFilter(allProducts);
        applyFiltersAndRender();
    } catch (error) {
        console.error("Failed to load products:", error);
        document.getElementById("products-tbody").innerHTML =
            `<tr><td colspan="6">Failed to load products.</td></tr>`;
    }
}

function populateCategoryFilter(products) {
    const select = document.getElementById("category-filter");
    const currentValue = select.value;

    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

    select.innerHTML = `<option value="">All Categories</option>` +
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join("");

    select.value = currentValue;
}

function applyFiltersAndRender() {
    const searchTerm = document.getElementById("search-input").value.toLowerCase();
    const category = document.getElementById("category-filter").value;
    const sortValue = document.getElementById("sort-select").value;

    let filtered = allProducts.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm) ||
            product.sku.toLowerCase().includes(searchTerm);
        const matchesCategory = !category || product.category === category;
        return matchesSearch && matchesCategory;
    });

    const [sortField, sortDirection] = sortValue.split("-");

    filtered.sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (typeof valA === "string") {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
        }

        if (valA < valB) return sortDirection === "asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "asc" ? 1 : -1;
        return 0;
    });

    renderProductsTable(filtered);
}

const handleFilterChange = debounce(applyFiltersAndRender, 200);

function exportProductsToCSV() {
    const searchTerm = document.getElementById("search-input").value.toLowerCase();
    const category = document.getElementById("category-filter").value;

    const filtered = allProducts.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm) ||
            product.sku.toLowerCase().includes(searchTerm);
        const matchesCategory = !category || product.category === category;
        return matchesSearch && matchesCategory;
    });

    if (filtered.length === 0) {
        alert("No products to export");
        return;
    }

    const headers = ["Name", "SKU", "Quantity", "Price", "Low Stock Threshold", "Category"];

    const rows = filtered.map(p => [
        p.name, p.sku, p.quantity, p.price, p.low_stock_threshold, p.category || ""
    ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(","));

    const csvContent = [headers.join(","), ...rows].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `products_export_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}

/**
 * Handles the Add/Edit product form submission.
 * WHY one function handles BOTH add and edit: they share almost identical
 * logic (read form, validate, send to API). We just check whether we're
 * in "edit mode" (a product ID is set) to decide POST vs PUT.
 */
async function handleProductFormSubmit(event) {
    event.preventDefault();

    const errorEl = document.getElementById("form-error");
    errorEl.textContent = "";

    const productData = {
        name: document.getElementById("product-name").value,
        sku: document.getElementById("product-sku").value,
        quantity: parseInt(document.getElementById("product-quantity").value),
        price: parseFloat(document.getElementById("product-price").value),
        low_stock_threshold: parseInt(document.getElementById("product-threshold").value),
        category: document.getElementById("product-category").value || null,
    };

    // The hidden field "editing-id" tells us whether this is a create or update
    const editingId = document.getElementById("editing-id").value;

    try {
        if (editingId) {
            await updateProduct(editingId, productData);
        } else {
            await createProduct(productData);
        }

        closeProductForm();
        await loadAndRenderProducts(); // refresh the table with the new data

    } catch (error) {
        errorEl.textContent = error.message;
    }
}

/**
 * Opens the form pre-filled for editing a specific product.
 * WHY we re-fetch all products instead of storing them globally: keeps
 * this simple for now — for a small inventory list, re-fetching is cheap
 * and guarantees we're editing the latest data, not a stale cached copy.
 */
async function openEditForm(productId) {
    const products = await fetchProducts();
    const product = products.find(p => p.id === productId);

    if (!product) return;

    document.getElementById("form-title").textContent = "Edit Product";
    document.getElementById("editing-id").value = product.id;
    document.getElementById("product-name").value = product.name;
    document.getElementById("product-sku").value = product.sku;
    document.getElementById("product-quantity").value = product.quantity;
    document.getElementById("product-price").value = product.price;
    document.getElementById("product-threshold").value = product.low_stock_threshold;
    document.getElementById("product-category").value = product.category || "";

    document.getElementById("product-modal").classList.add("open");
}

/**
 * Opens the form empty, ready for creating a new product.
 */
function openCreateForm() {
    document.getElementById("form-title").textContent = "Add Product";
    document.getElementById("product-form").reset();
    document.getElementById("editing-id").value = "";
    document.getElementById("product-modal").classList.add("open");
}

function closeProductForm() {
    document.getElementById("product-modal").classList.remove("open");
}

/**
 * Handles the Delete button, with a confirmation step and error handling
 * for the 403 case (staff users can't delete — this is expected, not a bug).
 */
async function handleDeleteProduct(productId) {
    const confirmed = confirm("Are you sure you want to delete this product?");
    if (!confirmed) return;

    try {
        await deleteProduct(productId);
        await loadAndRenderProducts();
    } catch (error) {
        // A 403 here means the logged-in user isn't an admin — expected behavior,
        // just surface it to the user instead of failing silently
        alert(error.message);
    }
}