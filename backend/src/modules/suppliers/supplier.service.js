import { Supplier } from './supplier.model.js';
import { Product } from '../products/product.model.js';
import { AppError } from '../../errors/AppError.js';
import { createReceipt } from '../inventory/receipt.service.js';

export const getSuppliers = async (shopId) => {
  const suppliers = await Supplier.find({ shop: shopId }).sort({ name: 1 });
  return suppliers.map((s) => s.toDTO());
};

export const getSupplierById = async (shopId, supplierId) => {
  const supplier = await Supplier.findOne({ _id: supplierId, shop: shopId });
  if (!supplier) throw AppError.notFound('Fournisseur introuvable.');
  return supplier.toDTO();
};

export const createSupplier = async (shopId, data) => {
  const supplier = await Supplier.create({
    shop: shopId,
    name: data.name,
    phone: data.phone,
    productsSupplied: data.productsSupplied || [],
    notes: data.notes || ''
  });
  return supplier.toDTO();
};

export const updateSupplier = async (shopId, supplierId, updateData) => {
  const supplier = await Supplier.findOne({ _id: supplierId, shop: shopId });
  if (!supplier) throw AppError.notFound('Fournisseur introuvable.');

  if (updateData.name !== undefined) supplier.name = updateData.name;
  if (updateData.phone !== undefined) supplier.phone = updateData.phone;
  if (updateData.productsSupplied !== undefined) supplier.productsSupplied = updateData.productsSupplied;
  if (updateData.notes !== undefined) supplier.notes = updateData.notes;

  await supplier.save();
  return supplier.toDTO();
};

export const deleteSupplier = async (shopId, supplierId) => {
  const supplier = await Supplier.findOneAndDelete({ _id: supplierId, shop: shopId });
  if (!supplier) throw AppError.notFound('Fournisseur introuvable.');
  return { id: supplierId, deleted: true };
};

/**
 * Enregistre un réapprovisionnement et met à jour le stock du produit de manière atomique
 */
export const restockProduct = async (shopId, supplierId, data, receivedBy) => {
  const product = await Product.findOne({ _id: data.productId, shop: shopId });
  if (!product) throw AppError.notFound('Produit introuvable dans votre boutique.');

  return createReceipt(shopId, receivedBy, {
    supplierId,
    items: [{
      productId: data.productId,
      quantity: data.quantity,
      purchasePrice: data.purchasePrice ?? product.purchasePrice
    }],
    notes: data.notes
  });
};
