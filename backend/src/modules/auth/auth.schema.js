import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    firstName: z
      .string({ required_error: 'Le prénom est obligatoire' })
      .trim()
      .min(2, 'Le prénom doit contenir au moins 2 caractères')
      .max(50),
    lastName: z
      .string({ required_error: 'Le nom est obligatoire' })
      .trim()
      .min(2, 'Le nom doit contenir au moins 2 caractères')
      .max(50),
    email: z
      .string({ required_error: "L'adresse email est obligatoire" })
      .trim()
      .email('Format d\'email invalide')
      .toLowerCase(),
    phone: z
      .string({ required_error: 'Le numéro de téléphone est obligatoire' })
      .trim()
      .min(6, 'Numéro de téléphone invalide'),
    password: z
      .string({ required_error: 'Le mot de passe est obligatoire' })
      .min(6, 'Le mot de passe doit contenir au moins 6 caractères')
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: "L'adresse email est obligatoire" })
      .trim()
      .email('Format d\'email invalide')
      .toLowerCase(),
    password: z
      .string({ required_error: 'Le mot de passe est obligatoire' })
      .min(1, 'Le mot de passe est obligatoire')
  })
});
