import React from 'react';

export const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary', // primary | whatsapp | outline | danger
  isLoading = false,
  loadingText = 'Chargement...',
  disabled = false,
  block = false,
  icon = null,
  ariaLabel,
  className = '',
  ...props
}) => {
  const variantClass = `bf-btn-${variant}`;
  const blockClass = block ? 'bf-btn-block' : '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-label={ariaLabel}
      aria-busy={isLoading}
      className={`bf-btn ${variantClass} ${blockClass} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <span
            className="spinner-border spinner-border-sm"
            role="status"
            aria-hidden="true"
          ></span>
          <span>{loadingText}</span>
        </>
      ) : (
        <>
          {icon && <span className="bf-btn-icon" aria-hidden="true">{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
};
