import React, { useState, useEffect } from 'react';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { supplierApi } from '../../services/api/supplierApi.js';
import { SupplierCard } from '../../components/suppliers/SupplierCard.jsx';
import { RestockModal } from '../../components/suppliers/RestockModal.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';

export const SupplierListPage = () => {
  const { shop } = useAuth();

  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals
  const [activeRestockSupplier, setActiveRestockSupplier] = useState(null);
  const [isCreatingSupplier, setIsCreatingSupplier] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [productsSuppliedInput, setProductsSuppliedInput] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadSuppliers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await supplierApi.getSuppliers();
      setSuppliers(data);
    } catch (err) {
      setError(err.message || 'Impossible de charger la liste des fournisseurs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setIsSaving(true);

    try {
      const productsArr = productsSuppliedInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const created = await supplierApi.createSupplier({
        name: name.trim(),
        phone: phone.trim(),
        productsSupplied: productsArr,
        notes: notes.trim()
      });

      setSuppliers((prev) => [created, ...prev]);
      setIsCreatingSupplier(false);
      setName('');
      setPhone('');
      setProductsSuppliedInput('');
      setNotes('');
    } catch (err) {
      alert(err.message || 'Erreur lors de la création');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestockSuccess = () => {
    loadSuppliers();
  };

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.phone && s.phone.includes(search))
  );

  return (
    <div>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h2 className="h4 fw-bold mb-0">Fournisseurs & Réassort</h2>
          <span className="small text-muted">{suppliers.length} partenaire(s)</span>
        </div>
        <button
          type="button"
          onClick={() => setIsCreatingSupplier(true)}
          className="bf-btn bf-btn-primary py-2 px-3 bf-touch-target"
          style={{ minHeight: '44px' }}
        >
          <i className="bi bi-person-plus me-1"></i> Nouveau
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="mb-3">
        <input
          type="search"
          className="form-control bf-input"
          placeholder="🔍 Rechercher un fournisseur..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Liste des fournisseurs */}
      {isLoading ? (
        <LoadingState message="Chargement des fournisseurs..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadSuppliers} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🚚"
          title="Aucun fournisseur enregistré"
          description={
            search
              ? 'Aucun fournisseur ne correspond à votre recherche.'
              : 'Enregistrez vos fournisseurs pour réapprovisionner vos stocks facilement.'
          }
          actionLabel="+ Ajouter mon premier fournisseur"
          onAction={() => setIsCreatingSupplier(true)}
        />
      ) : (
        <div>
          {filtered.map((s) => (
            <SupplierCard
              key={s.id}
              supplier={s}
              onRestock={(sup) => setActiveRestockSupplier(sup)}
            />
          ))}
        </div>
      )}

      {/* Modal Réapprovisionnement */}
      {activeRestockSupplier && (
        <RestockModal
          supplier={activeRestockSupplier}
          shop={shop}
          onClose={() => setActiveRestockSupplier(null)}
          onSuccess={handleRestockSuccess}
        />
      )}

      {/* Modal Créer Fournisseur */}
      {isCreatingSupplier && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom-0 pb-0">
                <h3 className="modal-title h5 fw-bold">Nouveau Fournisseur</h3>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Fermer"
                  onClick={() => setIsCreatingSupplier(false)}
                ></button>
              </div>

              <form onSubmit={handleCreateSubmit}>
                <div className="modal-body pt-2">
                  <FormField
                    id="supplier-name"
                    label="Nom du fournisseur ou de l'entreprise"
                    placeholder="Ex: Établissements Aladji, Grossiste Port..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />

                  <FormField
                    id="supplier-phone"
                    label="Numéro de téléphone / WhatsApp"
                    type="tel"
                    inputMode="tel"
                    placeholder="Ex: 22890112233"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />

                  <FormField
                    id="supplier-products"
                    label="Articles fournis (séparés par des virgules)"
                    placeholder="Ex: Chemises, Pantalons, Chaussures..."
                    value={productsSuppliedInput}
                    onChange={(e) => setProductsSuppliedInput(e.target.value)}
                    helperText="Facilite le filtrage lors des commandes de réassort."
                  />

                  <FormField
                    id="supplier-notes"
                    label="Emplacement / Notes"
                    placeholder="Ex: Hangar 4 au grand marché, ouvert du lundi au samedi..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="modal-footer border-top-0 pt-0">
                  <Button variant="outline" onClick={() => setIsCreatingSupplier(false)}>
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isSaving}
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
