import React, { useEffect, useRef, useState } from 'react';
import { gsap, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { MOTION, prefersReducedMotion } from '../../config/motionConfig.js';

const GALLERY_SHOTS = [
  {
    id: 'r15',
    caption: 'Round 15 - Barcode Gokart (Q P2 / R P2)',
    image: '/images/xav-06.jpg',
    alt: 'Xavier Dickinson carving through the corner during Barcode Gokart SWS competition',
    driftX: -54,
    driftY: -10,
    yaw: 26,
    roll: -5,
  },
  {
    id: 'r17',
    caption: 'Round 17 - Barcode Gokart (Q P4 / R P3)',
    image: '/images/xav-17.jpg',
    alt: 'Xavier Dickinson leading rival karts down the straight at ESWS Senior Round 17',
    driftX: 54,
    driftY: 8,
    yaw: -26,
    roll: 5,
  },
  {
    id: 'r20',
    caption: 'Round 20 - Barcode Gokart (Q P6 / R P3)',
    image: '/images/xav-16.jpg',
    alt: 'High-speed panning shot of Xavier Dickinson exiting the bend during Barcode ESWS Round 19 and 20',
    driftX: -52,
    driftY: 12,
    yaw: 24,
    roll: -4,
  },
  {
    id: 'r13',
    caption: 'ESWS Senior R13 - Night Circuit Traffic',
    image: '/images/xav-08.jpg',
    alt: 'Spectators gathered behind the barriers as Xavier Dickinson races during ESWS Senior Round 13',
    driftX: 52,
    driftY: -8,
    yaw: -24,
    roll: 4,
  },
  {
    id: 'paddock',
    caption: 'Paddock & Fellow Drivers - Barcode Gokart',
    image: '/images/xav-12.jpg',
    alt: 'Xavier Dickinson smiling arm in arm with two fellow karters after the race',
    driftX: -46,
    driftY: 6,
    yaw: 20,
    roll: -3,
  },
];

export function LeclercNightGallery() {
  const runwayRef = useRef(null);
  const stageRef = useRef(null);
  const bgTypeRef = useRef(null);
  const captionBarRef = useRef(null);
  const cardRefs = useRef([]);
  const mobileGridRef = useRef(null);
  const [activeCaptionIdx, setActiveCaptionIdx] = useState(0);

  // 5th distinct animation: Active caption slide + arrow pulse whenever active shot changes
  useEffect(() => {
    if (!captionBarRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      captionBarRef.current,
      { x: -18, opacity: 0.35 },
      { x: 0, opacity: 1, duration: 0.38, ease: 'power3.out', overwrite: 'auto' }
    );
  }, [activeCaptionIdx]);

  // Signature 3D Mechanic #7: True 3D Z-Axis Corkscrew Fly-Through Tunnel (Desktop + Mobile!)
  useEffect(() => {
    if (!runwayRef.current || !stageRef.current) return;
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    const mm = gsap.matchMedia();

    // ALL VIEWPORTS (Desktop & Mobile): Same Silky Cinema Camera Dolly Through Night Corridor
    mm.add(
      {
        isDesktop: MOTION.breakpoints.desktop,
        isMobile: MOTION.breakpoints.mobile,
      },
      (context) => {
        const { isDesktop } = context.conditions;
        const driftFactor = isDesktop ? 1 : 0;
        const cards = cardRefs.current.filter(Boolean);
        gsap.set(cards, {
          scale: 0.42,
          z: -520,
          opacity: 0,
          xPercent: 0,
          yPercent: 6,
          transformPerspective: 1200,
        });
        if (cards[0]) {
          gsap.set(cards[0], { scale: 0.78, z: -140, opacity: 0.82 });
        }

        gsap.fromTo(
          stageRef.current,
          { scale: 0.95, opacity: 0.7 },
          {
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: runwayRef.current, start: 'top bottom', end: 'top top', scrub: 1.1 },
          }
        );

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: runwayRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.25,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = Math.min(0.999, Math.max(0, self.progress / 0.92));
              const idx = Math.min(GALLERY_SHOTS.length - 1, Math.floor(p * GALLERY_SHOTS.length));
              setActiveCaptionIdx(idx);
            },
          },
        });

        // 4th distinct animation: Ambient night track backdrop slow zoom + subtle horizon roll
        const backdropImg = stageRef.current.querySelector('.lc-night__backdrop');
        if (backdropImg) {
          tl.fromTo(
            backdropImg,
            { scale: 1.02, rotate: -0.8 },
            { scale: 1.18, rotate: 1.2, duration: 3.1, ease: 'none' },
            0
          );
        }

        // Smooth damped camera dolly across all 5 night shots + layered backdrop typography drift
        if (bgTypeRef.current) {
          tl.fromTo(
            bgTypeRef.current,
            { scale: 0.92, xPercent: 8, opacity: 0.5 },
            { scale: 1.14, xPercent: -8, opacity: 1, duration: 3.1, ease: 'none' },
            0
          );
        }
        cards.forEach((card, i) => {
          const shot = GALLERY_SHOTS[i];
          const startAt = i * 0.62;
          tl.fromTo(
            card,
            {
              scale: i === 0 ? 0.78 : 0.42,
              z: i === 0 ? -140 : -520,
              rotateY: shot.yaw * 0.42 * driftFactor,
              rotateZ: shot.roll * 0.35 * driftFactor,
              opacity: i === 0 ? 0.82 : 0,
              xPercent: 0,
              yPercent: 6,
              transformPerspective: 1200,
            },
            {
              scale: 0.96,
              z: 0,
              rotateY: shot.yaw * 0.1 * driftFactor,
              rotateZ: 0,
              opacity: 1,
              xPercent: shot.driftX * 0.32 * driftFactor,
              yPercent: shot.driftY * 0.32 * driftFactor,
              duration: 0.36,
              ease: 'power2.out',
            },
            startAt
          )
            .to(
              card,
              {
                scale: 1.05,
                z: 75,
                rotateY: 0,
                xPercent: shot.driftX * 0.5 * driftFactor,
                yPercent: shot.driftY * 0.5 * driftFactor,
                duration: 0.24,
                ease: 'none',
              },
              startAt + 0.36
            )
            .to(
              card,
              {
                scale: 1.34,
                z: 320,
                rotateY: -shot.yaw * 0.3 * driftFactor,
                rotateZ: -shot.roll * 0.35 * driftFactor,
                opacity: 0,
                xPercent: shot.driftX * 1.25 * driftFactor,
                yPercent: shot.driftY * 1.05 * driftFactor,
                duration: 0.32,
                ease: 'power2.in',
              },
              startAt + 0.6
            );
        });

        tl.to(
          stageRef.current,
          {
            scale: 0.96,
            duration: 0.3,
            ease: 'power1.inOut',
          },
          '>-0.14'
        );
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="night-gallery"
      ref={runwayRef}
      className="sticky-runway sticky-runway--night"
      data-theme="dark"
      aria-label="Track sessions 3D Z-axis gallery"
    >
      <div className="sticky-stage stage-3d-wrap">
        <div ref={stageRef} className="lc-night__stage stage-3d-plane">
          <img
            src="/images/xav-07.jpg"
            alt="Moody night circuit cornering backdrop"
            width="1920"
            height="1280"
            loading="lazy"
            className="lc-night__backdrop"
          />
          <div className="lc-night__scrim" aria-hidden="true" />

          <div ref={bgTypeRef} className="lc-type-watermark lc-type-watermark--dark" aria-hidden="true">
            <span>TRACK LIGHTS</span>
          </div>

          <div className="lc-night__z-layer">
            {GALLERY_SHOTS.map((shot, idx) => (
              <div
                key={shot.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="lc-night__z-card"
              >
                <img src={shot.image} alt={shot.alt} width="1920" height="1280" loading="lazy" />
              </div>
            ))}
          </div>

          <div ref={captionBarRef} className="lc-night__caption-bar" aria-live="polite">
            <span className="lc-night__arrow" aria-hidden="true">&gt;</span>
            <span className="lc-night__caption-text">
              {GALLERY_SHOTS[activeCaptionIdx].caption}
            </span>
          </div>

          <div className="lc-night__mobile-header">
            <div className="eyebrow eyebrow--light">
              <span className="eyebrow__mark" aria-hidden="true" />
              <span>Track Sessions Archive</span>
            </div>
          </div>
          <div ref={mobileGridRef} className="lc-night__mobile-grid">
            {GALLERY_SHOTS.map((shot) => (
              <figure key={shot.id} className="gallery-frame">
                <div className="gallery-frame__media">
                  <img src={shot.image} alt={shot.alt} width="1920" height="1280" loading="lazy" />
                </div>
                <figcaption className="gallery-frame__caption">
                  <span className="lc-night__arrow" aria-hidden="true">&gt;</span>
                  <span className="gallery-frame__title">{shot.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
