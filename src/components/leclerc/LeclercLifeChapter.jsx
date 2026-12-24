import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap, SplitText, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { isMobileViewport, prefersReducedMotion } from '../../config/motionConfig.js';
import { SkewButton } from '../SkewButton.jsx';
import { ArrowRightIcon } from '../Icons.jsx';

const LIFE_ITEMS = [
  {
    id: 'training',
    title: 'TRAINING',
    summary:
      'Sharpening reflexes, neck endurance, and focus so lap times stay consistent deep into each final.',
    image: '/images/xav-02.jpg',
    alt: 'Vertical track action frame of Xavier Dickinson attacking the corner in Barcode ESWS',
    details: [
      {
        heading: 'Physical Conditioning',
        text: 'Senior finals demand strong core stability, forearms, and consistent braking force without fading in the closing laps.',
      },
      {
        heading: 'Mental Discipline',
        text: 'Recovering from a P6 qualifying slot in Round 20 to take P3 comes down to patience, clean lines, and reading rivals early.',
      },
    ],
  },
  {
    id: 'preparation',
    title: 'PREPARATION',
    summary:
      'Studying grip changes, apex markers, and qualifying timing before stepping onto the grid.',
    image: '/images/xav-11.jpg',
    alt: 'Xavier Dickinson focused inside the kart with headlights cutting across the asphalt',
    details: [
      {
        heading: 'Qualifying Execution',
        text: 'Creating clean track space and committing to braking markers turns practice pace into front-row starts like Round 15 P2.',
      },
      {
        heading: 'Grid Routine',
        text: 'Consistent seating position, tire awareness, and pre-race briefings keep attention strictly on driving.',
      },
    ],
  },
  {
    id: 'racing',
    title: 'RACING',
    summary:
      'Three SWS Group B Senior Finals podiums earned through forward drives and clean wheel-to-wheel battles.',
    image: '/images/xav-10.jpg',
    alt: 'Xavier Dickinson accelerating cleanly out of the bend with bright headlights',
    details: [
      {
        heading: 'Verified Results',
        text: 'Round 15: Q P2, Race P2. Round 17: Q P4, Race P3. Round 20: Q P6, Race P3 at Barcode Gokart.',
      },
      {
        heading: 'Racecraft',
        text: 'Defending without losing exit speed and spotting gaps inside braking zones keeps forward momentum alive.',
      },
    ],
  },
  {
    id: 'road-to-f4',
    title: 'ROAD TO F4',
    summary:
      'Building toward Indonesian F4 through community growth, scout visibility, and real partnerships.',
    image: '/images/xav-12.jpg',
    alt: 'Xavier Dickinson standing alongside fellow drivers after a competitive session',
    details: [
      {
        heading: 'Formula Ambition',
        text: 'Stepping into formula testing and competing in Indonesian F4 with the right team and partner support.',
      },
      {
        heading: 'Scout & Partner Ready',
        text: 'Reach out via the inquiry section below or xavierdickinsonmotorsports@gmail.com for evaluations and collaborations.',
      },
    ],
  },
];

export function LeclercLifeChapter({ onModalToggle }) {
  const sectionRef = useRef(null);
  const headRef = useRef(null);
  const cardsRef = useRef(null);
  const backdropRef = useRef(null);
  const modalRef = useRef(null);
  const closingRef = useRef(false);
  const [activeCard, setActiveCard] = useState(null);

  useEffect(() => {
    if (onModalToggle) onModalToggle(Boolean(activeCard));
  }, [activeCard, onModalToggle]);

  const handleClose = () => {
    if (!activeCard || closingRef.current) return;
    if (prefersReducedMotion() || !modalRef.current || !backdropRef.current) {
      setActiveCard(null);
      return;
    }
    closingRef.current = true;
    registerGsapPlugins();

    const redEdge = modalRef.current.querySelector('.lc-split-modal__red-edge');
    const rightImg = modalRef.current.querySelector('.lc-split-modal__right img');
    const leftBlocks = modalRef.current.querySelectorAll(
      '.detail-modal__top, .lc-split-modal__intro > *, .detail-item'
    );

    const closeTl = gsap.timeline({
      onComplete: () => {
        closingRef.current = false;
        setActiveCard(null);
      },
    });

    // transitions-polish open/close asymmetry: crisp, faster exit with zero delay
    if (leftBlocks.length) {
      closeTl.to(leftBlocks, { x: 16, opacity: 0, duration: 0.16, stagger: 0.02, ease: 'power2.in' }, 0);
    }
    if (rightImg) {
      closeTl.to(rightImg, { scale: 1.06, opacity: 0.4, duration: 0.22, ease: 'power2.in' }, 0);
    }
    if (redEdge) {
      closeTl.to(redEdge, { scaleY: 0, transformOrigin: 'bottom center', duration: 0.2, ease: 'expo.in' }, 0.02);
    }
    closeTl.to(
      modalRef.current,
      { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.3, ease: 'expo.inOut' },
      0.04
    );
    closeTl.to(backdropRef.current, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.12);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && activeCard) handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Signature 3D Mechanic #8:
  // Desktop -> Semicircular 3D Playing-Card Fan Deck + pointer 3D hover tilt
  // Mobile  -> 4 Alternating 3D Flip-Book Pages (left hinge, right hinge, bottom hinge, twist)
  useEffect(() => {
    if (!sectionRef.current || !cardsRef.current) return;
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    const mobile = isMobileViewport();
    const fanDesktop = [
      { rotateY: -36, rotateX: 26, rotateZ: -6, origin: '50% 100%' },
      { rotateY: -12, rotateX: 24, rotateZ: -2, origin: '50% 100%' },
      { rotateY: 12, rotateX: 24, rotateZ: 2, origin: '50% 100%' },
      { rotateY: 36, rotateX: 26, rotateZ: 6, origin: '50% 100%' },
    ];
    const flipMobile = [
      { rotateY: -30, rotateX: 10, rotateZ: 0, origin: '0% 50%' },
      { rotateY: 30, rotateX: 10, rotateZ: 0, origin: '100% 50%' },
      { rotateY: 0, rotateX: -34, rotateZ: 0, origin: '50% 100%' },
      { rotateY: -24, rotateX: 14, rotateZ: 4, origin: '50% 50%' },
    ];

    let headingSplit = null;

    const ctx = gsap.context(() => {
      if (headRef.current) {
        const headingEl = headRef.current.querySelector('.lc-layered-heading__front');
        const echoEl = headRef.current.querySelector('.lc-layered-heading__echo');

        if (headingEl) {
          headingSplit = SplitText.create(headingEl, { type: 'words', mask: 'words' });
          gsap.fromTo(
            headingSplit.words,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              stagger: 0.08,
              duration: mobile ? 0.55 : 0.8,
              ease: 'power3.out',
              scrollTrigger: { trigger: headRef.current, start: 'top 86%', once: true },
            }
          );
        }

        if (echoEl) {
          gsap.fromTo(
            echoEl,
            { x: -34, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: { trigger: headRef.current, start: 'top 95%', end: 'top 52%', scrub: 0.7 },
            }
          );
        }
      }

      const cards = cardsRef.current.querySelectorAll('.life-card');
      cards.forEach((card, idx) => {
        const cfg = (mobile ? flipMobile : fanDesktop)[idx % 4];
        const cardImg = card.querySelector('.life-card__media img');

        gsap.fromTo(
          card,
          {
            rotateY: cfg.rotateY,
            rotateX: cfg.rotateX,
            rotateZ: cfg.rotateZ,
            y: mobile ? 46 : 72,
            scale: 0.86,
            opacity: 0.35,
            transformPerspective: mobile ? 920 : 1150,
            transformOrigin: cfg.origin,
          },
          {
            rotateY: 0,
            rotateX: 0,
            rotateZ: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: mobile ? card : cardsRef.current,
              start: 'top 96%',
              end: mobile ? 'top 62%' : 'top 56%',
              scrub: 0.7,
            },
          }
        );

        // Continuous scroll-scrubbed inner photo pan inside each Life card
        if (cardImg) {
          gsap.fromTo(
            cardImg,
            { scale: 1.15, yPercent: -6 },
            {
              scale: 1.0,
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.05 + idx * 0.06,
              },
            }
          );
        }
        // 5th distinct animation: Staggered card title & summary micro-slide synced to fan settle
        const cardText = card.querySelectorAll('.life-card__head, .life-card__summary');
        if (cardText.length) {
          gsap.fromTo(
            cardText,
            { y: 18, opacity: 0.25 },
            {
              y: 0,
              opacity: 1,
              stagger: 0.08,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: mobile ? card : cardsRef.current,
                start: 'top 90%',
                end: mobile ? 'top 56%' : 'top 48%',
                scrub: 0.75,
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      if (headingSplit) headingSplit.revert();
    };
  }, []);

  // Subtle interactive 3D pointer tilt + cursor-tracked glare on desktop cards (19-card-tilt)
  const handleCardMove = (e) => {
    if (isMobileViewport() || prefersReducedMotion()) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    card.classList.add('is-hover');
    card.style.setProperty('--tilt-gx', `${px.toFixed(1)}%`);
    card.style.setProperty('--tilt-gy', `${py.toFixed(1)}%`);

    gsap.to(card, {
      rotateY: nx * 12,
      rotateX: -ny * 10,
      transformPerspective: 900,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleCardLeave = (e) => {
    if (isMobileViewport()) return;
    e.currentTarget.classList.remove('is-hover');
    gsap.to(e.currentTarget, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.5,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  useEffect(() => {
    if (!activeCard || !modalRef.current) return;
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    const ctx = gsap.context(() => {
      const redEdge = modalRef.current.querySelector('.lc-split-modal__red-edge');
      const rightImg = modalRef.current.querySelector('.lc-split-modal__right img');
      const leftBlocks = modalRef.current.querySelectorAll(
        '.detail-modal__top, .lc-split-modal__intro > *, .detail-item'
      );

      const mTl = gsap.timeline();
      if (backdropRef.current) {
        mTl.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.34, ease: 'power2.out' }, 0);
      }
      mTl.fromTo(
        modalRef.current,
        { clipPath: 'inset(0% 0% 0% 100%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.56, ease: 'expo.out' },
        0.02
      );
      if (redEdge) {
        mTl.fromTo(
          redEdge,
          { scaleY: 0, transformOrigin: 'top center' },
          { scaleY: 1, duration: 0.52, ease: 'expo.out' },
          0.16
        );
      }
      if (rightImg) {
        mTl.fromTo(rightImg, { scale: 1.18, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.85, ease: 'expo.out' }, 0.12);
      }
      if (leftBlocks.length) {
        mTl.fromTo(
          leftBlocks,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.54,
            stagger: 0.065,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.2
        );
      }
    }, modalRef);

    return () => ctx.revert();
  }, [activeCard]);

  return (
    <section
      id="chapter-05"
      ref={sectionRef}
      className="chapter chapter--3d lc-life"
      data-theme="light"
    >
      <div className="life-wrap">
        <div ref={headRef} className="life-header">
          <div>
            <div className="eyebrow">
              <span className="eyebrow__mark" aria-hidden="true" />
              <span>06 / Driving</span>
            </div>
            <h2 className="section-heading lc-layered-heading" style={{ marginTop: '0.65rem' }}>
              <span className="lc-layered-heading__echo" aria-hidden="true">
                LIFE AS A DRIVER
              </span>
              <span className="lc-layered-heading__front">LIFE AS A DRIVER</span>
            </h2>
          </div>
        </div>

        <div ref={cardsRef} className="life-cards">
          {LIFE_ITEMS.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              className={`life-card life-card--${idx + 1} t-learn t-focus-ring`}
              onClick={() => setActiveCard(card)}
              onPointerMove={handleCardMove}
              onPointerLeave={handleCardLeave}
            >
              <div className="t-tilt-glare" aria-hidden="true" />
              <div className="life-card__media">
                <img
                  src={card.image}
                  alt={card.alt}
                  width="1280"
                  height="1600"
                  loading="lazy"
                />
              </div>
              <div className="life-card__head">
                <span className="life-card__title">{card.title}</span>
                <span className="t-learn-chevron" aria-hidden="true">
                  <ArrowRightIcon />
                </span>
              </div>
              <p className="life-card__summary">{card.summary}</p>
            </button>
          ))}
        </div>
      </div>

      {activeCard &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={backdropRef}
            className="lc-split-backdrop"
            style={{ animation: 'none' }}
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
          >
            <div
              ref={modalRef}
              className="lc-split-modal"
              style={{ animation: 'none' }}
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-label={activeCard.title}
            >
              <span className="lc-split-modal__red-edge" aria-hidden="true" />
              <div className="lc-split-modal__left">
                <div className="detail-modal__top lc-split-modal__sticky-bar">
                  <div className="eyebrow eyebrow--light">
                    <span className="eyebrow__mark" aria-hidden="true" />
                    <span>Life as a driver</span>
                  </div>
                  <SkewButton variant="white" onClick={handleClose}>
                    Close
                  </SkewButton>
                </div>

                <div className="lc-split-modal__intro">
                  <h2 className="section-heading">{activeCard.title}</h2>
                  <p className="lead-copy" style={{ marginTop: '1rem', color: '#d6d6e2' }}>
                    {activeCard.summary}
                  </p>
                </div>

                <div className="detail-modal__chapters">
                  {activeCard.details.map((d) => (
                    <div className="detail-item" key={d.heading}>
                      <h4>{d.heading}</h4>
                      <p className="body-copy body-copy--light">{d.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lc-split-modal__right">
                <img
                  src={activeCard.image}
                  alt={activeCard.alt}
                  width="1280"
                  height="1600"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
