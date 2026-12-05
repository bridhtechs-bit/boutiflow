import * as Sentry from '@sentry/node';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';

if (env.SENTRY_DSN) {
  Sentry.init({
    dsn: env.SENTRY_DSN,
    environment: env.NODE_ENV,
    tracesSampleRate: env.SENTRY_TRACES_SAMPLE_RATE,
    sendDefaultPii: false
  });
}

const startServer = async () => {
  await connectDatabase();

  const app = createApp();

  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      severity: 'info',
      action: 'server.started',
      port: env.PORT,
      environment: env.NODE_ENV
    }));
  });
};

startServer().catch((err) => {
  Sentry.captureException(err);
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    severity: 'fatal',
    action: 'server.start_failed',
    error: err.message
  }));
  process.exit(1);
});
