const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const CART_KEY = "hearthwick.cart";
const DISCOUNT_KEY = "hearthwick.discount";
const FREE_SHIPPING_AT = 50;
const DISCOUNTS = { WELCOME10: 0.1 };

let store = null;
let cart = {};
let discountCode = null;
let discountNote = null;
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

function productArt(title, className) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const img = document.createElement("img");
  img.src = `/art/${slug}.svg`;
  img.alt = "";
  img.className = className;
  img.addEventListener("error", () => img.remove());
  return img;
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

function loadDiscount() {
  try {
    const saved = localStorage.getItem(DISCOUNT_KEY);
    return DISCOUNTS[saved] !== undefined ? saved : null;
  } catch {
    return null;
  }
}

function saveDiscount(code) {
  if (code) {
    localStorage.setItem(DISCOUNT_KEY, code);
  } else {
    localStorage.removeItem(DISCOUNT_KEY);
  }
}

function subtotal() {
  return Object.entries(cart).reduce((sum, [title, qty]) => {
    const product = productByTitle(title);
    return product ? sum + product.price * qty : sum;
  }, 0);
}

function discountAmount() {
  const rate = DISCOUNTS[discountCode];
  return rate ? subtotal() * rate : 0;
}

function finalTotal() {
  return subtotal() - discountAmount();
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

    const art = productArt(product.title, "product-art");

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

    card.append(art, title, description, price, addButton);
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

    const thumb = productArt(title, "thumb cart-thumb");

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

    row.append(thumb, name, controls, lineCost, removeButton);
    body.appendChild(row);
  }

  renderShippingNote(body);
  renderDiscountForm(body);
  renderTotals(body);

  const checkoutButton = makeButton("Checkout", "Place your order", () =>
    checkout()
  );
  checkoutButton.className = "checkout-button";
  body.appendChild(checkoutButton);
}

function renderShippingNote(body) {
  const note = document.createElement("p");
  note.className = "shipping-note";
  const remaining = FREE_SHIPPING_AT - finalTotal();
  if (remaining > 0) {
    note.textContent = `You're ${formatter.format(remaining)} away from free shipping.`;
  } else {
    note.textContent = "Congratulations — your order ships free!";
  }
  body.appendChild(note);
}

function renderDiscountForm(body) {
  const form = document.createElement("form");
  form.className = "discount-form";

  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Discount code";
  input.setAttribute("aria-label", "Discount code");
  input.autocomplete = "off";
  input.value = discountCode || "";

  const applyButton = document.createElement("button");
  applyButton.type = "submit";
  applyButton.className = "discount-apply";
  applyButton.textContent = "Apply";

  form.append(input, applyButton);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    applyDiscount(input.value);
  });
  body.appendChild(form);

  if (discountNote) {
    const note = document.createElement("p");
    note.className = discountCode ? "discount-note good" : "discount-note";
    note.textContent = discountNote;
    body.appendChild(note);
  }
}

function renderTotals(body) {
  if (discountAmount() > 0) {
    const subLine = document.createElement("p");
    subLine.className = "totals-line";
    subLine.textContent = `Subtotal: ${formatter.format(subtotal())}`;
    body.appendChild(subLine);

    const discountLine = document.createElement("p");
    discountLine.className = "totals-line";
    discountLine.textContent = `${discountCode} (10% off): -${formatter.format(discountAmount())}`;
    body.appendChild(discountLine);
  }

  const total = document.createElement("p");
  total.className = "cart-total";
  total.textContent = `Total: ${formatter.format(finalTotal())}`;
  body.appendChild(total);
}

function applyDiscount(raw) {
  const code = raw.trim().toUpperCase();
  if (DISCOUNTS[code] !== undefined) {
    discountCode = code;
    saveDiscount(code);
    discountNote = `Nice — ${code} takes 10% off your order.`;
  } else {
    discountCode = null;
    saveDiscount(null);
    discountNote = "Hmm, we don't recognize that code. No worries at all.";
  }
  renderCart();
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
      const thumb = productArt(item.title, "thumb order-thumb");
      const label = document.createElement("span");
      label.className = "order-label";
      label.textContent = `${item.qty} × ${item.title}`;
      const cost = document.createElement("span");
      cost.className = "order-line-cost";
      cost.textContent = formatter.format(item.price * item.qty);
      row.append(thumb, label, cost);
      list.appendChild(row);
    }

  const lines = [];
  if (order.discount > 0) {
    const subLine = document.createElement("p");
    subLine.className = "totals-line";
    subLine.textContent = `Subtotal: ${formatter.format(order.subtotal)}`;
    lines.push(subLine);

    const discountLine = document.createElement("p");
    discountLine.className = "totals-line";
    discountLine.textContent = `${order.code} (10% off): -${formatter.format(order.discount)}`;
    lines.push(discountLine);
  }

  const total = document.createElement("p");
  total.className = "cart-total";
  total.textContent = `Total: ${formatter.format(order.total)}`;

  const thanks = document.createElement("p");
  thanks.className = "thank-you";
  thanks.textContent =
    "No payment needed — this is just a friendly shop window. Come back any time.";

  confirmation.append(heading, number, list, ...lines, total, thanks);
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

  const sub = subtotal();
  const discount = discountAmount();
  lastOrder = {
    number: makeOrderNumber(),
    items,
    subtotal: sub,
    code: discountCode,
    discount,
    total: sub - discount,
  };
  cart = {};
  saveCart();
  discountCode = null;
  saveDiscount(null);
  discountNote = null;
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
    discountCode = loadDiscount();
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
