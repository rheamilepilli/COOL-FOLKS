
// ==========================================
// COOL FOLKS - DIGITAL WARDROBE
// ==========================================


// 1. GET HTML ELEMENTS

const uploadInput = document.getElementById("clothing-upload");
const wardrobeGrid = document.getElementById("wardrobe-grid");
const wardrobeSearch = document.getElementById("wardrobe-search");
const categoryFilter = document.getElementById("category-filter");
const wardrobeCount = document.getElementById("wardrobe-count");

const stylistForm = document.getElementById("stylist-form");
const stylistMessage = document.getElementById("stylist-message");


// 2. LOAD SAVED WARDROBE

const STORAGE_KEY = "coolFolksWardrobe";

let wardrobe = [];

try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    wardrobe = Array.isArray(saved) ? saved.map((item, index) => ({
        id: item.id || Date.now() + index,
        name: item.name || "My clothing item",
        image: item.image,
        category: item.category || identifyCategory(item.name || ""),
        color: item.color || "Not specified",
        pattern: item.pattern || "Not specified",
        style: item.style || "Not specified"
    })) : [];

} catch (error) {
    console.error("Could not load wardrobe:", error);
}


// 3. SAVE WARDROBE

function saveWardrobe() {

    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(wardrobe)
        );

        return true;

    } catch (error) {
        alert(
            "Browser storage is full. Please remove some images and try again."
        );

        return false;
    }
}


// 4. CLOTHING CATEGORIES

const categories = {
    top: "Tops",
    bottom: "Bottoms",
    onepiece: "Dresses & One-piece",
    footwear: "Footwear",
    accessory: "Accessories",
    other: "Other"
};


// Identify category from filename

function identifyCategory(name) {

    const text = name.toLowerCase();

    if (/shirt|tshirt|t-shirt|top|hoodie|sweater|jacket|blouse/.test(text)) {
        return "top";
    }

    if (/jeans|trouser|pants|shorts|skirt|cargo/.test(text)) {
        return "bottom";
    }

    if (/shoe|sneaker|boot|sandal|heel|slipper/.test(text)) {
        return "footwear";
    }

    if (/bag|watch|cap|hat|belt|sunglasses|necklace|earring/.test(text)) {
        return "accessory";
    }

    if (/dress|jumpsuit|romper/.test(text)) {
        return "onepiece";
    }

    return "other";
}


// 5. RENDER WARDROBE

function renderWardrobe() {

    wardrobeGrid.innerHTML = "";

    const searchText = wardrobeSearch.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredItems = wardrobe.filter(item => {

        const matchesSearch =
            item.name.toLowerCase().includes(searchText) ||
            item.color.toLowerCase().includes(searchText) ||
            item.style.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            item.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    wardrobeCount.textContent =
        "SHOWING " + filteredItems.length +
        " OF " + wardrobe.length + " ITEMS";


    if (filteredItems.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";

        empty.textContent = wardrobe.length === 0
            ? "Your wardrobe is empty. Add your first item!"
            : "No matching clothing items found.";

        wardrobeGrid.appendChild(empty);

        return;
    }


    filteredItems.forEach(item => {

        const card = document.createElement("div");

        card.className = "wardrobe-item";


        // Clothing image

        const image = document.createElement("img");

        image.src = item.image;
        image.alt = item.name;


        // Item information

        const details = document.createElement("div");

        details.className = "item-details";


        const name = document.createElement("h3");

        name.textContent = item.name;


        const category = document.createElement("p");

        category.textContent =
            "CATEGORY: " + (categories[item.category] || "Other");


        const color = document.createElement("p");

        color.textContent = "COLOUR: " + item.color;


        const pattern = document.createElement("p");

        pattern.textContent = "PATTERN: " + item.pattern;


        const style = document.createElement("p");

        style.textContent = "STYLE: " + item.style;


        details.append(
            name,
            category,
            color,
            pattern,
            style
        );


        // Buttons

        const actions = document.createElement("div");

        actions.className = "item-actions";


        const editButton = document.createElement("button");

        editButton.textContent = "EDIT";

        editButton.addEventListener("click", () => {
            editItem(item.id);
        });


        const removeButton = document.createElement("button");

        removeButton.textContent = "REMOVE";

        removeButton.addEventListener("click", () => {
            removeItem(item.id);
        });


        actions.append(editButton, removeButton);

        card.append(image, details, actions);

        wardrobeGrid.appendChild(card);

    });

}


// 6. UPLOAD CLOTHING IMAGES

uploadInput.addEventListener("change", async (event) => {

    const files = Array.from(event.target.files);

    for (const file of files) {

        if (!file.type.startsWith("image/")) {
            alert(file.name + " is not an image.");
            continue;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert(file.name + " is larger than 2 MB.");
            continue;
        }

        try {

            const imageData = await readImage(file);

            const newItem = {

                id: Date.now() + Math.random(),

                name: file.name.replace(/\.[^/.]+$/, ""),

                image: imageData,

                category: identifyCategory(file.name),

                color: "Not specified",

                pattern: "Not specified",

                style: "Not specified"

            };

            wardrobe.push(newItem);

            if (!saveWardrobe()) {

                wardrobe.pop();

                renderWardrobe();

                break;
            }

            renderWardrobe();

        } catch (error) {

            console.error(error);

            alert("Could not upload " + file.name);

        }

    }

    uploadInput.value = "";

});


// Convert image into Base64

function readImage(file) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = () => reject(reader.error);

        reader.readAsDataURL(file);

    });

}


// 7. EDIT CLOTHING DETAILS

function editItem(id) {

    const item = wardrobe.find(item => item.id === id);

    if (!item) return;


    const name = prompt("Enter clothing name:", item.name);

    if (name === null) return;

    const color = prompt("Enter clothing colour:", item.color);

    if (color === null) return;

    const category = prompt(
        "Enter category:\ntop, bottom, onepiece, footwear, accessory, other",
        item.category
    );

    if (category === null) return;

    const pattern = prompt(
        "Enter pattern (Plain, Striped, Printed, etc.):",
        item.pattern
    );

    if (pattern === null) return;

    const style = prompt(
        "Enter style (Casual, Formal, Streetwear, etc.):",
        item.style
    );

    if (style === null) return;


    const validCategories = Object.keys(categories);

    if (!validCategories.includes(category.trim().toLowerCase())) {

        alert("Please enter a valid category.");

        return;
    }


    const oldItem = { ...item };

    item.name = name.trim() || "My clothing item";
    item.color = color.trim() || "Not specified";
    item.category = category.trim().toLowerCase();
    item.pattern = pattern.trim() || "Not specified";
    item.style = style.trim() || "Not specified";


    if (!saveWardrobe()) {

        Object.assign(item, oldItem);

        return;
    }

    renderWardrobe();

}


// 8. REMOVE CLOTHING ITEMS

function removeItem(id) {

    const confirmed = confirm(
        "Are you sure you want to remove this clothing item?"
    );

    if (!confirmed) return;

    const oldWardrobe = [...wardrobe];

    wardrobe = wardrobe.filter(item => item.id !== id);

    if (!saveWardrobe()) {

        wardrobe = oldWardrobe;

        return;
    }

    renderWardrobe();

}


// 9. SEARCH AND FILTER

wardrobeSearch.addEventListener("input", renderWardrobe);

categoryFilter.addEventListener("change", renderWardrobe);


// 10. BASIC OUTFIT GENERATOR

function generateOutfits(promptText, occasion) {

    const items = wardrobe;

    const tops = items.filter(item => item.category === "top");

    const bottoms = items.filter(item => item.category === "bottom");

    const footwear = items.filter(item => item.category === "footwear");

    const accessories = items.filter(item => item.category === "accessory");

    const dresses = items.filter(item => item.category === "onepiece");


    const request = promptText.toLowerCase();

    const results = [];


    // Match requested clothing by name, colour or style

    function matchesRequest(item) {

        const words = request.split(/\s+/).filter(word => word.length > 2);

        return words.some(word =>

            item.name.toLowerCase().includes(word) ||
            item.color.toLowerCase().includes(word) ||
            item.style.toLowerCase().includes(word)

        );

    }


    // Create combinations using tops and bottoms

    if (tops.length > 0 && bottoms.length > 0) {

        const combinations = [];

        tops.forEach(top => {

            bottoms.forEach(bottom => {

                combinations.push([top, bottom]);

            });

        });


        combinations.sort((a, b) => {

            const scoreA = a.filter(matchesRequest).length;

            const scoreB = b.filter(matchesRequest).length;

            return scoreB - scoreA;

        });


        combinations.slice(0, 3).forEach((combo, index) => {

            const outfitItems = [...combo];

            if (footwear.length) {
                outfitItems.push(footwear[index % footwear.length]);
            }

            if (accessories.length) {
                outfitItems.push(accessories[index % accessories.length]);
            }

            results.push({

                title: "OUTFIT " + (index + 1),

                items: outfitItems

            });

        });

    }


    // Create dress-based outfits

    dresses.slice(0, 3).forEach((dress, index) => {

        const outfitItems = [dress];

        if (footwear.length) {
            outfitItems.push(footwear[index % footwear.length]);
        }

        if (accessories.length) {
            outfitItems.push(accessories[index % accessories.length]);
        }

        results.push({

            title: "DRESS LOOK " + (index + 1),

            items: outfitItems

        });

    });


    return results.slice(0, 3);

}


// 11. DISPLAY OUTFIT SUGGESTIONS

function displayOutfits(results, promptText, occasion) {

    stylistMessage.innerHTML = "";


    const heading = document.createElement("h3");

    heading.textContent = "YOUR STYLE SUGGESTIONS";


    const description = document.createElement("p");

    description.textContent =
        "Request: " + promptText + " | Occasion: " + occasion;


    stylistMessage.append(heading, description);


    if (results.length === 0) {

        stylistMessage.textContent =
            "Upload at least one top and one bottom, or a dress, to create a complete outfit.";

        return;
    }


    results.forEach(outfit => {

        const card = document.createElement("div");

        card.className = "outfit-suggestion";


        const title = document.createElement("h3");

        title.textContent = outfit.title;


        const list = document.createElement("ul");


        outfit.items.forEach(item => {

            const listItem = document.createElement("li");

            listItem.textContent =
                item.name + " (" + (categories[item.category] || "Other") + ")";

            list.appendChild(listItem);

        });


        const note = document.createElement("p");

        note.textContent =
            "A wardrobe combination to try for your " +
            occasion.toLowerCase() + " look.";


        card.append(title, list, note);

        stylistMessage.appendChild(card);

    });


    const disclaimer = document.createElement("p");

    disclaimer.textContent =
        "These are basic rule-based combinations using your existing wardrobe. AI fashion analysis will be integrated in a later version.";

    stylistMessage.appendChild(disclaimer);

}


// 12. HANDLE STYLING FORM

stylistForm.addEventListener("submit", (event) => {

    event.preventDefault();


    const promptText = document
        .getElementById("style-prompt")
        .value.trim();


    const occasion = document
        .getElementById("occasion")
        .value;


    if (wardrobe.length === 0) {

        stylistMessage.textContent =
            "Please upload clothes to your wardrobe first.";

        return;
    }


    if (!promptText) {

        stylistMessage.textContent =
            "Please describe the outfit you want.";

        return;
    }


    const suggestions = generateOutfits(promptText, occasion);

    displayOutfits(suggestions, promptText, occasion);

});


// 13. INITIALISE WARDROBE

renderWardrobe();

