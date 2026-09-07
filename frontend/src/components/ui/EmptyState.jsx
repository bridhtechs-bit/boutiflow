import React from 'react';
import { Button } from './Button.jsx';

export const EmptyState = ({
  icon = '📦',
  title = 'Rien à afficher pour le moment',
  description,
  actionLabel,
  onAction
}) => {
  return (
    <div className="bf-card text-center p-4 my-3">
      <div style={{ fontSize: '3rem', lineHeight: 1 }} className="mb-2" aria-hidden="true">
        {icon}
      </div>
      <h3 className="h5 fw-bold mb-2">{title}</h3>
      {description && <p className="text-muted mb-3">{description}</p>}
      {actionLabel && onAction && (
        <div>
          <Button variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
