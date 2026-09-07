import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { orderApi } from '../../services/api/orderApi.js';
import { OrderCard } from '../../components/orders/OrderCard.jsx';
import { OrderReceiptModal } from '../../components/orders/OrderReceiptModal.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';

export const SalesHistoryPage = () => {
  const { shop } = useAuth();
  const currency = shop?.currency || 'FCFA';

  const [orders, setOrders] = useState([]);
  const [filterPayment, setFilterPayment] = useState(''); // '' | 'paid' | 'credit'
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await orderApi.getOrders({
        paymentStatus: filterPayment || undefined
      });
      setOrders(res.orders || []);
    } catch (err) {
      setError(err.message || 'Impossible de charger vos ventes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [filterPayment]);

  const totalVolume = orders.reduce((sum, o) => sum + o.total, 0);
  const totalProfit = orders.reduce((sum, o) => sum + (o.profit || 0), 0);

  return (
    <div>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h2 className="h4 fw-bold mb-0">Historique des ventes</h2>
          <span className="small text-muted">{orders.length} transaction(s)</span>
        </div>
        <Link
          to="/sales/new"
          className="bf-btn bf-btn-primary py-2 px-3 bf-touch-target"
          style={{ minHeight: '44px' }}
        >
          <i className="bi bi-plus-lg me-1"></i> Vendre
        </Link>
      </div>

      {/* Cartouche récapitulatif */}
      <div className="bf-card p-3 mb-3 bg-light">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <span className="small text-muted d-block">Chiffre d'affaires affiché :</span>
            <strong className="fs-5" style={{ color: 'var(--bf-primary)' }}>
              {totalVolume.toLocaleString('fr-FR')} {currency}
            </strong>
          </div>
          <div className="text-end">
            <span className="small text-muted d-block">Bénéfice estimé :</span>
            <strong className="fs-5 text-success">
              +{totalProfit.toLocaleString('fr-FR')} {currency}
            </strong>
          </div>
        </div>
      </div>

      {/* Filtres Pilules */}
      <div className="d-flex gap-2 mb-3 overflow-auto pb-1">
        <button
          type="button"
          onClick={() => setFilterPayment('')}
          className={`btn btn-sm ${
            filterPayment === '' ? 'btn-primary text-white fw-bold' : 'btn-outline-secondary'
          }`}
          style={{ borderRadius: '20px', minHeight: '36px' }}
        >
          Toutes ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterPayment('paid')}
          className={`btn btn-sm ${
            filterPayment === 'paid' ? 'btn-success text-white fw-bold' : 'btn-outline-secondary'
          }`}
          style={{ borderRadius: '20px', minHeight: '36px' }}
        >
          ✓ Payées comptant
        </button>
        <button
          type="button"
          onClick={() => setFilterPayment('credit')}
          className={`btn btn-sm ${
            filterPayment === 'credit' ? 'btn-danger text-white fw-bold' : 'btn-outline-secondary'
          }`}
          style={{ borderRadius: '20px', minHeight: '36px' }}
        >
          ⏳ À crédit
        </button>
      </div>

      {/* Liste des ventes */}
      {isLoading ? (
        <LoadingState message="Chargement de vos ventes..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="Aucune vente trouvée"
          description={
            filterPayment
              ? 'Aucune vente ne correspond à ce filtre.'
              : 'Vous n\'avez pas encore enregistré de vente dans votre boutique.'
          }
          actionLabel="+ Enregistrer ma première vente"
          onAction={() => (window.location.href = '/sales/new')}
        />
      ) : (
        <div>
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              currency={currency}
              onSelect={(o) => setSelectedOrder(o)}
            />
          ))}
        </div>
      )}

      {/* Modal Reçu de la vente sélectionnée */}
      {selectedOrder && (
        <OrderReceiptModal
          order={selectedOrder}
          shop={shop}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
};
