import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: [true, 'La boutique associée est obligatoire'],
      index: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Le nom du produit est obligatoire'],
      trim: true
    },
    slug: {
      type: String,
      required: [true, 'Le slug du produit est obligatoire'],
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    purchasePrice: {
      type: Number,
      required: [true, 'Le prix d\'achat est obligatoire'],
      min: [0, 'Le prix d\'achat ne peut pas être négatif'],
      default: 0
    },
    price: {
      type: Number,
      required: [true, 'Le prix de vente est obligatoire'],
      min: [0, 'Le prix de vente ne peut pas être négatif']
    },
    promoPrice: {
      type: Number,
      default: null,
      min: [0, 'Le prix promo ne peut pas être négatif']
    },
    image: {
      type: String,
      default: null
    },
    stock: {
      type: Number,
      required: [true, 'Le stock est obligatoire'],
      min: [0, 'Le stock ne peut pas être négatif'],
      default: 0
    },
    lowStockThreshold: {
      type: Number,
      default: 3,
      min: [0, 'Le seuil d\'alerte ne peut pas être négatif']
    },
    isAvailable: {
      type: Boolean,
      default: true
    },
    isPublished: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Index composé unique par boutique
productSchema.index({ shop: 1, slug: 1 }, { unique: true });
// Index pour la détection rapide des stocks faibles
productSchema.index({ shop: 1, stock: 1 });

// DTO pour le commerçant (inclut prix d'achat et marge)
productSchema.methods.toDTO = function () {
  const margin = this.price - (this.purchasePrice || 0);
  const marginPercent = this.purchasePrice > 0 ? Math.round((margin / this.purchasePrice) * 100) : 0;

  return {
    id: this._id.toString(),
    shopId: this.shop.toString(),
    categoryId: this.category ? this.category.toString() : null,
    name: this.name,
    slug: this.slug,
    description: this.description,
    purchasePrice: this.purchasePrice,
    price: this.price,
    promoPrice: this.promoPrice,
    margin,
    marginPercent,
    image: this.image,
    stock: this.stock,
    lowStockThreshold: this.lowStockThreshold,
    isLowStock: this.stock <= this.lowStockThreshold,
    isOutOfStock: this.stock <= 0,
    isAvailable: this.isAvailable,
    isPublished: this.isPublished,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

// DTO public pour le catalogue (ne jamais exposer purchasePrice ni la marge)
productSchema.methods.toPublicDTO = function () {
  return {
    id: this._id.toString(),
    categoryId: this.category ? this.category.toString() : null,
    name: this.name,
    slug: this.slug,
    description: this.description,
    price: this.promoPrice || this.price,
    originalPrice: this.promoPrice ? this.price : null,
    image: this.image,
    isAvailable: this.isAvailable && this.stock > 0,
    inStock: this.stock > 0
  };
};

export const Product = mongoose.model('Product', productSchema);
