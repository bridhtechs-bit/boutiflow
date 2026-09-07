import { Supplier } from './supplier.model.js';
import { Product } from '../products/product.model.js';
import { AppError } from '../../errors/AppError.js';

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
export const restockProduct = async (shopId, supplierId, data) => {
  const supplier = await Supplier.findOne({ _id: supplierId, shop: shopId });
  if (!supplier) throw AppError.notFound('Fournisseur introuvable.');

  const product = await Product.findOne({ _id: data.productId, shop: shopId });
  if (!product) throw AppError.notFound('Produit introuvable dans votre boutique.');

  // 1. Incrémentation atomique du stock
  const updatePayload = {
    $inc: { stock: data.quantity }
  };

  const effectivePurchasePrice =
    data.purchasePrice !== undefined && data.purchasePrice >= 0
      ? data.purchasePrice
      : product.purchasePrice;

  if (data.purchasePrice !== undefined && data.purchasePrice >= 0) {
    updatePayload.purchasePrice = data.purchasePrice;
  }

  const updatedProduct = await Product.findOneAndUpdate(
    { _id: data.productId, shop: shopId },
    updatePayload,
    { new: true }
  ).populate('category', 'name');

  // 2. Journalisation dans l'historique du fournisseur
  if (!supplier.restockHistory) {
    supplier.restockHistory = [];
  }

  supplier.restockHistory.unshift({
    productId: product._id,
    productName: product.name,
    quantity: data.quantity,
    purchasePrice: effectivePurchasePrice,
    date: new Date(),
    notes: data.notes || ''
  });

  // Associer le nom du produit dans la liste des produits fournis s'il n'y est pas
  if (!supplier.productsSupplied.includes(product.name)) {
    supplier.productsSupplied.push(product.name);
  }

  await supplier.save();

  return {
    product: updatedProduct.toDTO(),
    supplier: supplier.toDTO(),
    restock: {
      productName: product.name,
      quantityAdded: data.quantity,
      newStock: updatedProduct.stock,
      purchasePrice: effectivePurchasePrice
    }
  };
};
