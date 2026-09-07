import React from 'react';

export const ProductMarginPreview = ({
  purchasePrice = 0,
  price = 0,
  currency = 'FCFA'
}) => {
  const pPrice = Number(purchasePrice) || 0;
  const sPrice = Number(price) || 0;
  const margin = sPrice - pPrice;
  const marginPercent = pPrice > 0 ? Math.round((margin / pPrice) * 100) : 0;

  const isPositive = margin >= 0;

  return (
    <div
      className="p-3 rounded-3 mb-3 border"
      style={{
        backgroundColor: isPositive ? 'var(--bf-primary-light)' : 'var(--bf-danger-bg)',
        borderColor: isPositive ? '#A5D6A7' : '#FFCDD2'
      }}
      role="region"
      aria-label="Calculateur indicatif de marge commerciale"
    >
      <div className="d-flex justify-content-between align-items-center mb-1">
        <span className="small text-muted fw-semibold">Prix d'achat :</span>
        <span className="fw-semibold">
          {pPrice.toLocaleString('fr-FR')} {currency}
        </span>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="small text-muted fw-semibold">Prix de vente :</span>
        <span className="fw-bold">
          {sPrice.toLocaleString('fr-FR')} {currency}
        </span>
      </div>

      <div className="pt-2 border-top d-flex justify-content-between align-items-center">
        <span className="fw-bold" style={{ color: isPositive ? 'var(--bf-primary-dark)' : 'var(--bf-danger)' }}>
          {isPositive ? '📈 Bénéfice estimé par unité :' : '⚠️ Attention (Vente à perte) :'}
        </span>
        <span className="fw-bold fs-6" style={{ color: isPositive ? 'var(--bf-primary-dark)' : 'var(--bf-danger)' }}>
          {margin.toLocaleString('fr-FR')} {currency}{' '}
          {pPrice > 0 && (
            <small className="fw-semibold" style={{ fontSize: '0.8rem' }}>
              ({marginPercent > 0 ? `+${marginPercent}%` : `${marginPercent}%`})
            </small>
          )}
        </span>
      </div>
    </div>
  );
};
