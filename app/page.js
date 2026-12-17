'use client';

import { createElement as h, useState } from 'react';
import Link from 'next/link';
import { products } from '../lib/products';
import { useCart } from '../lib/cart';
import { formatPrice } from '../lib/money';
import { reportBug } from '../lib/report-bug';

// Demo mode: buttons report one stable code, on every click, and the page
// stays usable so the next click works. The dripper and beans add-to-cart
// actions are exceptions: they perform normally without generating a demo error.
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
    const shouldReport = product.id !== 'dripper' && product.id !== 'beans';
    try {
      add(product);
      const all = [...items, product];
      const prices = all.map((item) => Number(item.price.toFixed(2)));
      const total = prices.reduce((sum, price) => sum + price, 0);
      if (shouldReport) reportBug(code);
      setMessage({
        text: shouldReport
          ? `Added ${product.name}. Cart total ${formatPrice(total)}. Sentry got ${code}.`
          : `Added ${product.name}. Cart total ${formatPrice(total)}.`,
      });
    } catch (error) {
      if (shouldReport) reportBug(code, error);
      setMessage({
        text: shouldReport
          ? `Added ${product.name}, but the total could not be worked out. Sentry got ${code}.`
          : `Added ${product.name}, but the total could not be worked out.`,
      });
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    try {
      const query = search.toLowerCase();
      const matches = products.filter((product) => product.name.toLowerCase().includes(query));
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

  return h(
    'main',
    { className: 'wrap' },
    h(
      'header',
      { className: 'top' },
      h(
        'div',
        { className: 'brand' },
        'Demo Shop ',
        h('span', null, '· coffee gear'),
      ),
      h('nav', null, h(Link, { href: '/cart' }, `Cart (${items.length})`)),
    ),
    h('h1', null, 'Small gear, good coffee'),
    h(
      'p',
      { className: 'lede' },
      'Most buttons here report an error to Sentry, on every click, and the page stays usable. The README lists each button and the error name it produces.',
    ),
    h(
      'form',
      { className: 'row', onSubmit: handleSearch, style: { marginBottom: 20 } },
      h('input', {
        type: 'text',
        value: search,
        placeholder: 'Search products',
        onChange: (event) => setSearch(event.target.value),
      }),
      h('button', { type: 'submit', className: 'ghost' }, 'Search'),
    ),
    message ? h('div', { className: 'toast' }, message.text) : null,
    h(
      'div',
      { className: 'grid' },
      products.map((product) =>
        h(
          'article',
          { className: 'card', key: product.id },
          h('div', { className: 'emoji' }, product.emoji),
          h('h3', null, product.name),
          h('p', { className: 'blurb' }, product.blurb),
          h('div', { className: 'price' }, product.price ? formatPrice(product.price) : 'Price on request'),
          product.soldOut
            ? h('button', { className: 'ghost', onClick: () => handleNotify(product) }, 'Notify me')
            : h('button', { onClick: () => handleAdd(product) }, 'Add to cart'),
        ),
      ),
    ),
  );
}
