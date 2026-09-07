import { Product } from './product.model.js';
import { slugify } from '../../utils/slugify.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';

export const getProducts = async (shopId, { search, categoryId, lowStockOnly } = {}) => {
  const query = { shop: shopId };

  if (categoryId) {
    query.category = categoryId;
  }

  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  if (lowStockOnly === 'true' || lowStockOnly === true) {
    query.$expr = { $lte: ['$stock', '$lowStockThreshold'] };
  }

  const products = await Product.find(query)
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

  return products.map((p) => p.toDTO());
};

export const getProductById = async (shopId, productId) => {
  const product = await Product.findOne({ _id: productId, shop: shopId }).populate(
    'category',
    'name slug'
  );
  if (!product) {
    throw AppError.notFound('Produit introuvable dans votre boutique.');
  }
  return product.toDTO();
};

export const createProduct = async (shopId, data) => {
  let baseSlug = slugify(data.name);
  let slug = baseSlug;
  let counter = 1;

  // Unicité du slug dans la boutique du commerçant
  while (await Product.findOne({ shop: shopId, slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  const product = await Product.create({
    shop: shopId,
    category: data.categoryId || null,
    name: data.name,
    slug,
    description: data.description || '',
    purchasePrice: data.purchasePrice,
    price: data.price,
    promoPrice: data.promoPrice || null,
    image: data.image || null,
    stock: data.stock ?? 0,
    lowStockThreshold: data.lowStockThreshold ?? 3,
    isAvailable: data.isAvailable ?? true,
    isPublished: data.isPublished ?? true
  });

  return product.toDTO();
};

export const updateProduct = async (shopId, productId, updateData) => {
  const product = await Product.findOne({ _id: productId, shop: shopId });
  if (!product) {
    throw AppError.notFound('Produit introuvable.');
  }

  if (updateData.name && updateData.name !== product.name) {
    let baseSlug = slugify(updateData.name);
    let slug = baseSlug;
    let counter = 1;

    while (await Product.findOne({ shop: shopId, slug, _id: { $ne: productId } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    product.slug = slug;
    product.name = updateData.name;
  }

  if (updateData.categoryId !== undefined) product.category = updateData.categoryId || null;
  if (updateData.description !== undefined) product.description = updateData.description;
  if (updateData.purchasePrice !== undefined) product.purchasePrice = updateData.purchasePrice;
  if (updateData.price !== undefined) product.price = updateData.price;
  if (updateData.promoPrice !== undefined) product.promoPrice = updateData.promoPrice;
  if (updateData.image !== undefined) product.image = updateData.image;
  if (updateData.stock !== undefined) product.stock = updateData.stock;
  if (updateData.lowStockThreshold !== undefined) product.lowStockThreshold = updateData.lowStockThreshold;
  if (updateData.isAvailable !== undefined) product.isAvailable = updateData.isAvailable;
  if (updateData.isPublished !== undefined) product.isPublished = updateData.isPublished;

  await product.save();
  return product.toDTO();
};

export const deleteProduct = async (shopId, productId) => {
  const product = await Product.findOneAndDelete({ _id: productId, shop: shopId });
  if (!product) {
    throw AppError.notFound('Produit introuvable.');
  }
  return { id: productId, deleted: true };
};

export const getLowStockProducts = async (shopId) => {
  const products = await Product.find({
    shop: shopId,
    $expr: { $lte: ['$stock', '$lowStockThreshold'] }
  })
    .populate('category', 'name')
    .sort({ stock: 1 });

  return products.map((p) => p.toDTO());
};
