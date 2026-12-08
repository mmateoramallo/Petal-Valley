import { useMemo, useState } from 'react';
import { FLOWER_SPECIES } from '../constants/gameConfig.js';
import { BouquetPreview } from '../features/bouquet/BouquetPreview.jsx';
import { decodeGiftFromEncoded } from '../features/gifts/giftCodec.js';
import { audioManager } from '../utils/audioManager.js';
import { isEmbeddedInAppBrowser } from '../utils/graphicsCapabilities.js';

export function GiftView({ encodedToken, onEnterPetalValley }) {
  const [isOpened, setIsOpened] = useState(false);
  const inAppBrowser = useMemo(() => isEmbeddedInAppBrowser(), []);

  const decoded = useMemo(
    () => decodeGiftFromEncoded(encodedToken),
    [encodedToken]
  );

  if (!decoded.ok) {
    return (
      <div className="pv-gift-page">
        <div className="pv-panel pv-gift-card">
          <span className="pv-badge">Petal Valley</span>
          <h1 className="pv-title" style={{ fontSize: '1.9rem' }}>
            Enlace no válido
          </h1>
          <p className="pv-subtitle">{decoded.error}</p>
          <button type="button" className="pv-btn" onClick={onEnterPetalValley}>
            Entrar a Petal Valley
          </button>
        </div>
      </div>
    );
  }

  const { gift } = decoded;

  return (
    <div className="pv-gift-page">
      {inAppBrowser && (
        <div className="pv-inapp-tip">
          ¿Ves esto desde WhatsApp o Instagram? Si prefieres, abre el enlace en tu navegador principal (Chrome o Safari).
        </div>
      )}

      {!isOpened ? (
        <div className="pv-panel pv-gift-card pv-gift-envelope">
          <span className="pv-badge">Regalo floral</span>
          <div className="pv-envelope-art" aria-hidden="true">
            💌💐
          </div>
          <h1 className="pv-title" style={{ fontSize: '2rem' }}>
            ¡Tienes una sorpresa, {gift.recipient}!
          </h1>
          <p className="pv-subtitle">
            <strong>{gift.sender}</strong> preparó un ramo especial para ti en Petal Valley.
          </p>
          <button
            type="button"
            className="pv-btn"
            onClick={() => {
              audioManager.unlock();
              audioManager.playSfx('giftOpen');
              setIsOpened(true);
            }}
          >
            Abrir regalo
          </button>
        </div>
      ) : (
        <div className="pv-panel pv-gift-card pv-gift-opened">
          <div className="pv-floating-petals" aria-hidden="true">
            <span>🌸</span>
            <span>🌼</span>
            <span>🌷</span>
            <span>✨</span>
          </div>

          <span className="pv-badge">Para {gift.recipient}</span>

          <div className="pv-gift-bouquet-wrap">
            <BouquetPreview
              items={gift.items}
              flowers={gift.flowers}
              wrapping={gift.wrapping}
              ribbon={gift.ribbon}
              showWrap
              size={295}
            />
          </div>

          <div className="pv-gift-flower-tags">
            {gift.flowers.map((f) => (
              <span key={f.type} className="pv-flower-chip">
                {f.quantity}× {FLOWER_SPECIES[f.type]?.shortName || f.type}
              </span>
            ))}
          </div>

          <blockquote className="pv-gift-message">
            “{gift.message}”
          </blockquote>

          <div className="pv-gift-sender">
            Con cariño, <strong>{gift.sender}</strong>
          </div>

          <button
            type="button"
            className="pv-btn"
            onClick={onEnterPetalValley}
          >
            Entrar a Petal Valley y crear otro ramo
          </button>
        </div>
      )}
    </div>
  );
}
