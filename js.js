const cartCount = document.getElementById("cart-count");
const cartModal = document.getElementById("cart-modal");
const cartItemsList = document.getElementById("cart-items");
const burger = document.getElementById("burger");
const navMenu = document.querySelector(".navbar");
const productModal = document.getElementById("product-modal");
const closeProductModal = document.querySelector("#product-modal .close");
const addToCartModalBtn = document.querySelector(".add-to-cart-modal");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const priceRange = document.getElementById("price-range");

let cart = [];
let allProducts = [];
let originalProducts = [];
let currentPage = 1;
const productsPerPage = 12;
const totalPages = 10;

if (burger) {
  burger.addEventListener("click", () => {
    burger.classList.toggle("active");
    navMenu.classList.toggle("active");
  });
}

const closeCart = document.querySelector(".close");
closeCart.addEventListener("click", () => {
  cartModal.style.display = "none";
});

const cartIcon = document.querySelector(".cart");
cartIcon.addEventListener("click", () => {
  cartModal.style.display = "flex";
});

closeProductModal.addEventListener("click", () => {
  productModal.style.display = "none";
});

addToCartModalBtn.addEventListener("click", () => {
  const productName = document.querySelector(".modal-title").textContent;
  const productPrice = document.querySelector(".new-price").textContent;
  const productImage = document.querySelector(".modal-img").src;

  const product = {
    name: productName,
    price: productPrice,
    image: productImage,
  };

  addToCart(product);

  const originalText = addToCartModalBtn.innerHTML;
  addToCartModalBtn.innerHTML = "✅ Добавлено";
  addToCartModalBtn.style.background = "#4CAF50";
  addToCartModalBtn.style.borderColor = "#4CAF50";

  setTimeout(() => {
    addToCartModalBtn.innerHTML = originalText;
    addToCartModalBtn.style.background = "transparent";
    addToCartModalBtn.style.borderColor = "#8a2be2";
  }, 2000);
});

window.addEventListener("click", (e) => {
  if (e.target === cartModal) cartModal.style.display = "none";
  if (e.target === productModal) productModal.style.display = "none";
});

function addToCart(product) {
  cart.push(product);
  cartCount.textContent = cart.length;
  renderCart();
}

function attachCartEventListeners() {
  const addToCartButtons = document.querySelectorAll(".add-to-cart-btn");
  addToCartButtons.forEach((button) => {
    const newButton = button.cloneNode(true);
    button.parentNode.replaceChild(newButton, button);
  });

  const freshButtons = document.querySelectorAll(".add-to-cart-btn");
  freshButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      e.stopPropagation();
      const card = button.closest(".card");
      const productName = card.querySelector(".name h5").textContent;
      const productPrice = card.querySelector(".new").textContent;
      const productImage = card.querySelector("img").src;

      const product = {
        name: productName,
        price: productPrice,
        image: productImage,
      };
      addToCart(product);

      const originalText = button.innerHTML;
      const originalBackground = button.style.background;

      button.innerHTML = "✅ Добавлено";
      button.style.background = "#4CAF50";
      button.disabled = true;

      setTimeout(() => {
        button.innerHTML = originalText;
        button.style.background = originalBackground;
        button.disabled = false;
      }, 2000);
    });
  });
}

function renderCart() {
  cartItemsList.innerHTML = "";
  let totalPrice = 0;

  if (cart.length === 0) {
    cartItemsList.innerHTML = `
      <div class="empty-cart-message">
        <i class="fa-solid fa-cart-shopping"></i>
        <p>Ваша корзина пуста</p>
      </div>
    `;
  } else {
    cart.forEach((product, index) => {
      let price = parseFloat(product.price.replace(/\s/g, "").replace("₽", ""));
      if (isNaN(price)) price = 0;
      totalPrice += price;

      const cartItem = document.createElement("div");
      cartItem.className = "cart-item";
      cartItem.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="cart-item-image">
        <div class="cart-item-details">
          <div class="cart-item-name">${product.name}</div>
          <div class="cart-item-price">${product.price}</div>
        </div>
        <button class="remove-btn" data-index="${index}">❌</button>
      `;
      cartItemsList.appendChild(cartItem);
    });
  }

  document.getElementById("total-price").textContent = totalPrice.toFixed(0);

  const removeBtns = document.querySelectorAll(".remove-btn");
  removeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = parseInt(btn.dataset.index);
      cart.splice(index, 1);
      renderCart();
      cartCount.textContent = cart.length;
    });
  });
}

function attachQuickViewListeners() {
  const quickViewButtons = document.querySelectorAll(".quick-view");
  quickViewButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      e.stopPropagation();
      const card = button.closest(".card");
      const productImage = card.querySelector("img").src;
      const productName = card.querySelector(".name h5").textContent;
      const productPrice = card.querySelector(".new").textContent;
      const oldPrice = card.querySelector("del")
        ? card.querySelector("del").textContent
        : "";

      document.querySelector(".modal-img").src = productImage;
      document.querySelector(".modal-img").alt = productName;
      document.querySelector(".modal-title").textContent = productName;
      document.querySelector(".new-price").textContent = productPrice;
      if (oldPrice) document.querySelector(".old-price").textContent = oldPrice;

      productModal.style.display = "block";
    });
  });
}

async function createAdditionalProducts() {
  try {
    const response = await fetch("https://fakestoreapi.com/products");
    const data = await response.json();

    allProducts = [];
    const cards = document.querySelectorAll(".card");

    cards.forEach((card, index) => {
      if (card.querySelector(".name h5")) {
        const newPrice = card.querySelector(".new").textContent;
        const oldPriceElement = card.querySelector("del");
        const oldPrice = oldPriceElement ? oldPriceElement.textContent : "";

        allProducts.push({
          id: index,
          name: card.querySelector(".name h5").textContent,
          price: newPrice,
          oldPrice: oldPrice,
          category: "электроника",
          image: card.querySelector("img").src,
        });
      }
    });

    const totalProductsNeeded = totalPages * productsPerPage;
    let productCounter = cards.length;

    while (allProducts.length < totalProductsNeeded) {
      for (const item of data) {
        if (allProducts.length >= totalProductsNeeded) break;

        const newPrice = Math.round(item.price * 100) + " ₽";
        const oldPrice =
          Math.round(item.price * 100 * (1.5 + Math.random() * 1.5)) + " ₽";

        allProducts.push({
          id: productCounter++,
          name: item.title + " #" + (allProducts.length + 1),
          price: newPrice,
          oldPrice: oldPrice,
          category: item.category,
          image: item.image,
        });
      }
    }
  } catch (error) {
    allProducts = [];
    const cards = document.querySelectorAll(".card");
    for (let i = 0; i < totalPages * productsPerPage; i++) {
      const originalIndex = i % cards.length;
      const card = cards[originalIndex];
      if (card.querySelector(".name h5")) {
        const newPrice = card.querySelector(".new").textContent;
        const oldPriceElement = card.querySelector("del");
        const oldPrice = oldPriceElement ? oldPriceElement.textContent : "";

        allProducts.push({
          id: i,
          name: card.querySelector(".name h5").textContent + " #" + (i + 1),
          price: newPrice,
          oldPrice: oldPrice,
          category: "электроника",
          image: card.querySelector("img").src,
        });
      }
    }
  }

  originalProducts = [...allProducts];
}

async function init() {
  await createAdditionalProducts();
  renderProducts();
  renderPagination();
  attachCartEventListeners();
  attachQuickViewListeners();
}

init();

function renderPagination() {
  const pageContainer = document.getElementById("pagination");
  const actualTotalPages = Math.ceil(allProducts.length / productsPerPage);
  pageContainer.innerHTML = "";

  for (let i = 1; i <= actualTotalPages; i++) {
    const button = document.createElement("button");
    button.textContent = i;
    button.className = "page-btn";
    if (i === currentPage) button.classList.add("active");
    button.addEventListener("click", () => {
      currentPage = i;
      renderProducts();
      renderPagination();
    });
    pageContainer.appendChild(button);
  }
}

function renderProducts() {
  const productsContainer = document.getElementById("products-container");
  productsContainer.innerHTML = "";

  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const currentProducts = allProducts.slice(startIndex, endIndex);

  currentProducts.forEach((product) => {
    const card = document.createElement("div");
    card.className = "card";

    // Ստեղծեք պատահական հին գին, եթե չկա
    let oldPrice = product.oldPrice;
    if (!oldPrice) {
      const newPriceNum = parseFloat(
        product.price.replace(/\s/g, "").replace("₽", "")
      );
      oldPrice = Math.round(newPriceNum * (1.5 + Math.random() * 1.5)) + " ₽";
    }

    card.innerHTML = `
      <div class="image-container">
        <img src="${product.image}" alt="${product.name}">
        <div class="quick-view">Быстрый просмотр</div>
      </div>
      <div class="about">
        <div class="price">
          <p class="new">${product.price}</p>
          <p><del>${oldPrice}</del></p>
        </div>
        <div class="name">
          <h5>${product.name}</h5>
        </div>
        <div class="rate">
          <i class="fa-solid fa-star"></i>
          <p>4.5</p>
          <h6>100 оценок</h6>
        </div>
      </div>
      <button class="add-to-cart-btn">
        <i class="fa-solid fa-cart-shopping"></i>Добавить в корзину
      </button>
    `;
    productsContainer.appendChild(card);
  });

  attachCartEventListeners();
  attachQuickViewListeners();
}

function applyFilters() {
  const term = searchInput.value.toLowerCase();
  const maxPrice = parseFloat(priceRange.value) || Infinity;

  let result = originalProducts.filter((p) => {
    const productPrice = parseFloat(
      p.price.replace(/\s/g, "").replace("₽", "")
    );
    return p.name.toLowerCase().includes(term) && productPrice <= maxPrice;
  });

  const sort = sortSelect.value;
  if (sort === "price-asc") {
    result.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
  }
  if (sort === "price-desc") {
    result.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
  }
  if (sort === "name-asc") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  }

  allProducts = result;
  currentPage = 1;
  renderProducts();
  renderPagination();
}

searchInput.addEventListener("input", applyFilters);
sortSelect.addEventListener("change", applyFilters);
priceRange.addEventListener("input", applyFilters);

function updateCountryFlag() {
  const countrySelector = document.querySelector(".country-selector");
  const countryCodeSelect = document.getElementById("country-code");

  if (countryCodeSelect && countrySelector) {
    const selectedOption =
      countryCodeSelect.options[countryCodeSelect.selectedIndex];
    const flag = selectedOption.getAttribute("data-flag");
    countrySelector.setAttribute("data-selected-flag", flag);
  }
}

const loginModal = document.getElementById("login-modal");
const loginBtn = document.querySelector(".user");
const loginClose = document.querySelector(".login-close");
const getCodeBtn = document.getElementById("get-code-btn");
const phoneInput = document.getElementById("phone-number");
const countryCodeSelect = document.getElementById("country-code");

if (loginBtn && loginModal) {
  loginBtn.addEventListener("click", () => {
    loginModal.style.display = "block";
  });
}

if (loginClose && loginModal) {
  loginClose.addEventListener("click", () => {
    loginModal.style.display = "none";
  });
}

if (countryCodeSelect) {
  countryCodeSelect.addEventListener("change", updateCountryFlag);
}

if (phoneInput) {
  phoneInput.addEventListener("input", function (e) {
    this.value = this.value.replace(/[^\d]/g, "");
    validatePhoneNumber();
  });
}

if (getCodeBtn) {
  getCodeBtn.addEventListener("click", function () {
    const country = countryCodeSelect.value;
    const phone = phoneInput.value;
    const fullNumber = country + phone;

    alert(`SMS կոդը ուղարկվել է ${fullNumber} հեռախոսահամարին`);
    loginModal.style.display = "none";

    const userText = document.querySelector(".user p");
    if (userText) {
      userText.textContent = "Профиль";
    }
  });
}

function validatePhoneNumber() {
  if (!phoneInput) return;

  const phone = phoneInput.value;
  const isValid = phone.length >= 5 && phone.length <= 15;

  if (getCodeBtn) {
    getCodeBtn.disabled = !isValid;
  }

  if (isValid) {
    phoneInput.style.borderColor = "#4CAF50";
  } else {
    phoneInput.style.borderColor = "#e0e0e0";
  }
}

window.addEventListener("click", (e) => {
  if (e.target === loginModal) {
    loginModal.style.display = "none";
  }
});

updateCountryFlag();
