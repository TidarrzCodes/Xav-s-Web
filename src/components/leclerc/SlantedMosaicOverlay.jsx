import React from 'react';

// Deterministic staggered reveal order mimicking charlesleclerc.com's slanted mosaic blocks
const TILE_ORDER = [
  18, 22, 14, 9, 5, 2, 0, 1,
  23, 19, 13, 8, 4, 3, 6, 7,
  26, 21, 15, 10, 11, 12, 16, 17,
  30, 27, 24, 20, 25, 28, 29, 31,
  38, 35, 33, 32, 34, 36, 37, 39,
];

export const SlantedMosaicOverlay = React.forwardRef(function SlantedMosaicOverlay(
  { variant = 'light', className = '' },
  ref
) {
  return (
    <div
      ref={ref}
      className={`mosaic-overlay mosaic-overlay--${variant} ${className}`.trim()}
      aria-hidden="true"
    >
      <div className="mosaic-grid">
        {TILE_ORDER.map((order, idx) => (
          <div
            key={idx}
            className="mosaic-tile"
            data-order={order}
          />
        ))}
      </div>
    </div>
  );
});

// Helper to get tiles sorted in deterministic staggered wave order
export function getOrderedMosaicTiles(containerEl, reverse = false) {
  if (!containerEl) return [];
  const tiles = Array.from(containerEl.querySelectorAll('.mosaic-tile'));
  tiles.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
  return reverse ? tiles.reverse() : tiles;
}
