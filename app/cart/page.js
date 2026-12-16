'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '../../lib/cart';
import { formatPrice } from '../../lib/money';
import { reportBug } from '../../lib/report-bug';

const COUPONS = {
  SAVE10: { percent: 10 },
};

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
      setMessage({ kind: 'ok', text: `Coupon applied: ${coupon.percent}% off.` });
    } catch (error) {
      reportBug('COUPON_LOOKUP_FAILED', error);
      setMessage({ kind: 'error', text: 'That coupon did not work. The error went to Sentry.' });
    }
  }

  function handleRemove(id) {
    try {
      remove(id);
      const remaining = items.filter((item) => item.id !== id);
      setMessage({ kind: 'ok', text: `Removed. Next up: ${remaining[0].name}.` });
    } catch (error) {
      reportBug('CART_REMOVE_LOOKUP_FAILED', error);
      setMessage({ kind: 'error', text: 'Removed, but the summary failed. The error went to Sentry.' });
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
      setPlaced(order);
      clear();
      setMessage(null);
    } catch (error) {
      reportBug('CHECKOUT_REQUEST_FAILED', error);
      setMessage({ kind: 'error', text: 'The order did not go through. The error went to Sentry.' });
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

      {message ? <div className={message.kind === 'error' ? 'toast error' : 'toast'}>{message.text}</div> : null}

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
