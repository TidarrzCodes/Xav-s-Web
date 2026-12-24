import React, { useEffect, useRef } from 'react';
import { gsap, SplitText, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { prefersReducedMotion } from '../../config/motionConfig.js';

export function LeclercEditorialInterlude({
  id,
  image,
  alt,
  indexLabel,
  headline,
  subcaption,
}) {
  const sectionRef = useRef(null);
  const imgRef = useRef(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!sectionRef.current || !imgRef.current) return;
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    let headlineSplit = null;

    const ctx = gsap.context(() => {
      // 1. Silky cinema crane + Ken Burns diagonal camera pan
      gsap.fromTo(
        imgRef.current,
        { yPercent: -10, xPercent: -2.5, scale: 1.2 },
        {
          yPercent: 10,
          xPercent: 2.5,
          scale: 1.03,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
            invalidateOnRefresh: true,
          },
        }
      );

      // 2. Smooth frame iris expansion as camera arrives
      const mediaWrap = sectionRef.current.querySelector('.lc-interlude__media');
      if (mediaWrap) {
        gsap.fromTo(
          mediaWrap,
          { clipPath: 'inset(6% 2.5% 6% 2.5%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 92%',
              end: 'top 25%',
              scrub: 1.0,
            },
          }
        );
      }

      if (overlayRef.current) {
        // 3. Slanted red accent bar vertical draw
        const slantBar = overlayRef.current.querySelector('.lc-interlude__slant-bar');
        if (slantBar) {
          gsap.fromTo(
            slantBar,
            { scaleY: 0, transformOrigin: '50% 100%' },
            {
              scaleY: 1,
              ease: 'power2.out',
              scrollTrigger: { trigger: sectionRef.current, start: 'top 82%', end: 'top 36%', scrub: 0.9 },
            }
          );
        }

        // 4. Masked word-split headline rise
        const headlineEl = overlayRef.current.querySelector('.lc-interlude__headline');
        if (headlineEl) {
          headlineSplit = SplitText.create(headlineEl, { type: 'words', mask: 'words' });
          gsap.fromTo(
            headlineSplit.words,
            { yPercent: 110, opacity: 0.15 },
            {
              yPercent: 0,
              opacity: 1,
              stagger: 0.08,
              ease: 'power2.out',
              scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', end: 'top 34%', scrub: 0.95 },
            }
          );
        }

        // 5. Subcaption lateral glide-in
        const subEl = overlayRef.current.querySelector('.lc-interlude__sub');
        if (subEl) {
          gsap.fromTo(
            subEl,
            { x: 34, opacity: 0.15 },
            {
              x: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: { trigger: sectionRef.current, start: 'top 76%', end: 'top 30%', scrub: 1.0 },
            }
          );
        }
      }
    }, sectionRef);

    return () => {
      ctx.revert();
      if (headlineSplit) headlineSplit.revert();
    };
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className="lc-interlude"
      data-theme="dark"
      aria-label={headline}
    >
      <div className="lc-interlude__media">
        <img
          ref={imgRef}
          src={image}
          alt={alt}
          width="1920"
          height="1280"
          loading="lazy"
          className="lc-interlude__img"
        />
        <div className="lc-interlude__scrim" aria-hidden="true" />
        <div className="lc-interlude__lines" aria-hidden="true" />
      </div>

      <div className="lc-interlude__chrome">
        <div className="lc-interlude__top">
          <span className="lc-interlude__index">{indexLabel}</span>
          <span className="lc-interlude__rule" aria-hidden="true" />
        </div>

        <div ref={overlayRef} className="lc-interlude__caption">
          <span className="lc-interlude__slant-bar" aria-hidden="true" />
          <div className="lc-interlude__caption-body">
            <p className="lc-interlude__headline">{headline}</p>
            <p className="lc-interlude__sub">{subcaption}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
