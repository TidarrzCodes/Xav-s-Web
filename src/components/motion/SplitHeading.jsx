import React, { useEffect, useRef } from 'react';
import { gsap, SplitText, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { MOTION, prefersReducedMotion } from '../../config/motionConfig.js';

export function SplitHeading({
  children,
  as: Tag = 'h2',
  type = 'lines', // chars | words | lines
  triggerOnScroll = true,
  delay = 0,
  className = '',
  style,
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    registerGsapPlugins();

    let split = null;
    const ctx = gsap.context(() => {
      split = SplitText.create(ref.current, {
        type: type === 'chars' ? 'chars,words' : type === 'words' ? 'words' : 'lines',
        mask: type === 'lines' ? 'lines' : undefined,
      });

      const targets =
        type === 'chars' ? split.chars : type === 'words' ? split.words : split.lines;
      const stagger =
        type === 'chars'
          ? MOTION.stagger.chars
          : type === 'words'
            ? MOTION.stagger.words
            : MOTION.stagger.lines;

      const animVars = {
        yPercent: type === 'lines' ? 110 : 65,
        opacity: 0,
        duration: MOTION.duration.base,
        delay,
        stagger,
        ease: MOTION.ease.expo,
        clearProps: 'transform,opacity',
      };

      if (triggerOnScroll) {
        animVars.scrollTrigger = {
          trigger: ref.current,
          start: 'top 86%',
          once: true,
        };
      }

      gsap.from(targets, animVars);
    }, ref);

    return () => {
      ctx.revert();
      if (split) split.revert();
    };
  }, [type, triggerOnScroll, delay]);

  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}
