import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    // Snapshot au moment de la vente — immuable
    productName: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    purchasePriceSnapshot: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    preparedQuantity: { type: Number, required: true, min: 0, default: 0 },
    subtotal: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
      index: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
      index: true
    },
    // Snapshot client au moment de la vente
    customerSnapshot: {
      name: { type: String, default: 'Client anonyme' },
      phone: { type: String, default: '' }
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'La commande doit contenir au moins un article.'
      }
    },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },

    // Coût total (somme des purchasePriceSnapshot × qte)
    totalCost: { type: Number, required: true, min: 0 },

    // Bénéfice brut réel calculé au moment de la vente
    profit: { type: Number, required: true },

    status: {
      type: String,
      enum: ['completed', 'pending', 'cancelled'],
      default: 'pending'
    },
    fulfillmentStatus: {
      type: String,
      enum: ['ordered', 'preparing', 'ready', 'fulfilled', 'cancelled'],
      default: 'ordered',
      index: true
    },
    source: {
      type: String,
      enum: ['pos', 'whatsapp', 'manual'],
      default: 'pos'
    },
    paymentStatus: {
      type: String,
      enum: ['paid', 'partial', 'credit'],
      default: 'paid'
    },
    amountPaid: { type: Number, default: 0, min: 0 },
    debtAmount: { type: Number, default: 0, min: 0 },

    notes: { type: String, default: '', trim: true },
    stockReleasedAt: { type: Date, default: null }
  },
  {
    timestamps: true
  }
);

orderSchema.index({ shop: 1, createdAt: -1 });
orderSchema.index({ shop: 1, paymentStatus: 1 });
orderSchema.index({ shop: 1, customer: 1 });

orderSchema.methods.toDTO = function () {
  return {
    id: this._id.toString(),
    shopId: this.shop.toString(),
    customerId: this.customer ? this.customer.toString() : null,
    customerSnapshot: this.customerSnapshot,
    items: this.items.map((item) => ({
      productId: item.productId.toString(),
      productName: item.productName,
      unitPrice: item.unitPrice,
      purchasePriceSnapshot: item.purchasePriceSnapshot,
      quantity: item.quantity,
      preparedQuantity: item.preparedQuantity,
      subtotal: item.subtotal
    })),
    subtotal: this.subtotal,
    discount: this.discount,
    total: this.total,
    totalCost: this.totalCost,
    profit: this.profit,
    status: this.status,
    fulfillmentStatus: this.fulfillmentStatus,
    source: this.source,
    paymentStatus: this.paymentStatus,
    amountPaid: this.amountPaid,
    debtAmount: this.debtAmount,
    notes: this.notes,
    stockReleasedAt: this.stockReleasedAt,
    createdAt: this.createdAt
  };
};

export const Order = mongoose.model('Order', orderSchema);
