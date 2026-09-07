import { z } from 'zod';

export const createShopSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Le nom de la boutique est obligatoire' })
      .trim()
      .min(2, 'Le nom doit comporter au moins 2 caractères')
      .max(100),
    description: z.string().trim().max(500).optional().default(''),
    phone: z
      .string({ required_error: 'Le numéro de téléphone est obligatoire' })
      .trim()
      .min(6, 'Numéro de téléphone invalide'),
    whatsappNumber: z
      .string({ required_error: 'Le numéro WhatsApp est obligatoire' })
      .trim()
      .min(6, 'Numéro WhatsApp invalide')
      .regex(/^[0-9]+$/, 'Le numéro WhatsApp ne doit contenir que des chiffres (ex: 22890123456)'),
    currency: z.string().trim().default('FCFA'),
    address: z.string().trim().max(200).optional().default(''),
    isPublished: z.boolean().optional().default(false)
  })
});

export const updateShopSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(500).optional(),
    phone: z.string().trim().min(6).optional(),
    whatsappNumber: z
      .string()
      .trim()
      .min(6)
      .regex(/^[0-9]+$/, 'Le numéro WhatsApp ne doit contenir que des chiffres')
      .optional(),
    currency: z.string().trim().optional(),
    address: z.string().trim().max(200).optional(),
    isPublished: z.boolean().optional()
  })
});
