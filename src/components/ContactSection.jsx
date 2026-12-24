import React, { useState, useRef, useEffect } from 'react';
import { DRIVER } from '../data/siteData.js';
import { trackEvent } from '../utils/analytics.js';
import { gsap, SplitText, registerGsapPlugins } from '../lib/gsapSetup.js';
import { isMobileViewport, prefersReducedMotion } from '../config/motionConfig.js';
import { SkewButton } from './SkewButton.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection() {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const formRef = useRef(null);
  const loadedAtRef = useRef(Date.now());
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Scout / Racing Team',
    message: '',
    website: '', // honeypot field for spam bots
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');

  // Signature 3D Mechanic #9: Dual-Wing 3D Unfold on Desktop + 3D X-Hinge Flip Fields on Mobile!
  useEffect(() => {
    if (!sectionRef.current) return;
    if (prefersReducedMotion()) return;
    registerGsapPlugins();

    const mobile = isMobileViewport();
    let titleSplit = null;
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        titleSplit = SplitText.create(titleRef.current, { type: 'words', mask: 'words' });
        gsap.fromTo(
          titleSplit.words,
          { yPercent: 108, opacity: 0.15 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: { trigger: titleRef.current, start: 'top 94%', end: 'top 50%', scrub: 0.85 },
          }
        );
      }

      const infoEl = sectionRef.current.querySelector('.contact-info');
      if (infoEl) {
        gsap.fromTo(
          infoEl,
          {
            rotateY: mobile ? 24 : 28,
            rotateX: 12,
            y: 44,
            opacity: 0.2,
            transformPerspective: 1050,
            transformOrigin: '0% 50%',
          },
          {
            rotateY: 0,
            rotateX: 0,
            y: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: infoEl, start: 'top 96%', end: 'top 38%', scrub: 0.7 },
          }
        );
      }

      if (formRef.current) {
        if (mobile) {
          const groups = formRef.current.querySelectorAll('.form-group, .contact-submit-wrap');
          groups.forEach((g) => {
            gsap.fromTo(
              g,
              {
                rotateX: -32,
                scale: 0.9,
                opacity: 0.2,
                transformPerspective: 900,
                transformOrigin: '50% 0%',
              },
              {
                rotateX: 0,
                scale: 1,
                opacity: 1,
                ease: 'none',
                scrollTrigger: { trigger: g, start: 'top 96%', end: 'top 62%', scrub: 0.55 },
              }
            );
          });
        } else {
          gsap.fromTo(
            formRef.current,
            {
              rotateY: -28,
              rotateX: 14,
              y: 52,
              opacity: 0.2,
              transformPerspective: 1100,
              transformOrigin: '100% 50%',
            },
            {
              rotateY: 0,
              rotateX: 0,
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: { trigger: sectionRef.current, start: 'top 95%', end: 'top 32%', scrub: 0.7 },
            }
          );

          // 3rd & 4th distinct animations: Staggered form field lateral cascade + direct contact pill rise
          const groups = formRef.current.querySelectorAll('.form-group, .contact-submit-wrap');
          if (groups.length) {
            gsap.fromTo(
              groups,
              { x: 26, opacity: 0.2 },
              {
                x: 0,
                opacity: 1,
                stagger: 0.08,
                ease: 'power2.out',
                scrollTrigger: { trigger: formRef.current, start: 'top 90%', end: 'top 36%', scrub: 0.8 },
              }
            );
          }
        }
      }

      const directPill = sectionRef.current.querySelector('.social-pill, .contact-direct');
      if (directPill) {
        gsap.fromTo(
          directPill,
          { y: 24, scale: 0.94, opacity: 0.25 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: directPill, start: 'top 94%', end: 'top 62%', scrub: 0.75 },
          }
        );
      }
    }, sectionRef);

    return () => {
      ctx.revert();
      if (titleSplit) titleSplit.revert();
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 12) {
      next.message = 'Please include a short note (at least 12 characters).';
    }
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (form.website.trim() !== '') {
      setStatus('submitted');
      setFeedback('Thank you. Your inquiry has been received.');
      return;
    }

    if (Date.now() - loadedAtRef.current < 2000) {
      setStatus('error');
      setFeedback('Please take a moment to review your message before sending.');
      return;
    }

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus('error');
      setFeedback('Please fix the highlighted fields before submitting.');

      // Replay transitions.dev per-segment error shake on each invalid field
      if (formRef.current) {
        Object.keys(nextErrors).forEach((field) => {
          const inputEl = formRef.current.querySelector(`[name="${field}"]`);
          if (inputEl) {
            inputEl.classList.remove('is-shaking');
            void inputEl.offsetWidth;
            inputEl.classList.add('is-shaking');
          }
        });
      }
      return;
    }

    setErrors({});
    setStatus('submitted');
    setFeedback(
      `Inquiry validated. Opening your email client to send directly to ${DRIVER.email}.`
    );
    trackEvent('inquiry_submit', { role: form.role });

    const subject = encodeURIComponent(`[${form.role}] Inquiry from ${form.name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\nCategory: ${form.role}\n\n${form.message.trim()}`
    );
    window.location.href = `mailto:${DRIVER.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" ref={sectionRef} className="contact-section" data-theme="dark">
      <div className="contact-grid">
        <div className="contact-info">
          <div className="eyebrow eyebrow--light">
            <span className="eyebrow__mark" aria-hidden="true" />
            <span>08 / Direct Contact</span>
          </div>
          <h2 ref={titleRef} className="section-heading" style={{ color: 'var(--white)' }}>
            Scout &amp; Sponsor Inquiry
          </h2>
          <p className="lead-copy" style={{ color: '#d6d6e2' }}>
            Open for racing team evaluations, Indonesian F4 test opportunities,
            sponsorship decks, and media collaborations.
          </p>
          <div className="contact-direct-box">
            <span className="info-panel__title" style={{ color: 'var(--steelBlue)' }}>
              Direct Email
            </span>
            <a href={`mailto:${DRIVER.email}`} className="contact-email-link">
              {DRIVER.email}
            </a>
          </div>
        </div>

        <form ref={formRef} className="contact-form" onSubmit={handleSubmit} noValidate>
          <div className="hp-field" aria-hidden="true">
            <label htmlFor="contact-website">Leave this field blank</label>
            <input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact-name">Your Name</label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Your name or organization"
              className={`t-input t-focus-ring ${errors.name ? 'is-error' : ''}`}
              value={form.name}
              onChange={handleChange}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'err-name' : undefined}
            />
            {errors.name && (
              <span id="err-name" className="form-error" role="alert">
                {errors.name}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="contact-email">Email Address</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="email@example.com"
              className={`t-input t-focus-ring ${errors.email ? 'is-error' : ''}`}
              value={form.email}
              onChange={handleChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'err-email' : undefined}
            />
            {errors.email && (
              <span id="err-email" className="form-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="contact-role">Inquiry Type</label>
            <select
              id="contact-role"
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="Scout / Racing Team">Scout / Racing Team</option>
              <option value="Sponsorship / Brand Partner">Sponsorship / Brand Partner</option>
              <option value="Indonesian F4 Opportunity">Indonesian F4 Opportunity</option>
              <option value="Media / Collaboration">Media / Collaboration</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              required
              className={`t-input t-focus-ring ${errors.message ? 'is-error' : ''}`}
              placeholder="Share details about your team, partnership goal, or evaluation opportunity..."
              value={form.message}
              onChange={handleChange}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'err-message' : undefined}
            />
            {errors.message && (
              <span id="err-message" className="form-error" role="alert">
                {errors.message}
              </span>
            )}
          </div>

          {feedback && (
            <div
              className={`form-status ${
                status === 'submitted' ? 'form-status--ok' : 'form-status--err'
              }`}
              role="status"
              style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
            >
              {status === 'submitted' && (
                <span className="t-success-check" data-state="in" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 13l4 4L19 7"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
              <span>{feedback}</span>
            </div>
          )}

          <div className="contact-submit-wrap">
            <SkewButton type="submit" variant="blue">
              Send Inquiry
            </SkewButton>
          </div>
        </form>
      </div>
    </section>
  );
}
