import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { productApi } from '../../services/api/productApi.js';
import { categoryApi } from '../../services/api/categoryApi.js';
import { FormField } from '../../components/ui/FormField.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ProductMarginPreview } from '../../components/products/ProductMarginPreview.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';

export const ProductEditPage = () => {
  const { id } = useParams();
  const { shop } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [cats, prod] = await Promise.all([
          categoryApi.getCategories(),
          productApi.getProductById(id)
        ]);
        setCategories(cats);
        setFormData({
          name: prod.name,
          categoryId: prod.categoryId || '',
          purchasePrice: prod.purchasePrice,
          price: prod.price,
          stock: prod.stock,
          lowStockThreshold: prod.lowStockThreshold,
          description: prod.description || '',
          image: prod.image || '',
          isAvailable: prod.isAvailable,
          isPublished: prod.isPublished
        });
        setImagePreview(prod.image || null);
      } catch (err) {
        setError(err.message || 'Impossible de charger le produit.');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (error) setError(null);
  };

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("L'image est trop lourde. Choisissez une photo de moins de 2 Mo.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormData((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      await productApi.updateProduct(id, {
        ...formData,
        categoryId: formData.categoryId || null,
        purchasePrice: Number(formData.purchasePrice),
        price: Number(formData.price),
        stock: Number(formData.stock),
        lowStockThreshold: Number(formData.lowStockThreshold)
      });
      navigate('/products');
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour du produit');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <LoadingState message="Chargement du produit..." />;
  if (error && !formData) return <ErrorState message={error} />;

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-3">
        <Link to="/products" className="btn btn-sm btn-outline-secondary p-2" aria-label="Retour aux produits">
          <i className="bi bi-arrow-left" aria-hidden="true"></i>
        </Link>
        <h2 className="h5 fw-bold mb-0">Modifier l'article</h2>
      </div>

      <div className="bf-card p-3">
        {error && (
          <div className="alert alert-danger py-2 px-3 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Photo */}
          <div className="bf-form-group text-center p-3 border rounded-3 bg-light mb-3">
            {imagePreview ? (
              <div className="mb-2">
                <img
                  src={imagePreview}
                  alt="Aperçu"
                  style={{ maxHeight: '140px', borderRadius: '8px', objectFit: 'cover' }}
                />
                <div className="mt-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      setImagePreview(null);
                      setFormData((p) => ({ ...p, image: '' }));
                    }}
                  >
                    Supprimer la photo
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <span style={{ fontSize: '2rem' }} aria-hidden="true">
                  📷
                </span>
                <p className="small text-muted mb-2">Photo du produit</p>
                <label className="bf-btn bf-btn-outline py-2 px-3 m-0" style={{ cursor: 'pointer' }}>
                  <i className="bi bi-camera me-1"></i> Choisir une photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            )}
          </div>

          <FormField
            id="prod-edit-name"
            label="Nom de l'article"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <div className="bf-form-group">
            <label htmlFor="prod-edit-cat" className="bf-label">
              Catégorie
            </label>
            <select
              id="prod-edit-cat"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              className="bf-input"
            >
              <option value="">-- Sans catégorie --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="row g-2">
            <div className="col-6">
              <FormField
                id="prod-edit-purchase-price"
                label={`Prix d'achat (${shop?.currency || 'FCFA'})`}
                name="purchasePrice"
                type="number"
                inputMode="numeric"
                min="0"
                value={formData.purchasePrice}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-6">
              <FormField
                id="prod-edit-price"
                label={`Prix de vente (${shop?.currency || 'FCFA'})`}
                name="price"
                type="number"
                inputMode="numeric"
                min="0"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <ProductMarginPreview
            purchasePrice={formData.purchasePrice}
            price={formData.price}
            currency={shop?.currency || 'FCFA'}
          />

          <div className="row g-2">
            <div className="col-6">
              <FormField
                id="prod-edit-stock"
                label="Stock actuel"
                name="stock"
                type="number"
                inputMode="numeric"
                min="0"
                value={formData.stock}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-6">
              <FormField
                id="prod-edit-threshold"
                label="Seuil d'alerte"
                name="lowStockThreshold"
                type="number"
                inputMode="numeric"
                min="0"
                value={formData.lowStockThreshold}
                onChange={handleChange}
              />
            </div>
          </div>

          <FormField
            id="prod-edit-desc"
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
          />

          <div className="p-3 bg-light rounded-3 mb-4">
            <div className="form-check form-switch mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="prod-edit-available"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleChange}
                style={{ width: '2.5rem', height: '1.3rem' }}
              />
              <label className="form-check-label fw-semibold ms-2" htmlFor="prod-edit-available">
                Produit disponible à la vente
              </label>
            </div>

            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                id="prod-edit-published"
                name="isPublished"
                checked={formData.isPublished}
                onChange={handleChange}
                style={{ width: '2.5rem', height: '1.3rem' }}
              />
              <label className="form-check-label fw-semibold ms-2" htmlFor="prod-edit-published">
                Afficher dans le catalogue public WhatsApp
              </label>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            block
            isLoading={isSaving}
            loadingText="Enregistrement des modifications..."
          >
            Mettre à jour l'article
          </Button>
        </form>
      </div>
    </div>
  );
};
