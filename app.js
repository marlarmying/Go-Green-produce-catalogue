
document.addEventListener("DOMContentLoaded", function () {

  const searchInput = document.getElementById("search");
  const products = document.querySelectorAll(".product");

  searchInput.addEventListener("input", function () {

    const searchValue = searchInput.value.toLowerCase().trim();

    products.forEach(function (product) {

      const productName = product.querySelector("h3").textContent.toLowerCase();
      const productCode = product.querySelector(".code").textContent.toLowerCase();

      if (
        productName.includes(searchValue) ||
        productCode.includes(searchValue)
      ) {
        product.style.display = "";
      } else {
        product.style.display = "none";
      }

    });

  });

});
