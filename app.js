
document.addEventListener("DOMContentLoaded", function () {

  // =========================
  // ELEMENTS
  // =========================

  const searchInput = document.getElementById("search");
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

  let allProducts = [];

  const API_URL = "https://script.google.com/macros/s/AKfycbw6X-guZHvYSbAZHInyVqaZG47DUYMiEBrTZA-mXke05UI81Qw-C5UOk8lD0RJOyFakUw/exec";

  // =========================
  // FORMAT PRICE
  // =========================

  function formatPrice(price) {
    return Number(price || 0).toLocaleString("en-US") + " Ks";
  }

  // =========================
  // LOAD PRODUCTS
  // =========================


async function loadProducts() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Unable to load Google Sheets API");
    }

    const data = await response.json();
    console.log(
  "Image test:",
  data.find(product => product.ski === "1000040000020")
);

    if (!Array.isArray(data)) {
      throw new Error("Invalid product data format");
    }

    allProducts = data;

    loadCategories();
    filterProducts();

  } catch (error) {
    console.error("Product Loading Error:", error);

    productsContainer.innerHTML = `
      <p class="error-message">
        Unable to load products. Please refresh the page.
      </p>
    `;
  }
}

  // =========================
  // LOAD CATEGORIES
  // =========================

  function loadCategories() {

    const categories = [
      ...new Set(
        allProducts
          .map(product => product.category)
          .filter(Boolean)
      )
    ].sort();

    categoryFilter.innerHTML =
      '<option value="all">All Categories</option>';

    categories.forEach(function (category) {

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

    const keyword = searchInput.value
      .toLowerCase()
      .trim();

    const selectedCategory = categoryFilter.value;

    const filteredProducts = allProducts.filter(function (product) {

      const name = String(product.name || "").toLowerCase();

      const ski = String(product.ski || "").toLowerCase();

      const category = String(product.category || "").toLowerCase();

      const matchesSearch =
        name.includes(keyword) ||
        ski.includes(keyword) ||
        category.includes(keyword);

      const matchesCategory =
        selectedCategory === "all" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;

    });

    displayProducts(filteredProducts);

  }

  // =========================
  // DISPLAY PRODUCTS
  // =========================

  function displayProducts(products) {

    productsContainer.innerHTML = "";

    productCount.textContent =
      products.length + (products.length === 1 ? " Product" : " Products");

    if (products.length === 0) {

      const message = document.createElement("p");

      message.className = "no-products";
      message.textContent = "No Products Found";

      productsContainer.appendChild(message);

      return;
    }

    products.forEach(function (product) {

      const card = document.createElement("article");
      card.className = "product";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "View " + product.name);

      const image = document.createElement("img");

      image.src = product.image || "https://placehold.co/500x350?text=Go+Green";
      image.alt = product.name || "Product";
      image.loading = "lazy";

      image.onerror = function () {
        this.src = "https://placehold.co/500x350?text=Image+Unavailable";
      };

      const info = document.createElement("div");
      info.className = "info";

      const name = document.createElement("h3");
      name.textContent = product.name || "Unnamed Product";

      const code = document.createElement("div");
      code.className = "code";
      code.textContent = "SKI: " + (product.ski || "-");

      const price = document.createElement("div");
      price.className = "price";
      price.textContent = formatPrice(product.price);

      info.append(name, code, price);

      card.append(image, info);

      card.addEventListener("click", function () {
        openProductDetail(product);
      });

      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openProductDetail(product);
        }
      });

      productsContainer.appendChild(card);

    });

  }

  // =========================
  // OPEN PRODUCT DETAIL
  // =========================

  function openProductDetail(product) {

    modalImage.src =
      product.image || "https://placehold.co/500x350?text=Go+Green";

    modalImage.alt = product.name || "Product";

    modalImage.onerror = function () {
      this.src = "https://placehold.co/500x350?text=Image+Unavailable";
    };

    modalName.textContent = product.name || "Unnamed Product";

    modalCode.textContent = "SKI Code: " + (product.ski || "-");

    modalCategory.textContent = product.category || "Uncategorized";

    modalPrice.textContent = formatPrice(product.price);

    modal.classList.add("active");

    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    closeModal.focus();

  }

  // =========================
  // CLOSE MODAL
  // =========================

  function hideModal() {

    modal.classList.remove("active");

    modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

  }

  closeModal.addEventListener("click", hideModal);

  modal.addEventListener("click", function (event) {

    if (event.target === modal) {
      hideModal();
    }

  });

  document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && modal.classList.contains("active")) {
      hideModal();
    }

  });

  // =========================
  // EVENT LISTENERS
  // =========================

  searchInput.addEventListener("input", filterProducts);

  categoryFilter.addEventListener("change", filterProducts);

  // =========================
  // START APPLICATION
  // =========================

  loadProducts();

});
