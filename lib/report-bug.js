'use client';

import * as Sentry from '@sentry/nextjs';

// Each button keeps a stable error name, so the issue title in Sentry says which
// button fired, and the tags let you filter the project by button.
export function reportBug(code, cause) {
  const error = cause instanceof Error ? cause : new Error(`Demo error from the ${code} button`);
  error.name = code;
  Sentry.captureException(error, { tags: { demo_bug: code } });
  return code;
}
