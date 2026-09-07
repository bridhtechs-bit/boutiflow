import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Le nom du produit est obligatoire' })
      .trim()
      .min(2, 'Le nom doit comporter au moins 2 caractères')
      .max(100),
    categoryId: z.string().trim().optional().nullable(),
    description: z.string().trim().max(1000).optional().default(''),
    purchasePrice: z.coerce
      .number({ required_error: "Le prix d'achat est obligatoire" })
      .min(0, "Le prix d'achat ne peut pas être négatif"),
    price: z.coerce
      .number({ required_error: 'Le prix de vente est obligatoire' })
      .min(0, 'Le prix de vente ne peut pas être négatif'),
    promoPrice: z.coerce.number().min(0).optional().nullable(),
    image: z.string().trim().optional().nullable(),
    stock: z.coerce
      .number()
      .int('Le stock doit être un entier')
      .min(0, 'Le stock ne peut pas être négatif')
      .default(0),
    lowStockThreshold: z.coerce
      .number()
      .int()
      .min(0)
      .default(3),
    isAvailable: z.boolean().optional().default(true),
    isPublished: z.boolean().optional().default(true)
  })
});

export const updateProductSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    categoryId: z.string().trim().optional().nullable(),
    description: z.string().trim().max(1000).optional(),
    purchasePrice: z.coerce.number().min(0).optional(),
    price: z.coerce.number().min(0).optional(),
    promoPrice: z.coerce.number().min(0).optional().nullable(),
    image: z.string().trim().optional().nullable(),
    stock: z.coerce.number().int().min(0).optional(),
    lowStockThreshold: z.coerce.number().int().min(0).optional(),
    isAvailable: z.boolean().optional(),
    isPublished: z.boolean().optional()
  })
});
