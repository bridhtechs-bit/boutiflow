import { Category } from './category.model.js';
import { slugify } from '../../utils/slugify.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';

export const getCategories = async (shopId) => {
  const categories = await Category.find({ shop: shopId }).sort({ name: 1 });
  return categories.map((c) => c.toDTO());
};

export const createCategory = async (shopId, { name }) => {
  const slug = slugify(name);
  const existing = await Category.findOne({ shop: shopId, slug });
  if (existing) {
    throw AppError.conflict(
      'Une catégorie avec ce nom existe déjà dans votre boutique.',
      ErrorCodes.DUPLICATE_RESOURCE
    );
  }

  const category = await Category.create({
    shop: shopId,
    name,
    slug
  });

  return category.toDTO();
};

export const updateCategory = async (shopId, categoryId, { name }) => {
  const category = await Category.findOne({ _id: categoryId, shop: shopId });
  if (!category) {
    throw AppError.notFound('Catégorie introuvable.');
  }

  const slug = slugify(name);
  const duplicate = await Category.findOne({
    shop: shopId,
    slug,
    _id: { $ne: categoryId }
  });

  if (duplicate) {
    throw AppError.conflict(
      'Une autre catégorie porte déjà ce nom.',
      ErrorCodes.DUPLICATE_RESOURCE
    );
  }

  category.name = name;
  category.slug = slug;
  await category.save();

  return category.toDTO();
};

export const deleteCategory = async (shopId, categoryId) => {
  const category = await Category.findOneAndDelete({ _id: categoryId, shop: shopId });
  if (!category) {
    throw AppError.notFound('Catégorie introuvable.');
  }
  return { id: categoryId, deleted: true };
};
