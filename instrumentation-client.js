import * as Sentry from '@sentry/nextjs';
import { SENTRY_DSN } from './lib/sentry-dsn';

Sentry.init({
  dsn: SENTRY_DSN,
  tracesSampleRate: 0,
  environment: process.env.NODE_ENV,
});
