'use client';

import { useState } from 'react';
import Link from 'next/link';
import { products } from '../lib/products';
import { useCart } from '../lib/cart';
import { formatPrice } from '../lib/money';
import { reportBug } from '../lib/report-bug';

export default function HomePage() {
  const { items, add } = useCart();
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState(null);

  function handleAdd(product) {
    try {
      add(product);
      const all = [...items, product];
      const prices = all.map((item) => Number(item.price.toFixed(2)));
      const total = prices.reduce((sum, price) => sum + price, 0);
      setMessage({ kind: 'ok', text: `Added ${product.name}. Cart total ${formatPrice(total)}.` });
    } catch (error) {
      reportBug('CART_TOTAL_FAILED', error);
      setMessage({ kind: 'error', text: 'Could not add that to the cart. The error went to Sentry.' });
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    try {
      const pattern = new RegExp(search, 'i');
      const matches = products.filter((product) => pattern.test(product.name));
      setMessage({ kind: 'ok', text: `${matches.length} of ${products.length} products match.` });
    } catch (error) {
      reportBug('SEARCH_BAD_PATTERN', error);
      setMessage({ kind: 'error', text: 'That search could not be run. The error went to Sentry.' });
    }
  }

  function handleNotify(product) {
    try {
      product.onNotify();
    } catch (error) {
      reportBug('PRODUCT_NOTIFY_MISSING', error);
      setMessage({ kind: 'error', text: 'Could not save that notification. The error went to Sentry.' });
    }
  }

  return (
    <main className="wrap">
      <header className="top">
        <div className="brand">
          Demo Shop <span>· coffee gear</span>
        </div>
        <nav>
          <Link href="/cart">Cart ({items.length})</Link>
        </nav>
      </header>

      <h1>Small gear, good coffee</h1>
      <p className="lede">
        A tiny storefront with a handful of known bugs. Each one is listed in the README with the click that
        triggers it.
      </p>

      <form className="row" onSubmit={handleSearch} style={{ marginBottom: 20 }}>
        <input
          type="text"
          value={search}
          placeholder="Search products"
          onChange={(event) => setSearch(event.target.value)}
        />
        <button type="submit" className="ghost">
          Search
        </button>
      </form>

      {message ? <div className={message.kind === 'error' ? 'toast error' : 'toast'}>{message.text}</div> : null}

      <div className="grid">
        {products.map((product) => (
          <article className="card" key={product.id}>
            <div className="emoji">{product.emoji}</div>
            <h3>{product.name}</h3>
            <p className="blurb">{product.blurb}</p>
            <div className="price">{product.price ? formatPrice(product.price) : 'Price on request'}</div>
            {product.soldOut ? (
              <button className="ghost" onClick={() => handleNotify(product)}>
                Notify me
              </button>
            ) : (
              <button onClick={() => handleAdd(product)}>Add to cart</button>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
