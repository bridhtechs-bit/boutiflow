import assert from 'node:assert/strict';
import test from 'node:test';
import { ErrorCodes } from '../src/errors/errorCodes.js';
import { adjustStock, receiveStock, removeStock } from '../src/modules/inventory/inventory.service.js';

const assertValidationError = async (operation) => {
  await assert.rejects(
    operation,
    (error) => error.code === ErrorCodes.VALIDATION_ERROR && error.statusCode === 400
  );
};

test('receiveStock rejects invalid quantities before database access', async () => {
  await assertValidationError(() => receiveStock('shop', 'product', 0));
  await assertValidationError(() => receiveStock('shop', 'product', -1));
  await assertValidationError(() => receiveStock('shop', 'product', 1.5));
});

test('removeStock rejects invalid quantities before database access', async () => {
  await assertValidationError(() => removeStock('shop', 'product', 0));
  await assertValidationError(() => removeStock('shop', 'product', -1));
  await assertValidationError(() => removeStock('shop', 'product', 1.5));
});

test('adjustStock rejects zero and fractional quantities before database access', async () => {
  await assertValidationError(() => adjustStock('shop', 'product', 0));
  await assertValidationError(() => adjustStock('shop', 'product', 1.5));
});
