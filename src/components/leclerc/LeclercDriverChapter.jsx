import React, { useEffect, useRef, useState } from 'react';
import { CHAPTER_01, DRIVER, HELMETS } from '../../data/siteData.js';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import { gsap, ScrollTrigger, SplitText, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { prefersReducedMotion } from '../../config/motionConfig.js';
import { ArrowLeftIcon, ArrowRightIcon } from '../Icons.jsx';

export function LeclercDriverChapter() {
  const { stats } = useSiteContent();
  const sectionRef = useRef(null);
  const runwayRef = useRef(null);
  const cameraRigRef = useRef(null);
  const openingLineRef = useRef(null);
  const redPanelRef = useRef(null);
  const backdropTypeRef = useRef(null);
  const introStageRef = useRef(null);
  const leadRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const telemetryRunwayRef = useRef(null);
  const telemetryRigRef = useRef(null);
  const telemetryRef = useRef(null);
  const statsRef = useRef(null);
  const helmetImgRef = useRef(null);
  const helmetCaptionRef = useRef(null);
  const [helmetIdx, setHelmetIdx] = useState(0);

  useEffect(() => {
    if (!sectionRef.current || !runwayRef.current || !cameraRigRef.current) return;
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    let cancelled = false;
    let leadSplit = null;
    const portraitImg = portraitWrapRef.current?.querySelector('img') || null;
    const handleRefresh = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };

    const mm = gsap.matchMedia();

    // ALL VIEWPORTS (Desktop 300vh & Mobile 220vh): Entrance Reveals + 4-Shot Pinned Cinema Camera Scroll
    mm.add(
      {
        isDesktop: '(min-width: 768px)',
        isMobile: '(max-width: 767px)',
      },
      (context) => {
        const { isDesktop } = context.conditions;
        const bioParas = Array.from(
          introStageRef.current?.querySelectorAll('.driver-bio-stack .body-copy') || []
        );
        const eyebrows = Array.from(introStageRef.current?.querySelectorAll('.eyebrow') || []);

        // Split headline cleanly with autoSplit so text NEVER squishes into narrow columns on resize/mobile
        if (leadRef.current) {
          leadSplit = SplitText.create(leadRef.current, {
            type: isDesktop ? 'lines' : 'words',
            mask: isDesktop ? 'lines' : 'words',
            autoSplit: true,
          });
          const targets = isDesktop ? leadSplit.lines : leadSplit.words;
          gsap.set(targets, { yPercent: 105, opacity: 0 });
        }

        // Initial JS-only states (content stays fully visible if JS fails)
        gsap.set(cameraRigRef.current, {
          scale: isDesktop ? 1.06 : 1.02,
          xPercent: isDesktop ? 1.2 : 0,
          yPercent: isDesktop ? 1.5 : 2,
          transformOrigin: isDesktop ? '32% 40%' : '50% 42%',
        });
        if (openingLineRef.current) {
          gsap.set(openingLineRef.current, { scaleX: 0, transformOrigin: 'left center' });
        }
        if (eyebrows.length) {
          gsap.set(eyebrows, { opacity: 0, y: 12 });
        }
        if (portraitWrapRef.current) {
          gsap.set(portraitWrapRef.current, { clipPath: 'inset(100% 0% 0% 0%)' });
        }
        if (portraitImg) {
          gsap.set(portraitImg, { scale: 1.18, xPercent: 0, yPercent: 0 });
        }
        if (bioParas.length) {
          gsap.set(bioParas, { opacity: 0, x: isDesktop ? 48 : 24 });
        }
        if (redPanelRef.current) {
          gsap.set(redPanelRef.current, { opacity: 0, xPercent: -95, yPercent: 22, rotate: -10 });
        }

        // Immediate entrance trigger as section enters viewport (so Shot 1 animates in visibly right away!)
        const enterTl = gsap.timeline({
          scrollTrigger: {
            trigger: runwayRef.current,
            start: 'top 78%',
            once: true,
          },
        });
        if (openingLineRef.current) {
          enterTl.to(
            openingLineRef.current,
            { scaleX: 1, duration: isDesktop ? 1.0 : 0.6, ease: 'power2.out' },
            0
          );
        }
        if (eyebrows.length) {
          enterTl.to(eyebrows, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0);
        }
        const splitTargets = leadSplit ? (isDesktop ? leadSplit.lines : leadSplit.words) : [];
        if (splitTargets.length) {
          enterTl.to(
            splitTargets,
            {
              yPercent: 0,
              opacity: 1,
              duration: isDesktop ? 0.85 : 0.55,
              stagger: isDesktop ? 0.1 : 0.03,
              ease: 'power3.out',
            },
            0.08
          );
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: runwayRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // SHOT 1 - Pembuka (0.00 -> 0.25)
        if (backdropTypeRef.current) {
          tl.fromTo(
            backdropTypeRef.current,
            { xPercent: -7, opacity: 0.45 },
            { xPercent: 7, opacity: 1, duration: 1.0, ease: 'none' },
            0
          );
        }
        tl.to(
          cameraRigRef.current,
          {
            xPercent: isDesktop ? 1.0 : 0,
            yPercent: isDesktop ? 1.0 : 1,
            scale: isDesktop ? 1.06 : 1.02,
            duration: 0.25,
            ease: 'power2.inOut',
          },
          0
        );

        // SHOT 2 - Geser ke Foto + Clip-Path Reveal dari bawah ke atas + Red Panel (0.20 -> 0.55)
        tl.to(
          cameraRigRef.current,
          {
            xPercent: isDesktop ? -1.4 : 0,
            yPercent: isDesktop ? -1.5 : -2,
            scale: isDesktop ? 1.07 : 1.03,
            duration: 0.3,
            ease: 'power2.inOut',
          },
          0.25
        );
        if (portraitWrapRef.current) {
          if (!isDesktop) {
            // On mobile, reveal portrait immediately on entry so there is zero empty bottom area
            enterTl.to(
              portraitWrapRef.current,
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.65, ease: 'power2.inOut' },
              0.12
            );
          } else {
            tl.to(
              portraitWrapRef.current,
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.26, ease: 'power2.inOut' },
              0.18
            );
          }
        }
        if (portraitImg) {
          tl.to(
            portraitImg,
            { scale: 1.08, xPercent: isDesktop ? -3 : 0, yPercent: -2, duration: 0.3, ease: 'power2.inOut' },
            0.25
          );
        }
        if (redPanelRef.current) {
          tl.to(
            redPanelRef.current,
            { opacity: 0.88, xPercent: 0, yPercent: 0, duration: 0.16, ease: 'power2.inOut' },
            0.24
          ).to(
            redPanelRef.current,
            { opacity: 0, xPercent: 88, yPercent: -22, duration: 0.12, ease: 'power2.inOut' },
            0.43
          );
        }

        // SHOT 3 - Geser ke Paragraf + Slide-In dari Kanan (0.55 -> 0.80)
        tl.to(
          cameraRigRef.current,
          {
            xPercent: isDesktop ? 1.2 : 0,
            yPercent: isDesktop ? -1.2 : -1,
            scale: isDesktop ? 1.05 : 1.01,
            duration: 0.25,
            ease: 'power2.inOut',
          },
          0.55
        );
        if (bioParas.length) {
          tl.to(
            bioParas,
            { x: 0, opacity: 1, stagger: 0.05, duration: 0.22, ease: 'power2.out' },
            isDesktop ? 0.54 : 0.16
          );
        }
        if (portraitImg) {
          tl.to(
            portraitImg,
            { scale: 1.04, xPercent: 0, yPercent: 0, duration: 0.25, ease: 'power2.inOut' },
            0.55
          );
        }

        // SHOT 4 - Tarik Balik (0.80 -> 1.00)
        tl.to(
          cameraRigRef.current,
          { scale: 1, xPercent: 0, yPercent: 0, duration: 0.2, ease: 'power2.inOut' },
          0.8
        );
        if (portraitImg) {
          tl.to(portraitImg, { scale: 1, duration: 0.2, ease: 'power2.inOut' }, 0.8);
        }

        return () => {
          if (leadSplit) {
            leadSplit.revert();
            leadSplit = null;
          }
        };
      }
    );

    // Telemetry Deck: 4-Shot Pinned Camera Pan on Desktop (>= 900px) & Continuous Scrubbed Scroll Reveal on Mobile (< 900px)
    const telemetryMm = gsap.matchMedia();

    telemetryMm.add('(min-width: 900px)', () => {
      if (!telemetryRunwayRef.current || !telemetryRigRef.current || !telemetryRef.current) return;
      const panels = Array.from(telemetryRef.current.querySelectorAll('.info-panel'));
      const [panelGeneral, panelStats, panelRacing] = panels;
      const helmetViewport = panelRacing?.querySelector('.helmet-carousel__viewport');

      // JS-only initial states
      gsap.set(telemetryRigRef.current, {
        scale: 1.03,
        xPercent: 1.2,
        yPercent: 1.0,
        transformOrigin: '50% 48%',
      });

      panels.forEach((panel, idx) => {
        const rule = panel.querySelector('.info-panel__rule');
        const items = panel.querySelectorAll(
          '.info-panel__title, .info-row, .stat-item, .helmet-carousel__bar, .driver-number-block'
        );
        if (rule) gsap.set(rule, { scaleX: 0, transformOrigin: 'left center' });
        if (items.length) {
          gsap.set(items, { opacity: idx === 0 ? 0.25 : 0, y: 24 });
        }
      });

      if (helmetViewport) {
        gsap.set(helmetViewport, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.2 });
      }

      const telTl = gsap.timeline({
        scrollTrigger: {
          trigger: telemetryRunwayRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      // SHOT 1 - General Infos (0.00 -> 0.28)
      if (panelGeneral) {
        const rule = panelGeneral.querySelector('.info-panel__rule');
        const items = panelGeneral.querySelectorAll('.info-panel__title, .info-row');
        if (rule) telTl.to(rule, { scaleX: 1, duration: 0.2, ease: 'power2.inOut' }, 0);
        if (items.length) {
          telTl.to(items, { opacity: 1, y: 0, stagger: 0.04, duration: 0.2, ease: 'power2.out' }, 0.02);
        }
      }

      // SHOT 2 - Camera glides center to Stats (0.28 -> 0.56)
      telTl.to(
        telemetryRigRef.current,
        { xPercent: 0, yPercent: 0, scale: 1.035, duration: 0.28, ease: 'power2.inOut' },
        0.26
      );
      if (panelStats) {
        const rule = panelStats.querySelector('.info-panel__rule');
        const items = panelStats.querySelectorAll('.info-panel__title, .stat-item');
        if (rule) telTl.to(rule, { scaleX: 1, duration: 0.2, ease: 'power2.inOut' }, 0.28);
        if (items.length) {
          telTl.to(items, { opacity: 1, y: 0, stagger: 0.04, duration: 0.2, ease: 'power2.out' }, 0.3);
        }
      }

      // SHOT 3 - Camera glides right to Racing Infos & Helmet Photo Reveal (0.56 -> 0.82)
      telTl.to(
        telemetryRigRef.current,
        { xPercent: -1.2, yPercent: -0.8, scale: 1.025, duration: 0.26, ease: 'power2.inOut' },
        0.54
      );
      if (panelRacing) {
        const rule = panelRacing.querySelector('.info-panel__rule');
        const items = panelRacing.querySelectorAll(
          '.info-panel__title, .info-row, .helmet-carousel__bar, .driver-number-block'
        );
        if (rule) telTl.to(rule, { scaleX: 1, duration: 0.2, ease: 'power2.inOut' }, 0.56);
        if (items.length) {
          telTl.to(items, { opacity: 1, y: 0, stagger: 0.04, duration: 0.2, ease: 'power2.out' }, 0.58);
        }
        if (helmetViewport) {
          telTl.to(
            helmetViewport,
            { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.24, ease: 'power2.inOut' },
            0.58
          );
        }
      }

      // SHOT 4 - Pull back to full 3-column view (0.82 -> 1.00)
      telTl.to(
        telemetryRigRef.current,
        { scale: 1, xPercent: 0, yPercent: 0, duration: 0.18, ease: 'power2.inOut' },
        0.82
      );
    });

    telemetryMm.add('(max-width: 899px)', () => {
      if (!telemetryRef.current) return;
      const panels = Array.from(telemetryRef.current.querySelectorAll('.info-panel'));
      panels.forEach((panel) => {
        const rule = panel.querySelector('.info-panel__rule');
        const items = panel.querySelectorAll(
          '.info-panel__title, .info-row, .stat-item, .helmet-carousel__bar, .driver-number-block'
        );
        const helmetViewport = panel.querySelector('.helmet-carousel__viewport');

        if (rule) {
          gsap.fromTo(
            rule,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              ease: 'power2.out',
              scrollTrigger: { trigger: panel, start: 'top 90%', end: 'top 52%', scrub: 0.7 },
            }
          );
        }
        if (items.length) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.08,
              ease: 'power2.out',
              scrollTrigger: { trigger: panel, start: 'top 88%', end: 'top 42%', scrub: 0.75 },
            }
          );
        }
        if (helmetViewport) {
          gsap.fromTo(
            helmetViewport,
            { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.2 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              ease: 'power2.inOut',
              scrollTrigger: { trigger: helmetViewport, start: 'top 92%', end: 'top 48%', scrub: 0.75 },
            }
          );
        }
      });
    });

    const telemetryCtx = gsap.context(() => {
      const compact = window.innerWidth < 768;
      if (statsRef.current) {
        const nodes = statsRef.current.querySelectorAll('[data-count]');
        nodes.forEach((node, idx) => {
          const target = Number(node.getAttribute('data-count')) || 0;
          const prefix = node.getAttribute('data-prefix') || '';
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: compact ? 0.6 : 1.0,
            delay: idx * 0.08,
            ease: 'power2.out',
            scrollTrigger: { trigger: statsRef.current, start: 'top 82%', once: true },
            onUpdate: () => {
              node.textContent = `${prefix}${Math.round(obj.val)}`;
            },
          });
        });
      }
    }, sectionRef);

    // Refresh ScrollTrigger after fonts, portrait image, and lazy helmet image finish loading
    const helmetImgEl = helmetImgRef.current;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(handleRefresh);
    }
    if (portraitImg) {
      if (portraitImg.complete) {
        handleRefresh();
      } else {
        portraitImg.addEventListener('load', handleRefresh, { once: true });
      }
    }
    if (helmetImgEl) {
      if (helmetImgEl.complete) {
        handleRefresh();
      } else {
        helmetImgEl.addEventListener('load', handleRefresh, { once: true });
      }
    }

    return () => {
      cancelled = true;
      if (portraitImg) {
        portraitImg.removeEventListener('load', handleRefresh);
      }
      if (helmetImgEl) {
        helmetImgEl.removeEventListener('load', handleRefresh);
      }
      mm.revert();
      telemetryMm.revert();
      telemetryCtx.revert();
    };
  }, []);

  const changeHelmet = (dir) => {
    const nextIdx = (helmetIdx + dir + HELMETS.length) % HELMETS.length;
    setHelmetIdx(nextIdx);
    if (prefersReducedMotion()) return;
    if (helmetImgRef.current) {
      gsap.killTweensOf(helmetImgRef.current);
      gsap.fromTo(
        helmetImgRef.current,
        { rotateY: dir * 65, scale: 0.86, opacity: 0.25, transformPerspective: 850 },
        { rotateY: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out', clearProps: 'transform,opacity' }
      );
    }
    if (helmetCaptionRef.current) {
      gsap.killTweensOf(helmetCaptionRef.current);
      gsap.to(helmetCaptionRef.current, {
        duration: 0.5,
        scrambleText: { text: HELMETS[nextIdx].label, chars: 'ESWSR17XD', speed: 0.5 },
      });
    }
  };

  const currentHelmet = HELMETS[helmetIdx];

  return (
    <section
      id="chapter-01"
      ref={sectionRef}
      className="chapter chapter--3d lc-driver-chapter"
      data-theme="light"
    >
      <div ref={runwayRef} className="lc-driver-camera-runway">
        <div className="lc-driver-camera-stage">
          <div ref={backdropTypeRef} className="lc-type-watermark lc-type-watermark--light" aria-hidden="true">
            <span>XAVIER DICKINSON</span>
          </div>
          <div ref={redPanelRef} className="lc-driver-red-panel" aria-hidden="true" />
          <div ref={cameraRigRef} className="lc-driver-camera-rig">
            <div ref={introStageRef} className="driver-intro">
              <div className="driver-intro__left">
                <span ref={openingLineRef} className="lc-driver-opening-line" aria-hidden="true" />
                <div className="eyebrow">
                  <span className="eyebrow__mark" aria-hidden="true" />
                  <span>01 / {CHAPTER_01.eyebrow}</span>
                </div>
                <p ref={leadRef} className="lead-copy">
                  {CHAPTER_01.lead}
                </p>
                <div className="driver-bio-stack">
                  {CHAPTER_01.paragraphs.map((text, idx) => (
                    <p key={idx} className="body-copy">
                      {text}
                    </p>
                  ))}
                </div>
              </div>

              <div className="driver-intro__right">
                <div ref={portraitWrapRef} className="driver-portrait-frame">
                  <img
                    src={CHAPTER_01.portrait}
                    alt={CHAPTER_01.portraitAlt}
                    width="1280"
                    height="1920"
                    loading="lazy"
                  />
                </div>

                <div className="driver-bio-stack">
                  <span className="eyebrow">
                    <span className="eyebrow__mark" aria-hidden="true" />
                    <span>Objective</span>
                  </span>
                  <p className="body-copy">
                    {DRIVER.tagline} <strong>{DRIVER.scrambleKeyword}</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Shot Pinned Camera Telemetry Deck (Desktop) + Continuous Scrub Reveal (Mobile) */}
      <div ref={telemetryRunwayRef} className="lc-telemetry-camera-runway">
        <div className="lc-telemetry-camera-stage">
          <div ref={telemetryRigRef} className="lc-telemetry-camera-rig">
            <div ref={telemetryRef} className="telemetry-grid">
        <article className="info-panel info-panel--animated">
          <span className="info-panel__rule" aria-hidden="true" />
          <h2 className="info-panel__title">General Infos</h2>
          <div className="info-list">
            {DRIVER.generalInfo.map((item) => (
              <div className="info-row" key={item.label}>
                <span className="info-row__label">{item.label}</span>
                <span className="info-row__value">{item.value}</span>
              </div>
            ))}
          </div>
        </article>

        <article ref={statsRef} className="info-panel info-panel--animated info-panel--offset">
          <span className="info-panel__rule" aria-hidden="true" />
          <h2 className="info-panel__title">Stats</h2>
          <div className="stats-grid">
            {stats.map((stat) => (
              <div className="stat-item" key={stat.label}>
                <span
                  className="stat-item__value"
                  data-count={stat.value}
                  data-prefix={stat.prefix}
                >
                  {stat.prefix}
                  {stat.value}
                </span>
                <span className="stat-item__label">{stat.label}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="info-panel info-panel--animated info-panel--offset-lg">
          <span className="info-panel__rule" aria-hidden="true" />
          <h2 className="info-panel__title">Racing Infos</h2>
          <div className="info-row">
            <span className="info-row__label">Category</span>
            <span className="info-row__value">{DRIVER.racingTeam.category}</span>
          </div>

          <div className="helmet-carousel" aria-label="Helmet and cockpit views">
            <div className="helmet-carousel__viewport">
              <img
                ref={helmetImgRef}
                src={currentHelmet.image}
                alt={currentHelmet.alt}
                width="1920"
                height="1280"
                loading="lazy"
              />
            </div>
            <div className="helmet-carousel__bar">
              <span ref={helmetCaptionRef} className="helmet-carousel__caption">
                {currentHelmet.label}
              </span>
              <div className="carousel-controls">
                <button
                  type="button"
                  className="icon-square-btn"
                  aria-label="Previous helmet view"
                  onClick={() => changeHelmet(-1)}
                >
                  <ArrowLeftIcon />
                </button>
                <button
                  type="button"
                  className="icon-square-btn"
                  aria-label="Next helmet view"
                  onClick={() => changeHelmet(1)}
                >
                  <ArrowRightIcon />
                </button>
              </div>
            </div>
          </div>

          <div className="driver-number-block">
            <span className="info-row__label">Home Circuit</span>
            <span
              className="driver-number-block__big"
              style={{ fontSize: 'clamp(1.25rem, 2vw, 1.6rem)' }}
            >
              {DRIVER.racingTeam.name}
            </span>
          </div>
        </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
