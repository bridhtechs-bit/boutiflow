import { z } from 'zod';

export const adjustStockSchema = z.object({
  body: z.object({
    productId: z.string({ required_error: 'L\'identifiant du produit est obligatoire' }).trim(),
    adjustment: z.coerce
      .number({ required_error: 'La valeur d\'ajustement est obligatoire' })
      .int('L\'ajustement doit être un nombre entier')
      .refine((val) => val !== 0, 'L\'ajustement ne peut pas être égal à 0'),
    reason: z.string().trim().optional().default('Ajustement manuel')
  })
});
