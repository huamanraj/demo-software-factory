import './globals.css';
import { CartProvider } from '../lib/cart';

export const metadata = {
  title: 'Demo Shop',
  description: 'A tiny storefront used to test error tracking and fixes.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
