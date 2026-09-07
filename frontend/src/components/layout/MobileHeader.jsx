import React from 'react';
import { useAuth } from '../../app/providers/AuthProvider.jsx';

export const MobileHeader = ({ title }) => {
  const { user, shop, logout } = useAuth();

  return (
    <header className="bf-header" role="banner">
      <div className="d-flex align-items-center gap-2">
        <span
          className="d-inline-flex align-items-center justify-content-center rounded-circle"
          style={{
            width: '36px',
            height: '36px',
            backgroundColor: 'var(--bf-primary-light)',
            color: 'var(--bf-primary-dark)',
            fontWeight: 'bold',
            fontSize: '1.1rem'
          }}
          aria-hidden="true"
        >
          ⚡
        </span>
        <div>
          <h1 className="bf-header-title" style={{ fontSize: '1.1rem' }}>
            {title || shop?.name || 'BoutiFlow'}
          </h1>
          {shop && (
            <span
              className="text-muted"
              style={{ fontSize: '0.75rem', display: 'block', lineHeight: 1 }}
            >
              {shop.isPublished ? '🟢 En ligne' : '⚪ Hors ligne'}
            </span>
          )}
        </div>
      </div>

      <div className="d-flex align-items-center gap-2">
        <button
          onClick={logout}
          className="btn btn-sm btn-outline-secondary bf-touch-target p-2"
          aria-label="Se déconnecter"
          title="Se déconnecter"
          style={{ minWidth: '40px', minHeight: '40px', borderRadius: '8px' }}
        >
          <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
        </button>
      </div>
    </header>
  );
};
