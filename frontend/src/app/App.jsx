import React from 'react';
import * as Sentry from '@sentry/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './providers/AuthProvider.jsx';
import { AppRoutes } from './routes.jsx';

export const App = () => {
  return (
    <Sentry.ErrorBoundary
      fallback={({ resetError }) => (
        <main className="container py-5 text-center" role="alert">
          <h1 className="h4 fw-bold text-danger">Oups ! Une erreur est survenue</h1>
          <p className="text-muted">Rechargez la page pour reprendre votre activité.</p>
          <button className="btn btn-primary" type="button" onClick={resetError}>
            Réessayer
          </button>
        </main>
      )}
    >
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </Sentry.ErrorBoundary>
  );
};
