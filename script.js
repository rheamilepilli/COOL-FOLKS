
/* =========================================
   COOL FOLKS. - FULL FRONTEND JAVASCRIPT
   Connected to FastAPI + SQLite
========================================= */


/* 1. BACKEND CONNECTION */

const API_URL = "http://127.0.0.1:8000";

let products = [];

async function loadProducts() {

    try {

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        const databaseProducts = await response.json();

        // Default options for older products
        const defaultColors = [
            { name: "Black", value: "#111111" },
            { name: "White", value: "#f4f2ed" },
            { name: "Beige", value: "#c7b99f" }
        ];

        const defaultSizes = ["S", "M", "L", "XL"];

        // Convert database products into frontend products

        products = databaseProducts.map(function(product) {

            return {

                id: product.id,
                name: product.name,
                category: product.category,

                type: (product.category || "ESSENTIALS").toUpperCase(),

                price: Number(product.price),

                image: product.image || "",

                description:
                    product.description || "Product details coming soon.",

                sizes: product.sizes && product.sizes.length
                    ? product.sizes
                    : defaultSizes,

                colors: product.colors && product.colors.length
                    ? product.colors
                    : defaultColors

            };

        });

        // Generate category dropdown from database

        const categories = [
            ...new Set(products.map(product => product.category))
        ].filter(Boolean).sort();

        categoryFilter.innerHTML =
            '<option value="All">All categories</option>';

        categories.forEach(function(category) {

            const option = document.createElement("option");

            option.value = category;
            option.textContent = category;

            categoryFilter.appendChild(option);

        });

        renderProducts(products);

        console.log("Products loaded from SQLite:", products);

    }

    catch (error) {

        console.error("Backend connection error:", error);

        productGrid.innerHTML = "";

        resultsCount.textContent = "Products could not be loaded";

        noProductsMessage.textContent =
            "Please make sure the Cool Folks backend is running.";

        noProductsMessage.classList.remove("hidden");

        showToast("Could not connect to the server.");

    }

}


/* 2. SELECT HTML ELEMENTS */

const productGrid = document.querySelector("#product-grid");

const searchInput = document.querySelector("#product-search");

const categoryFilter = document.querySelector("#category-filter");

const priceFilter = document.querySelector("#price-filter");

const clearFiltersButton = document.querySelector("#clear-filters");

const resultsCount = document.querySelector("#results-count");

const noProductsMessage = document.querySelector("#no-products");


/* SHOPPING BAG ELEMENTS */

const bagOverlay = document.querySelector("#bag-overlay");

const openBagButton = document.querySelector("#open-bag");

const closeBagButton = document.querySelector("#close-bag");

const bagCountDisplay = document.querySelector("#bag-count");

const bagItemsContainer = document.querySelector("#bag-items");

const bagTotalDisplay = document.querySelector("#bag-total");


/* PRODUCT DETAILS ELEMENTS */

const productOverlay = document.querySelector("#product-overlay");

const closeProductButton = document.querySelector("#close-product");

const detailImage = document.querySelector("#detail-image");

const detailCategory = document.querySelector("#detail-category");

const detailName = document.querySelector("#detail-name");

const detailPrice = document.querySelector("#detail-price");

const detailDescription = document.querySelector("#detail-description");

const sizeSelect = document.querySelector("#size-select");

const colorOptions = document.querySelector("#color-options");

const detailError = document.querySelector("#detail-error");

const detailAddButton = document.querySelector("#detail-add-button");

const toast = document.querySelector("#toast");


/* 3. CART AND LOCAL STORAGE */

const CART_STORAGE_KEY = "coolFolksCart";

let cart = [];

try {

    const savedCart = JSON.parse(
        localStorage.getItem(CART_STORAGE_KEY)
    );

    cart = Array.isArray(savedCart) ? savedCart : [];

}

catch (error) {

    cart = [];

}

let selectedProduct = null;

let selectedColor = "";

let toastTimer = null;


function saveCart() {

    localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart)
    );

}


/* 4. FORMAT PRICE */

function formatPrice(amount) {

    return new Intl.NumberFormat("en-IN").format(amount);

}


/* 5. DISPLAY PRODUCTS */

function renderProducts(list) {

    productGrid.innerHTML = "";

    resultsCount.textContent =
        `${list.length} product${list.length === 1 ? "" : "s"} found`;

    noProductsMessage.classList.toggle(
        "hidden",
        list.length !== 0
    );

    list.forEach(function(product) {

        const card = document.createElement("article");

        card.className = "product-card";


        // Product image

        const imageButton = document.createElement("button");

        imageButton.className = "product-image-button";

        imageButton.type = "button";

        imageButton.setAttribute(
            "aria-label",
            `View ${product.name}`
        );


        const image = document.createElement("img");

        image.src = product.image ||
            "https://placehold.co/600x800?text=Product+Image";

        image.alt = product.name;

        image.loading = "lazy";


        imageButton.appendChild(image);


        imageButton.addEventListener("click", function() {

            openProductDetails(product.id);

        });


        // Product category

        const type = document.createElement("p");

        type.className = "product-category";

        type.textContent = product.type;


        // Product name

        const name = document.createElement("h3");

        name.textContent = product.name;


        // Product price

        const price = document.createElement("p");

        price.className = "price";

        price.textContent = `₹${formatPrice(product.price)}`;


        // View product button

        const viewButton = document.createElement("button");

        viewButton.className = "view-button";

        viewButton.type = "button";

        viewButton.textContent = "VIEW PRODUCT";


        viewButton.addEventListener("click", function() {

            openProductDetails(product.id);

        });


        card.append(
            imageButton,
            type,
            name,
            price,
            viewButton
        );


        productGrid.appendChild(card);

    });

}


/* 6. SEARCH AND FILTER PRODUCTS */

function filterProducts() {

    const searchTerm =
        searchInput.value.trim().toLowerCase();

    const selectedCategory = categoryFilter.value;

    const selectedPrice = priceFilter.value;


    const filteredProducts = products.filter(function(product) {

        // Search filter

        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm) ||

            product.type.toLowerCase().includes(searchTerm) ||

            product.category.toLowerCase().includes(searchTerm);


        // Category filter

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;


        // Price filter

        let matchesPrice = true;


        if (selectedPrice === "under1000") {

            matchesPrice = product.price < 1000;

        }

        else if (selectedPrice === "1000to2000") {

            matchesPrice =
                product.price >= 1000 &&
                product.price <= 2000;

        }

        else if (selectedPrice === "above2000") {

            matchesPrice = product.price > 2000;

        }


        return matchesSearch &&
            matchesCategory &&
            matchesPrice;

    });


    renderProducts(filteredProducts);

}


// Search input

searchInput.addEventListener("input", filterProducts);


// Category dropdown

categoryFilter.addEventListener("change", filterProducts);


// Price dropdown

priceFilter.addEventListener("change", filterProducts);


// Clear filters

clearFiltersButton.addEventListener("click", function() {

    searchInput.value = "";

    categoryFilter.value = "All";

    priceFilter.value = "all";

    filterProducts();

});


/* 7. CATEGORY CARDS */

document.querySelectorAll("[data-category-link]").forEach(function(button) {

    button.addEventListener("click", function() {

        categoryFilter.value = button.dataset.categoryLink;

        filterProducts();

        document.querySelector("#new-arrivals").scrollIntoView({

            behavior: "smooth"

        });

    });

});


/* 8. PRODUCT DETAILS */

function openProductDetails(productId) {

    selectedProduct = products.find(function(product) {

        return product.id === productId;

    });


    if (!selectedProduct) return;


    selectedColor = "";


    // Display product information

    detailImage.src = selectedProduct.image ||
        "https://placehold.co/600x800?text=Product+Image";

    detailImage.alt = selectedProduct.name;

    detailCategory.textContent = selectedProduct.type;

    detailName.textContent = selectedProduct.name;

    detailPrice.textContent =
        `₹${formatPrice(selectedProduct.price)}`;

    detailDescription.textContent =
        selectedProduct.description;


    // Load sizes from database

    sizeSelect.innerHTML =
        '<option value="">Select Size</option>';


    selectedProduct.sizes.forEach(function(size) {

        const option = document.createElement("option");

        option.value = size;

        option.textContent = size;

        sizeSelect.appendChild(option);

    });


    // Clear previous error

    detailError.textContent = "";


    // Clear previous colours

    colorOptions.innerHTML = "";


    // Create colour buttons from database

    selectedProduct.colors.forEach(function(color) {

        const swatch = document.createElement("button");

        swatch.type = "button";

        swatch.className = "color-swatch";

        swatch.style.backgroundColor = color.value;

        swatch.title = color.name;

        swatch.setAttribute("aria-label", color.name);

        swatch.setAttribute("aria-pressed", "false");


        swatch.addEventListener("click", function() {

            selectedColor = color.name;


            // Remove previous selection

            colorOptions.querySelectorAll(".color-swatch").forEach(function(item) {

                item.classList.remove("selected");

                item.setAttribute("aria-pressed", "false");

            });


            // Select current colour

            swatch.classList.add("selected");

            swatch.setAttribute("aria-pressed", "true");

        });


        colorOptions.appendChild(swatch);

    });


    showOverlay(productOverlay);

}


/* Close product details */

function closeProductDetails() {

    hideOverlay(productOverlay);

    selectedProduct = null;

}


closeProductButton.addEventListener("click", closeProductDetails);


productOverlay.addEventListener("click", function(event) {

    if (event.target === productOverlay) {

        closeProductDetails();

    }

});


/* 9. ADD PRODUCT TO BAG */

detailAddButton.addEventListener("click", function() {

    if (!selectedProduct) return;


    const selectedSize = sizeSelect.value;


    // Check size and colour

    if (!selectedSize || !selectedColor) {

        detailError.textContent =
            "Please choose both a size and a colour.";

        return;

    }


    // Check whether same product, size and colour exist

    const existingItem = cart.find(function(item) {

        return item.id === selectedProduct.id &&

            item.size === selectedSize &&

            item.color === selectedColor;

    });


    if (existingItem) {

        existingItem.quantity++;

    }

    else {

        cart.push({

            id: selectedProduct.id,

            name: selectedProduct.name,

            image: selectedProduct.image,

            price: selectedProduct.price,

            size: selectedSize,

            color: selectedColor,

            quantity: 1

        });

    }


    // Save product name before closing popup

    const addedProductName = selectedProduct.name;


    saveCart();

    updateBag();

    closeProductDetails();

    showToast(`${addedProductName} added to your bag.`);

});


/* 10. UPDATE SHOPPING BAG */

function updateBag() {


    // Calculate total quantity

    const totalItems = cart.reduce(function(total, item) {

        return total + item.quantity;

    }, 0);


    // Calculate total price

    const totalPrice = cart.reduce(function(total, item) {

        return total + item.price * item.quantity;

    }, 0);


    // Update bag count

    bagCountDisplay.textContent = totalItems;


    // Update total

    bagTotalDisplay.textContent = formatPrice(totalPrice);


    // Clear previous display

    bagItemsContainer.innerHTML = "";


    // Empty bag message

    if (cart.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";

        empty.textContent = "Your bag is currently empty.";

        bagItemsContainer.appendChild(empty);

        saveCart();

        return;

    }


    // Display every product

    cart.forEach(function(item, index) {

        const row = document.createElement("article");

        row.className = "bag-item";


        // Product image

        const image = document.createElement("img");

        image.src = item.image ||
            "https://placehold.co/600x800?text=Product+Image";

        image.alt = item.name;


        // Product details container

        const details = document.createElement("div");


        // Product name

        const name = document.createElement("p");

        name.className = "bag-item-name";

        name.textContent = item.name;


        // Size and colour

        const meta = document.createElement("p");

        meta.className = "bag-item-meta";

        meta.textContent =
            `Size: ${item.size} · Colour: ${item.color}`;


        // Product price

        const price = document.createElement("p");

        price.className = "bag-item-price";

        price.textContent =
            `₹${formatPrice(item.price * item.quantity)}`;


        // Quantity controls

        const actions = document.createElement("div");

        actions.className = "bag-item-actions";


        // Decrease button

        const decrease = document.createElement("button");

        decrease.className = "quantity-button";

        decrease.type = "button";

        decrease.textContent = "−";

        decrease.dataset.action = "decrease";

        decrease.dataset.index = index;


        // Quantity number

        const quantity = document.createElement("span");

        quantity.className = "quantity-number";

        quantity.textContent = item.quantity;


        // Increase button

        const increase = document.createElement("button");

        increase.className = "quantity-button";

        increase.type = "button";

        increase.textContent = "+";

        increase.dataset.action = "increase";

        increase.dataset.index = index;


        // Remove button

        const remove = document.createElement("button");

        remove.className = "remove-button";

        remove.type = "button";

        remove.textContent = "REMOVE";

        remove.dataset.action = "remove";

        remove.dataset.index = index;


        actions.append(

            decrease,

            quantity,

            increase,

            remove

        );


        details.append(

            name,

            meta,

            price,

            actions

        );


        row.append(image, details);

        bagItemsContainer.appendChild(row);

    });


    saveCart();

}


/* 11. QUANTITY AND REMOVE BUTTONS */

bagItemsContainer.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;


    const index = Number(button.dataset.index);

    const action = button.dataset.action;

    const item = cart[index];


    if (!item) return;


    // Increase quantity

    if (action === "increase") {

        item.quantity++;

    }


    // Decrease quantity

    else if (action === "decrease") {

        item.quantity--;


        if (item.quantity <= 0) {

            cart.splice(index, 1);

        }

    }


    // Remove product

    else if (action === "remove") {

        cart.splice(index, 1);

    }


    updateBag();

});


/* 12. OPEN AND CLOSE SHOPPING BAG */

function showOverlay(overlay) {

    overlay.classList.add("open");

    overlay.setAttribute("aria-hidden", "false");

    document.body.classList.add("no-scroll");

}


function hideOverlay(overlay) {

    overlay.classList.remove("open");

    overlay.setAttribute("aria-hidden", "true");


    if (!document.querySelector(".overlay.open")) {

        document.body.classList.remove("no-scroll");

    }

}


// Open bag

openBagButton.addEventListener("click", function() {

    showOverlay(bagOverlay);

});


// Close bag

closeBagButton.addEventListener("click", function() {

    hideOverlay(bagOverlay);

});


// Close when clicking outside

bagOverlay.addEventListener("click", function(event) {

    if (event.target === bagOverlay) {

        hideOverlay(bagOverlay);

    }

});


/* 13. ESCAPE KEY */

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        if (productOverlay.classList.contains("open")) {

            closeProductDetails();

        }

        if (bagOverlay.classList.contains("open")) {

            hideOverlay(bagOverlay);

        }

    }

});


/* 14. CHECKOUT PLACEHOLDER */

document.querySelector("#checkout-button").addEventListener("click", function() {

    if (cart.length === 0) {

        showToast("Your bag is empty.");

        return;

    }

    window.location.href = "checkout.html";

});


/* 15. NEWSLETTER */

document.querySelector("#newsletter-form").addEventListener("submit", function(event) {

    event.preventDefault();

    document.querySelector("#newsletter-message").textContent =
        "Thanks for joining cool folks!";

    event.target.reset();

});


/* 16. NOTIFICATION MESSAGE */

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function() {

        toast.classList.remove("show");

    }, 2200);

}


/* 17. INITIALIZE WEBSITE */

loadProducts();

updateBag();
