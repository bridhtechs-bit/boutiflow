import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: [true, 'La boutique de référence est obligatoire'],
      index: true
    },
    name: {
      type: String,
      required: [true, 'Le nom du client est obligatoire'],
      trim: true
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    whatsappNumber: {
      type: String,
      trim: true,
      default: ''
    },
    totalOrders: {
      type: Number,
      default: 0,
      min: 0
    },
    totalSpent: {
      type: Number,
      default: 0,
      min: 0
    },
    currentDebt: {
      type: Number,
      default: 0,
      min: 0
    },
    lastOrderAt: {
      type: Date,
      default: null
    },
    paymentHistory: [
      {
        amount: { type: Number, required: true, min: 1 },
        paymentDate: { type: Date, default: Date.now },
        notes: { type: String, default: '', trim: true }
      }
    ]
  },
  {
    timestamps: true
  }
);

customerSchema.index({ shop: 1, phone: 1 });
customerSchema.index({ shop: 1, currentDebt: -1 });

customerSchema.methods.toDTO = function () {
  return {
    id: this._id.toString(),
    shopId: this.shop.toString(),
    name: this.name,
    phone: this.phone,
    whatsappNumber: this.whatsappNumber,
    totalOrders: this.totalOrders,
    totalSpent: this.totalSpent,
    currentDebt: this.currentDebt,
    hasDebt: this.currentDebt > 0,
    lastOrderAt: this.lastOrderAt,
    paymentHistory: (this.paymentHistory || []).map((p) => ({
      amount: p.amount,
      paymentDate: p.paymentDate,
      notes: p.notes
    })),
    createdAt: this.createdAt
  };
};

export const Customer = mongoose.model('Customer', customerSchema);
