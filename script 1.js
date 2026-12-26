
document.addEventListener("DOMContentLoaded", () => {

    // =========================
    // SELECT ELEMENTS
    // =========================

    const categoryButtons = document.querySelectorAll(".category-btn");
    const products = document.querySelectorAll(".product-card");

    const priceRange = document.getElementById("price-range");
    const priceValue = document.getElementById("price-value");

    const productsCount = document.getElementById("products-count");
    const emptyMessage = document.getElementById("empty-message");
    const productsGrid = document.getElementById("products-grid");

    const searchInput = document.getElementById("search-input");
    const sortSelect = document.getElementById("sort-select");

    const menuBtn = document.querySelector(".menu-btn");
    const navLinks = document.querySelector(".nav-links");


    // =========================
    // ORIGINAL PRODUCTS
    // =========================

    const originalProducts = Array.from(products);

    let selectedCategory = "all";
    let maxPrice = priceRange ? Number(priceRange.value) : Infinity;
    let searchQuery = "";


    // =========================
    // READ PRODUCT DATA
    // =========================

    products.forEach(product => {

        const image = product.querySelector("img");
        const title = product.querySelector("h3");
        const price = product.querySelector(".product-details strong");
        const category = product.querySelector(".product-category");
        const rating = product.querySelector(".rating span");
        const reviews = product.querySelector(".rating small");

        if (title && product.dataset.name) {
            title.textContent = product.dataset.name;
        }

        if (price && product.dataset.price) {
            price.textContent = `$${product.dataset.price}`;
        }

        if (category && product.dataset.category) {
            category.textContent = product.dataset.category;
        }

        if (rating && product.dataset.rate) {
            rating.textContent = product.dataset.rate;
        }

        if (reviews && product.dataset.reviews) {
            reviews.textContent = `(${product.dataset.reviews} reviews)`;
        }

        if (image && product.dataset.image) {
            image.src = product.dataset.image;
            image.alt = product.dataset.name || "Product";
        }

    });


    // =========================
    // SEARCH NORMALIZATION
    // =========================

    function normalizeText(text) {
        return String(text || "")
            .toLowerCase()
            .replace(/\s+/g, " ")
            .trim();
    }


    // =========================
    // MAIN FILTER FUNCTION
    // =========================

    function filterProducts() {

        if (!productsGrid || !productsCount || !emptyMessage) {
            console.error("Shop elements are missing from HTML.");
            return;
        }

        let filteredProducts = originalProducts.filter(product => {

            const category = normalizeText(product.dataset.category);
            const price = Number(product.dataset.price) || 0;

            // Search through all product information
            const searchableText = normalizeText([
                product.dataset.name,
                product.dataset.category,
                product.dataset.brand,
                product.dataset.description,
                product.dataset.price,
                product.textContent
            ].join(" "));

            // Category Filter
            const matchesCategory =
                selectedCategory === "all" ||
                category === normalizeText(selectedCategory);

            // Price Filter
            const matchesPrice = price <= maxPrice;

            // Search Filter
            const matchesSearch = searchQuery
                .split(" ")
                .filter(word => word.length > 0)
                .every(word => searchableText.includes(word));

            return matchesCategory && matchesPrice && matchesSearch;

        });


        // =========================
        // SORT PRODUCTS
        // =========================

        const sortValue = sortSelect ? sortSelect.value : "default";

        if (sortValue === "low-high") {

            filteredProducts.sort((a, b) =>
                Number(a.dataset.price) - Number(b.dataset.price)
            );

        }

        else if (sortValue === "high-low") {

            filteredProducts.sort((a, b) =>
                Number(b.dataset.price) - Number(a.dataset.price)
            );

        }

        else if (sortValue === "name") {

            filteredProducts.sort((a, b) =>
                normalizeText(a.dataset.name).localeCompare(
                    normalizeText(b.dataset.name)
                )
            );

        }


        // =========================
        // DISPLAY PRODUCTS
        // =========================

        originalProducts.forEach(product => {
            product.style.display = "none";
        });

        filteredProducts.forEach(product => {

            product.style.display = "";
            productsGrid.appendChild(product);

        });


        // =========================
        // UPDATE PRODUCTS COUNT
        // =========================

        productsCount.textContent = filteredProducts.length;


        // =========================
        // EMPTY MESSAGE
        // =========================

        if (filteredProducts.length === 0) {

            emptyMessage.style.display = "block";
            productsGrid.style.display = "none";

        } else {

            emptyMessage.style.display = "none";
            productsGrid.style.display = "grid";

        }

    }


    // =========================
    // CATEGORY FILTER
    // =========================

    categoryButtons.forEach(button => {

        button.addEventListener("click", () => {

            categoryButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            selectedCategory = button.dataset.category || "all";

            filterProducts();

        });

    });


    // =========================
    // PRICE FILTER
    // =========================

    if (priceRange) {

        priceRange.addEventListener("input", () => {

            maxPrice = Number(priceRange.value);

            if (priceValue) {
                priceValue.textContent = `$${maxPrice}`;
            }

            filterProducts();

        });

    }


    // =========================
    // SEARCH FILTER
    // =========================

    if (searchInput) {

        searchInput.addEventListener("input", () => {

            searchQuery = normalizeText(searchInput.value);

            filterProducts();

        });

    }


    // =========================
    // SORT FILTER
    // =========================

    if (sortSelect) {

        sortSelect.addEventListener("change", () => {
            filterProducts();
        });

    }


    // =========================
    // MOBILE HAMBURGER MENU
    // =========================

    if (menuBtn && navLinks) {

        menuBtn.addEventListener("click", event => {

            event.stopPropagation();

            navLinks.classList.toggle("show");

            const isOpen = navLinks.classList.contains("show");

            menuBtn.setAttribute("aria-expanded", isOpen);

            menuBtn.innerHTML = isOpen
                ? '<i class="fas fa-times"></i>'
                : '<i class="fas fa-bars"></i>';

        });


        // Close after clicking a link
        navLinks.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {

                navLinks.classList.remove("show");

                menuBtn.setAttribute("aria-expanded", "false");

                menuBtn.innerHTML = '<i class="fas fa-bars"></i>';

            });

        });


        // Close when clicking outside
        document.addEventListener("click", event => {

            if (
                !navLinks.contains(event.target) &&
                !menuBtn.contains(event.target)
            ) {

                navLinks.classList.remove("show");

                menuBtn.setAttribute("aria-expanded", "false");

                menuBtn.innerHTML = '<i class="fas fa-bars"></i>';

            }

        });


        // Close on desktop
        window.addEventListener("resize", () => {

            if (window.innerWidth > 650) {

                navLinks.classList.remove("show");

                menuBtn.setAttribute("aria-expanded", "false");

                menuBtn.innerHTML = '<i class="fas fa-bars"></i>';

            }

        });

    }


    // =========================
    // INITIAL DISPLAY
    // =========================

    filterProducts();

});
