
// ============================================
// COOL FOLKS. — ADMIN DASHBOARD
// Product Management + Customer Order Management
// ============================================

const API_URL = "http://127.0.0.1:8000";

let editingProductId = null;
let products = [];
let orders = [];


// ============================================
// 1. HELPER FUNCTIONS
// ============================================

function getSizes(value) {
    return value.split(",")
        .map(size => size.trim())
        .filter(size => size !== "");
}

function getColors(value) {
    if (!value.trim()) return [];

    return value.split(",").map(item => {
        const parts = item.split(":");

        return {
            name: parts[0].trim(),
            value: (parts[1] || "#111111").trim()
        };
    });
}

function showMessage(message, type) {
    const element = document.getElementById("message");
    element.textContent = message;
    element.className = type;
}

function showOrderMessage(message, type) {
    const element = document.getElementById("orderMessage");
    element.textContent = message;
    element.className = type;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function formatRupees(value) {
    const amount = Number(value ?? 0);

    return `₹${amount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}


// ============================================
// 2. PRODUCT MANAGEMENT
// ============================================

async function loadProducts() {
    const table = document.getElementById("productTable");

    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Could not load products.");
        }

        products = await response.json();

        displayProducts();
        updateStatistics();

    } catch (error) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    Could not connect to backend.
                    Make sure your FastAPI server is running.
                </td>
            </tr>
        `;

        console.error(error);
    }
}

function displayProducts() {
    const table = document.getElementById("productTable");

    if (!products.length) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No products found.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = products.map(product => {

        const imageHTML = product.image
            ? `<img class="product-image"
                src="${escapeHTML(product.image)}"
                alt="${escapeHTML(product.name)}"
                onerror="this.style.display='none'">`
            : "No image";

        return `
            <tr>
                <td>${imageHTML}</td>
                <td>${escapeHTML(product.name)}</td>
                <td>${escapeHTML(product.category)}</td>
                <td>${formatRupees(product.price)}</td>

                <td>
                    <div class="actions">

                        <button class="edit-btn"
                            onclick="editProduct(${Number(product.id)})">
                            Edit
                        </button>

                        <button class="delete-btn"
                            onclick="deleteProduct(${Number(product.id)})">
                            Delete
                        </button>

                    </div>
                </td>
            </tr>
        `;

    }).join("");
}

function updateStatistics() {
    document.getElementById("totalProducts").textContent =
        products.length;

    const categories = new Set(
        products.map(product => product.category).filter(Boolean)
    );

    document.getElementById("totalCategories").textContent =
        categories.size;
}


// Add or update product
document.getElementById("productForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const product = {
            name: document.getElementById("name").value.trim(),
            category: document.getElementById("category").value.trim(),
            price: Number(document.getElementById("price").value),
            image: document.getElementById("image").value.trim() || null,
            description:
                document.getElementById("description").value.trim() || null,
            sizes: getSizes(document.getElementById("sizes").value),
            colors: getColors(document.getElementById("colors").value)
        };

        const isEditing = editingProductId !== null;

        const url = isEditing
            ? `${API_URL}/products/${editingProductId}`
            : `${API_URL}/products`;

        const method = isEditing ? "PUT" : "POST";

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(product)
            });

            if (!response.ok) {
                throw new Error(await response.text());
            }

            showMessage(
                isEditing
                    ? "Product updated successfully!"
                    : "Product added successfully!",
                "success"
            );

            resetForm();
            await loadProducts();

        } catch (error) {
            showMessage("Error: " + error.message, "error");
            console.error(error);
        }
    }
);


// Edit product
function editProduct(id) {
    const product = products.find(
        item => Number(item.id) === Number(id)
    );

    if (!product) return;

    editingProductId = id;

    document.getElementById("name").value = product.name ?? "";
    document.getElementById("category").value = product.category ?? "";
    document.getElementById("price").value = product.price ?? "";
    document.getElementById("image").value = product.image ?? "";

    document.getElementById("description").value =
        product.description ?? "";

    document.getElementById("sizes").value =
        (product.sizes || []).join(", ");

    document.getElementById("colors").value =
        (product.colors || [])
            .map(color => `${color.name}:${color.value}`)
            .join(", ");

    document.getElementById("formTitle").textContent =
        "Edit Product";

    document.getElementById("saveButton").textContent =
        "Save Changes";

    document.getElementById("cancelButton").style.display =
        "inline-block";

    document.getElementById("message").textContent = "";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Delete product
async function deleteProduct(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API_URL}/products/${id}`,
            { method: "DELETE" }
        );

        if (!response.ok) {
            throw new Error("Could not delete product.");
        }

        showMessage(
            "Product deleted successfully!",
            "success"
        );

        if (Number(editingProductId) === Number(id)) {
            resetForm();
        }

        await loadProducts();

    } catch (error) {
        showMessage(error.message, "error");
        console.error(error);
    }
}


// Reset form
function resetForm() {
    document.getElementById("productForm").reset();

    editingProductId = null;

    document.getElementById("formTitle").textContent =
        "Add New Product";

    document.getElementById("saveButton").textContent =
        "Add Product";

    document.getElementById("cancelButton").style.display =
        "none";

    document.getElementById("message").textContent = "";
}


// ============================================
// 3. ORDER MANAGEMENT
// ============================================

// Get order details using your actual backend fields

function getOrderId(order) {
    return order.id;
}

function getOrderStatus(order) {
    return order.order_status || "Pending";
}

function getCustomerName(order) {
    return order.customer_name || "—";
}

function getCustomerPhone(order) {
    return order.phone || "—";
}

function getCustomerEmail(order) {
    return order.email || "—";
}

function getOrderTotal(order) {
    return order.total_amount || 0;
}

function getOrderDate(order) {
    return order.created_at ||
        order.order_date ||
        order.date ||
        "";
}


// Build delivery address
function getDeliveryAddress(order) {
    return [
        order.address,
        order.city,
        order.state,
        order.pincode
    ].filter(Boolean).join(", ") || "—";
}


// Display ordered products
function renderOrderItems(order) {
    const items = order.items || [];

    if (!items.length) {
        return "No item details available.";
    }

    return items.map(item => {

        const productName =
            item.product_name || `Product #${item.product_id}`;

        const quantity = item.quantity ?? 1;

        const size = item.selected_size || "—";

        const colour = item.selected_color || "—";

        return `
            <div class="order-item">

                <strong>
                    ${escapeHTML(productName)}
                </strong>

                <span>
                    Quantity: ${escapeHTML(quantity)}
                    · Size: ${escapeHTML(size)}
                    · Colour: ${escapeHTML(colour)}
                </span>

                <span>
                    Price: ${formatRupees(item.price)}
                </span>

            </div>
        `;

    }).join("");
}


// Display orders
function displayOrders() {
    const table = document.getElementById("orderTable");

    if (!orders.length) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No customer orders found yet.
                </td>
            </tr>
        `;
        return;
    }

    const allowedStatuses = [
        "Pending",
        "Confirmed",
        "Shipped",
        "Delivered",
        "Cancelled"
    ];

    table.innerHTML = orders.map(order => {

        const id = getOrderId(order);

        const status = getOrderStatus(order);

        const safeStatus = allowedStatuses.includes(status)
            ? status
            : "Pending";

        const options = allowedStatuses.map(option => `
            <option
                value="${option}"
                ${option === safeStatus ? "selected" : ""}
            >
                ${option}
            </option>
        `).join("");

        return `
            <tr>

                <td>#${escapeHTML(id)}</td>

                <td>
                    ${escapeHTML(formatDate(getOrderDate(order)))}
                </td>

                <td>
                    <strong>
                        ${escapeHTML(getCustomerName(order))}
                    </strong>

                    <div class="muted-small">
                        ${escapeHTML(getCustomerEmail(order))}
                    </div>
                </td>

                <td>
                    ${escapeHTML(getCustomerPhone(order))}
                </td>

                <td>
                    ${formatRupees(getOrderTotal(order))}
                </td>

                <td>
                    <span class="status-label status-${safeStatus.toLowerCase()}">
                        ${safeStatus}
                    </span>
                </td>

                <td>

                    <div class="order-actions">

                        <button
                            class="secondary-btn small-btn"
                            onclick="toggleOrderDetails(${Number(id)})"
                        >
                            Details
                        </button>

                        <select
                            id="orderStatus-${Number(id)}"
                            class="status-select"
                        >
                            ${options}
                        </select>

                        <button
                            class="primary-btn small-btn"
                            onclick="updateOrderStatus(${Number(id)})"
                        >
                            Save
                        </button>

                    </div>

                </td>

            </tr>

            <tr
                id="orderDetails-${Number(id)}"
                class="order-details-row"
                hidden
            >

                <td colspan="7">

                    <div class="order-details">

                        <div>
                            <h4>Delivery Address</h4>

                            <p>
                                ${escapeHTML(getDeliveryAddress(order))}
                            </p>
                        </div>

                        <div>
                            <h4>Ordered Products</h4>

                            ${renderOrderItems(order)}
                        </div>

                    </div>

                </td>

            </tr>
        `;

    }).join("");
}


// Load all customer orders
async function loadOrders() {
    const table = document.getElementById("orderTable");

    try {
        const response = await fetch(`${API_URL}/orders`);

        if (!response.ok) {
            throw new Error(
                `Could not load orders. HTTP ${response.status}`
            );
        }

        orders = await response.json();

        displayOrders();

        showOrderMessage("", "");

        console.log("Orders received:", orders);

    } catch (error) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    Could not load customer orders.
                </td>
            </tr>
        `;

        showOrderMessage(error.message, "error");

        console.error(error);
    }
}


// Expand or collapse order details
function toggleOrderDetails(orderId) {
    const row = document.getElementById(
        `orderDetails-${orderId}`
    );

    if (!row) return;

    row.hidden = !row.hidden;
}


// Update order status
async function updateOrderStatus(orderId) {
    const select = document.getElementById(
        `orderStatus-${orderId}`
    );

    if (!select) return;

    const newStatus = select.value;

    const confirmed = confirm(
        `Change order #${orderId} status to ${newStatus}?`
    );

    if (!confirmed) return;

    try {

        // Your actual backend expects:
        // PUT /orders/{order_id}/status
        // Body: { "order_status": "Confirmed" }

        const response = await fetch(
            `${API_URL}/orders/${orderId}/status`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    order_status: newStatus
                })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();

            throw new Error(
                `Could not update status: ${errorText}`
            );
        }

        showOrderMessage(
            `Order #${orderId} updated to ${newStatus}!`,
            "success"
        );

        await loadOrders();

    } catch (error) {
        showOrderMessage(error.message, "error");
        console.error(error);
    }
}


// ============================================
// 4. INITIAL PAGE LOADING
// ============================================

loadProducts();

loadOrders();

// Refresh orders when returning to admin tab
document.addEventListener("visibilitychange", () => {

    if (!document.hidden) {
        loadOrders();
    }

});
