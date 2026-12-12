
// ==========================================
// COOL FOLKS. - CHECKOUT JAVASCRIPT
// Connected to FastAPI + SQLite
// ==========================================

const API_URL = "http://127.0.0.1:8000";
const CART_STORAGE_KEY = "coolFolksCart";
const CONFIRMATION_KEY = "coolFolksLastOrder";

let cart = [];
let orderSubmitting = false;

// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const checkoutLayout = document.getElementById("checkoutLayout");
const orderItems = document.getElementById("orderItems");
const subtotalDisplay = document.getElementById("subtotal");
const grandTotalDisplay = document.getElementById("grandTotal");
const checkoutForm = document.getElementById("checkoutForm");
const message = document.getElementById("message");
const placeOrderButton = document.getElementById("placeOrderButton");
const successPanel = document.getElementById("successPanel");

// ==========================================
// 2. FORMAT PRICE
// ==========================================

function formatPrice(amount) {
    return new Intl.NumberFormat("en-IN").format(
        Number(amount) || 0
    );
}

// ==========================================
// 3. LOAD CART
// ==========================================

function loadCart() {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem(CART_STORAGE_KEY)
        );

        cart = Array.isArray(savedCart) ? savedCart : [];

    } catch (error) {
        console.error("Cart loading error:", error);
        cart = [];
    }
}

// ==========================================
// 4. DISPLAY ORDER SUMMARY
// ==========================================

function displayOrder() {

    if (cart.length === 0) {

        checkoutLayout.style.display = "none";

        message.style.display = "block";
        checkoutLayout.parentNode.insertBefore(
            message,
            checkoutLayout
        );

        message.textContent =
            "Your shopping bag is empty. Please add products before checkout.";

        message.className = "message error";

        return;
    }

    let total = 0;

    orderItems.innerHTML = "";

    cart.forEach(function(item) {

        const price = Number(item.price);
        const quantity = Number(item.quantity);
        const itemTotal = price * quantity;

        total += itemTotal;

        const row = document.createElement("div");
        row.className = "order-item";

        const image = document.createElement("img");

        image.src = item.image || "";
        image.alt = item.name || "Product";

        image.onerror = function() {
            this.style.display = "none";
        };

        const details = document.createElement("div");
        details.className = "item-details";

        const name = document.createElement("h3");
        name.textContent = item.name || "Product";

        const size = document.createElement("p");
        size.textContent = "Size: " + (item.size || "Not selected");

        const color = document.createElement("p");
        color.textContent = "Colour: " + (item.color || "Not selected");

        const quantityText = document.createElement("p");
        quantityText.textContent = "Quantity: " + quantity;

        details.append(
            name,
            size,
            color,
            quantityText
        );

        const priceDisplay = document.createElement("span");

        priceDisplay.className = "item-price";
        priceDisplay.textContent = "₹" + formatPrice(itemTotal);

        row.append(image, details, priceDisplay);

        orderItems.appendChild(row);
    });

    subtotalDisplay.textContent = formatPrice(total);
    grandTotalDisplay.textContent = formatPrice(total);
}

// ==========================================
// 5. SHOW ORDER SUCCESS
// ==========================================

function showOrderSuccess(order) {

    checkoutLayout.style.display = "none";

    document.querySelector("h1").style.display = "none";
    document.querySelector(".subtitle").style.display = "none";

    message.style.display = "none";

    document.getElementById("orderId").textContent =
        "#" + order.order_id;

    document.getElementById("successTotal").textContent =
        "₹" + formatPrice(order.total_amount);

    successPanel.style.display = "block";

    successPanel.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// ==========================================
// 6. CHECK FOR PREVIOUS CONFIRMATION
// ==========================================

function restoreConfirmation() {

    const savedConfirmation =
        sessionStorage.getItem(CONFIRMATION_KEY);

    if (!savedConfirmation) {
        return false;
    }

    try {

        const order = JSON.parse(savedConfirmation);

        if (
            order.order_id == null ||
            order.total_amount == null
        ) {
            sessionStorage.removeItem(CONFIRMATION_KEY);
            return false;
        }

        showOrderSuccess(order);

        return true;

    } catch (error) {

        console.error("Confirmation recovery error:", error);

        sessionStorage.removeItem(CONFIRMATION_KEY);

        return false;
    }
}

// ==========================================
// 7. PLACE ORDER
// ==========================================

checkoutForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    // Prevent multiple submissions
    if (orderSubmitting) {
        return;
    }

    if (cart.length === 0) {

        message.textContent = "Your shopping bag is empty.";
        message.className = "message error";

        return;
    }

    // Prepare order information
    const orderData = {

        customer_name:
            document.getElementById("customerName").value.trim(),

        phone:
            document.getElementById("phone").value.trim(),

        email:
            document.getElementById("email").value.trim() || null,

        address:
            document.getElementById("address").value.trim(),

        city:
            document.getElementById("city").value.trim(),

        state:
            document.getElementById("state").value.trim(),

        pincode:
            document.getElementById("pincode").value.trim(),

        items: cart.map(function(item) {

            return {

                product_id: Number(item.id),

                quantity: Number(item.quantity),

                selected_size: item.size || null,

                selected_color: item.color || null

            };
        })
    };

    // Validate products
    const invalidItem = orderData.items.some(function(item) {

        return (
            !Number.isInteger(item.product_id) ||
            item.product_id <= 0 ||
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
        );
    });

    if (invalidItem) {

        message.textContent =
            "Invalid product information. Please return to your shopping bag.";

        message.className = "message error";

        return;
    }

    // Start submission
    orderSubmitting = true;

    placeOrderButton.disabled = true;
    placeOrderButton.textContent = "PLACING ORDER...";

    message.textContent = "";
    message.style.display = "block";

    try {

        const response = await fetch(`${API_URL}/orders`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(orderData)

        });

        const result = await response.json();

        // Check backend response
        if (!response.ok) {

            const errorText = Array.isArray(result.detail)
                ? result.detail.map(error => error.msg).join(", ")
                : result.detail;

            throw new Error(
                errorText || "Unable to place your order."
            );
        }

        // Check order ID and total
        if (
            result.order_id == null ||
            result.total_amount == null
        ) {

            throw new Error(
                "The order response is incomplete. Please check your orders in the admin dashboard before trying again."
            );
        }

        // Prepare confirmation
        const confirmation = {

            order_id: result.order_id,

            total_amount: result.total_amount

        };

        // Save confirmation before clearing cart
        sessionStorage.setItem(
            CONFIRMATION_KEY,
            JSON.stringify(confirmation)
        );

        // Clear shopping bag
        localStorage.removeItem(CART_STORAGE_KEY);

        cart = [];

        // Display successful order
        showOrderSuccess(confirmation);

        console.log("Order placed successfully:", confirmation);

    } catch (error) {

        console.error("Checkout error:", error);

        message.textContent = error.message;

        message.className = "message error";

        // Do not clear cart when submission fails

    } finally {

        orderSubmitting = false;

        if (successPanel.style.display !== "block") {

            placeOrderButton.disabled = false;

            placeOrderButton.textContent = "PLACE ORDER";
        }
    }

});

// ==========================================
// 8. INITIALIZE CHECKOUT
// ==========================================

function initializeCheckout() {

    // Show previous confirmation if available
    if (restoreConfirmation()) {
        return;
    }

    // Otherwise load shopping cart
    loadCart();

    displayOrder();
}

initializeCheckout();
