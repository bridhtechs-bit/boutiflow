import assert from 'node:assert/strict';
import test from 'node:test';
import { redactSensitive } from '../src/utils/logger.js';

test('redactSensitive removes credentials and payment details', () => {
  const redacted = redactSensitive({
    password: 'secret-password',
    token: 'jwt-value',
    authorization: 'Bearer abc123',
    cardNumber: '4111111111111111',
    safeField: 'visible'
  });

  assert.equal(redacted.password, '[REDACTED]');
  assert.equal(redacted.token, '[REDACTED]');
  assert.equal(redacted.authorization, '[REDACTED]');
  assert.equal(redacted.cardNumber, '[REDACTED]');
  assert.equal(redacted.safeField, 'visible');
});

test('redactSensitive removes card numbers embedded in strings', () => {
  assert.equal(
    redactSensitive('Payment 4111 1111 1111 1111'),
    'Payment [REDACTED]'
  );
});
