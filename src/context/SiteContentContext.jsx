import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DRIVER, PODIUM_SHOWCASE } from '../data/siteData.js';
import { ScrollTrigger } from '../lib/gsapSetup.js';

export const DEFAULT_GALLERY_SHOTS = [
  {
    id: 'r15',
    caption: 'Round 15 - Barcode Gokart (Q P2 / R P2)',
    image: '/images/xav-06.jpg',
    alt: 'Xavier Dickinson carving through the corner during Barcode Gokart SWS competition',
  },
  {
    id: 'r17',
    caption: 'Round 17 - Barcode Gokart (Q P4 / R P3)',
    image: '/images/xav-17.jpg',
    alt: 'Xavier Dickinson leading rival karts down the straight at ESWS Senior Round 17',
  },
  {
    id: 'r20',
    caption: 'Round 20 - Barcode Gokart (Q P6 / R P3)',
    image: '/images/xav-16.jpg',
    alt: 'High-speed panning shot of Xavier Dickinson exiting the bend during Barcode ESWS Round 19 and 20',
  },
  {
    id: 'r13',
    caption: 'ESWS Senior R13 - Night Circuit Traffic',
    image: '/images/xav-08.jpg',
    alt: 'Spectators gathered behind the barriers as Xavier Dickinson races during ESWS Senior Round 13',
  },
  {
    id: 'paddock',
    caption: 'Paddock & Fellow Drivers - Barcode Gokart',
    image: '/images/xav-12.jpg',
    alt: 'Xavier Dickinson smiling arm in arm with two fellow karters after the race',
  },
];

const INITIAL_CONTENT = {
  podiums: PODIUM_SHOWCASE,
  stats: DRIVER.stats,
  galleryPhotos: DEFAULT_GALLERY_SHOTS,
  source: 'static',
};

const SiteContentContext = createContext({
  ...INITIAL_CONTENT,
  refreshContent: async () => {},
  setContentFromServer: () => {},
});

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(INITIAL_CONTENT);

  const applyServerContent = useCallback((data) => {
    if (!data || typeof data !== 'object') return;
    setContent((prev) => ({
      podiums: Array.isArray(data.podiums) && data.podiums.length ? data.podiums : prev.podiums,
      stats: Array.isArray(data.stats) && data.stats.length ? data.stats : prev.stats,
      galleryPhotos:
        Array.isArray(data.galleryPhotos) && data.galleryPhotos.length
          ? data.galleryPhotos
          : prev.galleryPhotos,
      source: 'mysql',
    }));
    requestAnimationFrame(() => {
      try {
        ScrollTrigger.refresh();
      } catch {
        // Ignore if ScrollTrigger is not registered yet
      }
    });
  }, []);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      applyServerContent(data);
    } catch {
      // Fallback silently to static data when backend is offline
    }
  }, [applyServerContent]);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  return (
    <SiteContentContext.Provider
      value={{
        ...content,
        refreshContent,
        setContentFromServer: applyServerContent,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
