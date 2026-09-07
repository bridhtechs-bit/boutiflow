import mongoose from 'mongoose';

const restockRecordSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    productName: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    purchasePrice: {
      type: Number,
      required: true,
      min: 0
    },
    date: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      default: ''
    }
  },
  { _id: false }
);

const supplierSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: [true, 'La boutique de référence est obligatoire'],
      index: true
    },
    name: {
      type: String,
      required: [true, 'Le nom du fournisseur est obligatoire'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Le téléphone du fournisseur est obligatoire'],
      trim: true
    },
    productsSupplied: {
      type: [String],
      default: []
    },
    notes: {
      type: String,
      default: '',
      trim: true
    },
    restockHistory: {
      type: [restockRecordSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

supplierSchema.index({ shop: 1, name: 1 });

supplierSchema.methods.toDTO = function () {
  return {
    id: this._id.toString(),
    shopId: this.shop.toString(),
    name: this.name,
    phone: this.phone,
    productsSupplied: this.productsSupplied,
    notes: this.notes,
    totalRestocks: (this.restockHistory || []).length,
    restockHistory: (this.restockHistory || []).slice(0, 20).map((r) => ({
      productId: r.productId.toString(),
      productName: r.productName,
      quantity: r.quantity,
      purchasePrice: r.purchasePrice,
      date: r.date,
      notes: r.notes
    })),
    createdAt: this.createdAt
  };
};

export const Supplier = mongoose.model('Supplier', supplierSchema);
