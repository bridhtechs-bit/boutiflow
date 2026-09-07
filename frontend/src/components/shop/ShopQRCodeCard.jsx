import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Button } from '../ui/Button.jsx';

export const ShopQRCodeCard = ({ shop }) => {
  const canvasRef = useRef(null);
  const [qrGenerated, setQrGenerated] = useState(false);

  const catalogUrl = `${window.location.origin}/boutique/${shop?.slug || ''}`;

  useEffect(() => {
    if (canvasRef.current && shop?.slug) {
      QRCode.toCanvas(
        canvasRef.current,
        catalogUrl,
        {
          width: 240,
          margin: 2,
          color: {
            dark: '#075E54', // Vert WhatsApp foncé BoutiFlow
            light: '#FFFFFF'
          }
        },
        (error) => {
          if (!error) setQrGenerated(true);
        }
      );
    }
  }, [shop?.slug, catalogUrl]);

  const handleDownloadPNG = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `qrcode-${shop.slug}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handlePrintFlyer = () => {
    window.print();
  };

  return (
    <div className="bf-card p-3 text-center mb-3">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h3 className="h6 fw-bold mb-0">QR Code de votre boutique</h3>
        <span className="badge bg-light text-dark border">Comptoir & Flyers</span>
      </div>
      <p className="small text-muted mb-3">
        Placez ce QR code à l'accueil de votre boutique pour que vos clients scannent et gardent votre catalogue sur leur smartphone.
      </p>

      {/* QR Code Canvas */}
      <div
        className="p-3 bg-white border rounded-3 d-inline-block shadow-sm mb-3"
        style={{ maxWidth: '280px' }}
      >
        <canvas ref={canvasRef} style={{ width: '100%', height: 'auto', display: 'block' }}></canvas>
        <span className="small fw-bold text-dark d-block mt-2">{shop?.name}</span>
        <span className="small text-muted" style={{ fontSize: '0.75rem' }}>
          Scannez pour commander sur WhatsApp
        </span>
      </div>

      {/* Actions */}
      <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
        <Button
          variant="outline"
          onClick={handleDownloadPNG}
          disabled={!qrGenerated}
          className="flex-grow-1"
        >
          📥 Télécharger l'image (PNG)
        </Button>
        <Button
          variant="primary"
          onClick={handlePrintFlyer}
          disabled={!qrGenerated}
          className="flex-grow-1"
        >
          🖨️ Imprimer l'affiche
        </Button>
      </div>
    </div>
  );
};
