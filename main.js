const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

async function loadStore() {
  const response = await fetch("/store.json");
  if (!response.ok) {
    throw new Error(`Could not load store.json (${response.status})`);
  }
  return response.json();
}

function renderShop(store) {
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

    card.append(title, description, price);
    grid.appendChild(card);
  }
}

loadStore()
  .then(renderShop)
  .catch((error) => {
    const grid = document.getElementById("products");
    grid.innerHTML = "";
    const note = document.createElement("p");
    note.textContent = "Something went wrong loading the shop. Please refresh.";
    console.error(error);
    grid.appendChild(note);
  });
