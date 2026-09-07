import React from 'react';

export const SupplierCard = ({ supplier, onRestock, onEdit, onDelete }) => {
  const cleanPhone = (supplier.phone || '').replace(/[^0-9]/g, '');

  return (
    <div className="bf-card p-3 mb-2">
      <div className="d-flex justify-content-between align-items-start mb-2">
        <div>
          <h3 className="h6 fw-bold mb-1 text-dark">{supplier.name}</h3>
          {supplier.notes && (
            <p className="small text-muted mb-0">{supplier.notes}</p>
          )}
        </div>
        <span className="badge bg-light text-dark border">
          {supplier.totalRestocks || 0} réassort(s)
        </span>
      </div>

      {/* Téléphone & Boutons d'appel */}
      {supplier.phone && (
        <div className="d-flex gap-2 my-2">
          <a
            href={`tel:${supplier.phone}`}
            className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 py-1"
          >
            <i className="bi bi-telephone"></i> Appeler
          </a>
          <a
            href={`https://wa.me/${cleanPhone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1 py-1"
          >
            <i className="bi bi-whatsapp"></i> WhatsApp
          </a>
        </div>
      )}

      {/* Badges des produits fournis */}
      {supplier.productsSupplied && supplier.productsSupplied.length > 0 && (
        <div className="d-flex gap-1 flex-wrap my-2">
          {supplier.productsSupplied.map((pName, idx) => (
            <span key={idx} className="badge bg-secondary-subtle text-secondary small">
              {pName}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="d-flex gap-2 pt-2 border-top mt-2">
        <button
          type="button"
          className="btn btn-primary flex-grow-1 bf-touch-target"
          style={{ minHeight: '42px' }}
          onClick={() => onRestock(supplier)}
        >
          <i className="bi bi-box-arrow-in-down me-1"></i> Réapprovisionner
        </button>
      </div>
    </div>
  );
};
