import React, { useLayoutEffect, useRef, useState } from 'react';
import { gsap, SplitText, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { prefersReducedMotion } from '../../config/motionConfig.js';

const FLASH_FRAMES = [
  '/images/xav-06.jpg',
  '/images/xav-16.jpg',
  '/images/xav-17.jpg',
  '/images/xav-13.jpg',
];

const SHUTTER_COLS = [0, 1, 2, 3, 4];
const SPEED_LINES = [
  { top: '12%', height: 2, color: 'white', delay: 0.04 },
  { top: '26%', height: 3, color: 'red', delay: 0.18 },
  { top: '42%', height: 2, color: 'white', delay: 0.34 },
  { top: '58%', height: 3, color: 'red', delay: 0.5 },
  { top: '74%', height: 2, color: 'white', delay: 0.66 },
  { top: '88%', height: 2.5, color: 'red', delay: 0.82 },
];

export function LeclercPreloader() {
  const [done, setDone] = useState(() => prefersReducedMotion());
  const rootRef = useRef(null);
  const colRefs = useRef([]);
  const apertureRef = useRef(null);
  const frameRefs = useRef([]);
  const speedLineRefs = useRef([]);
  const slashTopRef = useRef(null);
  const slashBottomRef = useRef(null);
  const redFlashRef = useRef(null);
  const laserRef = useRef(null);
  const stageRef = useRef(null);
  const word1Ref = useRef(null);
  const word2Ref = useRef(null);
  const monogramWrapRef = useRef(null);
  const xdRedRef = useRef(null);
  const xdBlueRef = useRef(null);
  const xdFrontRef = useRef(null);
  const xdSheenRef = useRef(null);
  const shockRedRef = useRef(null);
  const subRef = useRef(null);

  useLayoutEffect(() => {
    if (done || !rootRef.current) return;
    registerGsapPlugins();

    const cols = colRefs.current.filter(Boolean);
    const frames = frameRefs.current.filter(Boolean);
    const lines = speedLineRefs.current.filter(Boolean);

    let split1 = null;
    let split2 = null;

    const ctx = gsap.context(() => {
      if (word1Ref.current) split1 = SplitText.create(word1Ref.current, { type: 'chars' });
      if (word2Ref.current) split2 = SplitText.create(word2Ref.current, { type: 'chars' });

      const tl = gsap.timeline({
        onComplete: () => setDone(true),
      });

      gsap.set(apertureRef.current, { opacity: 1 });
      gsap.set(frames, { autoAlpha: 0, scale: 1.24 });
      gsap.set([word1Ref.current, word2Ref.current], { autoAlpha: 0 });
      gsap.set(monogramWrapRef.current, { autoAlpha: 0, scale: 1.4 });
      gsap.set(xdRedRef.current, { x: -54, skewX: -20, opacity: 0.85 });
      gsap.set(xdBlueRef.current, { x: 54, skewX: 20, opacity: 0.8 });
      gsap.set(xdFrontRef.current, { scaleY: 1.5, opacity: 0 });
      gsap.set(xdSheenRef.current, { xPercent: -140, opacity: 0 });
      gsap.set(subRef.current, { autoAlpha: 0, y: 18, letterSpacing: '0.62em' });
      gsap.set([redFlashRef.current, shockRedRef.current], { autoAlpha: 0 });
      gsap.set(laserRef.current, { scaleX: 0, autoAlpha: 0, transformOrigin: '50% 50%' });
      gsap.set(slashTopRef.current, { xPercent: -135, autoAlpha: 0 });
      gsap.set(slashBottomRef.current, { xPercent: 135, autoAlpha: 0 });

      if (split1?.chars.length) {
        gsap.set(split1.chars, {
          opacity: 0,
          y: (i) => (i % 2 === 0 ? -85 : 85),
          rotateY: -65,
          skewX: -24,
          scale: 1.55,
          transformPerspective: 900,
        });
      }
      if (split2?.chars.length) {
        gsap.set(split2.chars, {
          opacity: 0,
          scaleY: 2.1,
          scaleX: 0.72,
          yPercent: 40,
          skewX: 22,
          transformPerspective: 900,
        });
      }

      // Speed-line streaks whipping across full viewport
      lines.forEach((line, idx) => {
        const cfg = SPEED_LINES[idx];
        const fromLeft = idx % 2 === 0;
        tl.fromTo(
          line,
          { xPercent: fromLeft ? -130 : 130, opacity: 0.9 },
          { xPercent: fromLeft ? 130 : -130, opacity: 0, duration: 0.42, ease: 'power3.inOut' },
          cfg.delay
        );
      });

      // ACT 1 (0.00s -> 1.08s): Full-bleed whip-pan flash-cut montage + micro camera jolt
      frames.forEach((frame, i) => {
        const at = 0.04 + i * 0.25;
        const dir = i % 2 === 0 ? -1 : 1;
        tl.to(frame, { autoAlpha: 1, duration: 0.04, ease: 'none' }, at);
        tl.fromTo(
          frame,
          { scale: 1.26, xPercent: dir * 4.5, rotate: dir * 1.1 },
          { scale: 1.04, xPercent: 0, rotate: 0, duration: 0.28, ease: 'power3.out' },
          at
        );
        tl.fromTo(
          stageRef.current,
          { x: dir * 6, y: -3 },
          { x: 0, y: 0, duration: 0.14, ease: 'power2.out' },
          at
        );
        if (i < frames.length - 1) {
          tl.to(frame, { autoAlpha: 0, duration: 0.05, ease: 'none' }, at + 0.25);
        }
      });

      tl.fromTo(redFlashRef.current, { autoAlpha: 0.45 }, { autoAlpha: 0, duration: 0.18, ease: 'power2.out' }, 0.29);
      tl.fromTo(redFlashRef.current, { autoAlpha: 0.55 }, { autoAlpha: 0, duration: 0.2, ease: 'power2.out' }, 0.79);

      // SLOT 1 (0.06s -> 0.54s): ONLY XAVIER
      if (split1?.chars.length) {
        tl.set(word1Ref.current, { autoAlpha: 1 }, 0.06);
        tl.to(
          split1.chars,
          {
            opacity: 1,
            y: 0,
            rotateY: 0,
            skewX: 0,
            scale: 1,
            duration: 0.24,
            stagger: 0.022,
            ease: 'expo.out',
          },
          0.06
        )
          .to(
            split1.chars,
            {
              opacity: 0,
              x: (i) => (i < 3 ? -60 : 60),
              skewX: 26,
              scale: 0.86,
              duration: 0.14,
              stagger: 0.01,
              ease: 'power3.in',
            },
            0.39
          )
          .set(word1Ref.current, { autoAlpha: 0 }, 0.55);
      }

      // SLOT 2 (0.58s -> 1.06s): ONLY DICKINSON
      if (split2?.chars.length) {
        tl.set(word2Ref.current, { autoAlpha: 1 }, 0.58);
        tl.to(
          split2.chars,
          {
            opacity: 1,
            scaleY: 1,
            scaleX: 1,
            yPercent: 0,
            skewX: 0,
            duration: 0.26,
            stagger: { each: 0.018, from: 'center' },
            ease: 'expo.out',
          },
          0.58
        )
          .to(
            split2.chars,
            {
              opacity: 0,
              y: (i) => (i % 2 === 0 ? -70 : 70),
              rotateZ: (i) => (i % 2 === 0 ? -10 : 10),
              duration: 0.14,
              stagger: { each: 0.008, from: 'edges' },
              ease: 'power3.in',
            },
            0.91
          )
          .set(word2Ref.current, { autoAlpha: 0 }, 1.07);
      }

      // Opposing diagonal racing-red slash blades transition between DICKINSON and XD
      tl.fromTo(
        slashTopRef.current,
        { xPercent: -135, autoAlpha: 0.92 },
        { xPercent: 135, autoAlpha: 0, duration: 0.42, ease: 'expo.inOut' },
        0.96
      );
      tl.fromTo(
        slashBottomRef.current,
        { xPercent: 135, autoAlpha: 0.92 },
        { xPercent: -135, autoAlpha: 0, duration: 0.42, ease: 'expo.inOut' },
        1.0
      );

      // SLOT 3 (1.12s -> 1.88s): ONLY XD (Triple-layer RGB convergence + sheen + shockwaves + ScrambleText BEYOND SPEED)
      tl.to(apertureRef.current, { opacity: 0.24, scale: 1.08, duration: 0.34, ease: 'power2.out' }, 1.1);

      tl.to(monogramWrapRef.current, { autoAlpha: 1, scale: 1, duration: 0.36, ease: 'expo.out' }, 1.12);
      tl.to(xdFrontRef.current, { scaleY: 1, opacity: 1, duration: 0.32, ease: 'expo.out' }, 1.12);
      tl.to(xdRedRef.current, { x: -4, skewX: 0, opacity: 0.55, duration: 0.34, ease: 'expo.out' }, 1.12);
      tl.to(xdBlueRef.current, { x: 4, skewX: 0, opacity: 0.5, duration: 0.34, ease: 'expo.out' }, 1.12);

      tl.fromTo(
        xdSheenRef.current,
        { xPercent: -140, opacity: 0.95 },
        { xPercent: 140, opacity: 0, duration: 0.48, ease: 'power2.inOut' },
        1.24
      );

      tl.fromTo(
        shockRedRef.current,
        { autoAlpha: 0.8, scale: 0.98 },
        { autoAlpha: 0, scale: 1.65, duration: 0.54, ease: 'expo.out' },
        1.14
      );
      tl.fromTo(
        laserRef.current,
        { scaleX: 0, autoAlpha: 1 },
        { scaleX: 1, autoAlpha: 0, duration: 0.5, ease: 'expo.out' },
        1.14
      );

      tl.to(
        subRef.current,
        {
          autoAlpha: 1,
          y: 0,
          letterSpacing: '0.32em',
          duration: 0.48,
          ease: 'expo.out',
          scrambleText: {
            text: 'BEYOND SPEED',
            chars: 'XAVIER0123456789/F4',
            speed: 0.75,
          },
        },
        1.18
      );

      // SLOT 4 (1.74s -> 2.62s): RGB layers split + camera zooms through XD + alternating UP/DOWN column rip into Hero
      tl.to(xdRedRef.current, { x: -85, opacity: 0, duration: 0.34, ease: 'expo.in' }, 1.74);
      tl.to(xdBlueRef.current, { x: 85, opacity: 0, duration: 0.34, ease: 'expo.in' }, 1.74);
      tl.to(
        monogramWrapRef.current,
        { scale: 2.75, autoAlpha: 0, duration: 0.38, ease: 'expo.in' },
        1.74
      );
      tl.to([subRef.current, apertureRef.current], { autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, 1.76);

      cols.forEach((col, idx) => {
        const goUp = idx % 2 === 0;
        const distFromCenter = Math.abs(idx - 2);
        tl.to(
          col,
          {
            yPercent: goUp ? -110 : 110,
            duration: 0.72,
            ease: 'expo.inOut',
          },
          1.86 + distFromCenter * 0.06
        );
      });
    }, rootRef);

    return () => {
      ctx.revert();
      if (split1) split1.revert();
      if (split2) split2.revert();
    };
  }, [done]);

  if (done) return null;

  return (
    <div ref={rootRef} className="lc-preloader" aria-hidden="true">
      {/* 5 Slanted Columns ripping alternating UP / DOWN with glowing red edges */}
      <div className="lc-preloader__cols">
        {SHUTTER_COLS.map((idx) => (
          <div
            key={idx}
            ref={(el) => {
              colRefs.current[idx] = el;
            }}
            className="lc-preloader__col"
          >
            <span className="lc-preloader__col-edge lc-preloader__col-edge--top" />
            <span className="lc-preloader__col-edge lc-preloader__col-edge--bottom" />
          </div>
        ))}
      </div>

      {/* 100% Full-Screen Rapid-Fire Real Race Photo Montage */}
      <div ref={apertureRef} className="lc-preloader__aperture">
        {FLASH_FRAMES.map((src, idx) => (
          <img
            key={src}
            ref={(el) => {
              frameRefs.current[idx] = el;
            }}
            src={src}
            alt=""
            className="lc-preloader__flash-img"
            decoding="async"
          />
        ))}
        <div className="lc-preloader__aperture-scrim" />
      </div>

      {/* Whipping Diagonal Speed-Lines */}
      <div className="lc-preloader__speed-lines">
        {SPEED_LINES.map((cfg, idx) => (
          <span
            key={idx}
            ref={(el) => {
              speedLineRefs.current[idx] = el;
            }}
            className={`lc-preloader__speed-line lc-preloader__speed-line--${cfg.color}`}
            style={{ top: cfg.top, height: `${cfg.height}px` }}
          />
        ))}
      </div>

      {/* Opposing Diagonal Racing-Red Slash Blades */}
      <div ref={slashTopRef} className="lc-preloader__slash-blade lc-preloader__slash-blade--top" />
      <div ref={slashBottomRef} className="lc-preloader__slash-blade lc-preloader__slash-blade--bottom" />

      {/* Full-Width Horizontal Impact Laser */}
      <div ref={laserRef} className="lc-preloader__impact-laser" />

      {/* Racing-Red Broadcast Strobe Layer */}
      <div ref={redFlashRef} className="lc-preloader__red-flash" />

      {/* Giant Kinetic Typography VFX Stage */}
      <div ref={stageRef} className="lc-preloader__stage">
        <span ref={word1Ref} className="lc-preloader__slam lc-preloader__slam--chroma">
          XAVIER
        </span>

        <span ref={word2Ref} className="lc-preloader__slam lc-preloader__slam--red lc-preloader__slam--chroma">
          DICKINSON
        </span>

        <span ref={shockRedRef} className="lc-preloader__xd-shockwave" aria-hidden="true">
          XD
        </span>

        {/* Triple-Layer RGB Convergence XD Monogram with Metallic Sheen */}
        <div ref={monogramWrapRef} className="lc-preloader__xd-lockup">
          <span ref={xdRedRef} className="lc-preloader__xd-layer lc-preloader__xd-layer--red" aria-hidden="true">
            XD
          </span>
          <span ref={xdBlueRef} className="lc-preloader__xd-layer lc-preloader__xd-layer--blue" aria-hidden="true">
            XD
          </span>
          <span ref={xdFrontRef} className="lc-preloader__xd-text">
            XD
            <span ref={xdSheenRef} className="lc-preloader__xd-sheen" aria-hidden="true" />
          </span>
        </div>

        <span ref={subRef} className="lc-preloader__sub">
          BEYOND SPEED
        </span>
      </div>
    </div>
  );
}
