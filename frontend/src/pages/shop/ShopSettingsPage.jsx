import React, { useState } from 'react';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { shopApi } from '../../services/api/shopApi.js';
import { Button } from '../../components/ui/Button.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { ShopQRCodeCard } from '../../components/shop/ShopQRCodeCard.jsx';

export const ShopSettingsPage = () => {
  const { shop, updateShopState } = useAuth();
  const [isPublished, setIsPublished] = useState(shop?.isPublished ?? false);
  const [isSaving, setIsSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  if (!shop) {
    return <div className="p-3">Veuillez d'abord créer votre boutique.</div>;
  }

  const catalogUrl = `${window.location.origin}/boutique/${shop.slug}`;

  const handleTogglePublish = async () => {
    setIsSaving(true);
    setMsg(null);
    try {
      const updated = await shopApi.updateMyShop({ isPublished: !isPublished });
      setIsPublished(updated.isPublished);
      updateShopState(updated);
      setMsg(updated.isPublished ? '✓ Votre catalogue est maintenant en ligne !' : '✓ Votre catalogue est maintenant hors ligne.');
    } catch (err) {
      setMsg(`Erreur : ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <h2 className="h4 fw-bold mb-3">Paramètres de ma Boutique</h2>

      {msg && (
        <div className="alert alert-success py-2 px-3 mb-3" role="status">
          {msg}
        </div>
      )}

      {/* Visibilité Catalogue */}
      <div className="bf-card">
        <h3 className="h6 fw-bold mb-2">Visibilité du Catalogue</h3>
        <p className="small text-muted mb-3">
          Permettez à vos clients de consulter vos articles et de vous envoyer des commandes sur WhatsApp.
        </p>

        <div className="d-flex align-items-center justify-content-between p-3 bg-light rounded mb-3">
          <div>
            <span className="fw-bold d-block">
              {isPublished ? '🟢 Catalogue Public Actif' : '⚪ Catalogue Masqué'}
            </span>
            <span className="small text-muted">
              {isPublished ? 'Accessible via le lien public' : 'Invisible pour vos clients'}
            </span>
          </div>

          <Button
            variant={isPublished ? 'outline' : 'primary'}
            onClick={handleTogglePublish}
            isLoading={isSaving}
          >
            {isPublished ? 'Désactiver' : 'Mettre en ligne'}
          </Button>
        </div>

        <div className="p-3 border rounded">
          <label className="bf-label mb-1">Lien de votre boutique :</label>
          <div className="input-group">
            <input
              type="text"
              readOnly
              value={catalogUrl}
              className="form-control"
              style={{ fontSize: '0.9rem' }}
            />
            <button
              className="btn btn-outline-secondary"
              type="button"
              onClick={() => navigator.clipboard.writeText(catalogUrl)}
            >
              Copier
            </button>
          </div>
        </div>
      </div>

      {/* QR Code pour le comptoir et les flyers */}
      <ShopQRCodeCard shop={shop} />

      {/* Informations de contact */}
      <div className="bf-card">
        <h3 className="h6 fw-bold mb-3">Informations de contact</h3>
        <div className="mb-2">
          <span className="text-muted small d-block">Nom de la boutique :</span>
          <strong>{shop.name}</strong>
        </div>
        <div className="mb-2">
          <span className="text-muted small d-block">Numéro WhatsApp de réception des commandes :</span>
          <strong>+{shop.whatsappNumber}</strong>
        </div>
        <div className="mb-2">
          <span className="text-muted small d-block">Devise :</span>
          <strong>{shop.currency}</strong>
        </div>
      </div>
    </div>
  );
};
