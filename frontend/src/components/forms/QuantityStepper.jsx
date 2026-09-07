import React from 'react';

export const QuantityStepper = ({
  value = 0,
  min = 0,
  max,
  onIncrement,
  onDecrement,
  isLoading = false,
  disabled = false,
  ariaLabel = 'Quantité'
}) => {
  const isDecrementDisabled = disabled || isLoading || (min !== undefined && value <= min);
  const isIncrementDisabled = disabled || isLoading || (max !== undefined && value >= max);

  return (
    <div className="bf-stepper" role="group" aria-label={ariaLabel}>
      <button
        type="button"
        onClick={onDecrement}
        disabled={isDecrementDisabled}
        className="bf-stepper-btn"
        aria-label="Diminuer d'une unité"
        title="Diminuer d'une unité"
      >
        <span aria-hidden="true">−</span>
      </button>

      <span className="bf-stepper-value" aria-live="polite">
        {isLoading ? (
          <span className="spinner-border spinner-border-sm text-primary" role="status">
            <span className="visually-hidden">Mise à jour...</span>
          </span>
        ) : (
          value
        )}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        disabled={isIncrementDisabled}
        className="bf-stepper-btn"
        aria-label="Augmenter d'une unité"
        title="Augmenter d'une unité"
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
};
