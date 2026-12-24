import React, { useEffect, useRef } from 'react';
import { gsap, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { isMobileViewport, prefersReducedMotion } from '../../config/motionConfig.js';

export function Parallax({
  children,
  speed = 36,
  mouseStrength = 0,
  className = '',
  style,
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    registerGsapPlugins();

    const el = ref.current;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: -speed },
        {
          y: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, ref);

    let onMove = null;
    if (mouseStrength > 0 && !isMobileViewport()) {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      onMove = (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        xTo(nx * mouseStrength);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
    }

    return () => {
      ctx.revert();
      if (onMove) window.removeEventListener('pointermove', onMove);
    };
  }, [speed, mouseStrength]);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
