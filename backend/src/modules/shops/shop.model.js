import mongoose from 'mongoose';

const shopSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le propriétaire de la boutique est requis'],
      index: true
    },
    name: {
      type: String,
      required: [true, 'Le nom de la boutique est requis'],
      trim: true
    },
    slug: {
      type: String,
      required: [true, 'Le slug de la boutique est requis'],
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    logo: {
      type: String,
      default: null
    },
    phone: {
      type: String,
      required: [true, 'Le numéro de téléphone est requis'],
      trim: true
    },
    whatsappNumber: {
      type: String,
      required: [true, 'Le numéro WhatsApp est requis'],
      trim: true
    },
    currency: {
      type: String,
      default: 'FCFA',
      trim: true
    },
    address: {
      type: String,
      default: '',
      trim: true
    },
    isPublished: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// DTO mapper
shopSchema.methods.toDTO = function () {
  return {
    id: this._id.toString(),
    ownerId: this.owner.toString(),
    name: this.name,
    slug: this.slug,
    description: this.description,
    logo: this.logo,
    phone: this.phone,
    whatsappNumber: this.whatsappNumber,
    currency: this.currency,
    address: this.address,
    isPublished: this.isPublished,
    createdAt: this.createdAt
  };
};

export const Shop = mongoose.model('Shop', shopSchema);
