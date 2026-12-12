
// =====================================
// COOL FOLKS - EDIT PAGE
// ARTICLE CATEGORY FILTERS
// =====================================

const filterButtons = document.querySelectorAll(".filter");

const storyCards = document.querySelectorAll(".story-card");

const emptyState = document.getElementById("emptyState");


// Add click event to every filter button

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const category = button.dataset.filter;

        let visibleCount = 0;


        // Remove active class from all buttons

        filterButtons.forEach(function(item) {

            item.classList.remove("active");

        });


        // Activate clicked button

        button.classList.add("active");


        // Show or hide articles

        storyCards.forEach(function(card) {

            const shouldShow =
                category === "all" ||
                card.dataset.category === category;

            card.hidden = !shouldShow;

            if (shouldShow) {

                visibleCount++;

            }

        });


        // Show message if no stories exist

        emptyState.hidden = visibleCount !== 0;

    });

});
