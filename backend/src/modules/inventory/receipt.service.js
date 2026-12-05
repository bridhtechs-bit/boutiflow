import { Product } from '../products/product.model.js';
import { Supplier } from '../suppliers/supplier.model.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';
import {
  InventoryMovement,
  INVENTORY_MOVEMENT_SOURCES,
  INVENTORY_MOVEMENT_TYPES
} from './inventory.model.js';
import { StockReceipt } from './stockReceipt.model.js';

const populateReceipt = (query) =>
  query.populate('supplier', 'name phone').populate('receivedBy', 'firstName lastName');

export const createReceipt = async (shopId, receivedBy, data) => {
  const existingReceipt = data.idempotencyKey
    ? await StockReceipt.findOne({ shop: shopId, idempotencyKey: data.idempotencyKey })
    : null;
  if (existingReceipt) {
    const receipt = await populateReceipt(StockReceipt.findById(existingReceipt._id));
    return receipt.toDTO();
  }

  const supplier = await Supplier.findOne({ _id: data.supplierId, shop: shopId });
  if (!supplier) throw AppError.notFound('Fournisseur introuvable dans votre boutique.');

  const productIds = data.items.map((item) => item.productId);
  const uniqueProductIds = [...new Set(productIds)];
  const products = await Product.find({ _id: { $in: uniqueProductIds }, shop: shopId });
  if (products.length !== uniqueProductIds.length) {
    const foundIds = new Set(products.map((product) => product._id.toString()));
    const missingProductId = uniqueProductIds.find((id) => !foundIds.has(id));
    throw AppError.notFound(`Produit introuvable dans votre boutique (id: ${missingProductId}).`);
  }

  const productMap = new Map(products.map((product) => [product._id.toString(), product]));
  const receiptItems = data.items.map((item) => {
    const product = productMap.get(item.productId);
    const subtotal = item.quantity * item.purchasePrice;
    return {
      product: product._id,
      productName: product.name,
      quantity: item.quantity,
      purchasePrice: item.purchasePrice,
      subtotal
    };
  });

  const totalAmount = receiptItems.reduce((total, item) => total + item.subtotal, 0);
  const receipt = await StockReceipt.create({
    shop: shopId,
    supplier: supplier._id,
    receivedBy,
    items: receiptItems,
    totalAmount,
    receivedAt: data.receivedAt || new Date(),
    notes: data.notes || '',
    idempotencyKey: data.idempotencyKey || null,
    status: 'pending'
  });

  const updatedProducts = [];
  const movementReference = `StockReceipt #${receipt._id}`;

  try {
    for (const item of receiptItems) {
      const previousProduct = productMap.get(item.product.toString());
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product, shop: shopId },
        {
          $inc: { stock: item.quantity },
          $set: { purchasePrice: item.purchasePrice }
        },
        { new: true, runValidators: true }
      );

      if (!updatedProduct) throw new Error('Product disappeared during receipt processing');
      updatedProducts.push({
        productId: item.product,
        quantity: item.quantity,
        previousPurchasePrice: previousProduct.purchasePrice
      });
    }

    await InventoryMovement.insertMany(
      receiptItems.map((item) => ({
        shop: shopId,
        product: item.product,
        quantity: item.quantity,
        type: INVENTORY_MOVEMENT_TYPES.STOCK_IN,
        source: INVENTORY_MOVEMENT_SOURCES.PURCHASE,
        reference: movementReference,
        performedBy: receivedBy
      }))
    );

    receipt.status = 'completed';
    await receipt.save();
  } catch (error) {
    await Promise.all([
      InventoryMovement.deleteMany({ shop: shopId, reference: movementReference }),
      StockReceipt.deleteOne({ _id: receipt._id, shop: shopId }),
      ...updatedProducts.map((updated) =>
        Product.findOneAndUpdate(
          { _id: updated.productId, shop: shopId },
          {
            $inc: { stock: -updated.quantity },
            $set: { purchasePrice: updated.previousPurchasePrice }
          }
        )
      )
    ]);
    throw error;
  }

  return receipt.toDTO();
};

export const getReceipts = async (shopId, { limit = 50, page = 1, supplierId } = {}) => {
  const query = { shop: shopId };
  if (supplierId) query.supplier = supplierId;

  const normalizedLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const normalizedPage = Math.max(Number(page) || 1, 1);
  const skip = (normalizedPage - 1) * normalizedLimit;
  const [receipts, total] = await Promise.all([
    populateReceipt(
      StockReceipt.find(query).sort({ receivedAt: -1 }).skip(skip).limit(normalizedLimit)
    ),
    StockReceipt.countDocuments(query)
  ]);

  return {
    receipts: receipts.map((receipt) => receipt.toDTO()),
    pagination: {
      total,
      page: normalizedPage,
      limit: normalizedLimit,
      totalPages: Math.ceil(total / normalizedLimit)
    }
  };
};

export const getReceiptById = async (shopId, receiptId) => {
  const receipt = await populateReceipt(StockReceipt.findOne({ _id: receiptId, shop: shopId }));
  if (!receipt) throw AppError.notFound('Réception introuvable.');
  return receipt.toDTO();
};
