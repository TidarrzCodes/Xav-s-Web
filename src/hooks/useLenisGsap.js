import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, registerGsapPlugins } from '../lib/gsapSetup.js';

export const scrollState = {
  velocity: 0,
  direction: 1,
  scrollY: 0,
  progress: 0,
  lenis: null,
};

export function useLenisGsap(route, locked = false) {
  const lenisRef = useRef(null);

  useEffect(() => {
    registerGsapPlugins();

    const lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 0.88,
      smoothWheel: true,
      touchMultiplier: 1.2,
      naiveDimensions: true,
    });

    lenisRef.current = lenis;
    scrollState.lenis = lenis;

    lenis.on('scroll', (e) => {
      scrollState.velocity = e.velocity || 0;
      scrollState.direction = e.direction || 1;
      scrollState.scrollY = e.scroll || window.scrollY;
      scrollState.progress = e.progress || 0;
      ScrollTrigger.update();
      window.dispatchEvent(new Event('xd-scroll-tick'));
    });

    const tickFn = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickFn);
    gsap.ticker.lagSmoothing(0);

    let refreshTimer = null;
    const scheduleRefresh = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        ScrollTrigger.refresh();
        lenis.resize();
      }, 150);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleRefresh);
    }
    window.addEventListener('load', scheduleRefresh);
    window.addEventListener('resize', scheduleRefresh);
    scheduleRefresh();

    return () => {
      clearTimeout(refreshTimer);
      window.removeEventListener('load', scheduleRefresh);
      window.removeEventListener('resize', scheduleRefresh);
      gsap.ticker.remove(tickFn);
      lenis.destroy();
      lenisRef.current = null;
      scrollState.lenis = null;
    };
  }, [route]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (locked) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [locked]);

  return lenisRef;
}

export function smoothScrollTo(target) {
  const lenis = scrollState.lenis;

  const performScroll = () => {
    document.body.style.overflow = '';
    if (lenis) {
      lenis.start();
      lenis.resize();
    }

    if (typeof target === 'number') {
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.0, force: true });
      } else {
        window.scrollTo({ top: target, behavior: 'smooth' });
      }
      return;
    }

    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;

    // Special anchor inside Ch02->Ch03 horizontal sticky runway on desktop
    if (el.id === 'chapter-03' && window.innerWidth >= 900) {
      const runway = el.closest('.sticky-runway');
      if (runway) {
        const runwayBottom = runway.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
        if (lenis) {
          lenis.scrollTo(Math.max(0, runwayBottom), { duration: 1.05, force: true });
        } else {
          window.scrollTo({ top: Math.max(0, runwayBottom), behavior: 'smooth' });
        }
        return;
      }
    }

    const targetY = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 1.05, force: true });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  setTimeout(performScroll, 45);
}
