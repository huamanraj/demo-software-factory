'use client';

import * as Sentry from '@sentry/nextjs';

export function reportBug(code, error) {
  error.name = code;
  Sentry.captureException(error, { tags: { demo_bug: code } });
}
