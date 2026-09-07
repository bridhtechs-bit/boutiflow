import React, { useState } from 'react';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';

export const PaymentModal = ({ customer, shop, onClose, onSuccess }) => {
  if (!customer) return null;

  const currency = shop?.currency || 'FCFA';
  const currentDebt = customer.currentDebt || 0;

  const [amount, setAmount] = useState(currentDebt);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [paymentSuccessData, setPaymentSuccessData] = useState(null);

  const handleShortcut = (val) => {
    setAmount(Math.min(val, currentDebt));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(amount) <= 0) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const updatedCustomer = await onSuccess(customer.id, Number(amount));
      setPaymentSuccessData({
        amountPaid: Number(amount),
        remainingDebt: updatedCustomer.currentDebt
      });
    } catch (err) {
      setError(err.message || "Erreur lors de l'enregistrement du règlement");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Message WhatsApp de confirmation de règlement
  const generateReceiptWhatsAppUrl = () => {
    if (!paymentSuccessData) return '';
    const phone = customer.phone?.replace(/[^0-9]/g, '') || '';
    let text = `*REÇU DE PAIEMENT — ${shop?.name || 'BoutiFlow'}*\n`;
    text += `Client : ${customer.name}\n`;
    text += `Date : ${new Date().toLocaleDateString('fr-FR')}\n`;
    text += `--------------------------------\n`;
    text += `✓ *Montant reçu : ${paymentSuccessData.amountPaid.toLocaleString('fr-FR')} ${currency}*\n`;
    text += `Reste à devoir : ${paymentSuccessData.remainingDebt.toLocaleString('fr-FR')} ${currency}\n`;
    text += `--------------------------------\n`;
    text += `Merci pour votre règlement ! 🙏`;

    return phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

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
            <h3 className="modal-title h5 fw-bold">
              {paymentSuccessData ? '✓ Règlement enregistré' : 'Encaisser un règlement'}
            </h3>
            <button
              type="button"
              className="btn-close"
              aria-label="Fermer"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body pt-2">
            {paymentSuccessData ? (
              <div className="text-center py-3">
                <span style={{ fontSize: '3rem' }}>🎉</span>
                <h4 className="h5 fw-bold text-success mt-2 mb-1">Paiement validé !</h4>
                <p className="text-muted small mb-3">
                  Montant encaissé :{' '}
                  <strong>{paymentSuccessData.amountPaid.toLocaleString('fr-FR')} {currency}</strong>
                  <br />
                  Nouveau solde restant :{' '}
                  <strong>{paymentSuccessData.remainingDebt.toLocaleString('fr-FR')} {currency}</strong>
                </p>

                <div className="d-flex flex-column gap-2">
                  <a
                    href={generateReceiptWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bf-btn bf-btn-whatsapp bf-touch-target text-decoration-none"
                  >
                    <i className="bi bi-whatsapp me-1"></i> Envoyer le reçu sur WhatsApp
                  </a>
                  <Button variant="outline" onClick={onClose} block>
                    Fermer
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="p-3 bg-light rounded-3 mb-3">
                  <span className="small text-muted d-block">Client :</span>
                  <strong className="fs-6">{customer.name}</strong>
                  <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                    <span className="text-muted small">Dette totale en cours :</span>
                    <strong className="text-danger fs-5">
                      {currentDebt.toLocaleString('fr-FR')} {currency}
                    </strong>
                  </div>
                </div>

                {error && (
                  <div className="alert alert-danger py-2 px-3 mb-3 small" role="alert">
                    {error}
                  </div>
                )}

                {/* Raccourcis rapides */}
                <div className="mb-2">
                  <label className="small text-muted fw-semibold mb-1 d-block">Raccourcis :</label>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary flex-grow-1"
                      onClick={() => handleShortcut(currentDebt)}
                    >
                      Tout solder ({currentDebt.toLocaleString('fr-FR')})
                    </button>
                    {currentDebt > 1000 && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary flex-grow-1"
                        onClick={() => handleShortcut(Math.round(currentDebt / 2))}
                      >
                        Moitié ({Math.round(currentDebt / 2).toLocaleString('fr-FR')})
                      </button>
                    )}
                  </div>
                </div>

                <FormField
                  id="payment-amount"
                  label={`Montant versé aujourd'hui (${currency})`}
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max={currentDebt}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />

                <div className="d-flex gap-2 mt-4">
                  <Button variant="outline" onClick={onClose} className="flex-grow-1">
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex-grow-1"
                    isLoading={isSubmitting}
                    loadingText="Encaissement..."
                  >
                    Valider ({Number(amount || 0).toLocaleString('fr-FR')} {currency})
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
