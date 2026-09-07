import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { productApi } from '../../services/api/productApi.js';
import { categoryApi } from '../../services/api/categoryApi.js';
import { inventoryApi } from '../../services/api/inventoryApi.js';
import { ProductListItem } from '../../components/products/ProductListItem.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';

export const ProductsPage = () => {
  const { shop } = useAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [prods, cats] = await Promise.all([
        productApi.getProducts({
          categoryId: selectedCategory || undefined,
          search: search.trim() || undefined,
          lowStockOnly: filterLowStock || undefined
        }),
        categoryApi.getCategories()
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      setError(err.message || 'Impossible de charger vos articles');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedCategory, filterLowStock]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleAdjustStock = async (productId, delta) => {
    try {
      const updated = await inventoryApi.adjustStock({
        productId,
        adjustment: delta,
        reason: 'Ajustement rapide au doigt'
      });

      // Update locally
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stock: updated.stock } : p))
      );
    } catch (err) {
      setActionNotice({ type: 'danger', message: err.message });
      setTimeout(() => setActionNotice(null), 3000);
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await productApi.deleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setActionNotice({ type: 'success', message: 'Article supprimé avec succès.' });
      setTimeout(() => setActionNotice(null), 3000);
    } catch (err) {
      setActionNotice({ type: 'danger', message: err.message });
      setTimeout(() => setActionNotice(null), 3000);
    }
  };

  return (
    <div>
      {/* Barre d'actions supérieure */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h2 className="h4 fw-bold mb-0">Mes Articles</h2>
          <span className="small text-muted">{products.length} référence(s)</span>
        </div>
        <Link
          to="/products/new"
          className="bf-btn bf-btn-primary py-2 px-3 bf-touch-target"
          style={{ minHeight: '44px' }}
        >
          <i className="bi bi-plus-lg me-1"></i> Nouveau
        </Link>
      </div>

      {/* Notifications temporaires */}
      {actionNotice && (
        <div
          className={`alert alert-${actionNotice.type} py-2 px-3 mb-3`}
          role="status"
        >
          {actionNotice.message}
        </div>
      )}

      {/* Barre de recherche au pouce */}
      <form onSubmit={handleSearchSubmit} className="mb-3">
        <div className="input-group">
          <input
            type="search"
            className="form-control bf-input"
            placeholder="Rechercher par nom..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ borderRadius: '12px 0 0 12px' }}
          />
          <button
            className="btn btn-outline-secondary px-3"
            type="submit"
            aria-label="Rechercher"
            style={{ borderRadius: '0 12px 12px 0' }}
          >
            <i className="bi bi-search" aria-hidden="true"></i>
          </button>
        </div>
      </form>

      {/* Filtres Pilules (Tous, Stock faible, Catégories) */}
      <div className="d-flex gap-2 overflow-auto pb-2 mb-3" style={{ whiteSpace: 'nowrap' }}>
        <button
          type="button"
          onClick={() => {
            setFilterLowStock(false);
            setSelectedCategory('');
          }}
          className={`btn btn-sm ${
            !filterLowStock && !selectedCategory
              ? 'btn-primary text-white fw-bold'
              : 'btn-outline-secondary'
          }`}
          style={{ borderRadius: '20px', minHeight: '36px' }}
        >
          Tous ({products.length})
        </button>

        <button
          type="button"
          onClick={() => setFilterLowStock(!filterLowStock)}
          className={`btn btn-sm ${
            filterLowStock
              ? 'btn-warning text-dark fw-bold'
              : 'btn-outline-warning text-dark'
          }`}
          style={{ borderRadius: '20px', minHeight: '36px' }}
        >
          ⚠️ Stock faible
        </button>

        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCategory(selectedCategory === c.id ? '' : c.id)}
            className={`btn btn-sm ${
              selectedCategory === c.id
                ? 'btn-primary text-white fw-bold'
                : 'btn-outline-secondary'
            }`}
            style={{ borderRadius: '20px', minHeight: '36px' }}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Contenu principal */}
      {isLoading ? (
        <LoadingState message="Chargement des articles..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : products.length === 0 ? (
        <EmptyState
          icon="📦"
          title="Aucun article trouvé"
          description={
            search || selectedCategory || filterLowStock
              ? 'Aucun article ne correspond à vos filtres actuels.'
              : 'Votre boutique n\'a pas encore d\'articles enregistrés.'
          }
          actionLabel="+ Ajouter un article"
          onAction={() => (window.location.href = '/products/new')}
        />
      ) : (
        <div className="product-list">
          {products.map((prod) => (
            <ProductListItem
              key={prod.id}
              product={prod}
              currency={shop?.currency || 'FCFA'}
              onAdjustStock={handleAdjustStock}
              onDelete={handleDeleteProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
};
