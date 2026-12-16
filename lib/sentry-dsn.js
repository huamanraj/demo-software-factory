// The DSN is a public ingest key, not a secret: it only lets a client send events
// to this one project. Set NEXT_PUBLIC_SENTRY_DSN to override it.
export const SENTRY_DSN =
  process.env.NEXT_PUBLIC_SENTRY_DSN ||
  'https://2b4f3c0a88d6036b623f7af8430fec0c@o4512604632317952.ingest.de.sentry.io/4512610668314704';
