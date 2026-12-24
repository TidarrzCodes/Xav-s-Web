import React, { useEffect, useRef } from 'react';
import { gsap, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { MOTION, prefersReducedMotion } from '../../config/motionConfig.js';

export function Reveal({
  children,
  variant = 'up', // up | left | right | rotate | zoom | fade
  delay = 0,
  duration = MOTION.duration.base,
  stagger = 0,
  className = '',
  as: Tag = 'div',
  style,
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    registerGsapPlugins();

    const ctx = gsap.context(() => {
      const targets = stagger > 0 ? ref.current.children : ref.current;
      const fromVars = { opacity: 0 };

      if (variant === 'up') fromVars.y = 38;
      if (variant === 'left') fromVars.x = -42;
      if (variant === 'right') fromVars.x = 42;
      if (variant === 'rotate') {
        fromVars.y = 32;
        fromVars.rotate = -3.5;
      }
      if (variant === 'zoom') {
        fromVars.scale = 0.92;
      }

      gsap.from(targets, {
        ...fromVars,
        duration,
        delay,
        stagger,
        ease: MOTION.ease.snappy,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 86%',
          once: true,
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [variant, delay, duration, stagger]);

  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}
