import React from 'react';
import { DRIVER } from '../data/siteData.js';
import { SkewButton } from './SkewButton.jsx';

export function PrivacyPage({ onNavigate }) {
  return (
    <main className="legal-page t-page-enter">
      <div className="legal-page__inner">
        <div className="eyebrow">
          <span className="eyebrow__mark" aria-hidden="true" />
          <span>Legal</span>
        </div>
        <h1 className="section-heading">Privacy Policy</h1>
        <p className="body-copy">
          Last updated: December 23, 2026. This policy explains how Xavier Dickinson
          Motorsport handles information when you visit this website.
        </p>

        <section className="legal-block">
          <h2>1. Information We Collect</h2>
          <p className="body-copy">
            This website does not store personal data in a backend database or expose
            private API keys on the frontend. When you submit the inquiry form, your
            message is handed off directly through your own email client to{' '}
            <a href={`mailto:${DRIVER.email}`} className="legal-link">
              {DRIVER.email}
            </a>
            .
          </p>
        </section>

        <section className="legal-block">
          <h2>2. Cookies &amp; Analytics</h2>
          <p className="body-copy">
            We store one local preference (<code>xd_cookie_consent_v1</code>) to remember your
            cookie consent choice. Optional privacy-first analytics events only run
            after you click Accept Analytics. Choosing Essential Only keeps analytics
            disabled.
          </p>
        </section>

        <section className="legal-block">
          <h2>3. Security &amp; HTTPS</h2>
          <p className="body-copy">
            Connections are configured to upgrade to HTTPS using Content Security
            Policy directives and Strict-Transport-Security headers when deployed.
          </p>
        </section>

        <section className="legal-block">
          <h2>4. Contact for Privacy Requests</h2>
          <p className="body-copy">
            For questions about this policy or your information, contact{' '}
            <a href={`mailto:${DRIVER.email}`} className="legal-link">
              {DRIVER.email}
            </a>
            .
          </p>
        </section>

        <div>
          <SkewButton variant="dark" onClick={() => onNavigate('/')}>
            Back to Home
          </SkewButton>
        </div>
      </div>
    </main>
  );
}

export function TermsPage({ onNavigate }) {
  return (
    <main className="legal-page t-page-enter">
      <div className="legal-page__inner">
        <div className="eyebrow">
          <span className="eyebrow__mark" aria-hidden="true" />
          <span>Legal</span>
        </div>
        <h1 className="section-heading">Terms &amp; Conditions</h1>
        <p className="body-copy">
          Last updated: December 23, 2026. By accessing this website, you agree to
          the following terms.
        </p>

        <section className="legal-block">
          <h2>1. Photography &amp; Media Rights</h2>
          <p className="body-copy">
            All photographs and race records displayed on this website belong to
            Xavier Dickinson or their respective session photographers. Do not
            redistribute, edit, or reuse these images commercially without written
            permission.
          </p>
        </section>

        <section className="legal-block">
          <h2>2. Accuracy of Racing Results</h2>
          <p className="body-copy">
            Published podium results reflect Barcode Gokart SWS Group B Senior Finals
            for Round 15 (Q P2, R P2), Round 17 (Q P4, R P3), and Round 20 (Q P6,
            R P3). Results are shared accurately for scout and partner review.
          </p>
        </section>

        <section className="legal-block">
          <h2>3. External Links &amp; Acceptable Use</h2>
          <p className="body-copy">
            Automated spam, abusive submissions, or unauthorized scraping of the
            inquiry form are prohibited.
          </p>
        </section>

        <div>
          <SkewButton variant="dark" onClick={() => onNavigate('/')}>
            Back to Home
          </SkewButton>
        </div>
      </div>
    </main>
  );
}

export function NotFoundPage({ onNavigate }) {
  return (
    <main className="notfound-page t-page-enter">
      <div className="notfound-page__inner">
        <span className="notfound-code">404</span>
        <h1 className="section-heading" style={{ color: 'var(--white)' }}>
          Off Track
        </h1>
        <p className="lead-copy" style={{ color: '#d6d6e2', maxWidth: '520px' }}>
          The page you are looking for does not exist or has been moved back to the
          pit lane.
        </p>
        <div>
          <SkewButton variant="blue" onClick={() => onNavigate('/')}>
            Return to Track
          </SkewButton>
        </div>
      </div>
    </main>
  );
}
