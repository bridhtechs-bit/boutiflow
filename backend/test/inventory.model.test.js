import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import {
  InventoryMovement,
  INVENTORY_MOVEMENT_SOURCES,
  INVENTORY_MOVEMENT_TYPES
} from '../src/modules/inventory/inventory.model.js';

const ids = {
  shop: new mongoose.Types.ObjectId(),
  product: new mongoose.Types.ObjectId(),
  performedBy: new mongoose.Types.ObjectId()
};

const makeMovement = (overrides = {}) =>
  new InventoryMovement({
    ...ids,
    quantity: 10,
    type: INVENTORY_MOVEMENT_TYPES.STOCK_IN,
    source: INVENTORY_MOVEMENT_SOURCES.PURCHASE,
    ...overrides
  });

test('accepts a valid stock-in movement', async () => {
  await assert.doesNotReject(() => makeMovement().validate());
});

test('requires a supported source and type', async () => {
  await assert.rejects(() => makeMovement({ source: 'UNKNOWN' }).validate(), /enum/);
  await assert.rejects(() => makeMovement({ type: 'UNKNOWN' }).validate(), /enum/);
});

test('requires a signed non-zero quantity matching the movement type', async () => {
  await assert.rejects(
    () => makeMovement({ quantity: 10, type: INVENTORY_MOVEMENT_TYPES.STOCK_OUT }).validate(),
    /signe/
  );
  await assert.rejects(
    () => makeMovement({ quantity: 0 }).validate(),
    /signe/
  );
  await assert.doesNotReject(() =>
    makeMovement({ quantity: -10, type: INVENTORY_MOVEMENT_TYPES.STOCK_OUT }).validate()
  );
});

test('requires the shop, product, and user responsible for the movement', async () => {
  await assert.rejects(() => makeMovement({ shop: undefined }).validate(), /boutique/);
  await assert.rejects(() => makeMovement({ product: undefined }).validate(), /produit/);
  await assert.rejects(() => makeMovement({ performedBy: undefined }).validate(), /utilisateur/);
});
