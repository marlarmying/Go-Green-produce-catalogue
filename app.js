
document.addEventListener("DOMContentLoaded", () => {
  // =========================
  // SITE SETTINGS
  // =========================
  const SITE_SETTINGS = {
    apiUrl: "https://script.google.com/macros/s/AKfycbxhKnvCYr-pN35nHuFVnhh8OgN3v0zf3StE5hbANItEszq5dHlVRHOgfzFTHlr2FbXFaQ/exec",
    slideInterval: 5000,

    // Highlight Products အတွက် SKU ၆ ခု ဖြည့်နိုင်သည်
    // မဖြည့်ထားလျှင် ပထမဆုံး Product ၆ ခုကို ပြမည်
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
  const categoryFilter = document.getElementById("categoryFilter");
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

  let allProducts = [];
  let currentSlide = 0;
  let slideTimer = null;

  // =========================
  // HELPERS
  // =========================

  // Current Product Data uses "ski" as the SKU field
  const getSKU = product =>
    String(
      product.ski ??
      product.sku ??
      product.SKU ??
      ""
    ).trim();

  const getName = product =>
    String(
      product.name ??
      product.productName ??
      product.ProductName ??
      "Unnamed Product"
    );

  const getImage = product =>
    String(
      product.image ??
      product.imageUrl ??
      product.photo ??
      product.Image ??
      ""
    ).trim();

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

  function formatPrice(price) {
    const amount = Number(
      String(price ?? "0").replace(/,/g, "")
    );

    return (
      (Number.isFinite(amount) ? amount : 0)
        .toLocaleString("en-US") + " Ks"
    );
  }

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
  // PROMOTION SLIDER
  // =========================
  function initSlider() {
    const track = document.getElementById("sliderTrack");
    const dotsContainer = document.getElementById("sliderDots");

    const slides = track
      ? Array.from(track.querySelectorAll(".slide"))
      : [];

    const dots = dotsContainer
      ? Array.from(
          dotsContainer.querySelectorAll(".slider-dot")
        )
      : [];

    if (!track || slides.length < 2) return;

    function showSlide(index) {
      currentSlide = (index + slides.length) % slides.length;

      track.style.transform =
        `translateX(-${currentSlide * 100}%)`;

      dots.forEach((dot, i) => {
        dot.classList.toggle(
          "active",
          i === currentSlide
        );

        dot.setAttribute(
          "aria-current",
          i === currentSlide ? "true" : "false"
        );
      });
    }

    function restartTimer() {
      if (slideTimer) clearInterval(slideTimer);

      slideTimer = setInterval(() => {
        showSlide(currentSlide + 1);
      }, SITE_SETTINGS.slideInterval);
    }

    document
      .getElementById("prevSlide")
      ?.addEventListener("click", () => {
        showSlide(currentSlide - 1);
        restartTimer();
      });

    document
      .getElementById("nextSlide")
      ?.addEventListener("click", () => {
        showSlide(currentSlide + 1);
        restartTimer();
      });

    dots.forEach(dot => {
      dot.addEventListener("click", () => {
        showSlide(Number(dot.dataset.slide || 0));
        restartTimer();
      });
    });

    const slider =
      document.getElementById("promotionSlider");

    slider?.addEventListener("mouseenter", () => {
      if (slideTimer) clearInterval(slideTimer);
    });

    slider?.addEventListener("mouseleave", restartTimer);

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

      loadCategories();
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
  // LOAD CATEGORIES
  // =========================
  function loadCategories() {
    if (!categoryFilter) return;

    const categories = [
      "Fresh Vegetable",
      "Grocery",
      "Drinks",
      "Other",
      "Uncategorized"
    ];

    categoryFilter.innerHTML =
      '<option value="all">All Categories</option>';

    categories.forEach(category => {
      const option = document.createElement("option");

      option.value = category;
      option.textContent = category;

      categoryFilter.appendChild(option);
    });
  }

  // =========================
  // FILTER PRODUCTS
  // =========================
  function filterProducts() {
    if (!productsContainer) return;

    const keyword = String(
      searchInput?.value || ""
    ).toLowerCase().trim();

    const selectedCategory =
      categoryFilter?.value || "all";

    const filteredProducts = allProducts.filter(product => {
      const name = getName(product).toLowerCase();
      const sku = getSKU(product).toLowerCase();

      const category =
        getCategory(product).toLowerCase();

      const matchesSearch =
        name.includes(keyword) ||
        sku.includes(keyword) ||
        category.includes(keyword);

      const matchesCategory =
        selectedCategory === "all" ||
        getCategory(product) === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    displayProducts(filteredProducts);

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

    card.addEventListener("click", () => {
      openProductDetail(product);
    });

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

    // If SKUs are selected, show those products
    if (selectedSKUs.length > 0) {
      selectedProducts = selectedSKUs
        .map(sku =>
          allProducts.find(
            product => getSKU(product) === sku
          )
        )
        .filter(Boolean);

    } else {
      // Otherwise show the first 6 products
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

  closeModal?.addEventListener("click", hideModal);

  modal?.addEventListener("click", event => {
    if (event.target === modal) {
      hideModal();
    }
  });

  document.addEventListener("keydown", event => {
    if (
      event.key === "Escape" &&
      modal?.classList.contains("active")
    ) {
      hideModal();
    }
  });

  // =========================
  // EVENT LISTENERS & START
  // =========================
  searchInput?.addEventListener(
    "input",
    filterProducts
  );

  categoryFilter?.addEventListener(
    "change",
    filterProducts
  );

  clearSearch?.addEventListener("click", () => {
    if (searchInput) {
      searchInput.value = "";
    }

    filterProducts();
    searchInput?.focus();
  });

  initSlider();
  initContactLinks();
  loadProducts();
});
