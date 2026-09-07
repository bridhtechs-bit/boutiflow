import { Product } from '../products/product.model.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';

export const adjustStock = async (shopId, { productId, adjustment, reason }) => {
  // Query condition with atomic concurrency protection
  const condition = {
    _id: productId,
    shop: shopId
  };

  // If subtracting stock, strictly prevent negative stock via $gte condition
  if (adjustment < 0) {
    condition.stock = { $gte: Math.abs(adjustment) };
  }

  const updatedProduct = await Product.findOneAndUpdate(
    condition,
    { $inc: { stock: adjustment } },
    { new: true }
  ).populate('category', 'name');

  if (!updatedProduct) {
    // Determine the cause: product doesn't exist vs stock insufficient
    const existing = await Product.findOne({ _id: productId, shop: shopId });
    if (!existing) {
      throw AppError.notFound('Produit introuvable dans votre boutique.');
    }
    throw AppError.badRequest(
      `Stock insuffisant. Stock disponible : ${existing.stock}, demandé : ${Math.abs(adjustment)}.`,
      ErrorCodes.INSUFFICIENT_STOCK,
      { currentStock: existing.stock, requested: Math.abs(adjustment) }
    );
  }

  return updatedProduct.toDTO();
};
