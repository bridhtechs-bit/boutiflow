import { z } from 'zod';

const receiptItemSchema = z.object({
  productId: z.string({ required_error: 'L\'identifiant du produit est obligatoire' }).trim(),
  quantity: z.coerce
    .number({ required_error: 'La quantité reçue est obligatoire' })
    .int('La quantité reçue doit être un entier')
    .min(1, 'La quantité reçue doit être au moins 1'),
  purchasePrice: z.coerce
    .number({ required_error: 'Le prix d\'achat est obligatoire' })
    .min(0, 'Le prix d\'achat ne peut pas être négatif')
});

export const createReceiptSchema = z.object({
  body: z.object({
    supplierId: z.string({ required_error: 'Le fournisseur est obligatoire' }).trim(),
    items: z
      .array(receiptItemSchema)
      .min(1, 'La réception doit contenir au moins un produit')
      .superRefine((items, context) => {
        const productIds = new Set();
        items.forEach((item, index) => {
          if (productIds.has(item.productId)) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              path: [index, 'productId'],
              message: "Un produit ne peut apparaitre qu'une seule fois par reception"
            });
          }
          productIds.add(item.productId);
        });
      }),
    receivedAt: z.coerce.date().optional(),
    notes: z.string().trim().max(500).optional().default(''),
    idempotencyKey: z.string().trim().min(1).max(100).optional()
  })
});

export const listReceiptsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(50),
    supplierId: z.string().trim().optional()
  })
});
