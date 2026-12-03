
document.addEventListener("DOMContentLoaded", async function () {

  const searchInput = document.getElementById("search");
  const categoryFilter = document.getElementById("categoryFilter");
  const productsContainer = document.getElementById("products");

  let allProducts = [];

  // Load Product Data
  async function loadProducts() {
    try {
      const response = await fetch("./products.json");

      if (!response.ok) {
        throw new Error("Unable to load products.json");
      }

      allProducts = await response.json();

      loadCategories();
      filterProducts();

    } catch (error) {
      console.error(error);
      productsContainer.textContent = "Unable to load products.";
    }
  }

  // Load Categories Automatically
  function loadCategories() {

    const categories = [
      ...new Set(
        allProducts.map(product => product.category).filter(Boolean)
      )
    ];

    categories.sort();

    categories.forEach(function (category) {

      const option = document.createElement("option");

      option.value = category;
      option.textContent = category;

      categoryFilter.appendChild(option);

    });
  }

  // Filter Products
  function filterProducts() {

    const keyword = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredProducts = allProducts.filter(function (product) {

      const name = (product.name || "").toLowerCase();
      const ski = String(product.ski || "").toLowerCase();
      const category = (product.category || "").toLowerCase();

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

  // Display Products
  function displayProducts(products) {

    productsContainer.innerHTML = "";

    if (products.length === 0) {
      productsContainer.textContent = "No Products Found";
      return;
    }

    products.forEach(function (product) {

      const card = document.createElement("article");
      card.className = "product";

      const image = document.createElement("img");
      image.src = product.image || "";
      image.alt = product.name || "Product";
      image.loading = "lazy";

      const info = document.createElement("div");
      info.className = "info";

      const name = document.createElement("h3");
      name.textContent = product.name;

      const code = document.createElement("div");
      code.className = "code";
      code.textContent = "SKI: " + product.ski;

      const price = document.createElement("div");
      price.className = "price";
      price.textContent =
        Number(product.price).toLocaleString("en-US") + " Ks";

      info.append(name, code, price);
      card.append(image, info);

      productsContainer.appendChild(card);

    });
  }

  // Search Event
  searchInput.addEventListener("input", filterProducts);

  // Category Event
  categoryFilter.addEventListener("change", filterProducts);

  // Start Application
  loadProducts();

});
