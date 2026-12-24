const CONSENT_KEY = 'xd_cookie_consent_v1';

export function getConsentChoice() {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

export function setConsentChoice(choice) {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage unavailable in restricted browsing modes
  }
}

export function trackEvent(name, payload = {}) {
  if (getConsentChoice() !== 'accepted') return;
  const entry = {
    event: name,
    path: window.location.pathname,
    timestamp: new Date().toISOString(),
    ...payload,
  };
  if (typeof window !== 'undefined') {
    window.__xdAnalyticsQueue = window.__xdAnalyticsQueue || [];
    window.__xdAnalyticsQueue.push(entry);
    if (typeof window.plausible === 'function') {
      window.plausible(name, { props: payload });
    }
  }
}
