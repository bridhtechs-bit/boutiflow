import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { ShopOnboarding } from '../../features/shop/ShopOnboarding.jsx';
import { productApi } from '../../services/api/productApi.js';
import { orderApi } from '../../services/api/orderApi.js';
import { Button } from '../../components/ui/Button.jsx';
import { StockBadge } from '../../components/ui/StockBadge.jsx';

export const DashboardPage = () => {
  const { user, shop, hasShop } = useAuth();
  const [copySuccess, setCopySuccess] = useState(false);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [stats, setStats] = useState({
    today: { revenue: 0, profit: 0, orders: 0 },
    credits: { totalDebt: 0 }
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!hasShop) return;
    const fetchData = async () => {
      try {
        const [lowStock, summary] = await Promise.all([
          productApi.getLowStockProducts(),
          orderApi.getDashboardSummary()
        ]);
        setLowStockProducts(lowStock);
        setStats(summary);
      } catch (err) {
        console.warn('Erreur chargement dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [hasShop]);

  if (!hasShop || !shop) {
    return <ShopOnboarding />;
  }

  const catalogUrl = `${window.location.origin}/boutique/${shop.slug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(catalogUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2500);
  };

  const currency = shop.currency || 'FCFA';

  return (
    <div>
      {/* Salutation & Titre */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <span className="text-muted small">Tableau de bord</span>
          <h2 className="h4 fw-bold mb-0">Bonjour {user?.firstName || 'commerçant'} 👋</h2>
        </div>
        <span className="badge bg-light text-dark border py-2 px-3">
          {new Date().toLocaleDateString('fr-FR', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
          })}
        </span>
      </div>

      {/* Carte Partage Catalogue WhatsApp */}
      <div
        className="bf-card mb-3"
        style={{
          background: 'linear-gradient(135deg, #075E54 0%, #128C7E 100%)',
          color: '#ffffff'
        }}
      >
        <div className="d-flex align-items-start justify-content-between mb-2">
          <div>
            <span className="badge bg-white text-success fw-bold mb-2">
              🔗 Mon Catalogue Public
            </span>
            <h3 className="h6 fw-bold mb-1 text-white">{shop.name}</h3>
            <p className="small text-white-50 mb-0">
              Partagez ce lien à vos clients pour recevoir leurs commandes.
            </p>
          </div>
          <span style={{ fontSize: '2rem' }}>📲</span>
        </div>

        <div className="d-flex gap-2 mt-3">
          <Button
            variant="whatsapp"
            onClick={handleCopyLink}
            ariaLabel="Copier le lien du catalogue"
            className="flex-grow-1"
          >
            {copySuccess ? '✓ Lien copié !' : '📋 Copier le lien'}
          </Button>
          <a
            href={`/boutique/${shop.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bf-btn bf-btn-outline text-white border-white"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
          >
            Voir
          </a>
        </div>
      </div>

      {/* Actions Rapides en gros boutons au pouce */}
      <div className="row g-2 mb-3">
        <div className="col-4">
          <Link to="/sales/new" className="text-decoration-none">
            <div className="bf-card text-center p-2 mb-0 h-100 d-flex flex-column align-items-center justify-content-center"
                 style={{ border: '2px solid var(--bf-primary)', backgroundColor: 'var(--bf-primary-light)' }}>
              <span style={{ fontSize: '1.5rem' }}>⚡</span>
              <span className="fw-bold mt-1 text-dark" style={{ fontSize: '0.85rem' }}>
                + Vente
              </span>
            </div>
          </Link>
        </div>
        <div className="col-4">
          <Link to="/products/new" className="text-decoration-none">
            <div className="bf-card text-center p-2 mb-0 h-100 d-flex flex-column align-items-center justify-content-center">
              <span style={{ fontSize: '1.5rem' }}>📦</span>
              <span className="fw-bold mt-1 text-dark" style={{ fontSize: '0.85rem' }}>
                + Produit
              </span>
            </div>
          </Link>
        </div>
        <div className="col-4">
          <Link to="/suppliers" className="text-decoration-none">
            <div className="bf-card text-center p-2 mb-0 h-100 d-flex flex-column align-items-center justify-content-center">
              <span style={{ fontSize: '1.5rem' }}>🚚</span>
              <span className="fw-bold mt-1 text-dark" style={{ fontSize: '0.85rem' }}>
                Réassort
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* Grille des KPIs du jour */}
      <div className="row g-2 mb-3">
        <div className="col-6">
          <div className="bf-kpi-card">
            <div className="bf-kpi-label">Ventes du jour</div>
            <div className="bf-kpi-value" style={{ color: 'var(--bf-primary)' }}>
              {(stats?.today?.revenue || 0).toLocaleString('fr-FR')}{' '}
              <small style={{ fontSize: '0.85rem' }}>{currency}</small>
            </div>
          </div>
        </div>
        <div className="col-6">
          <div className="bf-kpi-card">
            <div className="bf-kpi-label">Bénéfice estimé</div>
            <div className="bf-kpi-value text-success">
              +{(stats?.today?.profit || 0).toLocaleString('fr-FR')}{' '}
              <small style={{ fontSize: '0.85rem' }}>{currency}</small>
            </div>
          </div>
        </div>
        <div className="col-6">
          <div className="bf-kpi-card">
            <div className="bf-kpi-label">Commandes</div>
            <div className="bf-kpi-value">{stats?.today?.orders || 0}</div>
          </div>
        </div>
        <div className="col-6">
          <div className="bf-kpi-card">
            <div className="bf-kpi-label">Crédits en cours</div>
            <div className="bf-kpi-value" style={{ color: 'var(--bf-accent)' }}>
              {(stats?.credits?.totalDebt || 0).toLocaleString('fr-FR')}{' '}
              <small style={{ fontSize: '0.85rem' }}>{currency}</small>
            </div>
          </div>
        </div>
      </div>

      {/* Section Alertes de Stock */}
      <div className="bf-card">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h3 className="h6 fw-bold mb-0">
            {lowStockProducts.length > 0 ? (
              <span className="text-danger">⚠️ {lowStockProducts.length} produit(s) en stock faible</span>
            ) : (
              'État du stock'
            )}
          </h3>
          <Link to="/products" className="small fw-semibold">
            Gérer tout le stock →
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-2 text-muted small">Vérification du stock...</div>
        ) : lowStockProducts.length > 0 ? (
          <div className="list-group list-group-flush">
            {lowStockProducts.map((p) => (
              <div
                key={p.id}
                className="list-group-item d-flex align-items-center justify-content-between px-0 py-2"
              >
                <div>
                  <span className="fw-semibold d-block">{p.name}</span>
                  <span className="small text-muted">
                    {p.category ? p.category.name : 'Sans catégorie'}
                  </span>
                </div>
                <StockBadge stock={p.stock} lowStockThreshold={p.lowStockThreshold} />
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 bg-light rounded text-center">
            <span style={{ fontSize: '1.5rem' }}>👍</span>
            <p className="small text-muted mb-0 mt-1">
              Tout votre stock est à jour ! Aucune rupture signalée.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
