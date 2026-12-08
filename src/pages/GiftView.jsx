import { useEffect, useMemo, useRef, useState } from 'react';
import { QuickSoundButton } from '../components/ui/QuickSoundButton.jsx';
import { FLOWER_SPECIES } from '../constants/gameConfig.js';
import { BouquetPreview } from '../features/bouquet/BouquetPreview.jsx';
import { decodeGiftFromEncoded } from '../features/gifts/giftCodec.js';
import { audioManager } from '../utils/audioManager.js';
import { isEmbeddedInAppBrowser } from '../utils/graphicsCapabilities.js';

/**
 * Standalone, zero-WebGL recipient experience for `#/gift/...` links.
 * 5 stages:
 * 1. Sealed envelope presentation (no spoilers)
 * 2. Smooth opening animation + iOS-safe audio unlock & chime
 * 3. Exact composed bouquet reveal (portrait & landscape responsive via ResizeObserver)
 * 4. Artisanal stationery dedication card
 * 5. Continuation actions (replay, share, enter greenhouse / create own bouquet)
 */
export function GiftView({ encodedToken, onEnterPetalValley }) {
  // 'sealed' | 'bouquet' | 'dedication'
  const [stage, setStage] = useState('sealed');
  const [copied, setCopied] = useState(false);
  const [bouquetSize, setBouquetSize] = useState(290);
  const stageBoxRef = useRef(null);

  const inAppBrowser = useMemo(() => isEmbeddedInAppBrowser(), []);
  const decoded = useMemo(
    () => decodeGiftFromEncoded(encodedToken),
    [encodedToken]
  );

  // Measure actual bouquet container for crisp portrait & landscape sizing
  useEffect(() => {
    if (stage === 'sealed') return undefined;
    const el = stageBoxRef.current;
    if (!el) return undefined;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const fit = Math.floor(Math.min(rect.width - 8, rect.height - 8));
      setBouquetSize(Math.max(185, Math.min(400, fit)));
    };

    measure();
    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    }
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, [stage]);

  if (!decoded.ok) {
    return (
      <div className="pv-gift-experience">
        <div className="pv-panel pv-gift-stage-card">
          <span className="pv-badge">✿ Petal Valley</span>
          <h1 className="pv-title" style={{ fontSize: '1.85rem' }}>
            No pudimos abrir este regalo
          </h1>
          <p className="pv-subtitle">{decoded.error}</p>
          <button type="button" className="pv-btn" onClick={onEnterPetalValley}>
            🌿 Entrar al invernadero
          </button>
        </div>
      </div>
    );
  }

  const { gift } = decoded;

  const handleOpenGift = () => {
    // Explicit user gesture: unlocks iOS WebKit audio & plays gift chime + cozy music
    audioManager.unlock();
    audioManager.playSfx('giftOpen');
    setStage('bouquet');
  };

  const handleShareCurrentLink = async () => {
    const shareUrl = window.location.href;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Un ramo de Petal Valley para ${gift.recipient}`,
          text: `${gift.sender} preparó un ramo floral en Petal Valley 💐`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled share sheet; do not show an error
        return;
      }
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      }
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <div className="pv-gift-experience">
      {/* Subtle floating petals ambient layer */}
      <div className="pv-gift-ambient-petals" aria-hidden="true">
        <span>🌸</span>
        <span>✨</span>
        <span>🌼</span>
        <span>🌷</span>
        <span>✨</span>
      </div>

      {/* Top subtle bar */}
      <header className="pv-gift-topbar">
        <span className="pv-gift-brand">✿ Petal Valley</span>
        {stage !== 'sealed' && <QuickSoundButton compact />}
      </header>

      {inAppBrowser && (
        <div className="pv-inapp-tip">
          ¿Abriste este regalo desde WhatsApp o Instagram? Si algún efecto no suena, puedes abrir el enlace en Safari o Chrome.
        </div>
      )}

      {/* STAGE 1: SEALED SURPRISE ENVELOPE (NO SPOILERS) */}
      {stage === 'sealed' && (
        <div className="pv-panel pv-gift-stage-card pv-gift-sealed-card">
          <span className="pv-badge">Regalo floral</span>

          {/* Illustrated wax-sealed botanical envelope */}
          <div className="pv-sealed-envelope-art" aria-hidden="true">
            <svg width="160" height="118" viewBox="0 0 160 118">
              <rect
                x="10"
                y="16"
                width="140"
                height="92"
                rx="10"
                fill="#f5e7cc"
                stroke="#5c3b23"
                strokeWidth="3.5"
              />
              <path
                d="M12 20 L80 68 L148 20"
                fill="#ecd8b4"
                stroke="#5c3b23"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <path
                d="M12 104 L62 62 M148 104 L98 62"
                stroke="#c7ad84"
                strokeWidth="2.5"
              />
              {/* Botanical sprig tucked into seal */}
              <path
                d="M80 68 Q94 46 106 36"
                stroke="#56874a"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <ellipse cx="98" cy="44" rx="6" ry="3.5" transform="rotate(-30 98 44)" fill="#6da65d" />
              <ellipse cx="106" cy="36" rx="5" ry="3.5" fill="#d94b5a" />
              {/* Warm wax seal */}
              <circle cx="80" cy="66" r="16" fill="#c85a46" stroke="#5c3b23" strokeWidth="2.8" />
              <circle cx="80" cy="66" r="11" fill="none" stroke="#f5b8a8" strokeWidth="1.5" />
              <text x="80" y="71" textAnchor="middle" fontSize="14" fill="#fff7e8">
                ✿
              </text>
            </svg>
          </div>

          <h1 className="pv-gift-headline">
            ¡Alguien preparó un regalo para ti, {gift.recipient}!
          </h1>
          <p className="pv-gift-subline">
            <strong>{gift.sender}</strong> cultivó y armó un ramo especial en Petal Valley.
          </p>

          <button type="button" className="pv-btn pv-btn-gift-open" onClick={handleOpenGift}>
            Abrir mi regalo ✨
          </button>
        </div>
      )}

      {/* STAGES 2, 3, 4 & 5: BOUQUET REVEAL + DEDICATION + CONTINUATION */}
      {stage !== 'sealed' && (
        <div
          className={`pv-gift-reveal-layout ${
            stage === 'dedication' ? 'has-dedication' : 'bouquet-only'
          }`}
        >
          {/* Prominent Bouquet Stage */}
          <section className="pv-gift-bouquet-pane">
            <div ref={stageBoxRef} className="pv-gift-stage-box">
              <div className="pv-gift-bouquet-pop">
                <BouquetPreview
                  items={gift.items}
                  flowers={gift.flowers}
                  wrapping={gift.wrapping}
                  ribbon={gift.ribbon}
                  showWrap
                  size={bouquetSize}
                />
              </div>
            </div>

            <div className="pv-gift-flower-tags">
              {gift.flowers.map((f) => (
                <span key={f.type} className="pv-flower-chip">
                  {f.quantity}× {FLOWER_SPECIES[f.type]?.shortName || f.type}
                </span>
              ))}
            </div>

            {stage === 'bouquet' && (
              <div className="pv-gift-stage-cta">
                <button
                  type="button"
                  className="pv-btn"
                  onClick={() => {
                    audioManager.playSfx('paper');
                    setStage('dedication');
                  }}
                >
                  💌 Leer dedicatoria
                </button>
              </div>
            )}
          </section>

          {/* Stage 4 & 5: Artisanal Dedication Card & Continuation */}
          {stage === 'dedication' && (
            <aside className="pv-gift-dedication-pane">
              <div className="pv-panel pv-gift-note-card">
                <div className="pv-stationery-flourish">❦ Para {gift.recipient} ❦</div>
                <blockquote className="pv-gift-message">
                  “{gift.message}”
                </blockquote>
                <div className="pv-gift-sender">
                  Con cariño, <strong>{gift.sender}</strong>
                </div>
              </div>

              <div className="pv-gift-continue-actions">
                <button
                  type="button"
                  className="pv-btn"
                  onClick={onEnterPetalValley}
                >
                  💐 Crear mi propio ramo
                </button>
                <div className="pv-gift-secondary-row">
                  <button
                    type="button"
                    className="pv-btn pv-btn-secondary pv-btn-sm"
                    onClick={() => setStage('sealed')}
                  >
                    ↻ Volver a ver
                  </button>
                  <button
                    type="button"
                    className="pv-btn pv-btn-secondary pv-btn-sm"
                    onClick={handleShareCurrentLink}
                  >
                    {copied ? '¡Copiado!' : '📤 Compartir'}
                  </button>
                  <button
                    type="button"
                    className="pv-btn pv-btn-secondary pv-btn-sm"
                    onClick={onEnterPetalValley}
                  >
                    🌿 Invernadero
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
