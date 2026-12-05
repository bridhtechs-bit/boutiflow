import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    // Items : le frontend envoie UNIQUEMENT productId + quantité
    // Le backend rechargera les prix en base (jamais confiance au frontend)
    items: z
      .array(
        z.object({
          productId: z.string({ required_error: "L'identifiant du produit est obligatoire" }).trim(),
          quantity: z.coerce
            .number()
            .int('La quantité doit être un entier')
            .min(1, 'La quantité doit être au moins 1')
        })
      )
      .min(1, 'La commande doit contenir au moins un article.')
      .superRefine((items, context) => {
        const productIds = new Set();
        items.forEach((item, index) => {
          if (productIds.has(item.productId)) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              path: [index, 'productId'],
              message: 'Un produit ne peut apparaitre qu\'une seule fois par commande'
            });
          }
          productIds.add(item.productId);
        });
      }),

    // Client : optionnel (vente anonyme autorisée)
    customerId: z.string().trim().optional().nullable(),
    customerName: z.string().trim().optional().nullable(),
    customerPhone: z.string().trim().optional().nullable(),

    // Paiement
    paymentStatus: z.enum(['paid', 'partial', 'credit']).default('paid'),
    amountPaid: z.coerce.number().min(0).optional().default(0),

    discount: z.coerce.number().min(0).optional().default(0),
    source: z.enum(['pos', 'whatsapp', 'manual']).optional().default('pos'),
    notes: z.string().trim().max(500).optional().default('')
  })
});

export const prepareOrderSchema = z.object({
  body: z.object({
    items: z.array(z.object({
      productId: z.string().trim(),
      quantity: z.coerce.number().int().min(0)
    })).min(1)
  })
});
