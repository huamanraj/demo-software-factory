'use client';

import { useState } from 'react';
import Link from 'next/link';
import { products } from '../lib/products';
import { useCart } from '../lib/cart';
import { formatPrice } from '../lib/money';
import { reportBug } from '../lib/report-bug';

// Demo mode: every button reports one stable code, on every click, and the page
// stays usable so the next click works. The underlying bugs are still here.
const SEARCH_CODE = 'SEARCH_BAD_PATTERN';

function addCodeFor(product) {
  return product.id === 'mystery' ? 'CART_TOTAL_FAILED' : `ADD_TO_CART_${product.id.toUpperCase()}_FAILED`;
}

export default function HomePage() {
  const { items, add } = useCart();
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState(null);

  function handleAdd(product) {
    const code = addCodeFor(product);
    try {
      add(product);
      const all = [...items, product];
      const prices = all.map((item) => Number(item.price.toFixed(2)));
      const total = prices.reduce((sum, price) => sum + price, 0);
      reportBug(code);
      setMessage({ text: `Added ${product.name}. Cart total ${formatPrice(total)}. Sentry got ${code}.` });
    } catch (error) {
      reportBug(code, error);
      setMessage({ text: `Added ${product.name}, but the total could not be worked out. Sentry got ${code}.` });
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    try {
      const pattern = new RegExp(search, 'i');
      const matches = products.filter((product) => pattern.test(product.name));
      reportBug(SEARCH_CODE);
      setMessage({ text: `${matches.length} of ${products.length} products match. Sentry got ${SEARCH_CODE}.` });
    } catch (error) {
      reportBug(SEARCH_CODE, error);
      setMessage({ text: `That search could not be run. Sentry got ${SEARCH_CODE}.` });
    }
  }

  function handleNotify(product) {
    const code = 'PRODUCT_NOTIFY_MISSING';
    try {
      product.onNotify();
      reportBug(code);
      setMessage({ text: `Notification saved for ${product.name}. Sentry got ${code}.` });
    } catch (error) {
      reportBug(code, error);
      setMessage({ text: `Could not save that notification. Sentry got ${code}.` });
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
        Every button here reports an error to Sentry, on every click, and the page stays usable. The README lists
        each button and the error name it produces.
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

      {message ? <div className="toast">{message.text}</div> : null}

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
