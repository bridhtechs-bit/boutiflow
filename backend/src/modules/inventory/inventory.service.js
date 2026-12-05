import { Product } from '../products/product.model.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';
import {
  InventoryMovement,
  INVENTORY_MOVEMENT_SOURCES,
  INVENTORY_MOVEMENT_TYPES
} from './inventory.model.js';

// InventoryService
// │
// ├── receiveStock()
// ├── removeStock()
// ├── adjustStock()
// └── getStockHistory()

export const receiveStock = async (shopId, productId, quantity, source, reference, performedBy) => {
    assertPositiveInteger(quantity, 'La quantité reçue doit être un entier positif');

    const product = await Product.findOneAndUpdate(
      { _id: productId, shop: shopId },
      { $inc: { stock: quantity } },
      { new: true, runValidators: true }
    );
    if (!product) {
      throw new AppError('Product not found', 404, ErrorCodes.RESOURCE_NOT_FOUND);
    }

    const inventoryMovement = new InventoryMovement({
      shop: shopId,
      product: productId,
      quantity,
      type: INVENTORY_MOVEMENT_TYPES.STOCK_IN,
      source,
      reference,
      performedBy
    });

    await inventoryMovement.save();
    return inventoryMovement;
};

export const removeStock = async (shopId, productId, quantity, source, reference, performedBy) => {
    assertPositiveInteger(quantity, 'La quantité sortie doit être un entier positif');

    const product = await Product.findOneAndUpdate(
      { _id: productId, shop: shopId, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true, runValidators: true }
    );
    if (!product) {
      const productExists = await Product.exists({ _id: productId, shop: shopId });
      if (!productExists) {
        throw new AppError('Product not found', 404, ErrorCodes.RESOURCE_NOT_FOUND);
      }
      throw new AppError('Insufficient stock', 400, ErrorCodes.INSUFFICIENT_STOCK);
    }

    const inventoryMovement = new InventoryMovement({
      shop: shopId,
      product: productId,
      quantity: -quantity,
      type: INVENTORY_MOVEMENT_TYPES.STOCK_OUT,
      source,
      reference,
      performedBy
    });

    await inventoryMovement.save();
    return inventoryMovement;
};

export const adjustStock = async (
  shopId,
  productId,
  quantity,
  source = INVENTORY_MOVEMENT_SOURCES.MANUAL_ADJUSTMENT,
  reference,
  performedBy
) => {
    assertNonZeroInteger(quantity, 'La valeur d\'ajustement doit être un entier non nul');

    const stockFilter = quantity < 0 ? { stock: { $gte: Math.abs(quantity) } } : {};
    const product = await Product.findOneAndUpdate(
      { _id: productId, shop: shopId, ...stockFilter },
      { $inc: { stock: quantity } },
      { new: true, runValidators: true }
    );
    if (!product) {
      const productExists = await Product.exists({ _id: productId, shop: shopId });
      if (!productExists) {
        throw new AppError('Product not found', 404, ErrorCodes.RESOURCE_NOT_FOUND);
      }
      throw new AppError('Insufficient stock', 400, ErrorCodes.INSUFFICIENT_STOCK);
    }

    const inventoryMovement = new InventoryMovement({
      shop: shopId,
      product: productId,
      quantity,
      type: INVENTORY_MOVEMENT_TYPES.ADJUSTMENT,
      source,
      reference,
      performedBy
    });

    await inventoryMovement.save();
    return inventoryMovement;
};

export const getStockHistory = async (shopId, productId) =>
  InventoryMovement.find({ shop: shopId, product: productId }).sort({ createdAt: -1 });

const assertPositiveInteger = (quantity, message) => {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new AppError(message, 400, ErrorCodes.VALIDATION_ERROR);
  }
};

const assertNonZeroInteger = (quantity, message) => {
  if (!Number.isInteger(quantity) || quantity === 0) {
    throw new AppError(message, 400, ErrorCodes.VALIDATION_ERROR);
  }
};
