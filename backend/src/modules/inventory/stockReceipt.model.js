import mongoose from 'mongoose';

const stockReceiptItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Le produit est obligatoire']
    },
    productName: {
      type: String,
      required: [true, 'Le nom du produit est obligatoire'],
      trim: true
    },
    quantity: {
      type: Number,
      required: [true, 'La quantité reçue est obligatoire'],
      min: [1, 'La quantité reçue doit être au moins 1'],
      validate: {
        validator: Number.isInteger,
        message: 'La quantité reçue doit être un entier'
      }
    },
    purchasePrice: {
      type: Number,
      required: [true, 'Le prix d\'achat est obligatoire'],
      min: [0, 'Le prix d\'achat ne peut pas être négatif']
    },
    subtotal: {
      type: Number,
      required: [true, 'Le sous-total est obligatoire'],
      min: 0
    }
  },
  { _id: false }
);

const stockReceiptSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: [true, 'La boutique est obligatoire'],
      index: true
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: [true, 'Le fournisseur est obligatoire'],
      index: true
    },
    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'L\'utilisateur réceptionnaire est obligatoire']
    },
    items: {
      type: [stockReceiptItemSchema],
      required: true,
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'La réception doit contenir au moins un produit'
      }
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending'
    },
    receivedAt: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500
    },
    idempotencyKey: {
      type: String,
      trim: true,
      default: null
    }
  },
  { timestamps: true }
);

stockReceiptSchema.index({ shop: 1, receivedAt: -1 });
stockReceiptSchema.index(
  { shop: 1, idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } }
);

stockReceiptSchema.methods.toDTO = function () {
  const supplier = this.supplier && this.supplier.name ? this.supplier : null;
  const receivedBy = this.receivedBy && this.receivedBy.firstName ? this.receivedBy : null;

  return {
    id: this._id.toString(),
    shopId: this.shop.toString(),
    supplier: supplier
      ? { id: supplier._id.toString(), name: supplier.name, phone: supplier.phone }
      : this.supplier?.toString(),
    receivedBy: receivedBy
      ? {
          id: receivedBy._id.toString(),
          name: `${receivedBy.firstName} ${receivedBy.lastName}`.trim()
        }
      : this.receivedBy?.toString(),
    items: this.items.map((item) => ({
      productId: item.product.toString(),
      productName: item.productName,
      quantity: item.quantity,
      purchasePrice: item.purchasePrice,
      subtotal: item.subtotal
    })),
    totalAmount: this.totalAmount,
    status: this.status,
    receivedAt: this.receivedAt,
    notes: this.notes,
    createdAt: this.createdAt
  };
};

export const StockReceipt = mongoose.model('StockReceipt', stockReceiptSchema);
export { stockReceiptItemSchema as StockReceiptItemSchema };
