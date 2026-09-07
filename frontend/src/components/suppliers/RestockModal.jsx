import React, { useState, useEffect } from 'react';
import { productApi } from '../../services/api/productApi.js';
import { supplierApi } from '../../services/api/supplierApi.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';

export const RestockModal = ({ supplier, shop, onClose, onSuccess }) => {
  if (!supplier) return null;

  const currency = shop?.currency || 'FCFA';

  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(10);
  const [purchasePrice, setPurchasePrice] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successInfo, setSuccessInfo] = useState(null);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await productApi.getProducts();
        setProducts(data);
        if (data.length > 0) {
          setSelectedProductId(data[0].id);
          setPurchasePrice(data[0].purchasePrice || '');
        }
      } catch (err) {
        setError(err.message || 'Impossible de charger la liste des articles');
      } finally {
        setIsLoadingProducts(false);
      }
    };
    loadProducts();
  }, []);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const handleProductChange = (productId) => {
    setSelectedProductId(productId);
    const p = products.find((prod) => prod.id === productId);
    if (p) {
      setPurchasePrice(p.purchasePrice || '');
    }
  };

  const handleQuantityShortcut = (qty) => {
    setQuantity(qty);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProductId || Number(quantity) <= 0) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const payload = {
        productId: selectedProductId,
        quantity: Number(quantity),
        purchasePrice: purchasePrice !== '' ? Number(purchasePrice) : undefined,
        notes: notes.trim()
      };

      const result = await supplierApi.restock(supplier.id, payload);
      setSuccessInfo(result.restock);
      if (onSuccess) onSuccess(result);
    } catch (err) {
      setError(err.message || 'Erreur lors du réapprovisionnement');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content rounded-4 border-0 shadow">
          <div className="modal-header border-bottom-0 pb-0">
            <h3 className="modal-title h5 fw-bold">
              {successInfo ? '✓ Réapprovisionnement validé' : 'Réapprovisionner un article'}
            </h3>
            <button
              type="button"
              className="btn-close"
              aria-label="Fermer"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body pt-2">
            {successInfo ? (
              <div className="text-center py-3">
                <span style={{ fontSize: '3rem' }}>📦</span>
                <h4 className="h5 fw-bold text-success mt-2 mb-1">Stock mis à jour !</h4>
                <p className="text-muted small mb-3">
                  <strong>+{successInfo.quantityAdded} unité(s)</strong> ajoutée(s) pour{' '}
                  <strong>{successInfo.productName}</strong>.
                  <br />
                  Nouveau stock total : <strong>{successInfo.newStock} unité(s)</strong>.
                </p>
                <Button variant="primary" onClick={onClose} block>
                  Terminer
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="p-2 bg-light rounded-3 mb-3 small">
                  <span className="text-muted">Fournisseur : </span>
                  <strong>{supplier.name}</strong>
                  {supplier.phone && (
                    <span className="text-muted d-block">Tel : +{supplier.phone}</span>
                  )}
                </div>

                {error && (
                  <div className="alert alert-danger py-2 px-3 mb-3 small" role="alert">
                    {error}
                  </div>
                )}

                {/* Choix de l'article */}
                <div className="mb-3">
                  <label htmlFor="restock-product-select" className="bf-label">
                    Article à réapprovisionner :
                  </label>
                  {isLoadingProducts ? (
                    <div className="text-muted small">Chargement des articles...</div>
                  ) : (
                    <select
                      id="restock-product-select"
                      className="bf-input"
                      value={selectedProductId}
                      onChange={(e) => handleProductChange(e.target.value)}
                      required
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Stock actuel : {p.stock})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {selectedProduct && (
                  <div className="d-flex justify-content-between align-items-center p-2 bg-white border rounded mb-3 small">
                    <span>Stock actuel : <strong>{selectedProduct.stock}</strong></span>
                    <span>Prix de vente : <strong>{selectedProduct.price.toLocaleString('fr-FR')} {currency}</strong></span>
                  </div>
                )}

                {/* Quantité reçue avec raccourcis */}
                <div className="mb-2">
                  <label className="small text-muted fw-semibold mb-1 d-block">
                    Raccourcis quantité reçue :
                  </label>
                  <div className="d-flex gap-2">
                    {[5, 10, 20, 50].map((qty) => (
                      <button
                        key={qty}
                        type="button"
                        className={`btn btn-sm flex-grow-1 ${
                          quantity === qty ? 'btn-primary' : 'btn-outline-secondary'
                        }`}
                        onClick={() => handleQuantityShortcut(qty)}
                      >
                        +{qty}
                      </button>
                    ))}
                  </div>
                </div>

                <FormField
                  id="restock-quantity"
                  label="Quantité exacte reçue (unités)"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />

                <FormField
                  id="restock-purchase-price"
                  label={`Prix d'achat unitaire fournisseur (${currency})`}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  placeholder="Laisser inchangé si pas de modification"
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  helperText="Actualise automatiquement votre marge commerciale en cas de hausse de coût."
                />

                <FormField
                  id="restock-notes"
                  label="Numéro de facture ou note (facultatif)"
                  placeholder="Ex: Facture N° 458, Colis reçu par transporteur..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <div className="d-flex gap-2 mt-4">
                  <Button variant="outline" onClick={onClose} className="flex-grow-1">
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex-grow-1"
                    isLoading={isSubmitting}
                    loadingText="Mise à jour du stock..."
                  >
                    Valider le réassort
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
