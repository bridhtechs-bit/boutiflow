import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import { StockReceipt } from '../src/modules/inventory/stockReceipt.model.js';

const ids = {
  shop: new mongoose.Types.ObjectId(),
  supplier: new mongoose.Types.ObjectId(),
  receivedBy: new mongoose.Types.ObjectId(),
  product: new mongoose.Types.ObjectId()
};

const makeReceipt = (overrides = {}) =>
  new StockReceipt({
    ...ids,
    items: [{
      product: ids.product,
      productName: 'Ciment',
      quantity: 100,
      purchasePrice: 4500,
      subtotal: 450000
    }],
    totalAmount: 450000,
    ...overrides
  });

test('accepts a valid stock receipt', async () => {
  await assert.doesNotReject(() => makeReceipt().validate());
});

test('requires supplier, receiver, and at least one item', async () => {
  await assert.rejects(() => makeReceipt({ supplier: undefined }).validate(), /fournisseur/);
  await assert.rejects(() => makeReceipt({ receivedBy: undefined }).validate(), /réceptionnaire/);
  await assert.rejects(() => makeReceipt({ items: [] }).validate(), /au moins un produit/);
});

test('rejects invalid receipt item quantities and prices', async () => {
  await assert.rejects(
    () => makeReceipt({ items: [{ product: ids.product, productName: 'Ciment', quantity: 0, purchasePrice: 4500, subtotal: 0 }] }).validate(),
    /au moins 1/
  );
  await assert.rejects(
    () => makeReceipt({ items: [{ product: ids.product, productName: 'Ciment', quantity: 2, purchasePrice: -1, subtotal: -2 }] }).validate(),
    /négatif/
  );
});
