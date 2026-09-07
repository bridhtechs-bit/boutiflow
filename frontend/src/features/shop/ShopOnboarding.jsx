import React, { useState } from 'react';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { shopApi } from '../../services/api/shopApi.js';
import { FormField } from '../../components/ui/FormField.jsx';
import { Button } from '../../components/ui/Button.jsx';

export const ShopOnboarding = ({ onShopCreated }) => {
  const { user, updateShopState } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    phone: user?.phone || '',
    whatsappNumber: user?.phone || '',
    currency: 'FCFA',
    description: '',
    isPublished: true
  });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Clean whatsapp digits
      const cleanedWhatsApp = formData.whatsappNumber.replace(/[^0-9]/g, '');
      const createdShop = await shopApi.createShop({
        ...formData,
        whatsappNumber: cleanedWhatsApp
      });

      updateShopState(createdShop);
      if (onShopCreated) onShopCreated(createdShop);
    } catch (err) {
      setError(err.message || 'Impossible de créer la boutique.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bf-card p-4 my-3" style={{ border: '2px dashed var(--bf-primary)' }}>
      <div className="text-center mb-3">
        <span style={{ fontSize: '2.5rem' }}>🎉</span>
        <h2 className="h4 fw-bold mt-2 mb-1">Bienvenue sur BoutiFlow !</h2>
        <p className="text-muted small">
          Configurons votre boutique pour que vos clients puissent commander directement sur WhatsApp.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger py-2 px-3 mb-3" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          id="shop-name"
          label="Nom de votre boutique"
          name="name"
          placeholder="Ex: Chez Koffi Mode, Alimentation Sainte Rita..."
          value={formData.name}
          onChange={handleChange}
          required
        />

        <FormField
          id="shop-whatsapp"
          label="Numéro WhatsApp pour recevoir les commandes"
          name="whatsappNumber"
          type="tel"
          inputMode="numeric"
          placeholder="Ex: 22890123456 (avec indicatif sans le +)"
          value={formData.whatsappNumber}
          onChange={handleChange}
          required
          helperText="Vos clients vous enverront leurs paniers sur ce numéro."
        />

        <div className="row g-2">
          <div className="col-6">
            <div className="bf-form-group">
              <label htmlFor="shop-currency" className="bf-label">
                Devise
              </label>
              <select
                id="shop-currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="bf-input"
              >
                <option value="FCFA">FCFA (XOF / XAF)</option>
                <option value="GNF">GNF (Guinée)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>
          <div className="col-6">
            <FormField
              id="shop-phone"
              label="Téléphone d'appel"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <FormField
          id="shop-desc"
          label="Petite description (facultatif)"
          name="description"
          placeholder="Ex: Vente de vêtements et accessoires pour hommes et femmes..."
          value={formData.description}
          onChange={handleChange}
        />

        <div className="mt-4">
          <Button
            type="submit"
            variant="whatsapp"
            block
            isLoading={isLoading}
            loadingText="Création de la boutique..."
            icon="🚀"
          >
            Lancer ma boutique
          </Button>
        </div>
      </form>
    </div>
  );
};
