# Storefront — specification

Build a small online store that runs in the browser. A shop owner defines what's
for sale by editing one simple file; shoppers browse the products, fill a cart,
and check out. There are no payments — checking out produces a tidy order
confirmation, nothing more.

## Ground rules

- A standard small web project: started with `npm install` then `npm run dev`,
  then opening the address it prints in a browser.
- Plain HTML, CSS and JavaScript. No frameworks. Any number of files is fine.
- Create `store.json` and put everything about the shop in it — its name and its
  products. Keep it a simple file a non-programmer can read and edit. Each
  product has a title, a description and a cost. Fill it with six to eight
  sample products for an imaginary shop (candles, coffee, stationery — anything
  friendly) so the store works right away.
- Warm, simple look: one accent color, readable text, no images or photo
  placeholders. Works well on a phone and on a computer.

Deliver in phases, in order. A phase is finished only when all of its checks
pass.

## Phase 1 — The shop window

The store page: shop name at the top, products laid out as tidy cards showing
title, description and price — all of it coming from `store.json`.

Done when:

- Running `npm install` and `npm run dev`, then opening the printed address,
  shows the shop with every product from the file.
- Changing a product's name or price in `store.json` and refreshing the page
  shows the change — no other edits needed.
- The page looks tidy both full-width and in a narrow window.

## Phase 2 — The cart

Every product gets an "Add to cart" button. The cart shows each item with its
quantity and line cost, plus the overall total. Quantities can be changed and
items removed. The browser remembers the cart between visits.

Done when:

- Adding several products shows the right total.
- Changing a quantity or removing an item updates the cart and total
  immediately, with the math always right.
- Closing the browser and coming back later, the cart is exactly as it was
  left.
- An empty cart shows a friendly note, never a blank space.

## Phase 3 — Checkout, without payments

A "Checkout" button turns the cart into an order confirmation: an order number,
the list of items, the total, and a warm thank-you. Payment details are never
asked for, anywhere. After checkout the cart is empty, ready for the next
order.

Done when:

- Checking out with a filled cart shows a tidy confirmation with the right
  items and total.
- Nothing on the site asks for card or payment details.
- After checkout the cart is empty and shopping can start again.

## Phase 4 — Store touches (optional, only after the phases above pass)

- A discount code box in the cart: the code WELCOME10 takes 10% off the total,
  with a cheerful note when it works and a polite one when a code isn't
  recognized.
- Free shipping on orders over $50, with an encouraging note in the cart
  showing how close the order is ("$12 away from free shipping"), switching to
  a congratulations once the total passes it.

Done when:

- Entering WELCOME10 visibly reduces the total by 10%; a made-up code gets a
  polite note, not an error.
- The free-shipping note counts down as items are added, and flips to a
  congratulations once the total passes $50.

## Phase 5 - add SVGs

- Create SVG images for each of the items in store.json to illustrate what the item is
- The idea is to be a vector illustration of what the item is, not an actual picture of it
- Show these SVGs in the storefront with each item
- Show a miniture SVG in the basket

Done when:

- Illustrative SVGs have been created for each of the items in store.json
- The SVGs appear in the store
- The SVGs appear in the basket, before and after checkout