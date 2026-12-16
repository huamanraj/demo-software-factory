'use client';

import { createElement as h, useState } from 'react';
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
    const query = search.toLowerCase();
    const matches = products.filter((product) => product.name.toLowerCase().includes(query));
    setMessage({ kind: 'ok', text: `${matches.length} of ${products.length} products match.` });
  }

  function handleNotify(product) {
    try {
      product.onNotify();
    } catch (error) {
      reportBug('PRODUCT_NOTIFY_MISSING', error);
      setMessage({ kind: 'error', text: 'Could not save that notification. The error went to Sentry.' });
    }
  }

  return h(
    'main',
    { className: 'wrap' },
    h(
      'header',
      { className: 'top' },
      h('div', { className: 'brand' }, 'Demo Shop ', h('span', null, '· coffee gear')),
      h('nav', null, h(Link, { href: '/cart' }, `Cart (${items.length})`)),
    ),
    h('h1', null, 'Small gear, good coffee'),
    h(
      'p',
      { className: 'lede' },
      'A tiny storefront with a handful of known bugs. Each one is listed in the README with the click that triggers it.',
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
    message
      ? h('div', { className: message.kind === 'error' ? 'toast error' : 'toast' }, message.text)
      : null,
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
