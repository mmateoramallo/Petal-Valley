/**
 * Crisp pixel-art SVG representation of each flower species.
 * Used across Inventory, Bouquet Preview, 2D Greenhouse, and Recipient Gift View.
 */
export function PixelFlowerIcon({ species = 'rose', size = 40, stage = 'mature' }) {
  const scaleFactor =
    stage === 'sprout' ? 0.55 : stage === 'growing' ? 0.72 : stage === 'bud' ? 0.86 : 1;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{
        transform: `scale(${scaleFactor})`,
        transformOrigin: 'bottom center',
        transition: 'transform 0.25s ease',
      }}
    >
      {/* Stem & leaves */}
      <rect x="11" y="11" width="2" height="12" fill="#3a6b2c" />
      <rect x="7" y="16" width="4" height="2" fill="#579642" />
      <rect x="13" y="14" width="4" height="2" fill="#579642" />

      {stage === 'sprout' && (
        <>
          <rect x="9" y="10" width="2" height="2" fill="#75b557" />
          <rect x="13" y="10" width="2" height="2" fill="#75b557" />
        </>
      )}

      {stage !== 'sprout' && species === 'rose' && (
        <>
          <rect x="7" y="4" width="10" height="8" fill="#9e2835" />
          <rect x="8" y="3" width="8" height="8" fill="#cf3c4c" />
          <rect x="9" y="4" width="6" height="5" fill="#e85d6b" />
          <rect x="10" y="5" width="4" height="2" fill="#f79ca5" />
        </>
      )}

      {stage !== 'sprout' && species === 'tulip' && (
        <>
          <rect x="7" y="4" width="10" height="8" fill="#d67e22" />
          <rect x="7" y="3" width="3" height="3" fill="#f2a638" />
          <rect x="14" y="3" width="3" height="3" fill="#f2a638" />
          <rect x="8" y="5" width="8" height="7" fill="#f2a638" />
          <rect x="10" y="5" width="4" height="5" fill="#ffd269" />
        </>
      )}

      {stage !== 'sprout' && species === 'daisy' && (
        <>
          <rect x="9" y="2" width="6" height="3" fill="#fff9ed" />
          <rect x="9" y="10" width="6" height="3" fill="#fff9ed" />
          <rect x="6" y="5" width="3" height="5" fill="#fff9ed" />
          <rect x="15" y="5" width="3" height="5" fill="#fff9ed" />
          <rect x="9" y="5" width="6" height="5" fill="#e6a825" />
          <rect x="10" y="6" width="4" height="3" fill="#ffd24c" />
        </>
      )}

      {stage !== 'sprout' && species === 'sunflower' && (
        <>
          <rect x="5" y="3" width="14" height="9" fill="#e3961b" />
          <rect x="7" y="1" width="10" height="13" fill="#f5b82e" />
          <rect x="4" y="5" width="16" height="5" fill="#ffd454" />
          <rect x="8" y="4" width="8" height="7" fill="#4a2c16" />
          <rect x="9" y="5" width="6" height="5" fill="#613b20" />
        </>
      )}

      {stage !== 'sprout' && species === 'lavender' && (
        <>
          <rect x="11" y="2" width="2" height="10" fill="#8c62c4" />
          <rect x="9" y="3" width="2" height="2" fill="#b490e6" />
          <rect x="13" y="4" width="2" height="2" fill="#b490e6" />
          <rect x="9" y="6" width="2" height="2" fill="#6f48a3" />
          <rect x="13" y="7" width="2" height="2" fill="#8c62c4" />
          <rect x="9" y="9" width="2" height="2" fill="#b490e6" />
          <rect x="11" y="1" width="2" height="2" fill="#d1b8f5" />
        </>
      )}

      {stage !== 'sprout' && species === 'red_spider_lily' && (
        <>
          {/* Curved radial crimson petals */}
          <rect x="6" y="6" width="12" height="3" fill="#b81d2c" />
          <rect x="7" y="4" width="10" height="4" fill="#d62839" />
          <rect x="4" y="8" width="4" height="2" fill="#f04a5a" />
          <rect x="16" y="8" width="4" height="2" fill="#f04a5a" />
          {/* Long delicate radial stamens */}
          <rect x="3" y="2" width="2" height="2" fill="#ff758f" />
          <rect x="8" y="1" width="1" height="4" fill="#ff758f" />
          <rect x="12" y="1" width="1" height="4" fill="#ff758f" />
          <rect x="15" y="1" width="1" height="4" fill="#ff758f" />
          <rect x="19" y="2" width="2" height="2" fill="#ff758f" />
          <rect x="11" y="5" width="2" height="2" fill="#ffe066" />
        </>
      )}

      {stage !== 'sprout' && species === 'chrysanthemum' && (
        <>
          <rect x="5" y="4" width="14" height="8" fill="#c7523e" />
          <rect x="6" y="3" width="12" height="9" fill="#e87a64" />
          <rect x="8" y="4" width="8" height="6" fill="#f7a58f" />
          <rect x="10" y="5" width="4" height="3" fill="#ffd8c2" />
        </>
      )}

      {stage !== 'sprout' && species === 'white_lily' && (
        <>
          <rect x="10" y="1" width="4" height="11" fill="#f2ece0" />
          <rect x="4" y="5" width="16" height="4" fill="#f2ece0" />
          <rect x="7" y="3" width="10" height="7" fill="#ffffff" />
          <rect x="10" y="6" width="4" height="3" fill="#dce8b5" />
          <rect x="11" y="4" width="2" height="2" fill="#f2c14e" />
        </>
      )}

      {stage !== 'sprout' && species === 'peony' && (
        <>
          <rect x="5" y="4" width="14" height="9" fill="#cf6f8a" />
          <rect x="6" y="3" width="12" height="9" fill="#e88ba5" />
          <rect x="7" y="4" width="10" height="7" fill="#f5b3c4" />
          <rect x="9" y="5" width="6" height="4" fill="#ffd9e4" />
          <rect x="11" y="6" width="2" height="2" fill="#fff0c2" />
        </>
      )}

      {stage !== 'sprout' && species === 'hydrangea' && (
        <>
          <rect x="5" y="4" width="14" height="9" fill="#5d84c4" />
          <rect x="6" y="3" width="12" height="9" fill="#7da8e3" />
          <rect x="6" y="5" width="3" height="3" fill="#a9cdf7" />
          <rect x="11" y="3" width="3" height="3" fill="#b5a8eb" />
          <rect x="15" y="6" width="3" height="3" fill="#a9cdf7" />
          <rect x="9" y="8" width="3" height="3" fill="#c7bbf5" />
          <rect x="13" y="8" width="3" height="3" fill="#9bc2f5" />
          <rect x="11" y="6" width="2" height="2" fill="#edf4ff" />
        </>
      )}

      {stage !== 'sprout' && species === 'cosmos' && (
        <>
          <rect x="9" y="2" width="6" height="4" fill="#f08ca8" />
          <rect x="9" y="10" width="6" height="4" fill="#f08ca8" />
          <rect x="5" y="5" width="4" height="6" fill="#f5a6bc" />
          <rect x="15" y="5" width="4" height="6" fill="#f5a6bc" />
          <rect x="10" y="6" width="4" height="4" fill="#ffe066" />
        </>
      )}

      {stage !== 'sprout' && species === 'gypsophila' && (
        <>
          <rect x="7" y="5" width="2" height="2" fill="#ffffff" />
          <rect x="11" y="3" width="2" height="2" fill="#ffffff" />
          <rect x="15" y="5" width="2" height="2" fill="#ffffff" />
          <rect x="9" y="8" width="2" height="2" fill="#f2ecd8" />
          <rect x="14" y="8" width="2" height="2" fill="#ffffff" />
          <rect x="11" y="11" width="2" height="2" fill="#ffffff" />
        </>
      )}

      {stage !== 'sprout' && species === 'iris' && (
        <>
          <rect x="9" y="2" width="6" height="6" fill="#8b68d4" />
          <rect x="6" y="7" width="5" height="6" fill="#5c3ba3" />
          <rect x="13" y="7" width="5" height="6" fill="#5c3ba3" />
          <rect x="8" y="8" width="2" height="2" fill="#f2c64b" />
          <rect x="14" y="8" width="2" height="2" fill="#f2c64b" />
        </>
      )}

      {stage !== 'sprout' && species === 'dahlia' && (
        <>
          <rect x="6" y="4" width="12" height="9" fill="#eb6c54" />
          <rect x="7" y="3" width="10" height="10" fill="#f5927d" />
          <rect x="9" y="5" width="6" height="6" fill="#ffbfa8" />
          <rect x="11" y="7" width="2" height="2" fill="#ffe49e" />
        </>
      )}

      {stage !== 'sprout' && species === 'orchid' && (
        <>
          <rect x="6" y="5" width="12" height="5" fill="#b06bd4" />
          <rect x="9" y="2" width="6" height="5" fill="#c98be8" />
          <rect x="8" y="8" width="8" height="5" fill="#8d4ab3" />
          <rect x="10" y="7" width="4" height="3" fill="#f7d4e8" />
          <rect x="11" y="8" width="2" height="2" fill="#ffe082" />
        </>
      )}

      {stage !== 'sprout' && species === 'forget_me_not' && (
        <>
          <rect x="6" y="4" width="4" height="4" fill="#6ea8e8" />
          <rect x="7" y="5" width="2" height="2" fill="#ffe27a" />
          <rect x="13" y="4" width="4" height="4" fill="#6ea8e8" />
          <rect x="14" y="5" width="2" height="2" fill="#ffe27a" />
          <rect x="10" y="9" width="4" height="4" fill="#8bc0f7" />
          <rect x="11" y="10" width="2" height="2" fill="#ffe27a" />
        </>
      )}

      {stage !== 'sprout' && species === 'midnight_rose' && (
        <>
          <rect x="7" y="4" width="10" height="9" fill="#2b132b" />
          <rect x="8" y="3" width="8" height="8" fill="#4a2348" />
          <rect x="9" y="5" width="6" height="5" fill="#6e2b52" />
          <rect x="10" y="6" width="4" height="3" fill="#a63a5b" />
        </>
      )}

      {stage !== 'sprout' && species === 'cherry_blossom' && (
        <>
          <rect x="11" y="9" width="2" height="10" fill="#6b442b" />
          <rect x="5" y="4" width="6" height="5" fill="#f7bfd0" />
          <rect x="13" y="3" width="6" height="5" fill="#f7bfd0" />
          <rect x="9" y="6" width="6" height="5" fill="#ffd9e6" />
          <rect x="7" y="5" width="2" height="2" fill="#fff5f8" />
          <rect x="15" y="4" width="2" height="2" fill="#fff5f8" />
        </>
      )}
    </svg>
  );
}
