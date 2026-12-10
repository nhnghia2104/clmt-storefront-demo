const PRODUCT = { id: "angle-no-02", name: "Angle No. 02", price: 148, image: "assets/angle-lamp.jpg" };
const FINISHES = ["Oat", "Olive", "Ink"];
const STORAGE_KEY = "morrow-demo-bag-v1";
const bagDialog = document.querySelector("#bag-dialog");
const bagContent = document.querySelector("#bag-content");
const bagCount = document.querySelector("#bag-count");
const bagHeadingCount = document.querySelector("#bag-heading-count");
const liveMessage = document.querySelector("#live-message");

function emptyCart() {
  return { items: [] };
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    const items = Array.isArray(saved && saved.items) ? saved.items : [];
    return {
      items: items.filter((item) => FINISHES.includes(item.finish) && Number.isInteger(item.quantity) && item.quantity > 0)
        .map((item) => ({ finish: item.finish, quantity: Math.min(item.quantity, 99) }))
    };
  } catch {
    return emptyCart();
  }
}

let cart = loadCart();
let selectedFinish = "Ink";

function money(amount) {
  return "$" + amount.toFixed(2);
}

function totalItems() {
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function updateBagCount() {
  const count = totalItems();
  bagCount.textContent = String(count);
  bagCount.hidden = count === 0;
  bagHeadingCount.textContent = "(" + count + ")";
}

function renderEmptyBag() {
  bagContent.innerHTML = '<div class="empty-bag"><span class="empty-bag-mark" aria-hidden="true">m.</span><h3>A little room for good things.</h3><p>Your bag is empty. The everyday can wait a moment.</p><button class="empty-continue" type="button" data-close-bag>Continue browsing</button></div>';
}

function renderBag() {
  updateBagCount();
  if (cart.items.length === 0) {
    renderEmptyBag();
    return;
  }

  const lines = cart.items.map((item, index) => {
    const quantityLabel = item.quantity === 1 ? "item" : "items";
    return '<article class="bag-line">' +
      '<img src="' + PRODUCT.image + '" alt="Angle No. 02 lamp">' +
      '<div class="bag-line-info">' +
        '<h3 class="bag-line-title">' + PRODUCT.name + '</h3>' +
        '<span class="bag-line-variant">Finish · ' + item.finish + '</span>' +
        '<div class="bag-line-bottom"><div class="qty-control" aria-label="Quantity">' +
          '<button type="button" data-qty="-1" data-index="' + index + '" aria-label="Remove one ' + quantityLabel + '" ' + (item.quantity === 1 ? "disabled" : "") + '>−</button>' +
          '<span>' + item.quantity + '</span>' +
          '<button type="button" data-qty="1" data-index="' + index + '" aria-label="Add one ' + quantityLabel + '">+</button>' +
        '</div><span class="bag-line-price">' + money(PRODUCT.price * item.quantity) + '</span></div>' +
        '<button class="remove-line" type="button" data-remove="' + index + '">Remove</button>' +
      '</div>' +
    '</article>';
  }).join("");

  const subtotal = cart.items.reduce((sum, item) => sum + PRODUCT.price * item.quantity, 0);
  bagContent.innerHTML = '<div class="bag-lines">' + lines + '</div>' +
    '<div class="bag-summary"><div class="subtotal-line"><span>Subtotal</span><strong>' + money(subtotal) + '</strong></div>' +
    '<p class="shipping-copy">Shipping is on us. Taxes calculated at checkout.</p>' +
    '<button class="checkout-button" type="button" id="checkout">Continue to checkout</button>' +
    '<p class="demo-note">Demo checkout only. No payment or personal details are collected.</p></div>';
}

function openBag() {
  renderBag();
  bagDialog.showModal();
}

function closeBag() {
  bagDialog.close();
}

document.querySelectorAll("[data-finish]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedFinish = button.dataset.finish;
    document.querySelectorAll("[data-finish]").forEach((option) => {
      const selected = option === button;
      option.classList.toggle("is-selected", selected);
      option.setAttribute("aria-pressed", String(selected));
    });
    document.querySelector("#finish-name").textContent = selectedFinish;
    document.querySelector(".product-visual").dataset.finish = selectedFinish;
    liveMessage.textContent = selectedFinish + " finish selected.";
  });
});

document.querySelector("#open-bag").addEventListener("click", openBag);
document.querySelector("#close-bag").addEventListener("click", closeBag);
document.querySelector("#add-to-bag").addEventListener("click", () => {
  const existing = cart.items.find((item) => item.finish === selectedFinish);
  if (existing) existing.quantity = Math.min(existing.quantity + 1, 99);
  else cart.items.push({ finish: selectedFinish, quantity: 1 });
  saveCart();
  liveMessage.textContent = PRODUCT.name + ", " + selectedFinish + " finish, added to your bag.";
  openBag();
});

bagContent.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  if (target.hasAttribute("data-close-bag")) {
    closeBag();
    return;
  }
  if (target.hasAttribute("data-remove")) {
    cart.items.splice(Number(target.dataset.remove), 1);
    saveCart();
    renderBag();
    return;
  }
  if (target.hasAttribute("data-qty")) {
    const item = cart.items[Number(target.dataset.index)];
    if (item) item.quantity = Math.min(99, item.quantity + Number(target.dataset.qty));
    cart.items = cart.items.filter((entry) => entry.quantity > 0);
    saveCart();
    renderBag();
    return;
  }
  if (target.id === "checkout") {
    cart = emptyCart();
    saveCart();
    updateBagCount();
    liveMessage.textContent = "Demo order complete. No payment was collected.";
    bagContent.innerHTML = '<div class="order-success"><span class="success-mark" aria-hidden="true">✓</span><h3>All yours, in spirit.</h3><p>Your demo order is ready. Nothing has been charged or sent.</p><button class="empty-continue" type="button" data-close-bag>Back to the shop</button></div>';
  }
});

bagDialog.addEventListener("click", (event) => {
  if (event.target === bagDialog) closeBag();
});

renderBag();
document.querySelector(".product-visual").dataset.finish = selectedFinish;
