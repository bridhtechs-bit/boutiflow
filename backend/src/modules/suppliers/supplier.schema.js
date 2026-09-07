import { z } from 'zod';

export const createSupplierSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Le nom du fournisseur est obligatoire' })
      .trim()
      .min(2, 'Le nom doit comporter au moins 2 caractères')
      .max(100),
    phone: z
      .string({ required_error: 'Le numéro de téléphone est obligatoire' })
      .trim()
      .min(6, 'Numéro de téléphone invalide'),
    productsSupplied: z.array(z.string().trim()).optional().default([]),
    notes: z.string().trim().max(500).optional().default('')
  })
});

export const updateSupplierSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().min(6).optional(),
    productsSupplied: z.array(z.string().trim()).optional(),
    notes: z.string().trim().max(500).optional()
  })
});

export const restockSchema = z.object({
  body: z.object({
    productId: z.string({ required_error: 'L\'identifiant du produit est obligatoire' }).trim(),
    quantity: z.coerce
      .number({ required_error: 'La quantité est obligatoire' })
      .int('La quantité doit être un entier')
      .min(1, 'La quantité doit être au moins 1'),
    purchasePrice: z.coerce.number().min(0).optional(),
    notes: z.string().trim().max(500).optional().default('')
  })
});
