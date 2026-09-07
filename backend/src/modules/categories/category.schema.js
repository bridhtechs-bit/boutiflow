import { z } from 'zod';

export const createCategorySchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Le nom de la catégorie est obligatoire' })
      .trim()
      .min(2, 'Le nom de la catégorie doit comporter au moins 2 caractères')
      .max(50)
  })
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Le nom de la catégorie est obligatoire' })
      .trim()
      .min(2, 'Le nom de la catégorie doit comporter au moins 2 caractères')
      .max(50)
  })
});
