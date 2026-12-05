import assert from 'node:assert/strict';
import test from 'node:test';
import { createReceiptSchema } from '../src/modules/inventory/receipt.schema.js';

const baseReceipt = {
  supplierId: 'supplier-1',
  items: [{ productId: 'product-1', quantity: 100, purchasePrice: 4500 }]
};

test('normalizes a valid receipt payload', () => {
  const result = createReceiptSchema.parse({ body: baseReceipt });

  assert.equal(result.body.items[0].quantity, 100);
  assert.equal(result.body.items[0].purchasePrice, 4500);
  assert.equal(result.body.notes, '');
});

test('rejects duplicate products in one receipt', () => {
  assert.throws(
    () =>
      createReceiptSchema.parse({
        body: {
          ...baseReceipt,
          items: [...baseReceipt.items, { productId: 'product-1', quantity: 2, purchasePrice: 4500 }]
        }
      }),
    /apparaitre/
  );
});
