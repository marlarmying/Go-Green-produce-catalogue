
document.addEventListener("DOMContentLoaded", () => {

  // =========================
  // SITE SETTINGS
  // =========================

  const SITE_SETTINGS = {
    apiUrl: "https://script.google.com/macros/s/AKfycbxhKnvCYr-pN35nHuFVnhh8OgN3v0zf3StE5hbANItEszq5dHlVRHOgfzFTHlr2FbXFaQ/exec",

    slideInterval: 5000,

    // Highlight Products: Maximum 6 SKUs
    // Leave empty to show the first 6 products

    highlightSKUs: [],

    facebookUrl: "",
    tiktokUrl: "",
    phoneNumber: ""
  };


  // =========================
  // ELEMENTS
  // =========================

  const searchInput = document.getElementById("search");
  const clearSearch = document.getElementById("clearSearch");

  const categoryStrip = document.getElementById("categoryStrip");

  const productsContainer = document.getElementById("products");
  const productCount = document.getElementById("productCount");

  const modal = document.getElementById("productModal");
  const closeModal = document.getElementById("closeModal");

  const modalImage = document.getElementById("modalImage");
  const modalName = document.getElementById("modalName");
  const modalCode = document.getElementById("modalCode");
  const modalCategory = document.getElementById("modalCategory");
  const modalPrice = document.getElementById("modalPrice");

  const highlightSection = document.getElementById("highlightSection");
  const highlightProducts = document.getElementById("highlightProducts");


  // =========================
  // STATE
  // =========================

  let allProducts = [];

  let selectedCategory = "all";

  let currentSlide = 0;
  let slideTimer = null;


  // =========================
  // PRODUCT HELPERS
  // =========================

  function getSKU(product) {
    return String(
      product.ski ??
      product.sku ??
      product.SKU ??
      ""
    ).trim();
  }


  function getName(product) {
    return String(
      product.name ??
      product.productName ??
      product.ProductName ??
      "Unnamed Product"
    );
  }


  function getImage(product) {
    return String(
      product.image ??
      product.imageUrl ??
      product.photo ??
      product.Image ??
      ""
    ).trim();
  }


  // =========================
  // CATEGORY BY SKU PREFIX
  // =========================

  function getCategory(product) {

    const sku = getSKU(product);

    if (sku.startsWith("100004")) {
      return "Fresh Vegetable";
    }

    if (sku.startsWith("100005")) {
      return "Grocery";
    }

    if (sku.startsWith("100001")) {
      return "Drinks";
    }

    if (sku.startsWith("100006")) {
      return "Other";
    }

    return "Uncategorized";
  }


  // =========================
  // PRICE FORMAT
  // =========================

  function formatPrice(price) {

    const amount = Number(
      String(price ?? "0").replace(/,/g, "")
    );

    return (
      (Number.isFinite(amount) ? amount : 0)
        .toLocaleString("en-US") + " Ks"
    );
  }


  // =========================
  // PRODUCT IMAGE
  // =========================

  function setProductImage(img, product) {

    const imageUrl = getImage(product);

    img.src = imageUrl ||
      "https://placehold.co/600x420?text=Go+Green";

    img.alt = getName(product);
    img.loading = "lazy";

    img.onerror = () => {

      img.onerror = null;

      img.src =
        "https://placehold.co/600x420?text=Image+Unavailable";
    };
  }


  // =========================
  // CATEGORY ICON FILTER
  // =========================

  function initCategoryFilter() {

    if (!categoryStrip) return;

    const categoryButtons = Array.from(
      categoryStrip.querySelectorAll(".category-chip")
    );

    categoryButtons.forEach(button => {

      button.addEventListener("click", () => {

        const category = button.dataset.category || "all";

        // Update selected category
        selectedCategory = category;

        // Update active button
        categoryButtons.forEach(item => {

          const isActive = item === button;

          item.classList.toggle("active", isActive);

          item.setAttribute(
            "aria-pressed",
            isActive ? "true" : "false"
          );
        });

        // Refresh product list
        filterProducts();

        // Scroll to catalogue
        document.getElementById("catalogue")?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      });

    });

  }


  // =========================
  // PROMOTION SLIDER
  // =========================

  function initSlider() {

    const track = document.getElementById("sliderTrack");

    const dotsContainer =
      document.getElementById("sliderDots");

    const slider =
      document.getElementById("promotionSlider");

    const slides = track
      ? Array.from(track.querySelectorAll(".slide"))
      : [];

    const dots = dotsContainer
      ? Array.from(
          dotsContainer.querySelectorAll(".slider-dot")
        )
      : [];

    if (!track || slides.length === 0) return;


    // Show selected slide

    function showSlide(index) {

      currentSlide =
        (index + slides.length) % slides.length;

      track.style.transform =
        `translateX(-${currentSlide * 100}%)`;

      dots.forEach((dot, i) => {

        const active = i === currentSlide;

        dot.classList.toggle("active", active);

        dot.setAttribute(
          "aria-current",
          active ? "true" : "false"
        );

      });

    }


    // Stop auto slide

    function stopTimer() {

      if (slideTimer) {

        clearInterval(slideTimer);

        slideTimer = null;
      }
    }


    // Restart auto slide

    function restartTimer() {

      stopTimer();

      if (slides.length < 2) return;

      slideTimer = setInterval(() => {

        showSlide(currentSlide + 1);

      }, SITE_SETTINGS.slideInterval);

    }


    // Previous button

    document
      .getElementById("prevSlide")
      ?.addEventListener("click", () => {

        showSlide(currentSlide - 1);

        restartTimer();

      });


    // Next button

    document
      .getElementById("nextSlide")
      ?.addEventListener("click", () => {

        showSlide(currentSlide + 1);

        restartTimer();

      });


    // Slider dots

    dots.forEach(dot => {

      dot.addEventListener("click", () => {

        showSlide(Number(dot.dataset.slide || 0));

        restartTimer();

      });

    });


    // Pause when mouse enters

    slider?.addEventListener("mouseenter", stopTimer);

    slider?.addEventListener("mouseleave", restartTimer);


    // Mobile swipe

    let touchStartX = 0;
    let touchEndX = 0;

    slider?.addEventListener("touchstart", event => {

      touchStartX = event.changedTouches[0].screenX;

      stopTimer();

    }, { passive: true });


    slider?.addEventListener("touchend", event => {

      touchEndX = event.changedTouches[0].screenX;

      const difference = touchStartX - touchEndX;

      const swipeThreshold = 50;

      if (Math.abs(difference) > swipeThreshold) {

        if (difference > 0) {

          // Swipe left: Next slide
          showSlide(currentSlide + 1);

        } else {

          // Swipe right: Previous slide
          showSlide(currentSlide - 1);

        }

      }

      restartTimer();

    }, { passive: true });


    // Start slider

    showSlide(0);

    restartTimer();

  }


  // =========================
  // CONTACT LINKS
  // =========================

  function initContactLinks() {

    const facebook =
      document.getElementById("facebookLink");

    const tiktok =
      document.getElementById("tiktokLink");

    const phone =
      document.getElementById("phoneLink");


    if (SITE_SETTINGS.facebookUrl && facebook) {

      facebook.href = SITE_SETTINGS.facebookUrl;

    } else if (facebook) {

      facebook.hidden = true;

    }


    if (SITE_SETTINGS.tiktokUrl && tiktok) {

      tiktok.href = SITE_SETTINGS.tiktokUrl;

    } else if (tiktok) {

      tiktok.hidden = true;

    }


    const phoneDigits =
      SITE_SETTINGS.phoneNumber.replace(/[^\d+]/g, "");


    if (phoneDigits && phone) {

      phone.href = `tel:${phoneDigits}`;

    } else if (phone) {

      phone.hidden = true;

    }

  }


  // =========================
  // LOAD PRODUCTS
  // =========================

  async function loadProducts() {

    try {

      const response = await fetch(
        SITE_SETTINGS.apiUrl,
        { cache: "no-store" }
      );


      if (!response.ok) {

        throw new Error(
          `API request failed: ${response.status}`
        );

      }


      const data = await response.json();


      if (!Array.isArray(data)) {

        throw new Error("Invalid product data format");

      }


      allProducts = data;


      // Render products

      renderHighlights();

      filterProducts();


    } catch (error) {

      console.error("Product Loading Error:", error);


      if (productsContainer) {

        productsContainer.innerHTML = `
          <p class="error-message">
            Unable to load products. Please refresh the page.
          </p>
        `;

      }


      if (productCount) {

        productCount.textContent = "Products unavailable";

      }

    }

  }


  // =========================
  // FILTER PRODUCTS
  // =========================

  function filterProducts() {

    if (!productsContainer) return;


    const keyword = String(
      searchInput?.value || ""
    ).toLowerCase().trim();


    const filteredProducts = allProducts.filter(product => {

      const name = getName(product).toLowerCase();

      const sku = getSKU(product).toLowerCase();

      const category = getCategory(product).toLowerCase();


      // Search condition

      const matchesSearch =
        name.includes(keyword) ||
        sku.includes(keyword) ||
        category.includes(keyword);


      // Category condition

      const matchesCategory =
        selectedCategory === "all" ||
        getCategory(product) === selectedCategory;


      return matchesSearch && matchesCategory;

    });


    displayProducts(filteredProducts);


    // Clear search button

    if (clearSearch) {

      clearSearch.hidden = !keyword;

    }

  }


  // =========================
  // PRODUCT CARD
  // =========================

  function createProductCard(product) {

    const card = document.createElement("article");

    card.className = "product";

    card.tabIndex = 0;

    card.setAttribute("role", "button");

    card.setAttribute(
      "aria-label",
      "View " + getName(product)
    );


    const image = document.createElement("img");

    setProductImage(image, product);


    const info = document.createElement("div");

    info.className = "info";


    const name = document.createElement("h3");

    name.textContent = getName(product);


    const code = document.createElement("div");

    code.className = "code";

    code.textContent =
      "SKU: " + (getSKU(product) || "-");


    const price = document.createElement("div");

    price.className = "price";

    price.textContent = formatPrice(
      product.price ?? product.Price
    );


    info.append(name, code, price);

    card.append(image, info);


    // Open product details

    card.addEventListener("click", () => {

      openProductDetail(product);

    });


    // Keyboard support

    card.addEventListener("keydown", event => {

      if (
        event.key === "Enter" ||
        event.key === " "
      ) {

        event.preventDefault();

        openProductDetail(product);

      }

    });


    return card;

  }


  // =========================
  // DISPLAY PRODUCTS
  // =========================

  function displayProducts(products) {

    productsContainer.innerHTML = "";


    if (productCount) {

      productCount.textContent =
        products.length +
        (products.length === 1
          ? " Product"
          : " Products");

    }


    if (products.length === 0) {

      const message = document.createElement("p");

      message.className = "no-products";

      message.textContent = "No Products Found";

      productsContainer.appendChild(message);

      return;

    }


    products.forEach(product => {

      productsContainer.appendChild(
        createProductCard(product)
      );

    });

  }


  // =========================
  // HIGHLIGHT PRODUCTS
  // =========================

  function renderHighlights() {

    if (!highlightSection || !highlightProducts) {
      return;
    }


    const selectedSKUs =
      SITE_SETTINGS.highlightSKUs
        .map(sku => String(sku).trim())
        .filter(Boolean)
        .slice(0, 6);


    let selectedProducts;


    if (selectedSKUs.length > 0) {

      selectedProducts = selectedSKUs
        .map(sku =>
          allProducts.find(
            product => getSKU(product) === sku
          )
        )
        .filter(Boolean);

    } else {

      selectedProducts = allProducts.slice(0, 6);

    }


    if (selectedProducts.length === 0) {

      highlightSection.hidden = true;

      return;

    }


    highlightSection.hidden = false;

    highlightProducts.innerHTML = "";


    selectedProducts.forEach(product => {

      highlightProducts.appendChild(
        createProductCard(product)
      );

    });

  }


  // =========================
  // PRODUCT DETAIL MODAL
  // =========================

  function openProductDetail(product) {

    if (!modal) return;


    if (modalImage) {

      setProductImage(modalImage, product);

    }


    if (modalName) {

      modalName.textContent = getName(product);

    }


    if (modalCode) {

      modalCode.textContent =
        "SKU Code: " + (getSKU(product) || "-");

    }


    if (modalCategory) {

      modalCategory.textContent = getCategory(product);

    }


    if (modalPrice) {

      modalPrice.textContent = formatPrice(
        product.price ?? product.Price
      );

    }


    modal.classList.add("active");

    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    closeModal?.focus();

  }


  function hideModal() {

    if (!modal) return;

    modal.classList.remove("active");

    modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

  }


  // Close button

  closeModal?.addEventListener("click", hideModal);


  // Close when clicking outside

  modal?.addEventListener("click", event => {

    if (event.target === modal) {

      hideModal();

    }

  });


  // Close with Escape

  document.addEventListener("keydown", event => {

    if (
      event.key === "Escape" &&
      modal?.classList.contains("active")
    ) {

      hideModal();

    }

  });


  // =========================
  // EVENT LISTENERS
  // =========================

  // Search

  searchInput?.addEventListener("input", filterProducts);


  // Clear search

  clearSearch?.addEventListener("click", () => {

    if (searchInput) {

      searchInput.value = "";

    }

    filterProducts();

    searchInput?.focus();

  });


  // =========================
  // INITIALIZE WEBSITE
  // =========================

  initCategoryFilter();

  initSlider();

  initContactLinks();

  loadProducts();

});
