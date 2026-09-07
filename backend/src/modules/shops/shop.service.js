import { Shop } from './shop.model.js';
import { slugify } from '../../utils/slugify.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';

export const createShop = async (userId, data) => {
  const existingShop = await Shop.findOne({ owner: userId });
  if (existingShop) {
    throw AppError.conflict(
      'Vous possédez déjà une boutique enregistrée.',
      ErrorCodes.CONFLICT
    );
  }

  let baseSlug = slugify(data.name);
  let slug = baseSlug;
  let counter = 1;

  // Ensure unique slug
  while (await Shop.findOne({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  const shop = await Shop.create({
    owner: userId,
    name: data.name,
    slug,
    description: data.description || '',
    phone: data.phone,
    whatsappNumber: data.whatsappNumber,
    currency: data.currency || 'FCFA',
    address: data.address || '',
    isPublished: data.isPublished ?? false
  });

  return shop.toDTO();
};

export const getMyShop = async (userId) => {
  const shop = await Shop.findOne({ owner: userId });
  if (!shop) {
    throw AppError.notFound('Aucune boutique n\'est associée à ce compte.');
  }
  return shop.toDTO();
};

export const updateMyShop = async (userId, updateData) => {
  const shop = await Shop.findOne({ owner: userId });
  if (!shop) {
    throw AppError.notFound('Boutique introuvable.');
  }

  if (updateData.name && updateData.name !== shop.name) {
    let baseSlug = slugify(updateData.name);
    let slug = baseSlug;
    let counter = 1;

    while (await Shop.findOne({ slug, _id: { $ne: shop._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    shop.slug = slug;
    shop.name = updateData.name;
  }

  if (updateData.description !== undefined) shop.description = updateData.description;
  if (updateData.phone !== undefined) shop.phone = updateData.phone;
  if (updateData.whatsappNumber !== undefined) shop.whatsappNumber = updateData.whatsappNumber;
  if (updateData.currency !== undefined) shop.currency = updateData.currency;
  if (updateData.address !== undefined) shop.address = updateData.address;
  if (updateData.isPublished !== undefined) shop.isPublished = updateData.isPublished;

  await shop.save();
  return shop.toDTO();
};

export const getPublicShopBySlug = async (slug) => {
  const shop = await Shop.findOne({ slug, isPublished: true });
  if (!shop) {
    throw AppError.notFound('Cette boutique est introuvable ou n\'est pas encore publiée.');
  }

  return {
    name: shop.name,
    slug: shop.slug,
    description: shop.description,
    logo: shop.logo,
    phone: shop.phone,
    whatsappNumber: shop.whatsappNumber,
    currency: shop.currency,
    address: shop.address
  };
};
