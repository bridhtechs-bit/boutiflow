import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { customerApi } from '../../services/api/customerApi.js';
import { PaymentModal } from '../../components/customers/PaymentModal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';

export const CustomerDetailPage = () => {
  const { id } = useParams();
  const { shop } = useAuth();
  const currency = shop?.currency || 'FCFA';

  const [customerData, setCustomerData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const loadCustomer = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await customerApi.getCustomerById(id);
      setCustomerData(data);
    } catch (err) {
      setError(err.message || 'Impossible de charger la fiche client');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCustomer();
  }, [id]);

  if (isLoading) return <LoadingState message="Chargement de la fiche client..." />;
  if (error) return <ErrorState message={error} onRetry={loadCustomer} />;
  if (!customerData) return null;

  const { customer, orders = [] } = customerData;
  const hasDebt = (customer.currentDebt || 0) > 0;

  const handlePaymentSuccess = async (customerId, amount) => {
    const updated = await customerApi.recordPayment(customerId, amount);
    await loadCustomer();
    return updated;
  };

  const cleanPhone = customer.phone?.replace(/[^0-9]/g, '') || '';
  const whatsappReminderUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        `Bonjour ${customer.name}, j'espère que vous allez bien. Petit rappel amical concernant votre solde restant de ${customer.currentDebt.toLocaleString(
          'fr-FR'
        )} ${currency} chez ${shop?.name || 'votre boutique'}. Merci et bonne journée !`
      )}`
    : '';

  return (
    <div>
      {/* Header avec retour */}
      <div className="d-flex align-items-center gap-2 mb-3">
        <Link to="/customers" className="btn btn-sm btn-outline-secondary p-2" aria-label="Retour aux clients">
          <i className="bi bi-arrow-left" aria-hidden="true"></i>
        </Link>
        <h2 className="h5 fw-bold mb-0">Fiche Client</h2>
      </div>

      {/* Profil Client */}
      <div className="bf-card p-3 mb-3 text-center">
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
          style={{
            width: '64px',
            height: '64px',
            backgroundColor: 'var(--bf-primary-light)',
            fontSize: '1.75rem',
            color: 'var(--bf-primary-dark)'
          }}
        >
          👤
        </div>
        <h3 className="h5 fw-bold mb-1">{customer.name}</h3>
        {customer.phone ? (
          <div className="d-flex justify-content-center gap-2 mt-2">
            <a
              href={`tel:${customer.phone}`}
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-telephone"></i> Appeler
            </a>
            <a
              href={`https://wa.me/${cleanPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-success d-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-whatsapp"></i> WhatsApp
            </a>
          </div>
        ) : (
          <span className="small text-muted">Aucun numéro renseigné</span>
        )}

        <div className="row g-2 mt-3 pt-3 border-top text-center">
          <div className="col-6">
            <span className="small text-muted d-block">Achats effectués</span>
            <strong className="fs-6">{customer.totalOrders || 0} commande(s)</strong>
          </div>
          <div className="col-6">
            <span className="small text-muted d-block">Total dépensé</span>
            <strong className="fs-6 text-primary">
              {(customer.totalSpent || 0).toLocaleString('fr-FR')} {currency}
            </strong>
          </div>
        </div>
      </div>

      {/* État de la dette / créance */}
      <div
        className="bf-card p-3 mb-3"
        style={{
          borderLeft: hasDebt ? '6px solid var(--bf-danger)' : '6px solid var(--bf-primary)',
          backgroundColor: hasDebt ? '#FFF8F8' : '#F9FFF9'
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div>
            <span className="small text-muted fw-semibold text-uppercase">Statut Financier</span>
            <h4 className="h5 fw-bold mb-0" style={{ color: hasDebt ? 'var(--bf-danger)' : 'var(--bf-primary)' }}>
              {hasDebt
                ? `Dette active : ${customer.currentDebt.toLocaleString('fr-FR')} ${currency}`
                : 'Solde à jour (0 FCFA)'}
            </h4>
          </div>
          <span style={{ fontSize: '2rem' }}>{hasDebt ? '⏳' : '✅'}</span>
        </div>

        {hasDebt && (
          <div className="d-flex gap-2 mt-3">
            <Button
              variant="primary"
              className="flex-grow-1"
              onClick={() => setShowPaymentModal(true)}
            >
              💰 Encaisser un règlement
            </Button>
            {cleanPhone && (
              <a
                href={whatsappReminderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bf-btn bf-btn-whatsapp text-decoration-none px-3"
                title="Envoyer un rappel poli"
              >
                <i className="bi bi-whatsapp me-1"></i> Relancer
              </a>
            )}
          </div>
        )}
      </div>

      {/* Historique des remboursements */}
      <div className="bf-card p-3 mb-3">
        <h4 className="h6 fw-bold mb-3">Historique des règlements reçus</h4>
        {(!customer.paymentHistory || customer.paymentHistory.length === 0) ? (
          <p className="small text-muted mb-0 text-center py-2">
            Aucun remboursement enregistré pour le moment.
          </p>
        ) : (
          <div className="list-group list-group-flush">
            {customer.paymentHistory.map((p, idx) => (
              <div
                key={idx}
                className="list-group-item d-flex justify-content-between align-items-center px-0 py-2"
              >
                <div>
                  <span className="fw-semibold text-success d-block">
                    +{p.amount.toLocaleString('fr-FR')} {currency}
                  </span>
                  <span className="small text-muted">
                    {new Date(p.paymentDate).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <span className="badge bg-light text-dark border">Reçu ✓</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Historique des achats */}
      <div className="bf-card p-3 mb-3">
        <h4 className="h6 fw-bold mb-3">Achats réalisés ({orders.length})</h4>
        {orders.length === 0 ? (
          <p className="small text-muted mb-0 text-center py-2">
            Aucun achat enregistré.
          </p>
        ) : (
          <div className="list-group list-group-flush">
            {orders.map((order) => (
              <div key={order.id} className="list-group-item px-0 py-2">
                <div className="d-flex justify-content-between mb-1">
                  <span className="small text-muted">
                    {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                  <span className="fw-bold">
                    {order.total.toLocaleString('fr-FR')} {currency}
                  </span>
                </div>
                <div className="small text-truncate text-muted">
                  {order.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                </div>
                {order.debtAmount > 0 && (
                  <span className="badge bg-danger-subtle text-danger mt-1">
                    Dette restant sur cette vente : {order.debtAmount.toLocaleString('fr-FR')} {currency}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal d'encaissement */}
      {showPaymentModal && (
        <PaymentModal
          customer={customer}
          shop={shop}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};
