import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { productApi } from '../../services/api/productApi.js';
import { customerApi } from '../../services/api/customerApi.js';
import { orderApi } from '../../services/api/orderApi.js';
import { Button } from '../../components/ui/Button.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { QuantityStepper } from '../../components/forms/QuantityStepper.jsx';
import { OrderReceiptModal } from '../../components/orders/OrderReceiptModal.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';

export const NewSalePage = () => {
  const { shop } = useAuth();
  const currency = shop?.currency || 'FCFA';

  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Panier en cours
  // Format: { [productId]: { product, quantity } }
  const [cart, setCart] = useState({});

  // Paramètres de paiement
  const [paymentStatus, setPaymentStatus] = useState('paid'); // 'paid' | 'credit' | 'partial'
  const [amountPaid, setAmountPaid] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [isAddingNewCustomer, setIsAddingNewCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [showCartMobile, setShowCartMobile] = useState(false);

  useEffect(() => {
    const initData = async () => {
      try {
        setIsLoading(true);
        const [prods, custs] = await Promise.all([
          productApi.getProducts(),
          customerApi.getCustomers()
        ]);
        setProducts(prods);
        setCustomers(custs);
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement des articles');
      } finally {
        setIsLoading(false);
      }
    };
    initData();
  }, []);

  // Calcul du total panier
  const cartItems = Object.values(cart);
  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + (item.product.promoPrice || item.product.price) * item.quantity,
    0
  );

  const handleAddToCart = (product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const currentQty = prev[product.id]?.quantity || 0;
      if (currentQty >= product.stock) return prev; // Limiter au stock disponible
      return {
        ...prev,
        [product.id]: {
          product,
          quantity: currentQty + 1
        }
      };
    });
  };

  const handleUpdateQuantity = (productId, newQty) => {
    setCart((prev) => {
      if (newQty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      const product = prev[productId]?.product;
      if (!product || newQty > product.stock) return prev;
      return {
        ...prev,
        [productId]: {
          ...prev[productId],
          quantity: newQty
        }
      };
    });
  };

  const handleQuickCreateCustomer = async () => {
    if (!newCustomerName.trim()) return;
    try {
      const created = await customerApi.createCustomer({
        name: newCustomerName.trim(),
        phone: newCustomerPhone.trim()
      });
      setCustomers((prev) => [created, ...prev]);
      setCustomerId(created.id);
      setIsAddingNewCustomer(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
    } catch (err) {
      setError(err.message || 'Impossible de créer le client');
    }
  };

  const handleSubmitSale = async () => {
    if (cartItems.length === 0) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const payload = {
        items: cartItems.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity
        })),
        paymentStatus,
        amountPaid:
          paymentStatus === 'partial'
            ? Number(amountPaid)
            : paymentStatus === 'paid'
            ? cartTotal
            : 0,
        customerId: customerId || undefined,
        source: 'pos'
      };

      const order = await orderApi.createOrder(payload);
      setCompletedOrder(order);
      setCart({});
      setShowCartMobile(false);
      // Actualiser le stock local des produits
      const refreshedProds = await productApi.getProducts();
      setProducts(refreshedProds);
    } catch (err) {
      setError(err.message || "Erreur lors de l'enregistrement de la vente");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center gap-2">
          <Link to="/sales" className="btn btn-sm btn-outline-secondary p-2" aria-label="Retour">
            <i className="bi bi-arrow-left" aria-hidden="true"></i>
          </Link>
          <h2 className="h5 fw-bold mb-0">Nouvelle Vente</h2>
        </div>
        {cartItems.length > 0 && (
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => setCart({})}
          >
            Vider panier
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-danger py-2 px-3 mb-3" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </div>
      )}

      {/* Barre de recherche d'articles */}
      <div className="mb-3">
        <input
          type="search"
          className="form-control bf-input"
          placeholder="🔍 Taper pour filtrer un article..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <LoadingState message="Chargement des articles..." />
      ) : (
        <div className="row g-2 mb-4">
          {filteredProducts.map((p) => {
            const inCartQty = cart[p.id]?.quantity || 0;
            const isOutOfStock = p.stock <= 0;

            return (
              <div key={p.id} className="col-6 col-md-4">
                <div
                  className="bf-card p-2 text-center h-100 d-flex flex-column justify-content-between"
                  style={{
                    cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                    opacity: isOutOfStock ? 0.5 : 1,
                    border: inCartQty > 0 ? '2px solid var(--bf-primary)' : '1px solid var(--bf-border)',
                    backgroundColor: inCartQty > 0 ? 'var(--bf-primary-light)' : 'var(--bf-surface)'
                  }}
                  onClick={() => !isOutOfStock && handleAddToCart(p)}
                >
                  <div>
                    <div className="small text-muted d-block text-truncate mb-1">
                      {p.name}
                    </div>
                    <div className="fw-bold fs-6" style={{ color: 'var(--bf-primary)' }}>
                      {p.price.toLocaleString('fr-FR')} {currency}
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-top d-flex justify-content-between align-items-center">
                    <span className="small text-muted" style={{ fontSize: '0.75rem' }}>
                      Stock : {p.stock}
                    </span>
                    {inCartQty > 0 ? (
                      <span className="badge bg-primary rounded-pill">
                        {inCartQty} dans panier
                      </span>
                    ) : (
                      <span className="btn btn-sm btn-outline-primary py-0 px-2">+</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Barre fixe du panier en bas (Mobile Floating Bar) */}
      {cartItems.length > 0 && (
        <div
          className="fixed-bottom p-3 bg-white border-top shadow-lg"
          style={{ zIndex: 1050, bottom: 'var(--bf-bottom-nav-height)' }}
        >
          <div className="container" style={{ maxWidth: '600px' }}>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div>
                <span className="fw-bold fs-5 text-dark">
                  {cartTotal.toLocaleString('fr-FR')} {currency}
                </span>
                <span className="small text-muted d-block">
                  {totalItemsCount} article(s) sélectionné(s)
                </span>
              </div>
              <Button
                variant="primary"
                onClick={() => setShowCartMobile(!showCartMobile)}
                className="py-2 px-3"
              >
                {showCartMobile ? 'Masquer détails' : 'Voir le panier & Régler →'}
              </Button>
            </div>

            {/* Volet déroulant des détails de paiement et commande */}
            {showCartMobile && (
              <div className="pt-3 border-top mt-2 overflow-auto" style={{ maxHeight: '60vh' }}>
                <h3 className="h6 fw-bold mb-2">Articles dans la vente :</h3>
                <div className="list-group list-group-flush mb-3">
                  {cartItems.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="list-group-item d-flex align-items-center justify-content-between px-0 py-2"
                    >
                      <div className="pe-2">
                        <span className="fw-semibold d-block text-truncate" style={{ maxWidth: '180px' }}>
                          {product.name}
                        </span>
                        <span className="small text-muted">
                          {product.price.toLocaleString('fr-FR')} {currency} / unité
                        </span>
                      </div>
                      <QuantityStepper
                        value={quantity}
                        min={0}
                        max={product.stock}
                        onIncrement={() => handleUpdateQuantity(product.id, quantity + 1)}
                        onDecrement={() => handleUpdateQuantity(product.id, quantity - 1)}
                      />
                    </div>
                  ))}
                </div>

                {/* Mode de règlement */}
                <h3 className="h6 fw-bold mb-2">Mode de règlement :</h3>
                <div className="d-flex gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setPaymentStatus('paid')}
                    className={`btn btn-sm flex-grow-1 bf-touch-target ${
                      paymentStatus === 'paid' ? 'btn-success text-white fw-bold' : 'btn-outline-secondary'
                    }`}
                  >
                    ✓ Comptant
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStatus('partial')}
                    className={`btn btn-sm flex-grow-1 bf-touch-target ${
                      paymentStatus === 'partial' ? 'btn-warning text-dark fw-bold' : 'btn-outline-secondary'
                    }`}
                  >
                    ⚠️ Acompte
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStatus('credit')}
                    className={`btn btn-sm flex-grow-1 bf-touch-target ${
                      paymentStatus === 'credit' ? 'btn-danger text-white fw-bold' : 'btn-outline-secondary'
                    }`}
                  >
                    ⏳ Tout à crédit
                  </button>
                </div>

                {/* Si Acompte partiel */}
                {paymentStatus === 'partial' && (
                  <div className="mb-3">
                    <FormField
                      id="sale-amount-paid"
                      label="Montant versé aujourd'hui :"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max={cartTotal}
                      placeholder="Ex: 5 000"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      required
                      helperText={`Reste à devoir : ${(
                        cartTotal - (Number(amountPaid) || 0)
                      ).toLocaleString('fr-FR')} ${currency}`}
                    />
                  </div>
                )}

                {/* Si Crédit ou Partiel : rattacher obligatoirement un client */}
                {(paymentStatus === 'credit' || paymentStatus === 'partial') && (
                  <div className="p-3 bg-light rounded-3 mb-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <label htmlFor="sale-customer" className="bf-label mb-0">
                        Client bénéficiaire du crédit :
                      </label>
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-decoration-none"
                        onClick={() => setIsAddingNewCustomer(!isAddingNewCustomer)}
                      >
                        {isAddingNewCustomer ? 'Choisir existant' : '+ Nouveau client'}
                      </button>
                    </div>

                    {isAddingNewCustomer ? (
                      <div>
                        <input
                          type="text"
                          className="form-control mb-2"
                          placeholder="Nom complet du client"
                          value={newCustomerName}
                          onChange={(e) => setNewCustomerName(e.target.value)}
                        />
                        <input
                          type="tel"
                          className="form-control mb-2"
                          placeholder="Numéro WhatsApp (ex: 22890112233)"
                          value={newCustomerPhone}
                          onChange={(e) => setNewCustomerPhone(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-primary w-100"
                          onClick={handleQuickCreateCustomer}
                        >
                          Enregistrer et sélectionner ce client
                        </button>
                      </div>
                    ) : (
                      <select
                        id="sale-customer"
                        className="bf-input"
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                      >
                        <option value="">-- Sélectionner un client enregistré --</option>
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} {c.phone ? `(${c.phone})` : ''}{' '}
                            {c.currentDebt > 0 ? `— Dette : ${c.currentDebt} ${currency}` : ''}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                {/* Bouton de validation final */}
                <Button
                  variant="primary"
                  block
                  onClick={handleSubmitSale}
                  isLoading={isSubmitting}
                  loadingText="Enregistrement de la vente..."
                  className="py-3 fs-6"
                >
                  Valider la vente ({cartTotal.toLocaleString('fr-FR')} {currency})
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de reçu en cas de succès */}
      {completedOrder && (
        <OrderReceiptModal
          order={completedOrder}
          shop={shop}
          onClose={() => setCompletedOrder(null)}
        />
      )}
    </div>
  );
};
