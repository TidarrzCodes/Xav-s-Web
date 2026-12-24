import React, { useState, useEffect } from 'react';
import { getConsentChoice, setConsentChoice, trackEvent } from '../utils/analytics.js';
import { SkewButton } from './SkewButton.jsx';

export function CookieBanner({ onNavigate }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!getConsentChoice()) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const handleChoice = (choice) => {
    setConsentChoice(choice);
    window.dispatchEvent(new Event('xd-consent-changed'));
    setVisible(false);
    if (choice === 'accepted') {
      trackEvent('consent_accepted');
    }
  };

  return (
    <aside
      className="cookie-banner"
      role="region"
      aria-label="Cookie preferences"
    >
      <div className="cookie-banner__inner">
        <p className="cookie-banner__text">
          This site uses essential storage to remember your preferences and optional
          privacy-first analytics to understand scout and fan visits. Read our{' '}
          <a
            href="/privacy"
            className="cookie-banner__link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/privacy');
            }}
          >
            Privacy Policy
          </a>
          .
        </p>
        <div className="cookie-banner__actions">
          <SkewButton variant="outline-light" onClick={() => handleChoice('essential')}>
            Essential Only
          </SkewButton>
          <SkewButton variant="blue" onClick={() => handleChoice('accepted')}>
            Accept Analytics
          </SkewButton>
        </div>
      </div>
    </aside>
  );
}
