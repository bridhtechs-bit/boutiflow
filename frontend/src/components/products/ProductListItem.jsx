import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { StockBadge } from '../ui/StockBadge.jsx';
import { QuantityStepper } from '../forms/QuantityStepper.jsx';

export const ProductListItem = ({
  product,
  currency = 'FCFA',
  onAdjustStock,
  onDelete
}) => {
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleStep = async (delta) => {
    if (!onAdjustStock) return;
    setIsAdjusting(true);
    try {
      await onAdjustStock(product.id, delta);
    } finally {
      setIsAdjusting(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!window.confirm(`Supprimer définitivement "${product.name}" ?`)) {
      return;
    }
    setIsDeleting(true);
    try {
      await onDelete(product.id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bf-card p-3 mb-2">
      <div className="d-flex align-items-start gap-3">
        {/* Thumbnail Image ou icône */}
        <div
          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: '64px',
            height: '64px',
            backgroundColor: 'var(--bf-bg-page)',
            border: '1px solid var(--bf-border)',
            overflow: 'hidden'
          }}
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <span style={{ fontSize: '1.75rem' }} aria-hidden="true">
              📦
            </span>
          )}
        </div>

        {/* Détails Produit */}
        <div className="flex-grow-1 min-w-0">
          <div className="d-flex justify-content-between align-items-start">
            <h3 className="h6 fw-bold mb-1 text-truncate pe-2">{product.name}</h3>
            <div className="d-flex gap-1">
              <Link
                to={`/products/${product.id}/edit`}
                className="btn btn-sm btn-outline-secondary p-1"
                aria-label={`Modifier ${product.name}`}
                style={{ width: '32px', height: '32px' }}
              >
                <i className="bi bi-pencil" aria-hidden="true"></i>
              </Link>
              <button
                type="button"
                onClick={handleDeleteClick}
                disabled={isDeleting}
                className="btn btn-sm btn-outline-danger p-1"
                aria-label={`Supprimer ${product.name}`}
                style={{ width: '32px', height: '32px' }}
              >
                <i className="bi bi-trash" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          {/* Prix et Marge */}
          <div className="d-flex align-items-baseline gap-2 mb-2">
            <span className="fw-bold fs-5" style={{ color: 'var(--bf-primary)' }}>
              {product.price?.toLocaleString('fr-FR')} {currency}
            </span>
            <span className="small text-muted">
              (Achat : {product.purchasePrice?.toLocaleString('fr-FR')} | Marge : +{product.margin?.toLocaleString('fr-FR')})
            </span>
          </div>

          {/* Badge Stock & Contrôle Tactile Rapide */}
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 pt-2 border-top">
            <StockBadge stock={product.stock} lowStockThreshold={product.lowStockThreshold} />

            <div className="d-flex align-items-center gap-2">
              <span className="small text-muted fw-semibold">Stock :</span>
              <QuantityStepper
                value={product.stock}
                min={0}
                onIncrement={() => handleStep(1)}
                onDecrement={() => handleStep(-1)}
                isLoading={isAdjusting}
                ariaLabel={`Ajuster le stock de ${product.name}`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
