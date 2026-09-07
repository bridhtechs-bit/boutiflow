import { Shop } from '../shops/shop.model.js';
import { Product } from '../products/product.model.js';
import { Category } from '../categories/category.model.js';
import { AppError } from '../../errors/AppError.js';

export const getPublicShopCatalog = async (shopSlug, { categorySlug, search } = {}) => {
  const shop = await Shop.findOne({ slug: shopSlug, isPublished: true });
  if (!shop) {
    throw AppError.notFound('Cette boutique est introuvable ou n\'est pas encore publiée.');
  }

  const query = {
    shop: shop._id,
    isPublished: true,
    isAvailable: true
  };

  if (categorySlug) {
    const category = await Category.findOne({ shop: shop._id, slug: categorySlug });
    if (category) {
      query.category = category._id;
    }
  }

  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  const products = await Product.find(query).sort({ createdAt: -1 });
  const categories = await Category.find({ shop: shop._id }).sort({ name: 1 });

  return {
    shop: {
      name: shop.name,
      slug: shop.slug,
      description: shop.description,
      logo: shop.logo,
      phone: shop.phone,
      whatsappNumber: shop.whatsappNumber,
      currency: shop.currency,
      address: shop.address
    },
    categories: categories.map((c) => ({ id: c._id.toString(), name: c.name, slug: c.slug })),
    products: products.map((p) => p.toPublicDTO())
  };
};

export const getPublicProduct = async (shopSlug, productSlug) => {
  const shop = await Shop.findOne({ slug: shopSlug, isPublished: true });
  if (!shop) {
    throw AppError.notFound('Boutique introuvable.');
  }

  const product = await Product.findOne({
    shop: shop._id,
    slug: productSlug,
    isPublished: true,
    isAvailable: true
  });

  if (!product) {
    throw AppError.notFound('Ce produit est introuvable ou n\'est plus disponible.');
  }

  return {
    shop: {
      name: shop.name,
      slug: shop.slug,
      whatsappNumber: shop.whatsappNumber,
      currency: shop.currency
    },
    product: product.toPublicDTO()
  };
};
