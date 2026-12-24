import React from 'react';
import { smoothScrollTo } from '../../hooks/useLenisGsap.js';

export function BackToTop({ visible }) {
  return (
    <button
      type="button"
      className={`back-to-top ${visible ? 'back-to-top--visible' : ''}`}
      onClick={() => smoothScrollTo(0)}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <span className="back-to-top__inner">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path
            d="M2.5 9L7 4.5L11.5 9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
          />
        </svg>
        <span>TOP</span>
      </span>
    </button>
  );
}
