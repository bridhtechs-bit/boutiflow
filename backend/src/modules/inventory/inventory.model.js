import mongoose from 'mongoose';

const { Schema } = mongoose;

export const INVENTORY_MOVEMENT_TYPES = Object.freeze({
  STOCK_IN: 'STOCK_IN',
  STOCK_OUT: 'STOCK_OUT',
  ADJUSTMENT: 'ADJUSTMENT'
});

export const INVENTORY_MOVEMENT_SOURCES = Object.freeze({
  PURCHASE: 'PURCHASE',
  SALE: 'SALE',
  RETURN: 'RETURN',
  INVENTORY: 'INVENTORY',
  LOSS: 'LOSS',
  DAMAGE: 'DAMAGE',
  MANUAL_ADJUSTMENT: 'MANUAL_ADJUSTMENT'
});

const inventoryMovementSchema = new Schema({
  shop: {
    type: Schema.Types.ObjectId,
    ref: 'Shop',
    required: [true, 'La boutique est obligatoire'],
    index: true
  },
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Le produit est obligatoire'],
    index: true
  },
  quantity: {
    type: Number,
    required: [true, 'La quantité est obligatoire'],
    validate: {
      validator: Number.isInteger,
      message: 'La quantité doit être un nombre entier'
    }
  },
  type: {
    type: String,
    enum: Object.values(INVENTORY_MOVEMENT_TYPES),
    required: [true, 'Le type de mouvement est obligatoire']
  },
  source: {
    type: String,
    enum: Object.values(INVENTORY_MOVEMENT_SOURCES),
    required: [true, 'La source du mouvement est obligatoire']
  },
  reference: {
    type: String,
    default: null,
    trim: true
  },
  performedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'utilisateur est obligatoire']
  }
}, { timestamps: true });

inventoryMovementSchema.path('quantity').validate(function (quantity) {
  if (quantity === 0) return false;
  if (this.type === INVENTORY_MOVEMENT_TYPES.STOCK_IN) return quantity > 0;
  if (this.type === INVENTORY_MOVEMENT_TYPES.STOCK_OUT) return quantity < 0;
  return true;
}, 'Le signe de la quantité ne correspond pas au type de mouvement');

inventoryMovementSchema.index({ shop: 1, product: 1, createdAt: -1 });

export const InventoryMovement = mongoose.model('InventoryMovement', inventoryMovementSchema);