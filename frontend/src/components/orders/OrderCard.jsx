import React from 'react';

export const OrderCard = ({ order, currency = 'FCFA', onSelect }) => {
  const dateFormatted = new Date(order.createdAt).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });

  const getPaymentBadge = () => {
    switch (order.paymentStatus) {
      case 'paid':
        return (
          <span className="bf-badge bf-badge-success">
            <span aria-hidden="true">✓</span> Payé comptant
          </span>
        );
      case 'credit':
        return (
          <span className="bf-badge bf-badge-danger">
            <span aria-hidden="true">⏳</span> À crédit ({order.debtAmount?.toLocaleString('fr-FR')} {currency})
          </span>
        );
      case 'partial':
        return (
          <span className="bf-badge bf-badge-warning">
            <span aria-hidden="true">⚠️</span> Acompte ({order.debtAmount?.toLocaleString('fr-FR')} restant)
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className="bf-card p-3 mb-2"
      style={{ cursor: onSelect ? 'pointer' : 'default' }}
      onClick={() => onSelect && onSelect(order)}
    >
      <div className="d-flex justify-content-between align-items-start mb-2">
        <div>
          <span className="text-muted small d-block">{dateFormatted}</span>
          <h3 className="h6 fw-bold mb-0">
            {order.customerSnapshot?.name && order.customerSnapshot.name !== 'Client anonyme'
              ? order.customerSnapshot.name
              : 'Vente au comptoir'}
          </h3>
        </div>
        {getPaymentBadge()}
      </div>

      {/* Articles résumés */}
      <div className="small text-muted mb-2 text-truncate">
        {order.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
      </div>

      <div className="d-flex justify-content-between align-items-baseline pt-2 border-top">
        <span className="small text-muted">
          Bénéfice : <strong className="text-success">+{order.profit?.toLocaleString('fr-FR')} {currency}</strong>
        </span>
        <span className="fw-bold fs-5" style={{ color: 'var(--bf-primary)' }}>
          {order.total?.toLocaleString('fr-FR')} {currency}
        </span>
      </div>
    </div>
  );
};
