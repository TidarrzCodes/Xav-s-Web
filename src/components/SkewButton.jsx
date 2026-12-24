import React from 'react';

export function SkewButton({
  children,
  variant = 'blue',
  href,
  onClick,
  className = '',
  type = 'button',
  ariaLabel,
  icon = null,
}) {
  const classes = `skew-btn t-press t-focus-ring ${variant !== 'blue' ? `skew-btn--${variant}` : ''} ${className}`.trim();

  const inner = (
    <>
      {icon && <span aria-hidden="true">{icon}</span>}
      <span className="skew-btn__text-wrap">
        <span className="skew-btn__text skew-btn__text--main">{children}</span>
        <span className="skew-btn__text skew-btn__text--clone" aria-hidden="true">
          {children}
        </span>
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes} aria-label={ariaLabel}>
        {inner}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}
