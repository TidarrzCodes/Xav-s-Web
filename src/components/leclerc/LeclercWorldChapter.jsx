import React, { useEffect, useRef } from 'react';
import { gsap, SplitText, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { prefersReducedMotion } from '../../config/motionConfig.js';

export function LeclercWorldChapter() {
  const wrapperRef = useRef(null);
  const runwayRef = useRef(null);
  const trackRef = useRef(null);
  const panelARef = useRef(null);
  const panelBRef = useRef(null);
  const spreadAPhotosRef = useRef(null);
  const spreadBMediaRef = useRef(null);

  useEffect(() => {
    if (!wrapperRef.current || !runwayRef.current || !trackRef.current) return;
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    const mm = gsap.matchMedia();
    const splits = [];

    const textCtx = gsap.context(() => {
      const headings = wrapperRef.current.querySelectorAll('.section-heading');
      headings.forEach((h) => {
        const sp = SplitText.create(h, { type: 'words', mask: 'words' });
        splits.push(sp);
        gsap.fromTo(
          sp.words,
          { yPercent: 105, opacity: 0.15 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: { trigger: h, start: 'top 92%', end: 'top 52%', scrub: 0.85 },
          }
        );
      });

      const spreadACopy = wrapperRef.current.querySelector('.spread-a__copy');
      if (spreadACopy) {
        gsap.fromTo(
          spreadACopy,
          { y: 36 },
          {
            y: -28,
            ease: 'none',
            scrollTrigger: { trigger: runwayRef.current, start: 'top bottom', end: 'center top', scrub: 1.1 },
          }
        );
      }

      const quote = wrapperRef.current.querySelector('.quote-pull');
      if (quote) {
        gsap.fromTo(
          quote,
          { x: 32, opacity: 0.2 },
          {
            x: -8,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: quote, start: 'top 94%', end: 'top 42%', scrub: 0.9 },
          }
        );
      }

      // 5th distinct animation: Staggered body paragraph rise on scrub
      const bioParas = wrapperRef.current.querySelectorAll('.driver-bio-stack .lead-copy, .driver-bio-stack .body-copy');
      if (bioParas.length) {
        gsap.fromTo(
          bioParas,
          { y: 26, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: { trigger: runwayRef.current, start: 'top 86%', end: 'top 25%', scrub: 0.9 },
          }
        );
      }
    }, wrapperRef);

    // ALL VIEWPORTS (Desktop & Mobile): Same Silky Steadicam Horizontal Tracking Runway
    mm.add('(min-width: 0px)', () => {
      if (spreadAPhotosRef.current) {
        const [leftCard, rightCard] = spreadAPhotosRef.current.children;
        if (leftCard) {
          const imgL = leftCard.querySelector('img');
          gsap.fromTo(
            leftCard,
            { y: 36, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: { trigger: runwayRef.current, start: 'top bottom', end: 'top top', scrub: 1.1 },
            }
          );
          if (imgL) {
            gsap.fromTo(
              imgL,
              { scale: 1.18, yPercent: -6 },
              {
                scale: 1.02,
                yPercent: 6,
                ease: 'none',
                scrollTrigger: { trigger: runwayRef.current, start: 'top bottom', end: 'center top', scrub: 1.2 },
              }
            );
          }
        }
        if (rightCard) {
          const imgR = rightCard.querySelector('img');
          gsap.fromTo(
            rightCard,
            { y: 54, opacity: 0.3 },
            {
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: { trigger: runwayRef.current, start: 'top bottom', end: 'top top', scrub: 1.1 },
            }
          );
          if (imgR) {
            gsap.fromTo(
              imgR,
              { scale: 1.18, yPercent: 6 },
              {
                scale: 1.02,
                yPercent: -6,
                ease: 'none',
                scrollTrigger: { trigger: runwayRef.current, start: 'top bottom', end: 'center top', scrub: 1.2 },
              }
            );
          }
        }
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runwayRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.25,
          invalidateOnRefresh: true,
        },
      });

      // Unhurried 340svh Steadicam horizontal pan with smooth settle
      tl.to(trackRef.current, { xPercent: -50, duration: 0.88, ease: 'power1.inOut' }, 0.06);

      if (panelARef.current) {
        tl.to(
          panelARef.current,
          { scale: 0.94, opacity: 0.55, duration: 0.56, ease: 'power1.inOut' },
          0.16
        );
      }

      if (panelBRef.current) {
        tl.fromTo(
          panelBRef.current,
          { scale: 0.94, opacity: 0.5 },
          { scale: 1, opacity: 1, duration: 0.62, ease: 'power1.out' },
          0.26
        );
      }

      // Smooth cinema dolly zoom-out on wide cockpit photo
      if (spreadBMediaRef.current) {
        const imgWide = spreadBMediaRef.current.querySelector('img');
        tl.fromTo(
          spreadBMediaRef.current,
          { clipPath: 'inset(6% 3% 6% 3%)', scale: 0.95 },
          { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.56, ease: 'power2.out' },
          0.34
        );
        if (imgWide) {
          tl.fromTo(
            imgWide,
            { scale: 1.22, xPercent: 4 },
            { scale: 1.02, xPercent: -4, duration: 0.62, ease: 'none' },
            0.32
          );
        }
      }

      tl.to({}, { duration: 0.06 }, 0.94);
    });

    return () => {
      mm.revert();
      textCtx.revert();
      splits.forEach((sp) => sp.revert());
    };
  }, []);

  return (
    <section id="chapter-04" ref={wrapperRef} className="lc-ch4-wrapper" data-theme="light">
      <div ref={runwayRef} className="sticky-runway sticky-runway--horiz sticky-runway--horiz-world">
        <div className="sticky-stage lc-horiz-stage">
          <div ref={trackRef} className="lc-horiz-track">
            <div className="lc-horiz-panel">
              <div ref={panelARef} className="lc-panel-inner spread-a">
                <div ref={spreadAPhotosRef} className="spread-a__photos">
                  <div className="spread-a__card">
                    <img
                      src="/images/xav-09.jpg"
                      alt="Xavier Dickinson seated in the kart along the pit lane before session start"
                      width="1920"
                      height="1280"
                      loading="lazy"
                    />
                  </div>
                  <div className="spread-a__card spread-a__card--offset">
                    <img
                      src="/images/xav-03.jpg"
                      alt="Low-angle shot of Xavier Dickinson turning through a corner at Barcode ESWS"
                      width="1920"
                      height="1280"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="spread-a__copy">
                  <div className="eyebrow">
                    <span className="eyebrow__mark" aria-hidden="true" />
                    <span>04 / The World of Racing</span>
                  </div>
                  <h2 className="section-heading">BUILT ON REAL TRACK TIME</h2>
                  <div className="driver-bio-stack">
                    <p className="lead-copy">
                      Not a showcase of 20 spare helmets. One driver, real sessions, and
                      measurable progress from round to round.
                    </p>
                    <p className="body-copy">
                      Every frame on this site comes directly from race sessions at Barcode
                      Gokart. Consistent seat time, sharp feedback, and transparent results
                      give scouts and partners an honest picture of where the journey stands
                      today.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lc-horiz-panel">
              <div ref={panelBRef} className="lc-panel-inner lc-ch4-spread-b">
                <div className="lc-ch4-spread-b__copy">
                  <div className="eyebrow">
                    <span className="eyebrow__mark" aria-hidden="true" />
                    <span>The Mindset</span>
                  </div>
                  <h3 className="section-heading">THE RACING MINDSET</h3>
                  <div className="driver-bio-stack">
                    <blockquote className="quote-pull">
                      &ldquo;Progress means beating yesterday&apos;s braking point and staying
                      calm when the pack tightens.&rdquo;
                    </blockquote>
                    <p className="body-copy">
                      Zero fabricated wins. Just verified podium results (R15 P2, R17 P3, R20
                      P3), commitment to improving qualifying speed, and clear ambition toward
                      Indonesian F4.
                    </p>
                  </div>
                </div>

                <div ref={spreadBMediaRef} className="lc-ch4-spread-b__media">
                  <img
                    src="/images/xav-13.jpg"
                    alt="Direct cockpit photograph of Xavier Dickinson focused ahead before lights out"
                    width="1920"
                    height="1280"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
