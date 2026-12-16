let themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
  let darkmode = document.documentElement.classList.contains("dark");
  themeBtn.textContent = darkmode ? "☀️" : "🌙";
  localStorage.setItem("theme", darkmode ? "dark" : "light");
});

if (localStorage.getItem("theme") === "dark") {
  document.documentElement.classList.add("dark");
  themeBtn.textContent = "☀️";
}

let apiUrl = "http://localhost:3000/products";

let inputText = document.getElementById("inputText");
let inputResult = document.getElementById("inputResult");
let priceRange = document.getElementById("priceRange");
let clearFilter = document.getElementById("clearFilter");
let categoriesButtons = document.getElementById("categoriesButtons");
let loading = document.getElementById("loading");
let productsContainer = document.getElementById("productsContainer");
let cartOverlay = document.getElementById("cartOverlay");
let sideBar = document.getElementById("sideBar");
let cartContainer = document.getElementById("cartContainer");
let totalPrice = document.getElementById("totalPrice");
let clearCart = document.getElementById("clearCart");
let openCart = document.getElementById("openCart");
let totalQuantity = document.getElementById("totalQuantity");
let closeCart = document.getElementById("closeCart");

let products = [];
let selectedCategory = "All";

async function getProducts() {
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error("Couldn't fetch the products");
    console.log(response);
    products = await response.json();
    console.log(products);
    createCategory();
    filterProducts();
  } catch (error) {
    loading.innerHTML = `<p>${error}</p>`;
  }
}

function createCategory() {
  // Create an array containing all the categories from our products
  //
  // products.map() gets the category from every product
  // new Set() removes duplicate categories
  // ... spreads the Set back into an array
  //
  // "All" is added at the beginning so the user can
  // display all products again
  let categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

  console.log(categories);

  // Create a button for each category
  //
  // map() loops through the categories and creates
  // an HTML button for each one
  // map() returns an array of HTML strings,
  // so join("") combines all the strings into one
  // HTML string
  categoriesButtons.innerHTML = categories
    .map(
      (category) =>
        `<button class="${selectedCategory === category ? "bg-gray-800 text-white dark:bg-white dark:text-black" : "bg-gray-300 dark:bg-gray-950"} p-3 rounded-lg " onclick="selectCategory('${category}')" id="omo">${category}</button>`,
    )
    .join("");
}

function selectCategory(category) {
  // Save the category selected by the user
  // For example: "Laptop", "Phone", or "All"
  selectedCategory = category;
  console.log(selectedCategory);
  // call the createCategory function so that the button color changes based on active category
  createCategory();

  // Run the filtering function again so that
  // the products displayed match the selected category

  filterProducts();
}

function filterProducts() {
  // Start with all the products
  let filtered = products;
  // Check if the user selected a specific category
  // If "All" is selected, we don't need to filter by category
  if (selectedCategory !== "All") {
    // Keep only products that belong to the selected category
    filtered = filtered.filter(
      (product) => product.category === selectedCategory,
    );
  }

  // Get the maximum price selected by the user
  // Number() converts the value from the input (which is a string) to a number
  let maxPrice = Number(priceRange.value);

  // Check if the user entered/selected a maximum price
  // A value greater than 0 means a price filter has been applied
  if (maxPrice > 0) {
    // Keep only products whose price is less than
    // or equal to the maximum price
    filtered = filtered.filter((product) => product.price <= maxPrice);
  }

  // Display the products that passed all the filters
  displayProducts(filtered);
}

function displayProducts(items) {
  if (items.length === 0) {
    productsContainer.innerHTML = `<p>No Products Found</p>`;
  } else {
    productsContainer.innerHTML = items
      .map(
        (
          product,
        ) => `<div class="overflow-hidden rounded-lg bg-white dark:bg-gray-900">
    <img src="${product.image}" class="h-52 w-full object-cover" />
    <div class="p-4 text-black dark:text-white flex flex-col gap-1.5">
    <p class="dark:text-gray-500 text-[15px]">${product.category}</p>
    <h3 class="text-lg font-semibold">${product.name}</h3>
    <p class="dark:text-gray-500 text-[15px]">₦${product.price.toLocaleString()}</p>
    <button class="bg-black dark:bg-gray-800 px-4 py-3 rounded-lg cursor-pointer hover:bg-black/70 dark:hover:bg-gray-800/70 text-white" onclick="addToCart('${product.id}')">ADD TO CART</button>
    </div>
    </div>`,
      )
      .join("");
  }
}

function displaySearchResult() {
  let searchValue = inputText.value.toLowerCase().trim();

  if (searchValue === "") {
    inputResult.classList.add("hidden");
    return;
  }

  let results = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchValue) ||
      product.category.toLowerCase().includes(searchValue),
  );

  if (results.length === 0) {
    inputResult.innerHTML = `<p>Product not found for '${searchValue}'</p>`;
    inputResult.classList.remove("hidden");
  } else {
    inputResult.innerHTML = results
      .map(
        (product) => `<a href="${product.image}" class="">
      <img src="${product.image}" class="h-5" />
      <h4>${product.name}</h4>
      <p>
      <span>${product.category}</span>-<span>₦${product.price}</span>
      </p>
      </a>`,
      )
      .join("");
    inputResult.classList.remove("hidden");
  }
  console.log(results);
}

inputText.addEventListener("input", displaySearchResult);
priceRange.addEventListener("change", filterProducts);

clearFilter.addEventListener("click", () => {
  inputText.value = "";
  inputResult.classList.add("hidden");
  priceRange.value = "0";
  selectedCategory = "All";

  filterProducts();
});

openCart.addEventListener("click", () => {
  cartOverlay.classList.remove("hidden");
  sideBar.classList.remove("translate-x-full");
  document.body.classList.add("overflow-y-hidden");
});
closeCart.addEventListener("click", () => {
  cartOverlay.classList.add("hidden");
  sideBar.classList.add("translate-x-full");
  document.body.classList.remove("overflow-y-hidden");
});

let cart = JSON.parse(localStorage.getItem("cart")) || [];

function addToCart(id) {
  let product = products.find((item) => item.id === id);
  console.log(product);
  let existingProduct = cart.find((item) => item.id === id);

  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  displayCart();
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function displayCart() {
  totalQuantity.textContent = cart.reduce((sum, acc) => sum + acc.quantity, 0);

  if (cart.length === 0) {
    cartContainer.innerHTML = `<p>'Your cart is empty'</p>`;
  } else {
    cartContainer.innerHTML = cart.map(
      (product) => `<div class="my-2 flex items-end justify-between">
      <div class="flex flex-col justify-center gap-1.5">
      <img src="${product.image}" class="h-8 w-8 object-cover rounded-md" />
      <h3 class="font-semibold">${product.name}</h3>
      <p>${product.price}</p>
      <p class="flex items-center gap-2"><button class="bg-gray-300 p-3 rounded-lg" onclick="reducQuantity('${product.id}')">-</button>${product.quantity}<button class="bg-gray-300 p-3 rounded-lg" onclick="addQuantity('${product.id}')">+</button></p>
      </div>
      <button class="text-red-700" onclick="removeCart('${product.id}')">Remove</button>
      </div>`,
    );
  }

  let total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  totalPrice.innerHTML = `N${total.toLocaleString()}`;
}

function removeCart(id) {
  cart = cart.filter((item) => item.id !== id);

  saveCart();
  displayCart();
}

clearCart.addEventListener("click", () => {
  cart = [];

  saveCart();
  displayCart();
});

function addQuantity(id) {
  let item = cart.find((product) => product.id === id);
  item.quantity += 1;

  saveCart();
  displayCart();
}
function reduceQuantity(id) {
  let item = cart.find((product) => product.id === id);
  item.quantity -= 1;

  if (item.quantity <= 0) {
    removeCart(id);
  }

  saveCart();
  displayCart();
}

displayCart();
getProducts();

// let inputtext = document.getElementById("inputtext");

// let mainusername = "John";
// let mainpassword = "David";

// let username = "";
// let password = "";
// while (username !== mainusername) {
//   username = prompt("Enter username");
//   alert("correct");
// }
