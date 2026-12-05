import React from 'react';
import ReactDOM from 'react-dom/client';
import * as Sentry from '@sentry/react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/tokens.css';
import './styles/globals.css';
import './styles/components.css';
import { App } from './app/App.jsx';

if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
    tracesSampleRate: Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE || 0),
    beforeSend(event) {
      if (event.request) {
        event.request.headers = {};
        event.request.cookies = undefined;
        event.request.data = undefined;
        if (event.request.url) {
          event.request.url = event.request.url.split('?')[0];
        }
      }
      return event;
    },
    beforeBreadcrumb(breadcrumb) {
      if (breadcrumb.data) {
        breadcrumb.data = Object.fromEntries(
          Object.entries(breadcrumb.data).map(([key, value]) => [
            key,
            /password|passwd|secret|token|authorization|cookie|credit.?card|card.?number|cvv|cvc/i.test(key)
              ? '[REDACTED]'
              : value
          ])
        );
      }
      return breadcrumb;
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
