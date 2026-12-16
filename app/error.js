'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <main className="wrap">
      <h1>This page broke</h1>
      <p className="lede">The error was sent to Sentry. You can try again.</p>
      <button onClick={() => reset()}>Try again</button>
    </main>
  );
}
