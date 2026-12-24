import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  DRIVER,
  LANGUAGES,
  CHAPTERS,
  MARQUEES,
  EDITORIAL_INTERLUDES,
  NAV_ITEMS,
  FOOTER_LINKS,
} from './data/siteData.js';
import { trackEvent, getConsentChoice } from './utils/analytics.js';
import { gsap, registerGsapPlugins } from './lib/gsapSetup.js';
import { prefersReducedMotion } from './config/motionConfig.js';
import { useLenisGsap, smoothScrollTo } from './hooks/useLenisGsap.js';

import { SkewButton } from './components/SkewButton.jsx';
import { CookieBanner } from './components/CookieBanner.jsx';
import { ContactSection } from './components/ContactSection.jsx';
import { PrivacyPage, TermsPage, NotFoundPage } from './components/LegalPages.jsx';
import { AdminPage } from './components/AdminPage.jsx';
import { PlusIcon, ChevronDownIcon } from './components/Icons.jsx';

import { LeclercPreloader } from './components/leclerc/LeclercPreloader.jsx';
import { HoverFlipText } from './components/leclerc/HoverFlipText.jsx';
import { LeclercHero } from './components/leclerc/LeclercHero.jsx';
import { LeclercDriverChapter } from './components/leclerc/LeclercDriverChapter.jsx';
import { LeclercMarqueeBand } from './components/leclerc/LeclercMarqueeBand.jsx';
import { LeclercBeginningsMotorsport } from './components/leclerc/LeclercBeginningsMotorsport.jsx';
import { LeclercEditorialInterlude } from './components/leclerc/LeclercEditorialInterlude.jsx';
import { LeclercWorldChapter } from './components/leclerc/LeclercWorldChapter.jsx';
import { LeclercNightGallery } from './components/leclerc/LeclercNightGallery.jsx';
import { LeclercLifeChapter } from './components/leclerc/LeclercLifeChapter.jsx';

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '');
}

export default function App() {
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lifeModalOpen, setLifeModalOpen] = useState(false);
  const [activeNavGroup, setActiveNavGroup] = useState('xd');
  const [activeLang, setActiveLang] = useState('EN');
  const [headerTheme, setHeaderTheme] = useState('dark'); // 'dark' bg -> light header text; 'light' bg -> dark header text
  const [ctaCollapsed, setCtaCollapsed] = useState(false);
  const [hideFloatingCta, setHideFloatingCta] = useState(() => !getConsentChoice());

  const heroMosaicCoveredRef = useRef(false);
  const progressBarRef = useRef(null);
  const footerRef = useRef(null);
  const chaptersBackdropRef = useRef(null);
  const chaptersDrawerRef = useRef(null);
  const menuOverlayRef = useRef(null);
  const closingChaptersRef = useRef(false);
  const closingMenuRef = useRef(false);

  const modalLocked = chaptersOpen || menuOpen || lifeModalOpen;
  useLenisGsap(route, modalLocked);

  useEffect(() => {
    const updateProgress = () => {
      if (!progressBarRef.current) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      progressBarRef.current.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('xd-scroll-tick', updateProgress);
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener('xd-scroll-tick', updateProgress);
      window.removeEventListener('scroll', updateProgress);
    };
  }, [route]);

  useEffect(() => {
    if (!footerRef.current || prefersReducedMotion()) return;
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      const logo = footerRef.current.querySelector('.footer-logo');
      const cols = footerRef.current.querySelectorAll('.footer-col a, .footer-socials');
      if (logo) {
        gsap.fromTo(
          logo,
          { y: 54, scale: 0.94, opacity: 0.15 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: footerRef.current, start: 'top 96%', end: 'top 46%', scrub: 0.9 },
          }
        );
      }
      if (cols.length) {
        gsap.fromTo(
          cols,
          { y: 28, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: { trigger: footerRef.current, start: 'top 92%', end: 'top 42%', scrub: 0.85 },
          }
        );
      }
    }, footerRef);
    return () => ctx.revert();
  }, [route]);

  useEffect(() => {
    const onPopState = () => setRoute(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    trackEvent('page_view', { route });
  }, [route]);

  // Enable iOS Safari :active press feedback for transitions.dev .t-press controls
  useEffect(() => {
    const noop = () => {};
    document.addEventListener('touchstart', noop, { passive: true });
    return () => document.removeEventListener('touchstart', noop);
  }, []);

  const closeChapters = useCallback(() => {
    if (!chaptersOpen || closingChaptersRef.current) return;
    if (prefersReducedMotion() || !chaptersDrawerRef.current) {
      setChaptersOpen(false);
      return;
    }
    closingChaptersRef.current = true;
    const links = chaptersDrawerRef.current.querySelectorAll('.chapter-link');
    const tl = gsap.timeline({
      onComplete: () => {
        closingChaptersRef.current = false;
        setChaptersOpen(false);
      },
    });
    // transitions-polish open/close asymmetry: close is faster & quieter with zero delay
    if (links.length) {
      tl.to(links, { x: 16, opacity: 0, duration: 0.14, stagger: 0.015, ease: 'power2.in' }, 0);
    }
    tl.to(chaptersDrawerRef.current, { xPercent: 102, duration: 0.26, ease: 'expo.in' }, 0.02);
    if (chaptersBackdropRef.current) {
      tl.to(chaptersBackdropRef.current, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.06);
    }
  }, [chaptersOpen]);

  const closeMenu = useCallback(() => {
    if (!menuOpen || closingMenuRef.current) return;
    if (prefersReducedMotion() || !menuOverlayRef.current) {
      setMenuOpen(false);
      return;
    }
    closingMenuRef.current = true;
    const items = menuOverlayRef.current.querySelectorAll('.menu-promo-card, .menu-primary-row');
    const tl = gsap.timeline({
      onComplete: () => {
        closingMenuRef.current = false;
        setMenuOpen(false);
      },
    });
    if (items.length) {
      tl.to(items, { y: -12, opacity: 0, duration: 0.14, stagger: 0.015, ease: 'power2.in' }, 0);
    }
    tl.to(
      menuOverlayRef.current,
      { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.28, ease: 'expo.inOut' },
      0.03
    );
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeChapters();
        closeMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeChapters, closeMenu]);

  useEffect(() => {
    document.body.style.overflow = modalLocked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalLocked]);

  // Pin-proof real-time header theme detection + collapsing "+" floating CTA
  useEffect(() => {
    if (route === '/privacy' || route === '/terms') {
      setHeaderTheme('light');
      return;
    }
    if (route !== '/') {
      setHeaderTheme('dark');
      return;
    }

    const updateFromViewport = () => {
      const y = window.scrollY;
      const probeY = 64;
      const themedEls = Array.from(document.querySelectorAll('[data-theme]'));
      let detected = 'dark';

      // Walk sections in DOM order; the last section overlapping header band wins
      for (const el of themedEls) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          detected = el.getAttribute('data-theme') || 'light';
        }
      }

      const contactEl = document.getElementById('contact');
      const footerEl = document.getElementById('site-footer');
      const heroEl = document.querySelector('.sticky-runway--hero');
      const inHeroRunway = heroEl ? heroEl.getBoundingClientRect().bottom > probeY : false;

      // Ensure dark header theme as soon as Contact or Footer reaches header band
      if (
        (contactEl && contactEl.getBoundingClientRect().top <= probeY + 12) ||
        (footerEl && footerEl.getBoundingClientRect().top <= probeY + 12)
      ) {
        detected = 'dark';
      } else if (heroMosaicCoveredRef.current && inHeroRunway) {
        detected = 'light';
      }
      setHeaderTheme(detected);

      const nearFooter = footerEl
        ? footerEl.getBoundingClientRect().top < window.innerHeight * 0.92
        : false;
      const inContact = contactEl
        ? contactEl.getBoundingClientRect().top < window.innerHeight * 0.85
        : false;

      setCtaCollapsed(y > window.innerHeight * 0.45 && !nearFooter);
      setHideFloatingCta(!getConsentChoice() || inContact);
    };

    window.addEventListener('scroll', updateFromViewport, { passive: true });
    window.addEventListener('xd-scroll-tick', updateFromViewport);
    window.addEventListener('resize', updateFromViewport);
    window.addEventListener('xd-consent-changed', updateFromViewport);
    updateFromViewport();

    return () => {
      window.removeEventListener('scroll', updateFromViewport);
      window.removeEventListener('xd-scroll-tick', updateFromViewport);
      window.removeEventListener('resize', updateFromViewport);
      window.removeEventListener('xd-consent-changed', updateFromViewport);
    };
  }, [route]);

  // 3D Floor-Hinge Rise entrance for Footer (Desktop + Mobile)
  useEffect(() => {
    if (!footerRef.current) return;
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    const ctx = gsap.context(() => {
      const grid = footerRef.current.querySelector('.footer-grid');
      if (grid) {
        gsap.fromTo(
          grid,
          {
            rotateX: 24,
            scale: 0.92,
            opacity: 0.25,
            transformPerspective: 1100,
            transformOrigin: '50% 100%',
          },
          {
            rotateX: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 98%',
              end: 'top 52%',
              scrub: 0.65,
            },
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, [route]);

  // Choreographed Open for Chapters Slide-Out Drawer
  useEffect(() => {
    if (!chaptersOpen || !chaptersDrawerRef.current || prefersReducedMotion()) return;
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      const links = chaptersDrawerRef.current.querySelectorAll('.chapter-link');
      const tl = gsap.timeline();
      if (chaptersBackdropRef.current) {
        tl.fromTo(chaptersBackdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0);
      }
      tl.fromTo(
        chaptersDrawerRef.current,
        { xPercent: 102 },
        { xPercent: 0, duration: 0.48, ease: 'expo.out' },
        0
      );
      tl.fromTo(
        links,
        { x: 32, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.44,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.12
      );
    }, chaptersDrawerRef);
    return () => ctx.revert();
  }, [chaptersOpen]);

  // Choreographed Open for Full-Screen Menu Overlay
  useEffect(() => {
    if (!menuOpen || !menuOverlayRef.current || prefersReducedMotion()) return;
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      const promos = menuOverlayRef.current.querySelectorAll('.menu-promo-card');
      const primary = menuOverlayRef.current.querySelectorAll('.menu-primary-row');
      const tl = gsap.timeline();
      tl.fromTo(
        menuOverlayRef.current,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.52, ease: 'expo.out' },
        0
      );
      tl.fromTo(
        promos,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.14
      );
      tl.fromTo(
        primary,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.18
      );
    }, menuOverlayRef);
    return () => ctx.revert();
  }, [menuOpen]);

  const navigate = useCallback((target) => {
    setChaptersOpen(false);
    setMenuOpen(false);

    if (target.startsWith('/#') || target.startsWith('#')) {
      const hashId = target.startsWith('/#') ? target.slice(2) : target.slice(1);
      if (normalizePath(window.location.pathname) !== '/') {
        window.history.pushState({}, '', '/');
        setRoute('/');
        setTimeout(() => smoothScrollTo(`#${hashId}`), 100);
      } else {
        smoothScrollTo(`#${hashId}`);
      }
      return;
    }

    const nextPath = normalizePath(target);
    window.history.pushState({}, '', nextPath);
    setRoute(nextPath);
    smoothScrollTo(0);
  }, []);

  const handleLinkClick = (e, href) => {
    if (href.startsWith('/') || href.startsWith('#')) {
      e.preventDefault();
      navigate(href);
    }
  };

  const isHome = route === '/';

  return (
    <>
      {/* 1. Exact Leclerc Preloader (dark #000016 + skewed geometric split mark) */}
      <LeclercPreloader />

      {/* Top Racing-Red Scroll Progress Bar */}
      <div className="lc-scroll-progress" aria-hidden="true">
        <span ref={progressBarRef} className="lc-scroll-progress__bar" />
      </div>

      {/* Persistent Slanted Architectural Grid Overlay (-10deg) */}
      <div className="grid-overlay" aria-hidden="true" />

      {/* 8. Always-Fixed Adaptive Header (never hides on scroll, flips white <-> #000016; pauses during split modal) */}
      <header
        className={`lc-header ${
          headerTheme === 'dark' ? 'lc-header--on-dark' : 'lc-header--on-light'
        } ${lifeModalOpen ? 'lc-header--modal-hidden' : ''}`}
      >
        <a
          href="/"
          className="lc-header__logo"
          aria-label="Xavier Dickinson Home"
          onClick={(e) => handleLinkClick(e, '/')}
        >
          <span className="lc-header__monogram">{DRIVER.monogram}</span>
          <span className="lc-header__sub">SWS</span>
        </a>

        <nav className="lc-header__nav" aria-label="Primary navigation controls">
          <button
            type="button"
            className="lc-chapters-btn t-press t-focus-ring"
            onClick={() => setChaptersOpen(true)}
            aria-expanded={chaptersOpen}
            aria-controls="chapters-drawer"
          >
            <HoverFlipText>CHAPTERS</HoverFlipText>
            <ChevronDownIcon />
          </button>

          <button
            type="button"
            className="lc-hamburger-btn t-press t-press--icon t-focus-ring"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="menu-overlay"
          >
            <span />
            <span />
          </button>
        </nav>
      </header>

      {/* 8. Exact Leclerc Collapsing Skewed Ice-Blue Floating CTA */}
      {isHome && (
        <div
          className={`lc-floating-cta ${
            ctaCollapsed ? 'lc-floating-cta--collapsed' : ''
          } ${hideFloatingCta || modalLocked ? 'lc-floating-cta--hidden' : ''}`}
          aria-hidden={hideFloatingCta || modalLocked}
        >
          <button
            type="button"
            className="lc-cta-btn"
            aria-label={DRIVER.primaryCta}
            onClick={() => {
              trackEvent('cta_click', { label: 'floating_inquiry' });
              navigate('#contact');
            }}
          >
            <span className="lc-cta-btn__icon" aria-hidden="true">
              <PlusIcon />
            </span>
            <span className="lc-cta-btn__label-clip">
              <HoverFlipText>{DRIVER.primaryCta}</HoverFlipText>
            </span>
          </button>
        </div>
      )}

      {route === '/privacy' ? (
        <PrivacyPage onNavigate={navigate} />
      ) : route === '/terms' ? (
        <TermsPage onNavigate={navigate} />
      ) : route === '/admin' ? (
        <AdminPage onNavigate={navigate} />
      ) : !isHome ? (
        <NotFoundPage onNavigate={navigate} />
      ) : (
        <main id="top">
          {/* 2. HERO: BEYOND/SPEED vertical split + staggered light slanted mosaic wipe */}
          <LeclercHero
            onExplore={() => navigate('#chapter-01')}
            onMosaicCover={(covered) => {
              heroMosaicCoveredRef.current = covered;
            }}
          />

          {/* 3. CHAPTER 01: The Driver + Verified Telemetry & Helmet Carousel */}
          <LeclercDriverChapter />

          {/* 4. MARQUEE 01: 3D Cube-Face Roll + Red Slanted Mosaic + Right-to-Left Scrub */}
          <LeclercMarqueeBand
            id="marquee-01"
            variant="cube"
            text={MARQUEES.first.text}
            image={MARQUEES.first.image}
            alt={MARQUEES.first.alt}
          />

          {/* 5. CHAPTER 02 -> CHAPTER 03: 3D Origami + Cylindrical Carousel Turn -> Motorsport Vision */}
          <LeclercBeginningsMotorsport />

          {/* 5B. EDITORIAL INTERLUDE 01: Full-Bleed Parallax Track Breath */}
          <LeclercEditorialInterlude {...EDITORIAL_INTERLUDES.mid} />

          {/* 6. CHAPTER 04: The World of Racing (Pinned Horizontal Sub-Panel Slide + Audio Reel) */}
          <LeclercWorldChapter />

          {/* 7. MARQUEE 02: 3D Diagonal Prism Yaw Twist + Close-up Helmet -> Right-to-Left Scrub */}
          <LeclercMarqueeBand
            id="marquee-02"
            variant="prism"
            text={MARQUEES.second.text}
            image={MARQUEES.second.image}
            alt={MARQUEES.second.alt}
          />

          {/* 8. CHAPTER 05: Life as a Driver Staircase + Right-to-Left 50/50 Dark Split Modal */}
          <LeclercLifeChapter onModalToggle={setLifeModalOpen} />

          {/* 10. NIGHT-RACE GALLERY: 520svh Sticky 3D Z-Axis Corkscrew Fly-Through */}
          <LeclercNightGallery />

          {/* 10B. EDITORIAL INTERLUDE 02: Full-Bleed Closing Track Frame before Contact */}
          <LeclercEditorialInterlude {...EDITORIAL_INTERLUDES.closing} />

          {/* 11. CONTACT: Validated + Honeypot Scout & Sponsor Inquiry Form */}
          <ContactSection />
        </main>
      )}

      {/* FOOTER (#000016 12-col layout with .hover-up links) */}
      <footer id="site-footer" ref={footerRef} className="site-footer" data-theme="dark">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              {DRIVER.fullName}
              <span>XD</span>
            </div>

            <div className="lang-switch" role="group" aria-label="Language switcher">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={`lang-btn ${activeLang === lang ? 'lang-btn--active' : ''}`}
                  onClick={() => setActiveLang(lang)}
                  aria-pressed={activeLang === lang}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="footer-links-area">
            <div className="footer-cols">
              <div className="footer-col">
                {FOOTER_LINKS.primary.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                  >
                    <HoverFlipText>{link.label}</HoverFlipText>
                  </a>
                ))}
              </div>
              <div className="footer-col">
                {FOOTER_LINKS.secondary.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                  >
                    <HoverFlipText>{link.label}</HoverFlipText>
                  </a>
                ))}
              </div>
              <div className="footer-col footer-col--legal">
                {FOOTER_LINKS.legal.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                  >
                    <HoverFlipText>{link.label}</HoverFlipText>
                  </a>
                ))}
              </div>
            </div>

            <div className="footer-socials">
              <a href={`mailto:${DRIVER.email}`} className="social-pill">
                <span>{DRIVER.email}</span>
              </a>
            </div>

            <div className="footer-credits">
              <span>©2026 {DRIVER.fullName}. All rights reserved.</span>
              <span>Barcode Gokart SWS Group B Senior Finals: R15 P2, R17 P3, R20 P3.</span>
            </div>
          </div>
        </div>
      </footer>

      {/* COOKIE CONSENT BANNER */}
      <CookieBanner onNavigate={navigate} />

      {/* CHAPTERS SLIDE-OUT DRAWER (choreographed open & close) */}
      {chaptersOpen && (
        <>
          <div
            ref={chaptersBackdropRef}
            className="backdrop"
            onClick={closeChapters}
            aria-hidden="true"
          />
          <aside
            id="chapters-drawer"
            ref={chaptersDrawerRef}
            className="chapters-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Select your chapter"
          >
            <div className="chapters-drawer__top">
              <span className="chapters-drawer__label">Select your chapter</span>
              <SkewButton variant="white" onClick={closeChapters}>
                Close
              </SkewButton>
            </div>
            <div className="chapters-list">
              {CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className="chapter-link"
                  onClick={() => navigate(`#${ch.id}`)}
                >
                  <span className="chapter-link__num">{ch.index}</span>
                  <span className="chapter-link__title">{ch.title}</span>
                </button>
              ))}
            </div>
          </aside>
        </>
      )}

      {/* FULL-SCREEN MENU OVERLAY (choreographed curtain open & close) */}
      {menuOpen && (
        <div
          id="menu-overlay"
          ref={menuOverlayRef}
          className="menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Main navigation menu"
        >
          <div className="menu-overlay__top">
            <div className="lang-switch" role="group" aria-label="Language switcher">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={`lang-btn ${activeLang === lang ? 'lang-btn--active' : ''}`}
                  onClick={() => setActiveLang(lang)}
                  aria-pressed={activeLang === lang}
                >
                  {lang}
                </button>
              ))}
            </div>
            <SkewButton variant="white" onClick={closeMenu}>
              Close
            </SkewButton>
          </div>

          <div className="menu-overlay__grid">
            <div className="menu-promos">
              <button
                type="button"
                className="menu-promo-card"
                style={{ textAlign: 'left', color: 'inherit' }}
                onClick={() => navigate('#chapter-02')}
              >
                <img
                  src="/images/xav-17.jpg"
                  alt="Xavier Dickinson leading the pack at Round 17"
                  width="1920"
                  height="1280"
                />
                <span className="info-panel__title" style={{ color: 'var(--steelBlue)' }}>
                  Podium Highlight
                </span>
                <strong>SWS Round 17 (Q P4 / R P3)</strong>
              </button>

              <button
                type="button"
                className="menu-promo-card"
                style={{ textAlign: 'left', color: 'inherit' }}
                onClick={() => navigate('#contact')}
              >
                <img
                  src="/images/xav-04.jpg"
                  alt="Xavier Dickinson racing at speed"
                  width="1920"
                  height="1280"
                />
                <span className="info-panel__title" style={{ color: 'var(--racingRed)' }}>
                  Road to F4
                </span>
                <strong>Scout &amp; Sponsor Inquiry</strong>
              </button>
            </div>

            <nav className="menu-primary-list" aria-label="Expanded navigation">
              {NAV_ITEMS.map((item) => (
                <div className="menu-primary-row" key={item.id}>
                  <button
                    type="button"
                    className={`menu-primary-btn ${
                      activeNavGroup === item.id ? 'menu-primary-btn--active' : ''
                    }`}
                    onClick={() => setActiveNavGroup(item.id)}
                    aria-expanded={activeNavGroup === item.id}
                  >
                    {item.label}
                  </button>
                  {activeNavGroup === item.id && (
                    <div className="menu-sublinks">
                      {item.children.map((sub) => (
                        <a
                          key={sub.label}
                          href={sub.href}
                          onClick={(e) => handleLinkClick(e, sub.href)}
                        >
                          <HoverFlipText>{sub.label}</HoverFlipText>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>

          <div className="footer-socials">
            <a href={`mailto:${DRIVER.email}`} className="social-pill">
              <span>{DRIVER.email}</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
