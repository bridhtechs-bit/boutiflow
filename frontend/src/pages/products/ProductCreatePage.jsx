import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { productApi } from '../../services/api/productApi.js';
import { categoryApi } from '../../services/api/categoryApi.js';
import { FormField } from '../../components/ui/FormField.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ProductMarginPreview } from '../../components/products/ProductMarginPreview.jsx';

export const ProductCreatePage = () => {
  const { shop } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [newCatName, setNewCatName] = useState('');
  const [isAddingCat, setIsAddingCat] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    purchasePrice: '',
    price: '',
    stock: 1,
    lowStockThreshold: 3,
    description: '',
    image: '',
    isAvailable: true,
    isPublished: true
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await categoryApi.getCategories();
        setCategories(data);
      } catch (err) {
        console.warn('Erreur chargement catégories:', err);
      }
    };
    loadCategories();
  }, []);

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

  const handleQuickAddCategory = async () => {
    if (!newCatName.trim()) return;
    try {
      const created = await categoryApi.createCategory({ name: newCatName.trim() });
      setCategories((prev) => [...prev, created]);
      setFormData((prev) => ({ ...prev, categoryId: created.id }));
      setNewCatName('');
      setIsAddingCat(false);
    } catch (err) {
      setError(err.message || 'Impossible de créer la catégorie');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await productApi.createProduct({
        ...formData,
        categoryId: formData.categoryId || null,
        purchasePrice: Number(formData.purchasePrice),
        price: Number(formData.price),
        stock: Number(formData.stock),
        lowStockThreshold: Number(formData.lowStockThreshold)
      });
      navigate('/products');
    } catch (err) {
      setError(err.message || "Erreur lors de l'enregistrement du produit");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-3">
        <Link to="/products" className="btn btn-sm btn-outline-secondary p-2" aria-label="Retour aux produits">
          <i className="bi bi-arrow-left" aria-hidden="true"></i>
        </Link>
        <h2 className="h5 fw-bold mb-0">Ajouter un produit</h2>
      </div>

      <div className="bf-card p-3">
        {error && (
          <div className="alert alert-danger py-2 px-3 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Photo du produit */}
          <div className="bf-form-group text-center p-3 border rounded-3 bg-light mb-3">
            {imagePreview ? (
              <div className="mb-2">
                <img
                  src={imagePreview}
                  alt="Aperçu du produit"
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
                <p className="small text-muted mb-2">Photo du produit (recommandée)</p>
                <label className="bf-btn bf-btn-outline py-2 px-3 m-0" style={{ cursor: 'pointer' }}>
                  <i className="bi bi-camera me-1"></i> Prendre ou choisir une photo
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
            id="prod-name"
            label="Nom de l'article"
            name="name"
            placeholder="Ex: Chemise manches courtes en lin"
            value={formData.name}
            onChange={handleChange}
            required
          />

          {/* Sélecteur de catégorie */}
          <div className="bf-form-group">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label htmlFor="prod-cat" className="bf-label mb-0">
                Catégorie
              </label>
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none"
                onClick={() => setIsAddingCat(!isAddingCat)}
              >
                {isAddingCat ? 'Annuler' : '+ Nouvelle catégorie'}
              </button>
            </div>

            {isAddingCat ? (
              <div className="input-group my-2">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Nom de la nouvelle catégorie"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                />
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={handleQuickAddCategory}
                >
                  Ajouter
                </button>
              </div>
            ) : (
              <select
                id="prod-cat"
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
            )}
          </div>

          {/* Prix d'achat & Prix de vente */}
          <div className="row g-2">
            <div className="col-6">
              <FormField
                id="prod-purchase-price"
                label={`Prix d'achat (${shop?.currency || 'FCFA'})`}
                name="purchasePrice"
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="5 000"
                value={formData.purchasePrice}
                onChange={handleChange}
                required
                helperText="Confidentiel (non affiché aux clients)"
              />
            </div>
            <div className="col-6">
              <FormField
                id="prod-price"
                label={`Prix de vente (${shop?.currency || 'FCFA'})`}
                name="price"
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="8 000"
                value={formData.price}
                onChange={handleChange}
                required
                helperText="Prix public affiché au client"
              />
            </div>
          </div>

          {/* Prévisualisation temps réel de la marge */}
          <ProductMarginPreview
            purchasePrice={formData.purchasePrice}
            price={formData.price}
            currency={shop?.currency || 'FCFA'}
          />

          {/* Stock initial & Seuil d'alerte */}
          <div className="row g-2">
            <div className="col-6">
              <FormField
                id="prod-stock"
                label="Stock initial"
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
                id="prod-threshold"
                label="Seuil d'alerte stock faible"
                name="lowStockThreshold"
                type="number"
                inputMode="numeric"
                min="0"
                value={formData.lowStockThreshold}
                onChange={handleChange}
                helperText="Alerte quand stock ≤ ce nombre"
              />
            </div>
          </div>

          <FormField
            id="prod-desc"
            label="Description (facultatif)"
            name="description"
            placeholder="Tailles disponibles, couleurs, matière..."
            value={formData.description}
            onChange={handleChange}
          />

          {/* Options de publication */}
          <div className="p-3 bg-light rounded-3 mb-4">
            <div className="form-check form-switch mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="prod-available"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleChange}
                style={{ width: '2.5rem', height: '1.3rem' }}
              />
              <label className="form-check-label fw-semibold ms-2" htmlFor="prod-available">
                Produit disponible à la vente
              </label>
            </div>

            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                id="prod-published"
                name="isPublished"
                checked={formData.isPublished}
                onChange={handleChange}
                style={{ width: '2.5rem', height: '1.3rem' }}
              />
              <label className="form-check-label fw-semibold ms-2" htmlFor="prod-published">
                Afficher dans le catalogue public WhatsApp
              </label>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            block
            isLoading={isLoading}
            loadingText="Enregistrement du produit..."
            icon="✓"
          >
            Enregistrer le produit
          </Button>
        </form>
      </div>
    </div>
  );
};
