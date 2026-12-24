import React, { useEffect, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { SkewButton } from './SkewButton.jsx';

const TOKEN_KEY = 'xd_admin_token';

const EMPTY_PODIUM_FORM = {
  id: null,
  title: '',
  badge: 'Barcode Gokart SWS Group B Senior Final',
  qualifying: '',
  raceFinish: '',
  location: 'Barcode Gokart',
  summary: '',
  image: '',
  alt: '',
};

const EMPTY_GALLERY_FORM = {
  caption: '',
  image: '',
  alt: '',
};

export function AdminPage({ onNavigate }) {
  const { podiums, stats, galleryPhotos, setContentFromServer, refreshContent } = useSiteContent();

  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [authChecked, setAuthChecked] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginShake, setLoginShake] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  const [dbHealth, setDbHealth] = useState({ checked: false, ok: false, dbReady: false, dbError: '' });
  const [activeTab, setActiveTab] = useState('podiums');
  const [statusBanner, setStatusBanner] = useState(null);

  const [podiumForm, setPodiumForm] = useState(EMPTY_PODIUM_FORM);
  const [uploadingPodiumImg, setUploadingPodiumImg] = useState(false);
  const [savingPodium, setSavingPodium] = useState(false);

  const [statDrafts, setStatDrafts] = useState([]);
  const [savingStats, setSavingStats] = useState(false);

  const [galleryForm, setGalleryForm] = useState(EMPTY_GALLERY_FORM);
  const [uploadingGalleryImg, setUploadingGalleryImg] = useState(false);
  const [savingGallery, setSavingGallery] = useState(false);

  useEffect(() => {
    setStatDrafts(stats.map((s) => ({ ...s })));
  }, [stats]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (active) setDbHealth({ checked: true, ok: true, dbReady: Boolean(data.dbReady), dbError: data.dbError || '' });
      })
      .catch(() => {
        if (active) setDbHealth({ checked: true, ok: false, dbReady: false, dbError: 'API server offline' });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!token) {
      setAuthChecked(true);
      return;
    }
    fetch('/api/admin/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Expired');
        if (active) setAuthChecked(true);
      })
      .catch(() => {
        sessionStorage.removeItem(TOKEN_KEY);
        if (active) {
          setToken('');
          setAuthChecked(true);
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  const showToast = (type, message) => {
    setStatusBanner({ type, message });
    window.setTimeout(() => {
      setStatusBanner((cur) => (cur?.message === message ? null : cur));
    }, 4500);
  };

  const triggerLoginShake = () => {
    setLoginShake(false);
    requestAnimationFrame(() => setLoginShake(true));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password.trim()) {
      setLoginError('Enter the admin password.');
      triggerLoginShake();
      return;
    }
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Incorrect password.');
        triggerLoginShake();
      } else {
        sessionStorage.setItem(TOKEN_KEY, data.token);
        setToken(data.token);
        setPassword('');
        refreshContent();
      }
    } catch {
      setLoginError('Cannot reach API server. Run npm run dev:full or node server/index.js.');
      triggerLoginShake();
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
  };

  const uploadPhotoFile = async (file, onSuccess, setLoading) => {
    if (!file) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      onSuccess(data.url);
      showToast('success', 'Photo uploaded successfully.');
    } catch (err) {
      showToast('error', err.message || 'Photo upload failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePodium = async (e) => {
    e.preventDefault();
    if (!podiumForm.title.trim() || !podiumForm.summary.trim() || !podiumForm.image.trim()) {
      showToast('error', 'Round title, summary, and photo are required.');
      return;
    }
    setSavingPodium(true);
    try {
      const isEdit = Boolean(podiumForm.id);
      const endpoint = isEdit ? `/api/admin/podiums/${podiumForm.id}` : '/api/admin/podiums';
      const res = await fetch(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(podiumForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      if (data.content) setContentFromServer(data.content);
      setPodiumForm(EMPTY_PODIUM_FORM);
      showToast('success', isEdit ? 'Achievement updated in MySQL.' : 'New achievement added to MySQL.');
    } catch (err) {
      showToast('error', err.message || 'Failed to save achievement.');
    } finally {
      setSavingPodium(false);
    }
  };

  const handleDeletePodium = async (id, title) => {
    if (!window.confirm(`Delete "${title}" from MySQL?`)) return;
    try {
      const res = await fetch(`/api/admin/podiums/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      if (data.content) setContentFromServer(data.content);
      if (podiumForm.id === id) setPodiumForm(EMPTY_PODIUM_FORM);
      showToast('success', `Deleted "${title}".`);
    } catch (err) {
      showToast('error', err.message || 'Failed to delete achievement.');
    }
  };

  const handleSaveStats = async (e) => {
    e.preventDefault();
    setSavingStats(true);
    try {
      const res = await fetch('/api/admin/stats', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stats: statDrafts }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update stats');
      if (data.content) setContentFromServer(data.content);
      showToast('success', 'Driver stats updated in MySQL.');
    } catch (err) {
      showToast('error', err.message || 'Failed to update stats.');
    } finally {
      setSavingStats(false);
    }
  };

  const handleAddGallery = async (e) => {
    e.preventDefault();
    if (!galleryForm.caption.trim() || !galleryForm.image.trim()) {
      showToast('error', 'Caption and photo are required.');
      return;
    }
    setSavingGallery(true);
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(galleryForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add photo');
      if (data.content) setContentFromServer(data.content);
      setGalleryForm(EMPTY_GALLERY_FORM);
      showToast('success', 'Gallery photo added to MySQL.');
    } catch (err) {
      showToast('error', err.message || 'Failed to add gallery photo.');
    } finally {
      setSavingGallery(false);
    }
  };

  const handleDeleteGallery = async (id, caption) => {
    if (!window.confirm(`Remove "${caption}" from Track Gallery?`)) return;
    try {
      const res = await fetch(`/api/admin/gallery/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      if (data.content) setContentFromServer(data.content);
      showToast('success', 'Photo removed from gallery.');
    } catch (err) {
      showToast('error', err.message || 'Failed to delete gallery photo.');
    }
  };

  return (
    <main id="top" className="admin-page t-page-enter" data-theme="dark">
      <div className="admin-container">
        <div className="admin-header">
          <div>
            <p className="admin-kicker">XAVIER DICKINSON / CONTENT MANAGER</p>
            <h1 className="admin-title">DRIVER ADMIN</h1>
          </div>

          <div className="admin-header__actions">
            <span
              className={`admin-db-badge ${dbHealth.dbReady ? 'is-online' : 'is-offline'}`}
              title={dbHealth.dbError || 'MySQL status'}
            >
              <span className="admin-db-dot" aria-hidden="true" />
              {!dbHealth.checked
                ? 'Checking MySQL...'
                : dbHealth.dbReady
                ? 'MySQL Connected'
                : `MySQL Offline (${dbHealth.dbError || 'Check .env'})`}
            </span>

            <SkewButton
              variant="light"
              onClick={() => onNavigate('/')}
              className="t-press t-focus-ring"
            >
              VIEW LIVE SITE
            </SkewButton>

            {token && (
              <button
                type="button"
                className="admin-logout-btn t-press t-focus-ring"
                onClick={handleLogout}
              >
                LOG OUT
              </button>
            )}
          </div>
        </div>

        {statusBanner && (
          <div
            className={`admin-banner t-toast ${statusBanner.type === 'error' ? 'is-error' : 'is-success'}`}
            data-state="open"
            role="status"
          >
            {statusBanner.message}
          </div>
        )}

        {!authChecked ? (
          <p className="admin-muted">Verifying session...</p>
        ) : !token ? (
          <section className="admin-card admin-login-card" aria-label="Admin Login">
            <h2 className="admin-card__title">ADMIN SIGN IN</h2>
            <p className="admin-muted">
              Enter your admin password (configured in <code>.env</code> as <code>ADMIN_PASSWORD</code>) to manage podiums, stats, and track photos.
            </p>
            <form onSubmit={handleLogin} className="admin-form" noValidate>
              <div className="form-field">
                <label className="form-label" htmlFor="admin-password">
                  PASSWORD
                </label>
                <input
                  id="admin-password"
                  type="password"
                  className={`form-input t-input ${loginError ? 'is-error' : ''} ${loginShake ? 'is-shaking' : ''}`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setLoginError('');
                    setLoginShake(false);
                  }}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                />
                {loginError && <p className="form-error">{loginError}</p>}
              </div>
              <SkewButton type="submit" variant="primary" disabled={loginLoading}>
                {loginLoading ? 'SIGNING IN...' : 'SIGN IN TO ADMIN'}
              </SkewButton>
            </form>
          </section>
        ) : (
          <>
            <div className="admin-tabs" role="tablist" aria-label="Admin sections">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'podiums'}
                className={`admin-tab t-press t-focus-ring ${activeTab === 'podiums' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('podiums')}
              >
                PODIUMS & ACHIEVEMENTS ({podiums.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'stats'}
                className={`admin-tab t-press t-focus-ring ${activeTab === 'stats' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('stats')}
              >
                DRIVER STATS
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'gallery'}
                className={`admin-tab t-press t-focus-ring ${activeTab === 'gallery' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('gallery')}
              >
                TRACK GALLERY ({galleryPhotos.length})
              </button>
            </div>

            {activeTab === 'podiums' && (
              <div className="admin-split">
                <section className="admin-card">
                  <div className="admin-card__head">
                    <h2 className="admin-card__title">
                      {podiumForm.id ? `EDIT: ${podiumForm.title}` : 'ADD NEW ACHIEVEMENT'}
                    </h2>
                    {podiumForm.id && (
                      <button
                        type="button"
                        className="admin-text-btn"
                        onClick={() => setPodiumForm(EMPTY_PODIUM_FORM)}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSavePodium} className="admin-form">
                    <div className="admin-form-row">
                      <div className="form-field">
                        <label className="form-label" htmlFor="p-title">
                          ROUND / TITLE *
                        </label>
                        <input
                          id="p-title"
                          className="form-input"
                          value={podiumForm.title}
                          onChange={(e) => setPodiumForm({ ...podiumForm, title: e.target.value })}
                          placeholder="e.g. ROUND 21"
                          required
                        />
                      </div>
                      <div className="form-field">
                        <label className="form-label" htmlFor="p-location">
                          CIRCUIT / VENUE
                        </label>
                        <input
                          id="p-location"
                          className="form-input"
                          value={podiumForm.location}
                          onChange={(e) => setPodiumForm({ ...podiumForm, location: e.target.value })}
                          placeholder="Barcode Gokart"
                        />
                      </div>
                    </div>

                    <div className="admin-form-row">
                      <div className="form-field">
                        <label className="form-label" htmlFor="p-quali">
                          QUALIFYING
                        </label>
                        <input
                          id="p-quali"
                          className="form-input"
                          value={podiumForm.qualifying}
                          onChange={(e) => setPodiumForm({ ...podiumForm, qualifying: e.target.value })}
                          placeholder="e.g. P2"
                        />
                      </div>
                      <div className="form-field">
                        <label className="form-label" htmlFor="p-finish">
                          RACE FINISH
                        </label>
                        <input
                          id="p-finish"
                          className="form-input"
                          value={podiumForm.raceFinish}
                          onChange={(e) => setPodiumForm({ ...podiumForm, raceFinish: e.target.value })}
                          placeholder="e.g. P1 (Win)"
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="p-badge">
                        SERIES / CHAMPIONSHIP
                      </label>
                      <input
                        id="p-badge"
                        className="form-input"
                        value={podiumForm.badge}
                        onChange={(e) => setPodiumForm({ ...podiumForm, badge: e.target.value })}
                        placeholder="Barcode Gokart SWS Group B Senior Final"
                      />
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="p-summary">
                        RACE SUMMARY *
                      </label>
                      <textarea
                        id="p-summary"
                        rows={3}
                        className="form-textarea"
                        value={podiumForm.summary}
                        onChange={(e) => setPodiumForm({ ...podiumForm, summary: e.target.value })}
                        placeholder="Short factual summary of qualifying and race progression."
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="p-photo-file">
                        UPLOAD PHOTO (JPG, PNG, WEBP, AVIF) *
                      </label>
                      <input
                        id="p-photo-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="admin-file-input"
                        onChange={(e) =>
                          uploadPhotoFile(
                            e.target.files?.[0],
                            (url) => setPodiumForm((prev) => ({ ...prev, image: url })),
                            setUploadingPodiumImg
                          )
                        }
                      />
                      {uploadingPodiumImg && <p className="admin-muted">Uploading photo...</p>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="p-image-url">
                        OR PHOTO PATH / URL *
                      </label>
                      <input
                        id="p-image-url"
                        className="form-input"
                        value={podiumForm.image}
                        onChange={(e) => setPodiumForm({ ...podiumForm, image: e.target.value })}
                        placeholder="/images/xav-06.jpg or /uploads/..."
                        required
                      />
                    </div>

                    {podiumForm.image && (
                      <div className="admin-preview-box">
                        <img src={podiumForm.image} alt="Selected preview" />
                      </div>
                    )}

                    <div className="form-field">
                      <label className="form-label" htmlFor="p-alt">
                        IMAGE ALT TEXT (FOR SEO & ACCESSIBILITY)
                      </label>
                      <input
                        id="p-alt"
                        className="form-input"
                        value={podiumForm.alt}
                        onChange={(e) => setPodiumForm({ ...podiumForm, alt: e.target.value })}
                        placeholder="Describe what is happening in the photo"
                      />
                    </div>

                    <SkewButton type="submit" variant="primary" disabled={savingPodium || !dbHealth.dbReady}>
                      {savingPodium
                        ? 'SAVING...'
                        : podiumForm.id
                        ? 'UPDATE ACHIEVEMENT'
                        : 'ADD ACHIEVEMENT'}
                    </SkewButton>
                  </form>
                </section>

                <section className="admin-card">
                  <h2 className="admin-card__title">SAVED PODIUMS & ACHIEVEMENTS</h2>
                  <div className="admin-list">
                    {podiums.map((item) => (
                      <article key={item.id || item.title} className="admin-item">
                        <img src={item.image} alt={item.alt} className="admin-item__thumb" />
                        <div className="admin-item__body">
                          <span className="admin-item__meta">{item.badge}</span>
                          <h3 className="admin-item__title">{item.title}</h3>
                          <p className="admin-item__result">{item.result}</p>
                          <p className="admin-item__summary">{item.summary}</p>
                          <div className="admin-item__actions">
                            <button
                              type="button"
                              className="admin-mini-btn t-press"
                              onClick={() =>
                                setPodiumForm({
                                  id: typeof item.id === 'number' ? item.id : null,
                                  title: item.title || '',
                                  badge: item.badge || '',
                                  qualifying: item.qualifying || '',
                                  raceFinish: item.raceFinish || '',
                                  location: item.location || 'Barcode Gokart',
                                  summary: item.summary || '',
                                  image: item.image || '',
                                  alt: item.alt || '',
                                })
                              }
                            >
                              Edit
                            </button>
                            {typeof item.id === 'number' && (
                              <button
                                type="button"
                                className="admin-mini-btn is-danger t-press"
                                onClick={() => handleDeletePodium(item.id, item.title)}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'stats' && (
              <section className="admin-card">
                <h2 className="admin-card__title">DRIVER TELEMETRY STATS</h2>
                <p className="admin-muted">
                  These numbers appear in Chapter 01 (The Driver) with the scroll count-up animation.
                </p>
                <form onSubmit={handleSaveStats} className="admin-form">
                  <div className="admin-stats-grid">
                    {statDrafts.map((stat, idx) => (
                      <div key={stat.id || stat.label} className="admin-stat-box">
                        <div className="form-field">
                          <label className="form-label">LABEL</label>
                          <input
                            className="form-input"
                            value={stat.label}
                            onChange={(e) => {
                              const next = [...statDrafts];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setStatDrafts(next);
                            }}
                          />
                        </div>
                        <div className="admin-form-row">
                          <div className="form-field">
                            <label className="form-label">PREFIX</label>
                            <input
                              className="form-input"
                              value={stat.prefix}
                              onChange={(e) => {
                                const next = [...statDrafts];
                                next[idx] = { ...next[idx], prefix: e.target.value };
                                setStatDrafts(next);
                              }}
                              placeholder="e.g. P"
                            />
                          </div>
                          <div className="form-field">
                            <label className="form-label">VALUE</label>
                            <input
                              type="number"
                              className="form-input"
                              value={stat.value}
                              onChange={(e) => {
                                const next = [...statDrafts];
                                next[idx] = { ...next[idx], value: Number(e.target.value) };
                                setStatDrafts(next);
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <SkewButton type="submit" variant="primary" disabled={savingStats || !dbHealth.dbReady}>
                    {savingStats ? 'SAVING STATS...' : 'SAVE DRIVER STATS'}
                  </SkewButton>
                </form>
              </section>
            )}

            {activeTab === 'gallery' && (
              <div className="admin-split">
                <section className="admin-card">
                  <h2 className="admin-card__title">ADD TRACK GALLERY PHOTO</h2>
                  <form onSubmit={handleAddGallery} className="admin-form">
                    <div className="form-field">
                      <label className="form-label" htmlFor="g-caption">
                        CAPTION *
                      </label>
                      <input
                        id="g-caption"
                        className="form-input"
                        value={galleryForm.caption}
                        onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                        placeholder="e.g. Round 21 - Barcode Gokart (Q P2 / R P1)"
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="g-file">
                        UPLOAD PHOTO *
                      </label>
                      <input
                        id="g-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="admin-file-input"
                        onChange={(e) =>
                          uploadPhotoFile(
                            e.target.files?.[0],
                            (url) => setGalleryForm((prev) => ({ ...prev, image: url })),
                            setUploadingGalleryImg
                          )
                        }
                      />
                      {uploadingGalleryImg && <p className="admin-muted">Uploading photo...</p>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="g-url">
                        OR PHOTO PATH / URL *
                      </label>
                      <input
                        id="g-url"
                        className="form-input"
                        value={galleryForm.image}
                        onChange={(e) => setGalleryForm({ ...galleryForm, image: e.target.value })}
                        placeholder="/uploads/... or /images/xav-08.jpg"
                        required
                      />
                    </div>

                    {galleryForm.image && (
                      <div className="admin-preview-box">
                        <img src={galleryForm.image} alt="Gallery upload preview" />
                      </div>
                    )}

                    <div className="form-field">
                      <label className="form-label" htmlFor="g-alt">
                        ALT TEXT
                      </label>
                      <input
                        id="g-alt"
                        className="form-input"
                        value={galleryForm.alt}
                        onChange={(e) => setGalleryForm({ ...galleryForm, alt: e.target.value })}
                        placeholder="Describe the photo"
                      />
                    </div>

                    <SkewButton type="submit" variant="primary" disabled={savingGallery || !dbHealth.dbReady}>
                      {savingGallery ? 'SAVING...' : 'ADD TO TRACK GALLERY'}
                    </SkewButton>
                  </form>
                </section>

                <section className="admin-card">
                  <h2 className="admin-card__title">CURRENT TRACK GALLERY</h2>
                  <div className="admin-gallery-grid">
                    {galleryPhotos.map((shot) => (
                      <article key={shot.id || shot.caption} className="admin-gallery-item">
                        <img src={shot.image} alt={shot.alt} />
                        <div className="admin-gallery-item__info">
                          <p>{shot.caption}</p>
                          {typeof shot.id === 'number' && (
                            <button
                              type="button"
                              className="admin-mini-btn is-danger t-press"
                              onClick={() => handleDeleteGallery(shot.id, shot.caption)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
