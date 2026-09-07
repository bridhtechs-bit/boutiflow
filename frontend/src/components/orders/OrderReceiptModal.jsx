import React from 'react';
import { Button } from '../ui/Button.jsx';

export const OrderReceiptModal = ({ order, shop, onClose }) => {
  if (!order) return null;

  const currency = shop?.currency || 'FCFA';
  const dateFormatted = new Date(order.createdAt).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  // Message WhatsApp préformaté
  const generateWhatsAppMessage = () => {
    let text = `*REÇU DE VENTE — ${shop?.name || 'BoutiFlow'}*\n`;
    text += `Date : ${dateFormatted}\n`;
    text += `Client : ${order.customerSnapshot?.name || 'Client comptoir'}\n`;
    text += `--------------------------------\n`;

    order.items.forEach((item) => {
      text += `• ${item.quantity}x ${item.productName} = ${item.subtotal.toLocaleString('fr-FR')} ${currency}\n`;
    });

    text += `--------------------------------\n`;
    text += `*TOTAL : ${order.total.toLocaleString('fr-FR')} ${currency}*\n`;

    if (order.paymentStatus === 'paid') {
      text += `Mode : Payé comptant (Solde réglé)\n`;
    } else if (order.paymentStatus === 'credit') {
      text += `Mode : À crédit (Reste à payer : ${order.debtAmount.toLocaleString('fr-FR')} ${currency})\n`;
    } else if (order.paymentStatus === 'partial') {
      text += `Acompte versé : ${order.amountPaid.toLocaleString('fr-FR')} ${currency}\n`;
      text += `Reste à payer : ${order.debtAmount.toLocaleString('fr-FR')} ${currency}\n`;
    }

    text += `\nMerci pour votre confiance ! 🙏\n`;
    return encodeURIComponent(text);
  };

  const whatsappPhone = order.customerSnapshot?.phone
    ? order.customerSnapshot.phone.replace(/[^0-9]/g, '')
    : '';

  const whatsappUrl = whatsappPhone
    ? `https://wa.me/${whatsappPhone}?text=${generateWhatsAppMessage()}`
    : `https://wa.me/?text=${generateWhatsAppMessage()}`;

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
    >
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content rounded-4 border-0 shadow">
          <div className="modal-header border-bottom-0 pb-0">
            <h3 className="modal-title h5 fw-bold">✓ Vente validée</h3>
            <button
              type="button"
              className="btn-close"
              aria-label="Fermer"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body pt-2">
            <div className="text-center p-3 bg-light rounded-3 mb-3">
              <span style={{ fontSize: '2.5rem' }}>🧾</span>
              <h4 className="h6 fw-bold mb-1">{shop?.name || 'BoutiFlow'}</h4>
              <span className="small text-muted d-block">{dateFormatted}</span>
              <span className="badge bg-success mt-1">Vente enregistrée avec succès</span>
            </div>

            {/* Articles */}
            <div className="list-group list-group-flush mb-3">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="list-group-item d-flex justify-content-between px-0 py-2"
                >
                  <div>
                    <span className="fw-semibold">{item.productName}</span>
                    <span className="text-muted small d-block">
                      {item.quantity} × {item.unitPrice.toLocaleString('fr-FR')} {currency}
                    </span>
                  </div>
                  <span className="fw-bold">
                    {item.subtotal.toLocaleString('fr-FR')} {currency}
                  </span>
                </div>
              ))}
            </div>

            {/* Totaux */}
            <div className="p-3 bg-light rounded-3 mb-3">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-muted">Total vente :</span>
                <span className="fw-bold fs-5" style={{ color: 'var(--bf-primary)' }}>
                  {order.total.toLocaleString('fr-FR')} {currency}
                </span>
              </div>

              <div className="d-flex justify-content-between mb-1 small">
                <span>Mode de règlement :</span>
                <span className="fw-bold">
                  {order.paymentStatus === 'paid'
                    ? 'Comptant'
                    : order.paymentStatus === 'credit'
                    ? 'Crédit total'
                    : 'Acompte partiel'}
                </span>
              </div>

              {order.debtAmount > 0 && (
                <div className="d-flex justify-content-between text-danger fw-bold small pt-1 border-top">
                  <span>Reste à payer (Dette) :</span>
                  <span>
                    {order.debtAmount.toLocaleString('fr-FR')} {currency}
                  </span>
                </div>
              )}
            </div>

            {/* Boutons d'action */}
            <div className="d-flex flex-column gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bf-btn bf-btn-whatsapp bf-touch-target text-decoration-none"
              >
                <i className="bi bi-whatsapp me-1"></i> Envoyer le reçu sur WhatsApp
              </a>

              <Button variant="outline" onClick={onClose} block>
                Terminer / Nouvelle vente
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
