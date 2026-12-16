# Demo Shop

A tiny Next.js storefront used as a test target: browse products, add to cart, apply a coupon, place an order. It has six deliberate bugs, each of which throws on a specific click and reports to Sentry. Fixing them is a good end-to-end test of an agent that can read a stack trace and change code.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy it

1. Push this repo to GitHub (already done if you are reading it there).
2. Go to vercel.com, click **Add New**, then **Project**.
3. Pick `demo-software-factory` from the list, leave every setting alone, click **Deploy**.
4. Vercel gives you a URL like `demo-software-factory.vercel.app`. Open it.

No environment variables are needed: the Sentry DSN is in `lib/sentry-dsn.js`, and a DSN is a public key that only lets a client send events to one project.

## The bugs

Every bug sets a stable error name, so the Sentry issue title starts with the code below and the project can be filtered by the `demo_bug` tag.

| # | Code | Click that triggers it | What goes wrong |
|---|------|------------------------|-----------------|
| 1 | `CART_TOTAL_FAILED` | **Add to cart** on **Mystery Box** | The product has no `price`, and the cart total calls `price.toFixed(2)` on it. |
| 2 | `SEARCH_BAD_PATTERN` | Type `(` in the search box and press **Search** | The query is passed straight to `new RegExp()`. |
| 3 | `PRODUCT_NOTIFY_MISSING` | **Notify me** on **Barista Server** | The handler calls `product.onNotify()`, which does not exist. |
| 4 | `COUPON_LOOKUP_FAILED` | Type `HELLO` in the coupon box and press **Apply** | The coupon is read from the map with no existence check, then `.percent` is read from `undefined`. |
| 5 | `CART_REMOVE_LOOKUP_FAILED` | Put one item in the cart, open **Cart**, press **Remove** | The handler reads `remaining[0].name` after the list is empty. |
| 6 | `CHECKOUT_REQUEST_FAILED` | With items in the cart, press **Place order** | The server route reads `item.sku`, the client sends `item.id`, so the API returns 500. Shows up server-side in Sentry. |

The first five are caught in the click handler, so the page stays usable and a line appears saying the error went to Sentry. The sixth is a real 500 from `/api/checkout`.

Coupon `SAVE10` does work, which gives you a passing path to compare against.

## Where the errors go

Sentry project: `demo-shop` in the `creozip` organization.

- Issues: https://creozip.sentry.io/projects/demo-shop/issues/
- Settings and DSN: https://creozip.sentry.io/settings/projects/demo-shop/keys/

Client errors arrive through `instrumentation-client.js`, server errors through `instrumentation.js` and `sentry.server.config.js`.

## Layout

```
app/page.js          product list, add to cart, search, notify
app/cart/page.js     cart, coupon, remove, place order
app/api/checkout/    the checkout endpoint
lib/products.js      the catalogue, including the product with no price
lib/cart.js          cart state in localStorage
lib/report-bug.js    sends a caught error to Sentry with its bug code
```
