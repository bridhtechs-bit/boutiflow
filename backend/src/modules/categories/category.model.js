import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: [true, 'La boutique de référence est obligatoire'],
      index: true
    },
    name: {
      type: String,
      required: [true, 'Le nom de la catégorie est obligatoire'],
      trim: true
    },
    slug: {
      type: String,
      required: [true, 'Le slug de la catégorie est obligatoire'],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Index composé unique par boutique
categorySchema.index({ shop: 1, slug: 1 }, { unique: true });

categorySchema.methods.toDTO = function () {
  return {
    id: this._id.toString(),
    shopId: this.shop.toString(),
    name: this.name,
    slug: this.slug,
    createdAt: this.createdAt
  };
};

export const Category = mongoose.model('Category', categorySchema);
