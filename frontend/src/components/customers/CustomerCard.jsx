import React from 'react';
import { Link } from 'react-router-dom';

export const CustomerCard = ({ customer, shop, onRecordPayment }) => {
  const currency = shop?.currency || 'FCFA';
  const hasDebt = (customer.currentDebt || 0) > 0;

  // Lien et message de relance WhatsApp poli et amical
  const generateWhatsAppReminderUrl = () => {
    const phone = customer.phone?.replace(/[^0-9]/g, '') || '';
    const text = `Bonjour ${customer.name}, j'espère que vous vous portez bien. Petit rappel amical concernant votre solde restant de *${customer.currentDebt.toLocaleString('fr-FR')} ${currency}* chez *${shop?.name || 'votre boutique'}*. Merci et excellente journée !`;

    return phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="bf-card p-3 mb-2">
      <div className="d-flex justify-content-between align-items-start mb-2">
        <div>
          <Link
            to={`/customers/${customer.id}`}
            className="text-decoration-none text-dark fw-bold fs-6 d-block mb-1"
          >
            {customer.name}
          </Link>
          {customer.phone && (
            <a
              href={`tel:${customer.phone}`}
              className="small text-muted text-decoration-none d-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-telephone" aria-hidden="true"></i>
              {customer.phone}
            </a>
          )}
        </div>

        {/* Badge de dette accessible */}
        {hasDebt ? (
          <span className="bf-badge bf-badge-danger" role="status">
            <span aria-hidden="true">⏳</span> Doit {customer.currentDebt.toLocaleString('fr-FR')} {currency}
          </span>
        ) : (
          <span className="bf-badge bf-badge-success" role="status">
            <span aria-hidden="true">✓</span> À jour
          </span>
        )}
      </div>

      {/* Résumé commandes & dépenses */}
      <div className="d-flex gap-3 small text-muted mb-3 pt-1">
        <span>
          <strong>{customer.totalOrders || 0}</strong> achat(s)
        </span>
        <span>
          Total dépensé : <strong>{(customer.totalSpent || 0).toLocaleString('fr-FR')} {currency}</strong>
        </span>
      </div>

      {/* Boutons d'actions rapides tactiles */}
      <div className="d-flex gap-2 pt-2 border-top">
        {hasDebt ? (
          <>
            <button
              type="button"
              className="btn btn-sm btn-primary flex-grow-1 bf-touch-target"
              onClick={() => onRecordPayment(customer)}
              style={{ minHeight: '40px' }}
            >
              💰 Encaisser
            </button>
            <a
              href={generateWhatsAppReminderUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-success flex-grow-1 bf-touch-target text-decoration-none d-inline-flex align-items-center justify-content-center"
              style={{ minHeight: '40px' }}
            >
              <i className="bi bi-whatsapp me-1"></i> Relancer
            </a>
          </>
        ) : (
          <Link
            to={`/customers/${customer.id}`}
            className="btn btn-sm btn-outline-secondary w-100 bf-touch-target"
            style={{ minHeight: '40px' }}
          >
            Voir la fiche client →
          </Link>
        )}
      </div>
    </div>
  );
};
