import React from 'react';

export const LoadingState = ({ message = 'Chargement en cours...' }) => {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center p-4 text-center"
      style={{ minHeight: '160px' }}
      role="status"
      aria-live="polite"
    >
      <div
        className="spinner-border mb-3"
        style={{ color: 'var(--bf-primary)', width: '2.5rem', height: '2.5rem' }}
        role="status"
      >
        <span className="visually-hidden">Chargement...</span>
      </div>
      <p className="mb-0 text-muted fw-semibold">{message}</p>
    </div>
  );
};
