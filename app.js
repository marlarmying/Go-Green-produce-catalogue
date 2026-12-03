
document.addEventListener("DOMContentLoaded", async function () {

  const searchInput = document.getElementById("search");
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

      displayProducts(allProducts);

    } catch (error) {
      console.error("Error:", error);

      productsContainer.textContent =
        "Unable to load products. Please try again.";
    }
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
      image.src = product.image;
      image.alt = product.name;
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

      info.appendChild(name);
      info.appendChild(code);
      info.appendChild(price);

      card.appendChild(image);
      card.appendChild(info);

      productsContainer.appendChild(card);

    });
  }

  // Search Products
  searchInput.addEventListener("input", function () {

    const keyword = searchInput.value.toLowerCase().trim();

    const filteredProducts = allProducts.filter(function (product) {

      return (
        product.name.toLowerCase().includes(keyword) ||
        product.ski.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword)
      );

    });

    displayProducts(filteredProducts);

  });

  // Start Application
  loadProducts();

});
