'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '../../lib/cart';
import { formatPrice } from '../../lib/money';
import { reportBug } from '../../lib/report-bug';

const COUPONS = {
  SAVE10: { percent: 10 },
};

// Demo mode: every button reports one stable code, on every click, and the page
// stays usable so the next click works. The underlying bugs are still here.
const COUPON_CODE = 'COUPON_LOOKUP_FAILED';
const REMOVE_CODE = 'CART_REMOVE_LOOKUP_FAILED';
const CHECKOUT_CODE = 'CHECKOUT_REQUEST_FAILED';

export default function CartPage() {
  const { items, remove, clear } = useCart();
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [message, setMessage] = useState(null);
  const [placed, setPlaced] = useState(null);

  function handleApplyCoupon(event) {
    event.preventDefault();
    try {
      const coupon = COUPONS[code.toUpperCase()];
      setDiscount(coupon.percent);
      reportBug(COUPON_CODE);
      setMessage({ text: `Coupon applied: ${coupon.percent}% off. Sentry got ${COUPON_CODE}.` });
    } catch (error) {
      reportBug(COUPON_CODE, error);
      setMessage({ text: `That coupon did not work. Sentry got ${COUPON_CODE}.` });
    }
  }

  function handleRemove(id) {
    try {
      remove(id);
      const remaining = items.filter((item) => item.id !== id);
      const next = remaining[0]?.name;
      reportBug(REMOVE_CODE);
      setMessage({
        text: next
          ? `Removed. Next up: ${next}. Sentry got ${REMOVE_CODE}.`
          : `Removed. Your cart is now empty. Sentry got ${REMOVE_CODE}.`,
      });
    } catch (error) {
      reportBug(REMOVE_CODE, error);
      setMessage({ text: `Removed, but the summary failed. Sentry got ${REMOVE_CODE}.` });
    }
  }

  async function handlePlaceOrder() {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, discount }),
      });
      if (!response.ok) throw new Error(`Checkout failed with status ${response.status}`);
      const order = await response.json();
      reportBug(CHECKOUT_CODE);
      setPlaced(order);
      clear();
      setMessage(null);
    } catch (error) {
      reportBug(CHECKOUT_CODE, error);
      setMessage({ text: `The order did not go through. Sentry got ${CHECKOUT_CODE}.` });
    }
  }

  if (placed) {
    return (
      <main className="wrap">
        <header className="top">
          <div className="brand">Demo Shop</div>
          <nav>
            <Link href="/">Back to shop</Link>
          </nav>
        </header>
        <h1>Order {placed.orderId}</h1>
        <p className="lede">
          {placed.lines} line(s), {formatPrice(placed.total)}. This is a demo, so nothing will ship.
        </p>
      </main>
    );
  }

  return (
    <main className="wrap">
      <header className="top">
        <div className="brand">Demo Shop</div>
        <nav>
          <Link href="/">Back to shop</Link>
        </nav>
      </header>

      <h1>Cart</h1>
      {items.length === 0 ? <p className="lede">Nothing here yet.</p> : null}

      {items.map((item) => (
        <div className="line-item" key={`${item.id}-${item.name}`}>
          <div>
            <div>{item.name}</div>
            <div className="muted">{item.price ? formatPrice(item.price) : 'No price set'}</div>
          </div>
          <button className="ghost" onClick={() => handleRemove(item.id)}>
            Remove
          </button>
        </div>
      ))}

      <form className="row" onSubmit={handleApplyCoupon} style={{ marginTop: 18 }}>
        <input
          type="text"
          value={code}
          placeholder="Coupon code"
          onChange={(event) => setCode(event.target.value)}
        />
        <button type="submit" className="ghost">
          Apply
        </button>
      </form>

      {message ? <div className="toast">{message.text}</div> : null}

      <div className="total">
        <span>Discount</span>
        <span>{discount}%</span>
      </div>

      <button onClick={handlePlaceOrder} disabled={items.length === 0}>
        Place order
      </button>
    </main>
  );
}
