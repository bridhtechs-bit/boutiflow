import { z } from 'zod';

export const createCustomerSchema = z.object({
  body: z.object({
    name: z.string({ required_error: 'Le nom du client est obligatoire' }).trim().min(2).max(100),
    phone: z.string().trim().optional().default(''),
    whatsappNumber: z.string().trim().optional().default('')
  })
});

export const recordPaymentSchema = z.object({
  body: z.object({
    amount: z.coerce
      .number({ required_error: 'Le montant du remboursement est obligatoire' })
      .min(1, 'Le montant doit être supérieur à 0')
  })
});
