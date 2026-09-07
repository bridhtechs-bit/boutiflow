import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { shopApi } from '../../services/api/shopApi.js';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../../utils/whatsapp.js';
import { Button } from '../../components/ui/Button.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { QuantityStepper } from '../../components/forms/QuantityStepper.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';

export const PublicCatalogPage = () => {
  const { slug } = useParams();

  const [catalogData, setCatalogData] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Panier local sauvegardé
  const cartStorageKey = `boutiflow_cart_${slug}`;
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(cartStorageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [orderSent, setOrderSent] = useState(false);

  // Sauvegarde synchrone du panier local
  useEffect(() => {
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch (e) {
      console.warn('Storage error', e);
    }
  }, [cart, cartStorageKey]);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await shopApi.getPublicShop(slug);
        setCatalogData(data);
      } catch (err) {
        setError(err.message || 'Cette boutique est introuvable ou hors ligne.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchCatalog();
  }, [slug]);

  if (isLoading) return <LoadingState message="Chargement du catalogue..." />;
  if (error) return <ErrorState message={error} />;
  if (!catalogData) return null;

  const { shop, categories = [], products = [] } = catalogData;
  const currency = shop?.currency || 'FCFA';

  // Opérations panier
  const cartItems = Object.values(cart);
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleAddToCart = (product) => {
    if (!product.inStock) return;
    setCart((prev) => {
      const currentQty = prev[product.id]?.quantity || 0;
      return {
        ...prev,
        [product.id]: {
          id: product.id,
          name: product.name,
          price: product.price,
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
      return {
        ...prev,
        [productId]: {
          ...prev[productId],
          quantity: newQty
        }
      };
    });
  };

  const handleClearCart = () => {
    setCart({});
  };

  const handleSendWhatsAppOrder = (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const message = buildWhatsAppOrderMessage({
      shopName: shop.name,
      items: cartItems,
      total: totalAmount,
      currency,
      customerName,
      customerAddress,
      notes
    });

    const url = buildWhatsAppUrl(shop.whatsappNumber, message);

    // Ouvre WhatsApp dans un nouvel onglet
    window.open(url, '_blank');

    // Confirme localement et vide le panier
    setOrderSent(true);
    setCart({});
  };

  // Filtrage des produits affichés
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !selectedCategory || p.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container py-3" style={{ maxWidth: '640px' }}>
      {/* En-tête de la Boutique Publique */}
      <header className="bf-card p-3 text-center mb-3 border shadow-sm">
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
          style={{
            width: '64px',
            height: '64px',
            backgroundColor: 'var(--bf-primary-light)',
            fontSize: '2rem'
          }}
        >
          🛍️
        </div>
        <h1 className="h4 fw-bold mb-1 text-dark">{shop.name}</h1>
        {shop.description && (
          <p className="small text-muted mb-2">{shop.description}</p>
        )}

        <div className="d-flex justify-content-center align-items-center gap-2 flex-wrap mt-2">
          {shop.address && (
            <span className="small text-muted d-inline-flex align-items-center gap-1">
              <i className="bi bi-geo-alt"></i> {shop.address}
            </span>
          )}
          <a
            href={`https://wa.me/${shop.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1 py-1 px-3"
            style={{ borderRadius: '20px' }}
          >
            <i className="bi bi-whatsapp"></i> Nous écrire
          </a>
        </div>
      </header>

      {/* Barre de recherche */}
      <div className="mb-3">
        <input
          type="search"
          className="form-control bf-input"
          placeholder="🔍 Rechercher un article..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Filtres Pilules Catégories */}
      {categories.length > 0 && (
        <div className="d-flex gap-2 overflow-auto pb-2 mb-3">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`btn btn-sm ${
              selectedCategory === '' ? 'btn-primary text-white fw-bold' : 'btn-outline-secondary'
            }`}
            style={{ borderRadius: '20px', minHeight: '36px' }}
          >
            Tous ({products.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id === selectedCategory ? '' : c.id)}
              className={`btn btn-sm ${
                c.id === selectedCategory
                  ? 'btn-primary text-white fw-bold'
                  : 'btn-outline-secondary'
              }`}
              style={{ borderRadius: '20px', minHeight: '36px', whiteSpace: 'nowrap' }}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* Grille des Articles du Catalogue */}
      {filteredProducts.length === 0 ? (
        <EmptyState
          icon="📦"
          title="Aucun article disponible"
          description={
            search || selectedCategory
              ? 'Aucun article ne correspond à votre filtre actuel.'
              : 'Les articles de cette boutique seront mis en ligne très prochainement.'
          }
        />
      ) : (
        <div className="row g-2 mb-5">
          {filteredProducts.map((p) => {
            const inCartQty = cart[p.id]?.quantity || 0;

            return (
              <div key={p.id} className="col-6">
                <div className="bf-card p-2 h-100 d-flex flex-column justify-content-between">
                  {/* Photo produit */}
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center mb-2 overflow-hidden"
                    style={{
                      width: '100%',
                      height: '120px',
                      backgroundColor: 'var(--bf-bg-page)',
                      border: '1px solid var(--bf-border)'
                    }}
                  >
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span style={{ fontSize: '2.5rem' }} aria-hidden="true">
                        📦
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="h6 fw-bold mb-1 text-truncate" title={p.name}>
                      {p.name}
                    </h2>
                    {p.description && (
                      <p className="small text-muted text-truncate mb-2" style={{ fontSize: '0.75rem' }}>
                        {p.description}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="fw-bold fs-6 mb-2" style={{ color: 'var(--bf-primary)' }}>
                      {p.price.toLocaleString('fr-FR')} {currency}
                    </div>

                    {/* Bouton d'ajout ou stepper tactile */}
                    {p.inStock ? (
                      inCartQty > 0 ? (
                        <div className="d-flex align-items-center justify-content-between p-1 bg-light rounded-3">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary py-0 px-2 fw-bold"
                            onClick={() => handleUpdateQuantity(p.id, inCartQty - 1)}
                            aria-label="Diminuer"
                          >
                            −
                          </button>
                          <span className="fw-bold px-2">{inCartQty}</span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary py-0 px-2 fw-bold"
                            onClick={() => handleAddToCart(p)}
                            aria-label="Augmenter"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary w-100 fw-semibold bf-touch-target"
                          onClick={() => handleAddToCart(p)}
                          style={{ minHeight: '38px', borderRadius: '8px' }}
                        >
                          + Ajouter
                        </button>
                      )
                    ) : (
                      <span className="badge bg-secondary-subtle text-secondary w-100 py-2">
                        Rupture temporaire
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Barre Flottante du Panier en bas d'écran (Mobile Fixed Bar) */}
      {cartItems.length > 0 && (
        <div
          className="fixed-bottom p-3 bg-white border-top shadow-lg"
          style={{ zIndex: 1050 }}
        >
          <div className="container" style={{ maxWidth: '640px' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="small text-muted d-block">
                  🛒 {totalQuantity} article(s) au panier
                </span>
                <span className="fw-bold fs-5 text-dark">
                  {totalAmount.toLocaleString('fr-FR')} {currency}
                </span>
              </div>
              <Button
                variant="whatsapp"
                onClick={() => setShowCheckout(true)}
                className="py-2 px-3 fw-bold"
              >
                Commander sur WhatsApp →
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal / Tiroir de validation de commande WhatsApp */}
      {showCheckout && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1100 }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom-0 pb-0">
                <h3 className="modal-title h5 fw-bold">Finaliser la commande</h3>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Fermer"
                  onClick={() => setShowCheckout(false)}
                ></button>
              </div>

              <div className="modal-body pt-2">
                {orderSent ? (
                  <div className="text-center py-4">
                    <span style={{ fontSize: '3rem' }}>📲</span>
                    <h4 className="h5 fw-bold mt-2 text-success">Redirection WhatsApp effectuée !</h4>
                    <p className="small text-muted mb-3">
                      Votre commande a été préparée. Envoyez le message pré-rempli dans WhatsApp pour valider avec {shop.name}.
                    </p>
                    <Button
                      variant="primary"
                      onClick={() => {
                        setOrderSent(false);
                        setShowCheckout(false);
                      }}
                      block
                    >
                      Retour au catalogue
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSendWhatsAppOrder}>
                    {/* Récapitulatif Panier */}
                    <div className="p-3 bg-light rounded-3 mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="small fw-bold text-muted text-uppercase">Votre panier</span>
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-danger text-decoration-none small"
                          onClick={handleClearCart}
                        >
                          Vider
                        </button>
                      </div>

                      <div className="list-group list-group-flush mb-2">
                        {cartItems.map((item) => (
                          <div
                            key={item.id}
                            className="list-group-item d-flex justify-content-between align-items-center px-0 py-1 bg-transparent"
                          >
                            <span className="small text-truncate pe-2">
                              {item.quantity}x {item.name}
                            </span>
                            <span className="small fw-bold">
                              {(item.price * item.quantity).toLocaleString('fr-FR')} {currency}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                        <strong className="fs-6">Total à payer :</strong>
                        <strong className="fs-5" style={{ color: 'var(--bf-primary)' }}>
                          {totalAmount.toLocaleString('fr-FR')} {currency}
                        </strong>
                      </div>
                    </div>

                    {/* Coordonnées Client */}
                    <FormField
                      id="order-cust-name"
                      label="Votre nom complet"
                      placeholder="Ex: Yao Mensah"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                    />

                    <FormField
                      id="order-cust-addr"
                      label="Votre quartier ou adresse de livraison"
                      placeholder="Ex: Lomé, Tokoin près de l'église"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      required
                    />

                    <FormField
                      id="order-cust-notes"
                      label="Précision ou message particulier (facultatif)"
                      placeholder="Ex: Taille XL, livraison souhaitée avant 17h..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />

                    <div className="d-flex flex-column gap-2 mt-4">
                      <Button
                        type="submit"
                        variant="whatsapp"
                        block
                        className="py-3 fs-6 fw-bold"
                        icon="📲"
                      >
                        Envoyer ma commande sur WhatsApp
                      </Button>
                      <Button
                        variant="outline"
                        type="button"
                        onClick={() => setShowCheckout(false)}
                      >
                        Continuer mes achats
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
