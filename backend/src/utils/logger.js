const SENSITIVE_KEYS = /password|passwd|secret|token|authorization|cookie|credit.?card|card.?number|cvv|cvc/i;

export const redactSensitive = (value, seen = new WeakSet()) => {
  if (typeof value === 'string') {
    return value
      .replace(/Bearer\s+[A-Za-z0-9._~-]+/gi, 'Bearer [REDACTED]')
      .replace(/\b(?:\d[ -]*?){13,19}\b/g, '[REDACTED]');
  }

  if (!value || typeof value !== 'object') return value;
  if (seen.has(value)) return '[Circular]';
  seen.add(value);

  if (Array.isArray(value)) return value.map((item) => redactSensitive(item, seen));

  return Object.fromEntries(
    Object.entries(value).map(([key, nestedValue]) => [
      key,
      SENSITIVE_KEYS.test(key) ? '[REDACTED]' : redactSensitive(nestedValue, seen)
    ])
  );
};

export const logError = (action, error, context = {}) => {
  console.error(JSON.stringify(redactSensitive({
    timestamp: new Date().toISOString(),
    severity: 'error',
    action,
    error: {
      name: error?.name,
      message: error?.message,
      code: error?.code
    },
    ...context
  })));
};
