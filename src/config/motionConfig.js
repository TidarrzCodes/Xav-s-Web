export const MOTION = {
  duration: {
    fast: 0.45,
    base: 0.75,
    slow: 1.05,
    scrub: 0.85,
    flip: 0.65,
  },
  ease: {
    snappy: 'power3.out',
    expo: 'expo.out',
    smooth: 'power2.inOut',
    back: 'back.out(1.4)',
    none: 'none',
  },
  stagger: {
    chars: 0.028,
    words: 0.055,
    lines: 0.09,
    cards: 0.11,
  },
  breakpoints: {
    mobile: '(max-width: 899px)',
    desktop: '(min-width: 900px)',
    reducedMotion: '(prefers-reduced-motion: reduce)',
  },
  limits: {
    maxDpr: 2,
    maxSkewDeg: 5,
    desktopParticles: 900,
    mobileParticles: 240,
    sequenceFrames: 60,
  },
  palette: {
    dark: '#000016',
    darkSurface: '#1a1a26',
    light: '#f1f1f1',
    red: '#e4032e',
    steelBlue: '#95c4eb',
  },
};

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(MOTION.breakpoints.reducedMotion).matches;
}

export function isMobileViewport() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(MOTION.breakpoints.mobile).matches;
}

export function isWebGLAvailable() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}
