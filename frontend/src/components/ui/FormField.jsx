import React from 'react';

export const FormField = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  helperText,
  required = false,
  autoComplete,
  inputMode,
  min,
  max,
  step,
  disabled = false,
  className = '',
  ...props
}) => {
  const inputId = id || `field-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  const errorId = error ? `${inputId}-error` : undefined;
  const helperId = helperText ? `${inputId}-helper` : undefined;

  return (
    <div className={`bf-form-group ${className}`}>
      {label && (
        <label htmlFor={inputId} className="bf-label">
          {label} {required && <span aria-hidden="true" style={{ color: 'var(--bf-danger)' }}>*</span>}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        inputMode={inputMode}
        min={min}
        max={max}
        step={step}
        aria-invalid={!!error}
        aria-describedby={[errorId, helperId].filter(Boolean).join(' ') || undefined}
        className="bf-input"
        style={error ? { borderColor: 'var(--bf-danger)' } : {}}
        {...props}
      />
      {error && (
        <span id={errorId} className="bf-error-text" role="alert">
          {error}
        </span>
      )}
      {helperText && !error && (
        <span id={helperId} className="bf-help-text">
          {helperText}
        </span>
      )}
    </div>
  );
};
