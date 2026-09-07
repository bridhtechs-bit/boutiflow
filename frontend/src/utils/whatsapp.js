/**
 * Générateur de messages de commande pré-remplis pour WhatsApp
 */
export const buildWhatsAppOrderMessage = ({
  shopName,
  items,
  total,
  currency = 'FCFA',
  customerName,
  customerAddress,
  notes
}) => {
  let text = `Bonjour ${shopName || 'BoutiFlow'}, je souhaite commander :\n\n`;

  items.forEach((item) => {
    const itemSubtotal = (item.price * item.quantity).toLocaleString('fr-FR');
    text += `- ${item.quantity}x ${item.name} (${itemSubtotal} ${currency})\n`;
  });

  text += `\n*Total : ${total.toLocaleString('fr-FR')} ${currency}*\n\n`;
  text += `Nom : ${customerName || 'Non renseigné'}\n`;
  text += `Adresse : ${customerAddress || 'Non renseignée'}\n`;

  if (notes && notes.trim()) {
    text += `Note : ${notes.trim()}\n`;
  }

  return text;
};

/**
 * Construit l'URL wa.me complète
 */
export const buildWhatsAppUrl = (whatsappNumber, message) => {
  const cleanNumber = (whatsappNumber || '').replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(message);
  return cleanNumber
    ? `https://wa.me/${cleanNumber}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
};
