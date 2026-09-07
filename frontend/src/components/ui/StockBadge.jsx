import React from 'react';

export const StockBadge = ({ stock = 0, lowStockThreshold = 3 }) => {
  if (stock <= 0) {
    return (
      <span className="bf-badge bf-badge-danger" role="status">
        <span aria-hidden="true">🔴</span>
        <span>Rupture de stock (0)</span>
      </span>
    );
  }

  if (stock <= lowStockThreshold) {
    return (
      <span className="bf-badge bf-badge-warning" role="status">
        <span aria-hidden="true">⚠️</span>
        <span>Stock faible ({stock})</span>
      </span>
    );
  }

  return (
    <span className="bf-badge bf-badge-success" role="status">
      <span aria-hidden="true">🟢</span>
      <span>Disponible ({stock})</span>
    </span>
  );
};
