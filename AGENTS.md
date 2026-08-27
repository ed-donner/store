# Storefront — specification

Build a small online store that runs in the browser: shoppers browse products
and fill a cart. No payments anywhere.

Rules:

- Standard small web project: `npm install`, then `npm run dev`, then open the
  address it prints.
- Plain HTML, CSS and JavaScript. No frameworks. Any number of files.
- Create `store.json` holding the shop name and the products (each has a
  title, a description and a cost). Fill it with 4 sample products for an
  imaginary shop. A non-programmer can edit this file to change the shop.
- Warm, simple look: one accent color, readable text, no images. Works on a
  phone and on a computer.

Deliver phases in order; a phase is done only when all its checks pass.

## Phase 1 — Shop window

Shop name at the top, products as tidy cards (title, description, price), all
coming from `store.json`.

Checks:

- `npm install` and `npm run dev` show the shop with every product from the file.
- Editing a name or price in `store.json` and refreshing shows the change.
- Tidy at full width and in a narrow window.

## Phase 2 — Cart

An "Add to cart" button on every product. The cart shows each item's quantity
and line cost plus the overall total; quantities can be changed and items
removed.

Checks:

- Totals are right after adding several products.
- Quantity changes and removals update the cart and total immediately.
- An empty cart shows a friendly note, never a blank space.