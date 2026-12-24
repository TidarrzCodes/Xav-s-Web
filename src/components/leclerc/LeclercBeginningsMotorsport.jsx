import React, { useEffect, useRef, useState } from 'react';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import { gsap, SplitText, registerGsapPlugins } from '../../lib/gsapSetup.js';
import { MOTION, isMobileViewport, prefersReducedMotion } from '../../config/motionConfig.js';
import { ArrowLeftIcon, ArrowRightIcon } from '../Icons.jsx';

export function LeclercBeginningsMotorsport() {
  const { podiums } = useSiteContent();
  const podiumList = podiums && podiums.length ? podiums : [];
  const wrapperRef = useRef(null);
  const introStageRef = useRef(null);
  const ch2PhotoRef = useRef(null);
  const runwayRef = useRef(null);
  const trackRef = useRef(null);
  const panelARef = useRef(null);
  const panelBRef = useRef(null);
  const ch3HairlineRef = useRef(null);
  const ch3PhotosRef = useRef(null);
  const folderRoundRef = useRef(null);
  const folderImgRef = useRef(null);
  const folderListRef = useRef(null);
  const [resultIdx, setResultIdx] = useState(0);

  // Signature 3D Mechanic #4: 3D Origami Photo + Cylindrical Carousel Turn + 3D Scissor Photos (Desktop & Mobile!)
  useEffect(() => {
    if (!wrapperRef.current || !runwayRef.current || !trackRef.current) return;
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    const mobile = isMobileViewport();
    const splits = [];

    const ctx = gsap.context(() => {
      // Continuous scroll-scrubbed kinetic drift on Ch02 & Ch03 headings + masked reveal
      const headings = wrapperRef.current.querySelectorAll('.section-heading');
      headings.forEach((h, idx) => {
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
        if (!mobile) {
          gsap.fromTo(
            h,
            { xPercent: idx % 2 === 0 ? -2.5 : 2.5 },
            {
              xPercent: idx % 2 === 0 ? 2.5 : -2.5,
              ease: 'none',
              scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: 1.15 },
            }
          );
        }
      });

      // Continuous scroll-scrubbed parallax on the Podium Folder card & image
      if (folderImgRef.current) {
        gsap.fromTo(
          folderImgRef.current,
          { scale: 1.16, yPercent: -6 },
          {
            scale: 1.02,
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: folderImgRef.current, start: 'top bottom', end: 'bottom top', scrub: 1.1 },
          }
        );
      }

      // Chapter 02 intro glides smoothly into frame
      if (introStageRef.current) {
        gsap.fromTo(
          introStageRef.current,
          {
            y: mobile ? 28 : 48,
            scale: 0.97,
            opacity: 0.3,
          },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: introStageRef.current,
              start: 'top 94%',
              end: 'top 30%',
              scrub: 1.1,
            },
          }
        );
      }

      // Ch02 main photo: dramatic bottom-to-top clip-path reveal + smooth cinema lens pan
      if (ch2PhotoRef.current) {
        const img = ch2PhotoRef.current.querySelector('img');
        gsap.fromTo(
          ch2PhotoRef.current,
          {
            clipPath: 'inset(100% 0% 0% 0%)',
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: mobile ? 0.65 : 0.95,
            ease: 'power2.inOut',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: ch2PhotoRef.current,
              start: 'top 86%',
              once: true,
            },
          }
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.18, yPercent: -6, xPercent: -2 },
            {
              scale: 1.02,
              yPercent: 6,
              xPercent: 2,
              ease: 'none',
              scrollTrigger: {
                trigger: ch2PhotoRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
              },
            }
          );
        }
      }
    }, wrapperRef);

    const mm = gsap.matchMedia();

    // ALL VIEWPORTS (Desktop & Mobile): Same Silky Steadicam Lateral Tracking Shot (Ch02 -> Ch03)
    mm.add('(min-width: 0px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runwayRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.25,
          invalidateOnRefresh: true,
        },
      });

      // Unhurried 360svh Steadicam pan with smooth settle on both chapters
      tl.to(trackRef.current, { xPercent: -50, duration: 0.88, ease: 'power1.inOut' }, 0.06);

      if (panelARef.current) {
        tl.to(
          panelARef.current,
          {
            scale: 0.94,
            opacity: 0.55,
            duration: 0.56,
            ease: 'power1.inOut',
          },
          0.16
        );
      }

      if (panelBRef.current) {
        tl.fromTo(
          panelBRef.current,
          {
            scale: 0.94,
            opacity: 0.5,
          },
          {
            scale: 1,
            opacity: 1,
            duration: 0.62,
            ease: 'power1.out',
          },
          0.26
        );
      }

      if (ch3HairlineRef.current) {
        tl.fromTo(
          ch3HairlineRef.current,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.46, ease: 'power2.out' },
          0.36
        );
      }

      // Multi-plane camera tracking parallax on Ch03's two racing photos
      if (ch3PhotosRef.current) {
        const [p1, p2] = ch3PhotosRef.current.children;
        if (p1) {
          const img1 = p1.querySelector('img');
          tl.fromTo(p1, { y: 36, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.34);
          if (img1) {
            tl.fromTo(img1, { scale: 1.18, xPercent: -5 }, { scale: 1.03, xPercent: 4, duration: 0.64, ease: 'none' }, 0.32);
          }
        }
        if (p2) {
          const img2 = p2.querySelector('img');
          tl.fromTo(p2, { y: 52, opacity: 0.35 }, { y: 0, opacity: 1, duration: 0.52, ease: 'power2.out' }, 0.4);
          if (img2) {
            tl.fromTo(img2, { scale: 1.18, xPercent: 5 }, { scale: 1.03, xPercent: -4, duration: 0.6, ease: 'none' }, 0.38);
          }
        }
      }

      // Hold final frame cleanly through the last 6% of the runway
      tl.to({}, { duration: 0.06 }, 0.94);
    });

    return () => {
      ctx.revert();
      mm.revert();
      splits.forEach((sp) => sp.revert());
    };
  }, []);

  const safeIdx = podiumList.length ? resultIdx % podiumList.length : 0;

  const cycleResult = (dir) => {
    if (!podiumList.length) return;
    const nextIdx = (safeIdx + dir + podiumList.length) % podiumList.length;
    setResultIdx(nextIdx);
    if (prefersReducedMotion()) return;
    if (folderRoundRef.current) {
      gsap.killTweensOf(folderRoundRef.current);
      gsap.to(folderRoundRef.current, {
        duration: 0.45,
        scrambleText: { text: podiumList[nextIdx].title, chars: '0123456789R', speed: 0.55 },
      });
    }
    if (folderImgRef.current) {
      gsap.killTweensOf(folderImgRef.current);
      gsap.fromTo(
        folderImgRef.current,
        { rotateY: dir * 65, scale: 0.86, opacity: 0.25, transformPerspective: 850 },
        { rotateY: 0, scale: 1, opacity: 1, duration: 0.58, ease: 'expo.out', clearProps: 'transform,opacity' }
      );
    }
    if (folderListRef.current) {
      gsap.killTweensOf(folderListRef.current.children);
      gsap.fromTo(
        folderListRef.current.children,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
  };

  const current = podiumList[safeIdx] || {};

  return (
    <section id="chapter-02" ref={wrapperRef} className="lc-ch23-wrapper" data-theme="light">
      <div className="chapter lc-ch2-intro">
        <div ref={introStageRef} className="lc-ch2-intro__grid">
          <div className="driver-intro__left">
            <div className="eyebrow">
              <span className="eyebrow__mark" aria-hidden="true" />
              <span>02 / Podium Archive</span>
            </div>
            <h2 className="section-heading">PODIUM ARCHIVE</h2>
            <blockquote className="quote-pull">
              &ldquo;No shortcuts. Just qualifying pace, clean overtakes, and three podiums
              earned the hard way.&rdquo;
            </blockquote>
          </div>

          <div ref={ch2PhotoRef} className="lc-ch2-intro__photo">
            <img
              src="/images/xav-01.jpg"
              alt="Xavier Dickinson cornering under indoor lights during Barcode ESWS Round 19 and 20"
              width="1920"
              height="1280"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* Pure CSS Sticky 3D Cylindrical Horizontal Runway */}
      <div ref={runwayRef} className="sticky-runway sticky-runway--horiz">
        <div className="sticky-stage lc-horiz-stage">
          <div ref={trackRef} className="lc-horiz-track">
            <div className="lc-horiz-panel">
              <div ref={panelARef} className="lc-panel-inner lc-ch2-results-grid">
                <div className="lc-ch2-side-copy">
                  <div className="lc-ch2-side-photo">
                    <img
                      src="/images/xav-12.jpg"
                      alt="Xavier Dickinson smiling alongside fellow karters after the Senior Final"
                      width="1920"
                      height="1280"
                      loading="lazy"
                    />
                  </div>
                  <p className="body-copy">
                    Three verified podiums in Barcode Gokart SWS Group B Senior Finals:
                    front-row P2 in Round 15, P3 from fourth in Round 17, and a P6-to-P3
                    charge in Round 20.
                  </p>
                </div>

                <div className="results-folder" aria-label="SWS Podium Results carousel">
                  <div className="results-folder__tab">
                    <span>SWS Podium Results</span>
                  </div>
                  <div className="results-folder__body">
                    <div className="results-folder__top">
                      <div>
                        <div className="results-folder__series">{current.badge}</div>
                        <h3 ref={folderRoundRef} className="results-folder__round">
                          {current.title}
                        </h3>
                      </div>
                      <div className="carousel-controls">
                        <button
                          type="button"
                          className="icon-square-btn t-press t-press--icon t-focus-ring"
                          aria-label="Previous podium round"
                          onClick={() => cycleResult(-1)}
                        >
                          <ArrowLeftIcon />
                        </button>
                        <button
                          type="button"
                          className="icon-square-btn t-press t-press--icon t-focus-ring"
                          aria-label="Next podium round"
                          onClick={() => cycleResult(1)}
                        >
                          <ArrowRightIcon />
                        </button>
                      </div>
                    </div>

                    <div className="results-folder__media">
                      <img
                        ref={folderImgRef}
                        src={current.image}
                        alt={current.alt}
                        width="1920"
                        height="1280"
                        loading="lazy"
                      />
                    </div>

                    <ul ref={folderListRef} className="results-list">
                      <li>{current.result}</li>
                      <li>{current.summary}</li>
                      <li>Circuit: {current.location}</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div id="chapter-03" className="lc-horiz-panel">
              <div ref={panelBRef} className="lc-panel-inner lc-ch3-grid">
                <div className="lc-ch3-topbar">
                  <div className="eyebrow">
                    <span className="eyebrow__mark" aria-hidden="true" />
                    <span>03 / Motorsport</span>
                  </div>
                  <span ref={ch3HairlineRef} className="lc-ch3-hairline" aria-hidden="true" />
                </div>

                <div className="lc-ch3-body">
                  <div className="lc-ch3-copy">
                    <h2 className="section-heading">ROAD TO INDONESIAN F4</h2>
                    <div className="driver-bio-stack">
                      <p className="lead-copy">
                        Every senior final is preparation for the jump to single-seaters,
                        telemetry review, and formula-level discipline.
                      </p>
                      <p className="body-copy">
                        The objective is clear: step into formula motorsports starting with
                        Indonesian F4. Building real race pace, growing a motorsport community,
                        and connecting with scouts and sponsors turn karting momentum into a
                        formula seat.
                      </p>
                    </div>
                  </div>

                  <div ref={ch3PhotosRef} className="lc-ch3-photos">
                    <div className="lc-ch3-photo-main">
                      <img
                        src="/images/xav-06.jpg"
                        alt="Xavier Dickinson entering a tight bend during ESWS Senior Round 13"
                        width="1920"
                        height="1280"
                        loading="lazy"
                      />
                    </div>
                    <div className="lc-ch3-photo-sub">
                      <img
                        src="/images/xav-05.jpg"
                        alt="High-angle racing line coming off the corner at ESWS Senior Round 13"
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
        </div>
      </div>
    </section>
  );
}
