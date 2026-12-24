import React from 'react';

// Exact charlesleclerc.com .hover-up dual-layer (.ah / .ah2) vertical text flip
export function HoverFlipText({ children, className = '' }) {
  return (
    <span className={`hover-up ${className}`.trim()}>
      <span className="ah">{children}</span>
      <span className="ah2" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
