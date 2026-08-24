const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const CART_KEY = "hearthwick.cart";

let store = null;
let cart = {};
let lastOrder = null;

async function loadStore() {
  const response = await fetch("/store.json");
  if (!response.ok) {
    throw new Error(`Could not load store.json (${response.status})`);
  }
  return response.json();
}

function productByTitle(title) {
  return store.products.find((product) => product.title === title);
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return {};
    const saved = JSON.parse(raw);
    const valid = {};
    for (const product of store.products) {
      const qty = Number(saved[product.title]);
      if (Number.isInteger(qty) && qty > 0) {
        valid[product.title] = qty;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function cartTotal() {
  return Object.entries(cart).reduce((sum, [title, qty]) => {
    const product = productByTitle(title);
    return product ? sum + product.price * qty : sum;
  }, 0);
}

function makeButton(label, ariaLabel, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  if (ariaLabel) button.setAttribute("aria-label", ariaLabel);
  button.addEventListener("click", onClick);
  return button;
}

function renderShop() {
  document.title = store.shopName;
  document.getElementById("shop-name").textContent = store.shopName;

  const grid = document.getElementById("products");
  for (const product of store.products) {
    const card = document.createElement("article");
    card.className = "product-card";

    const title = document.createElement("h2");
    title.textContent = product.title;

    const description = document.createElement("p");
    description.className = "description";
    description.textContent = product.description;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = formatter.format(product.price);

    const addButton = makeButton(
      "Add to cart",
      `Add ${product.title} to cart`,
      () => addToCart(product.title)
    );
    addButton.className = "add-button";

    card.append(title, description, price, addButton);
    grid.appendChild(card);
  }
}

function renderCart() {
  const body = document.getElementById("cart-body");
  body.innerHTML = "";

  const entries = Object.entries(cart).filter(([title]) => productByTitle(title));
  if (entries.length === 0) {
    if (lastOrder) {
      renderConfirmation(body, lastOrder);
    } else {
      const note = document.createElement("p");
      note.className = "cart-empty";
      note.textContent = "Your basket is empty — add something you like from above.";
      body.appendChild(note);
    }
    return;
  }

  for (const [title, qty] of entries) {
    const product = productByTitle(title);
    const row = document.createElement("div");
    row.className = "cart-row";

    const name = document.createElement("span");
    name.className = "cart-name";
    name.textContent = title;

    const controls = document.createElement("div");
    controls.className = "qty-controls";
    const minus = makeButton("-", `Decrease quantity of ${title}`, () =>
      changeQuantity(title, -1)
    );
    const qtyLabel = document.createElement("span");
    qtyLabel.className = "qty-value";
    qtyLabel.textContent = String(qty);
    const plus = makeButton("+", `Increase quantity of ${title}`, () =>
      changeQuantity(title, 1)
    );
    controls.append(minus, qtyLabel, plus);

    const lineCost = document.createElement("span");
    lineCost.className = "cart-line-cost";
    lineCost.textContent = formatter.format(product.price * qty);

    const removeButton = makeButton(
      "Remove",
      `Remove ${title} from basket`,
      () => removeFromCart(title)
    );
    removeButton.className = "remove-button";

    row.append(name, controls, lineCost, removeButton);
    body.appendChild(row);
  }

  const total = document.createElement("p");
  total.className = "cart-total";
  total.textContent = `Total: ${formatter.format(cartTotal())}`;

  const checkoutButton = makeButton("Checkout", "Place your order", () =>
    checkout()
  );
  checkoutButton.className = "checkout-button";

  body.append(total, checkoutButton);
}

function renderConfirmation(body, order) {
  const confirmation = document.createElement("div");
  confirmation.className = "order-confirmation";

  const heading = document.createElement("h3");
  heading.textContent = "Thank you — your order is in!";

  const number = document.createElement("p");
  number.className = "order-number";
  number.textContent = `Order ${order.number}`;

  const list = document.createElement("ul");
  list.className = "order-items";
  for (const item of order.items) {
    const row = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `${item.qty} × ${item.title}`;
    const cost = document.createElement("span");
    cost.className = "order-line-cost";
    cost.textContent = formatter.format(item.price * item.qty);
    row.append(label, cost);
    list.appendChild(row);
  }

  const total = document.createElement("p");
  total.className = "cart-total";
  total.textContent = `Total: ${formatter.format(order.total)}`;

  const thanks = document.createElement("p");
  thanks.className = "thank-you";
  thanks.textContent =
    "No payment needed — this is just a friendly shop window. Come back any time.";

  confirmation.append(heading, number, list, total, thanks);
  body.appendChild(confirmation);
}

function makeOrderNumber() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `HW-${suffix}`;
}

function checkout() {
  const items = Object.entries(cart)
    .filter(([title]) => productByTitle(title))
    .map(([title, qty]) => ({
      title,
      qty,
      price: productByTitle(title).price,
    }));
  if (items.length === 0) return;

  lastOrder = {
    number: makeOrderNumber(),
    items,
    total: cartTotal(),
  };
  cart = {};
  saveCart();
  renderCart();
}

function addToCart(title) {
  lastOrder = null;
  cart[title] = (cart[title] || 0) + 1;
  saveCart();
  renderCart();
}

function changeQuantity(title, delta) {
  const qty = (cart[title] || 0) + delta;
  if (qty <= 0) {
    delete cart[title];
  } else {
    cart[title] = qty;
  }
  saveCart();
  renderCart();
}

function removeFromCart(title) {
  delete cart[title];
  saveCart();
  renderCart();
}

loadStore()
  .then((loaded) => {
    store = loaded;
    cart = loadCart();
    renderShop();
    renderCart();
  })
  .catch((error) => {
    const grid = document.getElementById("products");
    grid.innerHTML = "";
    const note = document.createElement("p");
    note.textContent = "Something went wrong loading the shop. Please refresh.";
    console.error(error);
    grid.appendChild(note);
  });
