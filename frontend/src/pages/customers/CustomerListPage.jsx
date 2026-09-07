import React, { useState, useEffect } from 'react';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { customerApi } from '../../services/api/customerApi.js';
import { CustomerCard } from '../../components/customers/CustomerCard.jsx';
import { PaymentModal } from '../../components/customers/PaymentModal.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';

export const CustomerListPage = () => {
  const { shop } = useAuth();
  const currency = shop?.currency || 'FCFA';

  const [customers, setCustomers] = useState([]);
  const [filterDebtOnly, setFilterDebtOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals
  const [activePaymentCustomer, setActivePaymentCustomer] = useState(null);
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [isSavingCustomer, setIsSavingCustomer] = useState(false);

  const loadCustomers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await customerApi.getCustomers({
        withDebt: filterDebtOnly ? 'true' : undefined
      });
      setCustomers(data);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des clients');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [filterDebtOnly]);

  const handleRecordPayment = (customer) => {
    setActivePaymentCustomer(customer);
  };

  const handlePaymentSuccess = async (customerId, amount) => {
    const updated = await customerApi.recordPayment(customerId, amount);
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, currentDebt: updated.currentDebt } : c))
    );
    return updated;
  };

  const handleCreateCustomerSubmit = async (e) => {
    e.preventDefault();
    if (!newCustName.trim()) return;
    setIsSavingCustomer(true);
    try {
      const created = await customerApi.createCustomer({
        name: newCustName.trim(),
        phone: newCustPhone.trim()
      });
      setCustomers((prev) => [created, ...prev]);
      setIsCreatingCustomer(false);
      setNewCustName('');
      setNewCustPhone('');
    } catch (err) {
      alert(err.message || 'Erreur lors de la création');
    } finally {
      setIsSavingCustomer(false);
    }
  };

  // Calculs dettes
  const totalDebt = customers.reduce((sum, c) => sum + (c.currentDebt || 0), 0);
  const debtorsCount = customers.filter((c) => (c.currentDebt || 0) > 0).length;

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone && c.phone.includes(search))
  );

  return (
    <div>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h2 className="h4 fw-bold mb-0">Crédits & Clients</h2>
          <span className="small text-muted">{customers.length} client(s) répertorié(s)</span>
        </div>
        <button
          type="button"
          onClick={() => setIsCreatingCustomer(true)}
          className="bf-btn bf-btn-primary py-2 px-3 bf-touch-target"
          style={{ minHeight: '44px' }}
        >
          <i className="bi bi-person-plus me-1"></i> Nouveau
        </button>
      </div>

      {/* Bannière Total des Créances */}
      <div
        className="bf-card p-3 mb-3 text-white"
        style={{
          background: 'linear-gradient(135deg, #C62828 0%, #D32F2F 100%)',
          borderRadius: '16px'
        }}
      >
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <span className="badge bg-white text-danger fw-bold mb-1">
              ⏳ Total des Dettes à Recouvrer
            </span>
            <div className="fs-3 fw-bold">
              {totalDebt.toLocaleString('fr-FR')} {currency}
            </div>
            <span className="small text-white-50">
              {debtorsCount} client(s) avec un solde impayé
            </span>
          </div>
          <span style={{ fontSize: '2.5rem' }}>💰</span>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="mb-3">
        <input
          type="search"
          className="form-control bf-input"
          placeholder="Rechercher par nom ou téléphone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Filtres Pilules */}
      <div className="d-flex gap-2 mb-3">
        <button
          type="button"
          onClick={() => setFilterDebtOnly(false)}
          className={`btn btn-sm ${
            !filterDebtOnly ? 'btn-primary text-white fw-bold' : 'btn-outline-secondary'
          }`}
          style={{ borderRadius: '20px', minHeight: '36px' }}
        >
          Tous les clients ({customers.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterDebtOnly(true)}
          className={`btn btn-sm ${
            filterDebtOnly ? 'btn-danger text-white fw-bold' : 'btn-outline-danger'
          }`}
          style={{ borderRadius: '20px', minHeight: '36px' }}
        >
          ⏳ Dettes en cours ({debtorsCount})
        </button>
      </div>

      {/* Liste des clients */}
      {isLoading ? (
        <LoadingState message="Chargement des clients..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadCustomers} />
      ) : filteredCustomers.length === 0 ? (
        <EmptyState
          icon="👥"
          title="Aucun client trouvé"
          description={
            filterDebtOnly
              ? 'Félicitations ! Aucun client n\'a de dette en cours actuellement.'
              : search
              ? 'Aucun client ne correspond à cette recherche.'
              : 'Votre boutique n\'a pas encore de clients enregistrés.'
          }
          actionLabel="+ Ajouter un client"
          onAction={() => setIsCreatingCustomer(true)}
        />
      ) : (
        <div>
          {filteredCustomers.map((cust) => (
            <CustomerCard
              key={cust.id}
              customer={cust}
              shop={shop}
              onRecordPayment={handleRecordPayment}
            />
          ))}
        </div>
      )}

      {/* Modal Encaisser un règlement */}
      {activePaymentCustomer && (
        <PaymentModal
          customer={activePaymentCustomer}
          shop={shop}
          onClose={() => setActivePaymentCustomer(null)}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {/* Modal Créer Nouveau Client */}
      {isCreatingCustomer && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom-0 pb-0">
                <h3 className="modal-title h5 fw-bold">Ajouter un nouveau client</h3>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Fermer"
                  onClick={() => setIsCreatingCustomer(false)}
                ></button>
              </div>
              <form onSubmit={handleCreateCustomerSubmit}>
                <div className="modal-body pt-2">
                  <FormField
                    id="new-cust-name"
                    label="Nom complet du client"
                    placeholder="Ex: Koffi Mensah, Tata Adjoa..."
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    required
                  />

                  <FormField
                    id="new-cust-phone"
                    label="Numéro WhatsApp ou d'appel"
                    type="tel"
                    inputMode="tel"
                    placeholder="Ex: 22890112233"
                    value={newCustPhone}
                    onChange={(e) => setNewCustPhone(e.target.value)}
                    helperText="Permet d'envoyer les reçus et les rappels de dette."
                  />
                </div>
                <div className="modal-footer border-top-0 pt-0">
                  <Button variant="outline" onClick={() => setIsCreatingCustomer(false)}>
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isSavingCustomer}
                    loadingText="Enregistrement..."
                  >
                    Enregistrer
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
