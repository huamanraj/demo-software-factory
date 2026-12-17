# Demo Shop

A tiny Next.js storefront used as a test target. Browse products, add to cart, apply a coupon, place an order.

Most buttons report an error to Sentry, on every click, under a stable name of their own. The click still does its job, the page stays usable, and the next click works, so you can click the same button again and again. Adding the Ceramic Dripper to the cart is an exception and does not report a demo error.

## Buttons and the error each one produces

| Page | Button | Error name in Sentry |
|------|--------|----------------------|
| Shop | **Search** | `SEARCH_BAD_PATTERN` |
| Shop | **Add to cart** on Pour-over Kettle | `ADD_TO_CART_KETTLE_FAILED` |
| Shop | **Add to cart** on Hand Grinder | `ADD_TO_CART_GRINDER_FAILED` |
| Shop | **Add to cart** on Pocket Scale | `ADD_TO_CART_SCALE_FAILED` |
| Shop | **Add to cart** on Ethiopia Guji | `ADD_TO_CART_BEANS_FAILED` |
| Shop | **Add to cart** on Mystery Box | `CART_TOTAL_FAILED` |
| Shop | **Notify me** on Barista Server | `PRODUCT_NOTIFY_MISSING` |
| Cart | **Remove** on a line | `CART_REMOVE_LOOKUP_FAILED` |
| Cart | **Apply** a coupon | `COUPON_LOOKUP_FAILED` |
| Cart | **Place order** | `CHECKOUT_REQUEST_FAILED` |

Each reported event carries a `demo_bug` tag with the same code, so you can filter the project by button.

## The real bugs underneath

The always-on errors are demo wiring. Underneath them are ordinary bugs, so a fix has something to fix:

| Code | What is actually wrong |
|------|------------------------|
| `CART_TOTAL_FAILED` | The Mystery Box product has no `price`, and the cart total calls `price.toFixed(2)` on it. |
| `SEARCH_BAD_PATTERN` | The search box is passed straight to `new RegExp()`, so a query like `(` throws. |
| `PRODUCT_NOTIFY_MISSING` | The handler calls `product.onNotify()`, which does not exist on the product. |
| `CART_REMOVE_LOOKUP_FAILED` | The handler reads `remaining[0].name` after the list is empty. |
| `COUPON_LOOKUP_FAILED` | The coupon is read from the map with no existence check, then `.percent` is read from `undefined`. |
| `CHECKOUT_REQUEST_FAILED` | The server route reads `item.sku` and the client sends `item.id`, so `/api/checkout` returns 500. |

When a bug is fixed, the demo error for that button still fires, because the point of this app is that every configured demo button produces an event. To turn the always-on errors off and leave only the real bugs, remove the `reportBug` calls in `app/page.js` and `app/cart/page.js`; the catches around them are the real error handling.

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
4. Vercel gives you a URL like `demo-software-factory.vercel.app`. Open it and click any button.

No environment variables are needed: the Sentry DSN is in `lib/sentry-dsn.js`, and a DSN is a public key that only lets a client send events to one project.

## Where the errors go

Sentry project: `demo-shop` in the `creozip` organization.

- Issues: https://creozip.sentry.io/projects/demo-shop/issues/
- Settings and DSN: https://creozip.sentry.io/settings/projects/demo-shop/keys/

Client errors arrive through `instrumentation-client.js`, server errors through `instrumentation.js` and `sentry.server.config.js`.

## Layout

```
app/page.js          product list, search, add to cart, notify
app/cart/page.js     cart, coupon, remove, place order
app/api/checkout/    the checkout endpoint
lib/products.js      the catalogue, including the product with no price
lib/cart.js          cart state in localStorage
lib/report-bug.js    sends an error to Sentry under its button's code
```
