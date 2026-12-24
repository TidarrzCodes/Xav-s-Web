import React, { useEffect, useRef } from 'react';
import { DRIVER } from '../../data/siteData.js';
import { gsap, SplitText, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { MOTION, prefersReducedMotion } from '../../config/motionConfig.js';
import {
  SlantedMosaicOverlay,
  getOrderedMosaicTiles,
} from './SlantedMosaicOverlay.jsx';

export function LeclercHero({ onExplore, onMosaicCover }) {
  const runwayRef = useRef(null);
  const stageRef = useRef(null);
  const nameRef = useRef(null);
  const wordTopRef = useRef(null);
  const wordBottomRef = useRef(null);
  const topInnerRef = useRef(null);
  const bottomInnerRef = useRef(null);
  const ghostTopRef = useRef(null);
  const ghostBottomRef = useRef(null);
  const imgRef = useRef(null);
  const scrollHintRef = useRef(null);
  const scrollLineRef = useRef(null);
  const mosaicRef = useRef(null);
  const onMosaicCoverRef = useRef(onMosaicCover);
  onMosaicCoverRef.current = onMosaicCover;

  useEffect(() => {
    if (!runwayRef.current || !stageRef.current || !mosaicRef.current) return;
    registerGsapPlugins();

    if (prefersReducedMotion()) {
      const tiles = getOrderedMosaicTiles(mosaicRef.current, false);
      gsap.set(tiles, { opacity: 0, scale: 1 });
      return;
    }

    let splitTop = null;
    let splitBottom = null;
    const mm = gsap.matchMedia();

    // Subtle live cinema camera drift (pointer-tracked on desktop, breathing on all screens)
    const cleanupPointer = [];
    if (window.matchMedia('(pointer: fine)').matches && imgRef.current) {
      const camX = gsap.quickTo(imgRef.current, 'x', { duration: 1.35, ease: 'power3.out' });
      const camY = gsap.quickTo(imgRef.current, 'y', { duration: 1.35, ease: 'power3.out' });
      const onMove = (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        camX(-nx * 22);
        camY(-ny * 14);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      cleanupPointer.push(() => window.removeEventListener('pointermove', onMove));
    }

    // 1. Cinema Lens Entrance (additive overlap with preloader column rip at 1.92s)
    const entranceCtx = gsap.context(() => {
      const introTl = gsap.timeline({ delay: 1.92 });

      if (imgRef.current) {
        introTl.fromTo(
          imgRef.current,
          { scale: 1.24 },
          { scale: 1.05, duration: 1.45, ease: 'power3.out' },
          0
        );
      }

      if (nameRef.current) {
        introTl.fromTo(
          nameRef.current,
          { opacity: 0, y: 18, letterSpacing: '0.42em' },
          { opacity: 1, y: 0, letterSpacing: '0.22em', duration: 0.75, ease: 'power3.out' },
          0.08
        );
      }

      if (topInnerRef.current && bottomInnerRef.current) {
        splitTop = SplitText.create(topInnerRef.current, { type: 'chars', mask: 'chars' });
        splitBottom = SplitText.create(bottomInnerRef.current, { type: 'chars', mask: 'chars' });

        introTl.from(
          splitTop.chars,
          {
            yPercent: 115,
            rotateX: -82,
            transformPerspective: 900,
            transformOrigin: '50% 100%',
            opacity: 0,
            duration: 0.85,
            stagger: 0.04,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          },
          0.16
        );
        introTl.from(
          splitBottom.chars,
          {
            yPercent: 115,
            rotateX: -82,
            transformPerspective: 900,
            transformOrigin: '50% 100%',
            opacity: 0,
            duration: 0.85,
            stagger: 0.04,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          },
          0.28
        );
      }

      if (scrollLineRef.current) {
        introTl.fromTo(
          scrollLineRef.current,
          { scaleY: 0, transformOrigin: 'top center' },
          { scaleY: 1, duration: 0.65, ease: 'expo.out' },
          0.55
        );
      }
    }, runwayRef);

    // 2. Silky Cinema Camera Dolly-In + Depth Split + Smooth Mosaic Dissolve
    mm.add(
      {
        isDesktop: MOTION.breakpoints.desktop,
        isMobile: MOTION.breakpoints.mobile,
      },
      (context) => {
        const { isDesktop } = context.conditions;
        const tiles = getOrderedMosaicTiles(mosaicRef.current, false);
        gsap.set(tiles, { opacity: 0, scale: 0.96 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: runwayRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.15,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (onMosaicCoverRef.current) onMosaicCoverRef.current(self.progress > 0.78);
            },
          },
        });

        // Smooth depth separation on BEYOND / SPEED + counter-drifting outline echo layers
        if (wordTopRef.current && wordBottomRef.current) {
          tl.to(
            wordTopRef.current,
            {
              yPercent: isDesktop ? -26 : -14,
              scale: isDesktop ? 0.94 : 0.96,
              opacity: 0.15,
              duration: 0.78,
              ease: 'power1.inOut',
            },
            0
          );
          tl.to(
            wordBottomRef.current,
            {
              yPercent: isDesktop ? 36 : 20,
              scale: isDesktop ? 1.08 : 1.05,
              opacity: 0.15,
              duration: 0.78,
              ease: 'power1.inOut',
            },
            0
          );
        }

        if (ghostTopRef.current && ghostBottomRef.current) {
          tl.to(
            ghostTopRef.current,
            {
              xPercent: isDesktop ? -6 : -3,
              yPercent: isDesktop ? -38 : -20,
              opacity: 0,
              duration: 0.75,
              ease: 'power1.inOut',
            },
            0
          );
          tl.to(
            ghostBottomRef.current,
            {
              xPercent: isDesktop ? 6 : 3,
              yPercent: isDesktop ? 48 : 26,
              opacity: 0,
              duration: 0.75,
              ease: 'power1.inOut',
            },
            0
          );
        }

        if (nameRef.current) {
          tl.to(nameRef.current, { y: -24, opacity: 0, ease: 'power1.out', duration: 0.4 }, 0);
        }

        if (scrollHintRef.current) {
          tl.to(scrollHintRef.current, { opacity: 0, y: 16, ease: 'power1.out', duration: 0.3 }, 0);
        }

        // Smooth cinema camera push-in & gentle crane pan on the track photo
        if (imgRef.current) {
          tl.to(
            imgRef.current,
            {
              scale: isDesktop ? 1.26 : 1.18,
              yPercent: isDesktop ? -7 : -4,
              xPercent: isDesktop ? -2.5 : -1.2,
              duration: 0.92,
              ease: 'none',
            },
            0
          );
        }

        // Slanted light mosaic stays 100% full-bleed edge-to-edge (zero dark border)
        tl.to(
          tiles,
          {
            opacity: 1,
            scale: 1,
            duration: 0.22,
            stagger: { each: 0.004, from: 'start' },
            ease: 'power2.inOut',
          },
          0.68
        );
      }
    );

    return () => {
      cleanupPointer.forEach((fn) => fn());
      entranceCtx.revert();
      mm.revert();
      if (splitTop) splitTop.revert();
      if (splitBottom) splitBottom.revert();
    };
  }, []);

  return (
    <section
      ref={runwayRef}
      className="sticky-runway sticky-runway--hero"
      data-theme="dark"
      aria-label="Hero showcase"
    >
      <div className="sticky-stage stage-3d-wrap">
        <div ref={stageRef} className="lc-hero stage-3d-plane">
          <div className="lc-hero__media">
            <img
              ref={imgRef}
              src={DRIVER.heroImage}
              alt={DRIVER.heroImageAlt}
              width="1920"
              height="1280"
              fetchPriority="high"
              className="lc-hero__img"
            />
            <div className="lc-hero__scrim" aria-hidden="true" />
            <div className="lc-hero__slanted-lines" aria-hidden="true" />
          </div>

          <div className="lc-hero__content">
            <p ref={nameRef} className="lc-hero__driver-name">
              {DRIVER.fullName}
            </p>
            <h1 className="lc-hero__title">
              <span ref={wordTopRef} className="lc-hero__word lc-hero__word--top">
                <span ref={topInnerRef}>BEYOND</span>
              </span>
              <span ref={wordBottomRef} className="lc-hero__word lc-hero__word--bottom">
                <span ref={bottomInnerRef}>SPEED</span>
              </span>
            </h1>
          </div>

          <a
            ref={scrollHintRef}
            href="#chapter-01"
            className="lc-hero__scroll"
            onClick={(e) => {
              e.preventDefault();
              onExplore();
            }}
          >
            <span>Scroll to explore</span>
            <span ref={scrollLineRef} className="lc-hero__scroll-line" aria-hidden="true" />
          </a>

          <SlantedMosaicOverlay ref={mosaicRef} variant="light" />
        </div>
      </div>
    </section>
  );
}
