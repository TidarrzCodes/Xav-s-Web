import React, { useEffect, useRef } from 'react';
import { gsap, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { MOTION, prefersReducedMotion } from '../../config/motionConfig.js';
import { scrollState } from '../../hooks/useLenisGsap.js';
import {
  SlantedMosaicOverlay,
  getOrderedMosaicTiles,
} from './SlantedMosaicOverlay.jsx';

// Supports TWO distinct 3D variants so Marquee 01 and Marquee 02 never feel repetitive:
// - variant="cube"  : 3D Cube-Face Roll along X-axis
// - variant="prism" : 3D Diagonal Prism Yaw Twist along Y + Z axes
export function LeclercMarqueeBand({ id, text, image, alt, variant = 'cube' }) {
  const runwayRef = useRef(null);
  const planeRef = useRef(null);
  const trackRef = useRef(null);
  const imgRef = useRef(null);
  const redInRef = useRef(null);

  useEffect(() => {
    if (!runwayRef.current || !trackRef.current || !planeRef.current) return;
    registerGsapPlugins();

    if (prefersReducedMotion()) {
      const redTiles = getOrderedMosaicTiles(redInRef.current, false);
      gsap.set(redTiles, { opacity: 0 });
      return;
    }

    const mm = gsap.matchMedia();
    const isPrism = variant === 'prism';

    // Velocity-reactive kinetic lean on marquee text (clamped +-4.5deg)
    const skewSetter = gsap.quickTo(trackRef.current, 'skewX', {
      duration: 0.45,
      ease: 'power3.out',
    });
    const onScrollTick = () => {
      const clamped = Math.max(-4.5, Math.min(4.5, -(scrollState.velocity || 0) * 0.14));
      skewSetter(clamped);
    };
    window.addEventListener('xd-scroll-tick', onScrollTick);

    // Desktop: Distinct 3D Cube-Face Roll OR 3D Diagonal Prism Twist inside sticky runway
    mm.add(MOTION.breakpoints.desktop, () => {
      const redTiles = getOrderedMosaicTiles(redInRef.current, false);
      gsap.set(redTiles, { opacity: 1 });

      const enterFrom = isPrism
        ? {
            rotateY: -24,
            rotateX: 10,
            rotateZ: -3,
            scale: 0.84,
            borderRadius: '24px',
            transformPerspective: 1300,
            transformOrigin: '50% 50%',
          }
        : {
            rotateX: -36,
            rotateZ: -2,
            scale: 0.82,
            borderRadius: '22px',
            transformPerspective: 1300,
            transformOrigin: '50% 0%',
          };

      gsap.fromTo(planeRef.current, enterFrom, {
        rotateY: 0,
        rotateX: 0,
        rotateZ: 0,
        scale: 1,
        borderRadius: '0px',
        ease: 'none',
        scrollTrigger: {
          trigger: runwayRef.current,
          start: 'top bottom',
          end: 'top top',
          scrub: 0.65,
        },
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runwayRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        redTiles,
        {
          opacity: 0,
          duration: 0.24,
          stagger: { each: 0.006, from: 'end' },
          ease: 'none',
        },
        0
      );

      tl.fromTo(
        trackRef.current,
        { x: () => window.innerWidth * 0.6, letterSpacing: '0.01em' },
        {
          x: () => -(trackRef.current ? trackRef.current.scrollWidth : 2400) * 0.86,
          letterSpacing: '0.065em',
          duration: 1.3,
          ease: 'none',
        },
        0.06
      );

      if (imgRef.current) {
        tl.fromTo(
          imgRef.current,
          { scale: 1.22, xPercent: -3 },
          { scale: 1.0, xPercent: 3, duration: 1.35, ease: 'none' },
          0
        );
      }

      const exitTo = isPrism
        ? {
            rotateY: 24,
            rotateX: -10,
            rotateZ: 3,
            scale: 0.84,
            borderRadius: '24px',
            transformPerspective: 1300,
            transformOrigin: '50% 50%',
          }
        : {
            rotateX: 34,
            rotateZ: 2,
            scale: 0.84,
            borderRadius: '22px',
            transformPerspective: 1300,
            transformOrigin: '50% 100%',
          };

      tl.to(planeRef.current, { ...exitTo, duration: 0.34, ease: 'none' }, 1.12);
    });

    // Mobile (< 900px): 130svh sticky marquee runway with clean red mosaic entry & scrubbed text travel
    mm.add(MOTION.breakpoints.mobile, () => {
      const redTiles = getOrderedMosaicTiles(redInRef.current, false);
      gsap.set(redTiles, { opacity: 0.9 });

      gsap.to(redTiles, {
        opacity: 0,
        stagger: { each: 0.008, from: 'end' },
        ease: 'none',
        scrollTrigger: {
          trigger: runwayRef.current,
          start: 'top 90%',
          end: 'top 20%',
          scrub: 0.5,
        },
      });

      const mobileTl = gsap.timeline({
        scrollTrigger: {
          trigger: runwayRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      if (isPrism) {
        mobileTl
          .fromTo(
            planeRef.current,
            { rotateY: -18, rotateZ: -2, scale: 0.9, borderRadius: '18px', transformPerspective: 950 },
            { rotateY: 0, rotateZ: 0, scale: 1, borderRadius: '0px', duration: 0.35, ease: 'none' }
          )
          .to(planeRef.current, { duration: 0.3 })
          .to(planeRef.current, {
            rotateY: 18,
            rotateZ: 2,
            scale: 0.9,
            borderRadius: '18px',
            duration: 0.35,
            ease: 'none',
          });
      } else {
        mobileTl
          .fromTo(
            planeRef.current,
            { rotateX: -22, scale: 0.9, borderRadius: '18px', transformPerspective: 950 },
            { rotateX: 0, scale: 1, borderRadius: '0px', duration: 0.35, ease: 'none' }
          )
          .to(planeRef.current, { duration: 0.3 })
          .to(planeRef.current, {
            rotateX: 22,
            scale: 0.9,
            borderRadius: '18px',
            duration: 0.35,
            ease: 'none',
          });
      }

      gsap.fromTo(
        trackRef.current,
        { x: () => window.innerWidth * 0.35 },
        {
          x: () => -(trackRef.current ? trackRef.current.scrollWidth : 1200) * 0.72,
          ease: 'none',
          scrollTrigger: {
            trigger: runwayRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    return () => {
      window.removeEventListener('xd-scroll-tick', onScrollTick);
      mm.revert();
    };
  }, [variant]);

  return (
    <section
      id={id}
      ref={runwayRef}
      className="sticky-runway sticky-runway--marquee"
      data-theme="dark"
      aria-label={text}
    >
      <div className="sticky-stage stage-3d-wrap">
        <div ref={planeRef} className="lc-marquee stage-3d-plane">
          <img
            ref={imgRef}
            src={image}
            alt={alt}
            width="1920"
            height="1280"
            loading="lazy"
            className="lc-marquee__img"
          />
          <div className="lc-marquee__scrim" aria-hidden="true" />
          <div className="lc-marquee__grid-lines" aria-hidden="true" />

          <div className="lc-marquee__viewport">
            <div ref={trackRef} className="lc-marquee__track">
              <span className="lc-marquee__headline">{text}</span>
            </div>
          </div>

          <SlantedMosaicOverlay ref={redInRef} variant="red" />
        </div>
      </div>
    </section>
  );
}
