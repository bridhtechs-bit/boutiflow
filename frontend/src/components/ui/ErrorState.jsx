import React from 'react';
import { Button } from './Button.jsx';

export const ErrorState = ({
  message = 'Une erreur est survenue lors du chargement des informations.',
  onRetry
}) => {
  return (
    <div className="bf-card text-center p-4 my-3" style={{ borderColor: 'var(--bf-danger)' }} role="alert">
      <div style={{ fontSize: '2.5rem', lineHeight: 1 }} className="mb-2" aria-hidden="true">
        ⚠️
      </div>
      <h3 className="h6 fw-bold mb-2 text-danger">Oups ! Une erreur est survenue</h3>
      <p className="text-muted mb-3">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          🔄 Réessayer
        </Button>
      )}
    </div>
  );
};
